"""Stages 2–8 for one video folder. Each stage either finds its outputs current (skip), produces them,
or raises Waiting (needs a person / another producer) or Blocked (a gate failed)."""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import shutil
from pathlib import Path

from . import policy
from . import textutil as tu
from .core import (CHANNEL, IST, REPO, Blocked, Config, Permanent, QuotaExceeded, Video, Waiting,
                   next_slot, run_commands, set_topic_status, taken_dates, work_dir, workspace_env)
from .net import Yaa, json_block, llm_quality

TOPICS = CHANNEL / "backlog" / "topics.csv"
VIDEOS = CHANNEL / "videos"
PROMPTS = CHANNEL / "config" / "prompts"


class Ctx:
    def __init__(self, cfg: Config, log, dry_run: bool):
        self.cfg, self.log, self.dry = cfg, log, dry_run
        self.planned: set = set()  # publish dates handed out in this run (matters for dry runs)


# ------------------------------------------------------------ build records
# topic.json["built"][stage] = hash of that stage's inputs when it last ran. A stage is current when its
# outputs exist and its inputs still hash the same. Outputs made by hand (no record) count as current.

def _current(v: Video, stage: str, inputs: list[str], outputs: list[str]) -> bool:
    if not v.has(*outputs):
        return False
    rec = v.load_state().get("built", {}).get(stage)
    return rec is None or rec == tu.sha256_files([v.f(n) for n in inputs])


def _record(v: Video, stage: str, inputs: list[str]) -> None:
    st = v.load_state()
    st.setdefault("built", {})[stage] = tu.sha256_files([v.f(n) for n in inputs])
    v.save_state(st)


def _values(ctx: Ctx, v: Video) -> dict:
    return {"repo": REPO, "video_dir": v.dir, "id": v.id, "slug": v.dir.name, "mpt_task_id": v.mpt_task_id,
            "narration_file": v.f("narration.txt"), "voice": ctx.cfg["voice"],
            "motion_dir": REPO / ctx.cfg["motion_dir"], "theme": ctx.cfg["theme"]}


def _commands(ctx: Ctx, v: Video, name: str) -> None:
    run_commands(ctx.cfg["commands"][name], _values(ctx, v), v.f("runner_commands.log"), workspace_env(ctx.cfg))


# ------------------------------------------------------------------ stage 2

def plan(ctx: Ctx, row: dict) -> Video:
    """Find or create the video folder for a backlog row and give it a publish slot."""
    tid = row["id"]
    found = next((p for p in sorted(VIDEOS.glob(f"*_{tid}-*")) if p.is_dir()), None)
    if found:
        v = Video(tid, found, row)
        if not v.state_path.exists() and not ctx.dry:
            date = found.name[:10]
            v.save_state({"id": tid, "topic": row, "publish_at": f"{date}T{ctx.cfg['schedule']['time']}:00+05:30"})
        return v
    slot = next_slot(ctx.cfg, taken_dates(VIDEOS) | ctx.planned)
    ctx.planned.add(slot.date())
    d = VIDEOS / f"{slot:%Y-%m-%d}_{tid}-{tu.slugify(row['title_idea'])}"
    v = Video(tid, d, row)
    if not ctx.dry:
        d.mkdir(parents=True)
        v.save_state({"id": tid, "topic": row, "publish_at": slot.isoformat()})
    ctx.log.event(tid, "plan", "done", f"{d.name}, publish {slot:%a %d %b %H:%M} IST")
    return v


# ------------------------------------------------------------------ stage 3

def research(ctx: Ctx, v: Video) -> str:
    result = "skip"
    if not v.has("research.md"):
        if not ctx.cfg["commands"]["research"]:
            raise Waiting("research.md: research the topic with sources (Claude research thread)")
        if ctx.dry:
            return "would run research command"
        _commands(ctx, v, "research")
        result = "research.md written"
    claims = tu.research_claims(v.f("research.md").read_text())
    unsourced = [c for c, d in claims.items() if not d["sourced"]]
    if len(claims) < 5:
        raise Blocked(f"research.md has {len(claims)} claim rows (| C1 | … |); need at least 5 with sources")
    if unsourced:
        raise Blocked(f"research.md claims without a source: {', '.join(unsourced)}")
    return result


# ------------------------------------------------------------------ stage 4

def earlier_videos(v: Video) -> list[Path]:
    return [p for p in sorted(VIDEOS.iterdir()) if p.is_dir() and p != v.dir and (p / "script.md").exists()]


def script(ctx: Ctx, v: Video) -> str:
    if _current(v, "script", ["research.md"], ["script.md"]):
        return "skip"
    if v.has("script.md"):  # research changed after the script was drafted
        raise Waiting("research.md changed after script.md was drafted: update the script (or delete it to redraft)")
    if not ctx.cfg["llm"]["draft_script"]:
        raise Waiting("script.md: write the script from research.md")
    if ctx.dry:
        return "would draft script.md with yt-quality"
    others = []
    for p in earlier_videos(v)[-6:]:
        s = (p / "script.md").read_text()
        hook = (tu.vo_paragraphs(s) or [""])[0]
        others.append(f"- {p.name}: sections {tu.script_sections(s)}; hook: {hook[:200]}")
    system = (PROMPTS / "script.md").read_text().replace("{format}", v.topic.get("format", ""))
    user = (f"Topic: {v.topic.get('title_idea')}\nAngle: {v.topic.get('angle')}\nFormat: {v.topic.get('format')}\n"
            f"India hook: {v.topic.get('india_hook')}\n\nOur earlier videos (don't repeat their hooks or structure; "
            "Tik's break may name one of them):\n"
            + ("\n".join(others) or "- none") + "\n\nresearch.md:\n" + v.f("research.md").read_text())
    text = llm_quality(ctx.cfg, system, user).strip()
    text = re.sub(r"^```(?:markdown|md)?\s*|\s*```$", "", text)
    if not text.startswith("# Script"):
        raise RuntimeError("draft does not look like a script.md")
    v.f("script.md").write_text(text + "\n")
    _record(v, "script", ["research.md"])
    return "drafted with yt-quality"


def approval_marker_ok(v: Video, marker: str, files: list[str]) -> bool:
    """A marker holds the hash of what was approved; an empty marker (made by hand) is accepted as is."""
    m = v.f(marker)
    if not m.exists():
        return False
    body = m.read_text().strip()
    if not body:
        return True
    want = json.loads(body).get("sha256")
    return want == tu.sha256_files([v.f(n) for n in files])


SCRIPT_APPROVAL_FILES = ["script.md"]
PACKAGE_APPROVAL_FILES = ["metadata.json", "thumb_a.png", "thumb_b.png", "thumb_c.png"]


def approve(v: Video, what: str, who: str) -> None:
    files = SCRIPT_APPROVAL_FILES if what == "script" else PACKAGE_APPROVAL_FILES
    marker = "script.approved" if what == "script" else "metadata.approved"
    missing = [n for n in files if not v.has(n)]
    if missing:
        raise SystemExit(f"cannot approve, missing: {', '.join(missing)}")
    v.f(marker).write_text(json.dumps({"approved_by": who, "at": dt.datetime.now(IST).isoformat(),
                                       "sha256": tu.sha256_files([v.f(n) for n in files])}, indent=2) + "\n")


def script_approval(ctx: Ctx, v: Video) -> str:
    P = ctx.cfg.get("policy", {})
    limit = P.get("max_seconds", 300)
    secs = tu.script_seconds(v.f("script.md").read_text(), P.get("voice_wpm", 172), P.get("end_screen_seconds", 6)) if v.has("script.md") else 0
    if secs > limit:  # caught here, before a voice or a render is spent on it
        raise Waiting(f"script.md runs about {secs / 60:.1f} min; cut it to under {limit / 60:g} min (channel/config/virality.md)")
    if approval_marker_ok(v, "script.approved", SCRIPT_APPROVAL_FILES):
        return "skip"
    stale = " (script changed since it was approved)" if v.f("script.approved").exists() else ""
    raise Waiting(f"approve script.md{stale}: `python channel/run.py approve script {v.id}`")


# ------------------------------------------------------------------ stage 5

def voice(ctx: Ctx, v: Video) -> str:
    if _current(v, "voice", ["script.md"], ["voice.mp3", "captions.srt"]):
        return "skip"
    if ctx.dry:
        return "would render voice + captions with MPT"
    v.f("narration.txt").write_text(tu.narration(v.f("script.md").read_text()))
    _commands(ctx, v, "voice")
    task = REPO / ctx.cfg["mpt_home"] / "storage" / "tasks" / v.mpt_task_id
    for src, dst in (("audio.mp3", "voice.mp3"), ("subtitle.srt", "captions.srt")):
        if not (task / src).exists():
            raise RuntimeError(f"MPT did not write {src} in {task}")
        shutil.copy2(task / src, v.f(dst))
    _record(v, "voice", ["script.md"])
    return "voice.mp3 + captions.srt"


# ------------------------------------------------------------------ stage 6

def _motion_has(ctx: Ctx, comp: str) -> bool:
    root = REPO / ctx.cfg["motion_dir"] / "src"
    return root.exists() and any(re.search(rf'id=["\']{comp}["\']', p.read_text(errors="ignore"))
                                 for p in root.rglob("*.tsx"))


def visuals(ctx: Ctx, v: Video) -> str:
    if _current(v, "visuals", ["voice.mp3", "captions.srt"], ["final.mp4"]):
        _license_note(ctx, v)
        return "skip"
    if ctx.cfg["visuals_engine"] == "motion" and not _motion_has(ctx, f"{v.id}Full"):
        raise Waiting(f"scene design: add Remotion composition {v.id}Full in {ctx.cfg['motion_dir']} "
                      "(timed to captions.srt), then rerun")
    if ctx.dry:
        return f"would render {v.id}Full"
    _commands(ctx, v, "visuals")
    _license_note(ctx, v)
    _record(v, "visuals", ["voice.mp3", "captions.srt"])
    return "final.mp4 (spot-check it)"


def _license_note(ctx: Ctx, v: Video) -> None:
    if ctx.cfg["visuals_engine"] == "motion" and not v.has("assets_licenses.md") and not ctx.dry:
        v.f("assets_licenses.md").write_text(ctx.cfg["motion_license_note"])


# ------------------------------------------------------------------ stage 7

def thumbnails(ctx: Ctx, v: Video) -> str:
    if v.has("thumb_a.png", "thumb_b.png", "thumb_c.png"):
        return "skip"
    if not (_motion_has(ctx, f"{v.id}ThumbA") and _motion_has(ctx, f"{v.id}ThumbB")):
        raise Waiting(f"thumbnails: add {v.id}ThumbA/B/C stills in {ctx.cfg['motion_dir']} "
                      "(or drop thumb_a/b/c.png in the folder)")
    if ctx.dry:
        return "would render three thumbnails"
    _commands(ctx, v, "thumbnails")
    return "thumb_a.png + thumb_b.png + thumb_c.png"


def metadata(ctx: Ctx, v: Video) -> str:
    inputs = ["script.md", "research.md", "captions.srt"]
    if (v.has("metadata.json", "chapters.json", "captions.srt")
            and "metadata" not in v.load_state().get("built", {})):
        # written by hand (or by a Claude thread) before the voice existed: re-time its chapters once from the
        # real captions, then treat it like a drafted one (later script/caption changes ask again).
        if ctx.dry:
            return "would re-time chapters from captions.srt"
        meta = tu.retime_metadata(json.loads(v.f("metadata.json").read_text()),
                                  json.loads(v.f("chapters.json").read_text()),
                                  tu.srt_cues(v.f("captions.srt").read_text()))
        v.f("metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n")
        _record(v, "metadata", inputs)
        return "chapters re-timed from captions.srt"
    if _current(v, "metadata", inputs, ["metadata.json"]):
        return "skip"
    if v.has("metadata.json"):
        raise Waiting("captions or script changed after metadata.json was written: "
                      "delete metadata.json to redraft, or fix chapters by hand")
    if not ctx.cfg["llm"]["draft_metadata"]:
        raise Waiting("metadata.json: write title, description, tags and chapters.json")
    if ctx.dry:
        return "would draft metadata.json with yt-quality"
    cues = tu.srt_cues(v.f("captions.srt").read_text())
    caption_list = "\n".join(f"{tu.stamp(a)} {t}" for a, _, t in cues)
    user = ("script.md:\n" + v.f("script.md").read_text() + "\n\nresearch.md:\n" + v.f("research.md").read_text()
            + "\n\ncaptions (start time, text):\n" + caption_list)
    draft = json_block(llm_quality(ctx.cfg, (PROMPTS / "metadata.md").read_text(), user))
    chapters = tu.chapters_from_captions(draft["chapters"], cues)  # ValueError → retried with a fresh draft
    known = {s["url"] for s in tu.research_sources(v.f("research.md").read_text())}
    sources = [s for s in draft.get("sources", []) if s.get("url") in known]
    disc = ctx.cfg["disclosure"]
    desc = (draft["summary"].strip() + "\n\nChapters\n" + "\n".join(f"{c['start']} {c['title']}" for c in chapters)
            + "\n\nKey sources\n" + "\n".join(f"• {s['title']}: {s['url']}" for s in sources)
            + "\nFigures marked \"our calculation\" are our own arithmetic from these sources."
            + "\n\nCredits\nAll animation, graphics and the mascot Tik are our own. Sound effects are CC0. "
              "Narration uses a synthetic voice.\n\n" + " ".join(f"#{h.lstrip('#')}" for h in draft.get("hashtags", [])[:3]))
    meta = {
        "video_file": "final.mp4",
        "title": draft["title"].strip(),
        "title_alternatives": draft.get("title_alternatives", []),
        "description": desc.strip(),
        "tags": draft.get("tags", []),
        "category": "Education",
        "default_language": "en",
        "captions": {"file": "captions.srt", "language": "en", "name": "English"},
        "thumbnails": ["thumb_a.png", "thumb_b.png", "thumb_c.png"],
        "thumbnail_pick": "thumb_a.png",
        "made_for_kids": False,
        "contains_synthetic_media": disc["default_contains_synthetic_media"],
        "synthetic_media_note": disc["default_note"],
        "privacy_status": "private",
        "publish_at_ist": v.load_state().get("publish_at"),
        "chapters": chapters,
    }
    v.f("chapters.json").write_text(json.dumps(draft["chapters"], ensure_ascii=False, indent=2) + "\n")
    v.f("metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n")
    _record(v, "metadata", inputs)
    return f"drafted: {meta['title']!r}"


def package_approval(ctx: Ctx, v: Video) -> str:
    if approval_marker_ok(v, "metadata.approved", PACKAGE_APPROVAL_FILES):
        return "skip"
    stale = " (changed since approval)" if v.f("metadata.approved").exists() else ""
    raise Waiting(f"approve title + thumbnail{stale}: check metadata.json and thumb_a/b/c.png, then "
                  f"`python channel/run.py approve metadata {v.id}`")


# -------------------------------------------------------- policy gate (7→8)

def policy_gate(ctx: Ctx, v: Video) -> str:
    report = policy.check(ctx.cfg, v, VIDEOS)
    if not ctx.dry:
        v.f("policy_report.md").write_text(policy.render(report, v))
    fails = [c for c in report if c.level == "fail"]
    warns = [c for c in report if c.level == "warn"]
    if fails:
        raise Blocked(f"policy gate: {len(fails)} failed ({', '.join(c.id for c in fails)}); see policy_report.md")
    return f"passed ({len(warns)} warnings)"


# ------------------------------------------------------------------ stage 8

def _yaa_metadata(ctx: Ctx, v: Video, publish_at: str) -> dict:
    meta = json.loads(v.f("metadata.json").read_text())
    research_md = v.f("research.md").read_text()
    sources = [{"url": s["url"], "title": s["title"][:300]} for s in tu.research_sources(research_md)]
    used = tu.script_claim_ids(v.f("script.md").read_text())
    claims = [{"id": f"{v.id}_{cid}", "text": c["text"][:1000], "sourceUrls": c["urls"]}
              for cid, c in tu.research_claims(research_md).items() if cid in used and not c["derived"]]
    return {
        "slug": v.dir.name.lower(), "topic": v.topic.get("title_idea") or meta["title"], "angle": v.topic.get("angle"),
        "title": meta["title"], "description": meta["description"], "tags": meta["tags"],
        "categoryId": "27", "defaultLanguage": meta.get("default_language", "en"),
        "privacyStatus": "private", "publishAt": publish_at,
        "containsSyntheticMedia": bool(meta["contains_synthetic_media"]), "voiceProvider": "edge-tts",
        "sources": sources, "claims": claims,
    }


def _link_or_copy(src: Path, dst: Path) -> None:
    dst.unlink(missing_ok=True)
    try:
        os.link(src, dst)  # a hard link is a regular file to the importer, and costs no disk
    except OSError:
        shutil.copy2(src, dst)


def upload(ctx: Ctx, v: Video) -> str:
    """Hand the video to youtube-automation-agent: import, then approve → it uploads private with publishAt
    a day ahead, defers on quotaExceeded and logs uploads.csv."""
    state = v.load_state()
    if state.get("upload", {}).get("scheduled"):
        return "skip"
    pa = dt.datetime.fromisoformat(state["publish_at"])
    lead = dt.timedelta(hours=ctx.cfg["schedule"]["min_upload_lead_hours"])
    if pa < dt.datetime.now(IST) + lead:  # slot too close or gone: take the next free one
        pa = next_slot(ctx.cfg, taken_dates(VIDEOS) - {pa.date()}, earliest=dt.datetime.now(IST) + lead)
        ctx.log.event(v.id, "upload", "note", f"publish slot moved to {pa:%a %d %b %H:%M} IST")
        if not ctx.dry:
            state["publish_at"] = pa.isoformat()
            v.save_state(state)
    if ctx.dry:
        return f"would import + schedule private for {pa:%a %d %b %H:%M} IST"
    stage = v.f("upload")
    stage.mkdir(exist_ok=True)
    meta = v.f("metadata.json")
    info = json.loads(meta.read_text())
    video_file = info.get("video_file") or "final.mp4"
    pick = info.get("thumbnail_pick") or "thumb_a.png"  # YAA takes two: the pick goes first, then a spare
    spare = next(n for n in ("thumb_b.png", "thumb_a.png") if n != pick)
    for src, dst in ((video_file, "final.mp4"), ("voice.mp3", "voice.mp3"), ("script.md", "script.md"),
                     ("captions.srt", "captions.srt"), (pick, "thumb_a.png"), (spare, "thumb_b.png"),
                     ("assets_licenses.md", "assets_licenses.md")):
        if v.has(src):
            _link_or_copy(v.f(src), stage / dst)
    (stage / "metadata.json").write_text(json.dumps(_yaa_metadata(ctx, v, pa.isoformat()), ensure_ascii=False, indent=2))
    yaa = Yaa(ctx.cfg)
    pid = state.get("upload", {}).get("production_id")
    if not pid:
        try:
            pid = yaa.import_folder(str(stage.resolve()))["productionId"]
        except Permanent as exc:
            m = re.search(r"already imported as (prod_import_[\w-]+)", str(exc))
            if not m:
                raise
            pid = m.group(1)
        state.setdefault("upload", {})["production_id"] = pid
        v.save_state(state)
    if not ctx.cfg["yaa"]["approve_after_import"]:
        raise Waiting(f"imported as {pid}: approve & schedule it in YAA Review Studio")
    try:
        res = yaa.approve(pid, {"factChecked": True, "rightsConfirmed": True, "privacyStatus": "private",
                                "publishTime": pa.isoformat(),
                                "selectedThumbnailVariant": 0})
    except QuotaExceeded:
        raise Waiting("YouTube quota spent for today; rerun after 13:30 IST (quota resets midnight Pacific)")
    except Permanent as exc:
        raise Waiting(f"YAA did not approve {pid} yet: review its claims in Evidence Desk, then rerun ({str(exc)[:300]})")
    state["upload"].update({"scheduled": True, "publish_at": pa.isoformat(), "yaa_result": res if isinstance(res, dict) else str(res)})
    v.save_state(state)
    set_topic_status(TOPICS, v.id, "scheduled")
    return f"scheduled private, goes live {pa:%a %d %b %H:%M} IST (YAA uploads it a day ahead)"


# ------------------------------------------------------------ cleanup (after 8)

def _bin_dir(ctx: Ctx) -> Path:
    """The Mac's Trash (kk OK'd it, 2026-12-09); without one, bin_dir inside the project folder.
    Nothing is deleted outright."""
    trash = Path.home() / ".Trash"
    return trash if trash.is_dir() and os.access(trash, os.W_OK) else work_dir(ctx.cfg, "bin_dir")


def cleanup_candidates(ctx: Ctx, v: Video) -> list[Path]:
    c = ctx.cfg.get("cleanup", {})
    keep = set(c.get("keep", []))
    meta = json.loads(v.f("metadata.json").read_text()) if v.has("metadata.json") else {}
    keep.add(meta.get("video_file") or "final.mp4")
    out: list[Path] = []
    for pattern in c.get("bin", []):
        out += [p for p in v.dir.glob(pattern) if p.name not in keep]
    for p in v.dir.rglob("*.mp4"):  # earlier cuts: any video that isn't the one we uploaded
        if p.parent == v.dir and p.name not in keep:
            out.append(p)
    refs = "\n".join(_read_text(p) for p in v.dir.rglob("*") if p.suffix in (".json", ".md", ".py", ".tsx", ".txt"))
    for p in v.dir.rglob("*"):  # superseded revisions (name_r1.png …) that nothing refers to
        if p.is_file() and re.search(r"_r\d+$", p.stem) and p.name not in refs:
            out.append(p)
    task = REPO / ctx.cfg["mpt_home"] / "storage" / "tasks" / v.mpt_task_id
    if task.exists():
        out.append(task)  # MPT's copy of voice + captions; the video folder has its own
    mv = REPO / ctx.cfg["motion_dir"] / "public" / "voice.mp3"
    if mv.exists() and v.has("voice.mp3") and tu.sha256_file(mv) == tu.sha256_file(v.f("voice.mp3")):
        out.append(mv)
    seen, uniq = set(), []
    for p in out:
        if p.exists() and p not in seen and not any(q in p.parents for q in seen):
            seen.add(p)
            uniq.append(p)
    return uniq


def _read_text(p: Path) -> str:
    try:
        return p.read_text(errors="ignore") if p.is_file() and p.stat().st_size < 2_000_000 else ""
    except OSError:
        return ""


def cleanup(ctx: Ctx, v: Video) -> str:
    """Once a video is scheduled, move drafts and intermediates to the bin. Deliverables, sources and licence
    notes stay, so any stage can still be re-run. Every move is listed in logs/bin_manifest.csv."""
    state = v.load_state()
    if not state.get("upload", {}).get("scheduled"):
        return "skip"
    items = cleanup_candidates(ctx, v)
    if not items:
        return "skip"
    if ctx.dry:
        return f"would move {len(items)} item(s) to the bin: " + ", ".join(p.name for p in items[:6])
    bin_dir = _bin_dir(ctx)
    bin_dir.mkdir(parents=True, exist_ok=True)
    stamp = dt.datetime.now(IST).strftime("%Y%m%d-%H%M%S")
    manifest = CHANNEL / "logs" / "bin_manifest.csv"
    new = not manifest.exists()
    freed = 0
    with open(manifest, "a", encoding="utf-8") as fh:
        if new:
            fh.write("moved_at,video,from,to,bytes\n")
        for p in items:
            size = sum(f.stat().st_size for f in p.rglob("*") if f.is_file()) if p.is_dir() else p.stat().st_size
            dst = bin_dir / f"{v.dir.name}__{p.name}__{stamp}"
            shutil.move(str(p), dst)
            freed += size
            fh.write(f"{stamp},{v.id},\"{p}\",\"{dst}\",{size}\n")
    state["cleaned"] = stamp
    v.save_state(state)
    return f"moved {len(items)} item(s), {freed / 1e6:.0f} MB, to {bin_dir}"


STAGES = [
    ("3 research", research),
    ("4 script", script),
    ("4 script approval", script_approval),
    ("5 voice", voice),
    ("6 visuals", visuals),
    ("7 thumbnails", thumbnails),
    ("7 metadata", metadata),
    ("7 approval", package_approval),
    ("policy gate", policy_gate),
    ("8 upload", upload),
    ("cleanup", cleanup),
]
