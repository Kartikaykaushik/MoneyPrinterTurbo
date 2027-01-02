"""YouTube policy + monetization gate, run before every upload. A "fail" blocks the upload; a "warn" goes
into policy_report.md for a human to read. The rules and their sources are in channel/runner/POLICY.md."""
from __future__ import annotations

import datetime as dt
import json
import re
import shutil
import struct
import subprocess
from dataclasses import dataclass
from pathlib import Path

from . import textutil as tu
from .core import IST, Config, Video


@dataclass
class Check:
    id: str
    level: str  # pass | warn | fail
    msg: str
    rule: str   # which policy it protects (key in POLICY.md)


def _read(p: Path) -> str:
    return p.read_text(errors="ignore") if p.exists() else ""


def _meta(p: Path) -> dict:
    try:
        return json.loads(p.read_text()) if p.exists() else {}
    except json.JSONDecodeError:
        return {}


def _image_size(p: Path) -> tuple[int, int] | None:
    head = p.read_bytes()[:64 * 1024]
    if head[:8] == b"\x89PNG\r\n\x1a\n":
        return struct.unpack(">II", head[16:24])
    if head[:2] == b"\xff\xd8":
        i = 2
        while i < len(head) - 9:
            if head[i] != 0xFF:
                i += 1
                continue
            marker = head[i + 1]
            if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
                h, w = struct.unpack(">HH", head[i + 5:i + 9])
                return w, h
            i += 2 + struct.unpack(">H", head[i + 2:i + 4])[0]
    return None


def _dhash(p: Path) -> int | None:
    try:
        from PIL import Image  # available in MPT's environment; the check is skipped without it
    except ImportError:
        return None
    img = Image.open(p).convert("L").resize((9, 8))
    px = list(img.getdata())
    return sum(1 << i for i in range(64) if px[(i // 8) * 9 + i % 8] > px[(i // 8) * 9 + i % 8 + 1])


def _duration(v: Video, video_file: str) -> float | None:
    f = v.f(video_file)
    if f.exists() and shutil.which("ffprobe"):
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                             capture_output=True, text=True)
        try:
            return float(out.stdout.strip())
        except ValueError:
            pass
    cues = tu.srt_cues(_read(v.f("captions.srt")))
    return cues[-1][1] if cues else None


def _hits(text: str, terms: list[str]) -> list[str]:
    low = text.lower()
    return sorted({t for t in terms if re.search(rf"(?<![a-z]){re.escape(t.lower())}(?![a-z])", low)})


def _section_vo(script_md: str) -> list[tuple[str, str]]:
    """[(section heading, its spoken text)] in order, using the same VO rules as the narration."""
    out, head, buf = [], "", []
    for line in script_md.splitlines():
        if line.startswith("## "):
            if head or buf:
                out.append((head, " ".join(tu.vo_paragraphs("\n".join(buf)))))
            head, buf = line[3:].strip(), []
        else:
            buf.append(line)
    out.append((head, " ".join(tu.vo_paragraphs("\n".join(buf)))))
    return [(h, t) for h, t in out if t]


def check(cfg: Config, v: Video, videos_root: Path) -> list[Check]:
    P = cfg.get("policy", {})
    out: list[Check] = []

    def add(cid, ok, msg_ok, msg_bad, rule, level_bad="fail"):
        out.append(Check(cid, "pass" if ok else level_bad, msg_ok if ok else msg_bad, rule))

    script_md, research_md = _read(v.f("script.md")), _read(v.f("research.md"))
    meta = _meta(v.f("metadata.json"))
    vo_tagged = tu.vo_paragraphs(script_md, keep_tags=True)
    vo = tu.narration(script_md)
    title = str(meta.get("title", "")).strip()
    desc = str(meta.get("description", ""))
    tags = [str(t) for t in meta.get("tags", [])]
    claims = tu.research_claims(research_md)

    # ---- earlier videos (inauthentic / reused content) ----
    others = []
    for p in sorted(videos_root.iterdir()):
        if p.is_dir() and p != v.dir and (p / "script.md").exists():
            s = _read(p / "script.md")
            others.append({"name": p.name, "script": s, "vo": tu.narration(s), "meta": _meta(p / "metadata.json"),
                           "topic": _meta(p / "topic.json").get("topic", {}), "dir": p})

    mine6 = tu.shingles(vo, 6)
    worst = max(((tu.containment(mine6, tu.shingles(o["vo"], 6)), o["name"]) for o in others), default=(0.0, "-"))
    out.append(Check("distinct_script", "fail" if worst[0] > 0.12 else "warn" if worst[0] > 0.05 else "pass",
                     f"{worst[0]:.0%} of 6-word phrases shared with {worst[1]} (fail > 12%, warn > 5%)", "inauthentic"))

    hook = (tu.vo_paragraphs(script_md) or [""])[0]
    hook_words = len(tu.words(hook))
    hk = max(((tu.containment(tu.shingles(hook, 4), tu.shingles((tu.vo_paragraphs(o["script"]) or [""])[0], 4)), o["name"])
              for o in others), default=(0.0, "-"))
    add("distinct_hook", hk[0] <= 0.35, f"hook is its own ({hk[0]:.0%} overlap at most)",
        f"hook reuses {hk[0]:.0%} of {hk[1]}'s hook wording; write a new opening", "inauthentic")
    add("hook_length", hook_words <= 40, f"hook {hook_words} words (≤ 15 s)",
        f"hook is {hook_words} words, longer than ~15 s (≤ 40)", "house")
    first = re.split(r"(?<=[.!?])\s", hook.strip())[0]
    add("hook_first_line", 0 < len(first.split()) <= 12, f"first sentence {len(first.split())} words",
        f"first sentence is {len(first.split())} words; open with 12 or fewer", "house")
    weak = [w for w in P.get("weak_openers", []) if re.match(rf"{re.escape(w)}\b", hook.strip().lower())]
    add("hook_opener", not weak, "opens on the subject itself", f"weak opener: '{weak[0] if weak else ''}'", "house")
    stale = sorted(set(re.findall(r"\b(?:last|this) (?:year|month|week)\b", vo.lower())))
    add("dated_wording", not stale, "no wording that goes out of date", f"say the year instead of: {', '.join(stale)}", "house", "warn")

    tw = set(tu.words(title))
    tsim = max(((tu.jaccard(tw, set(tu.words(str(o["meta"].get("title", ""))))), o["name"]) for o in others),
               default=(0.0, "-"))
    add("distinct_title", tsim[0] < 0.6, f"title differs from earlier titles (max {tsim[0]:.0%} word overlap)",
        f"title shares {tsim[0]:.0%} of its words with {tsim[1]}'s title", "inauthentic")

    mine_sec = [s.lower() for s in tu.script_sections(script_md)]
    for o in others:
        theirs = [s.lower() for s in tu.script_sections(o["script"])]
        if mine_sec and mine_sec == theirs:
            out.append(Check("distinct_structure", "fail", f"same section list as {o['name']}", "inauthentic"))
            break
        same = len(set(mine_sec) & set(theirs)) / max(1, len(mine_sec))
        if same >= 0.7:
            out.append(Check("distinct_structure", "warn", f"{same:.0%} of section titles match {o['name']}", "inauthentic"))
            break
    else:
        out.append(Check("distinct_structure", "pass", f"{len(mine_sec)} sections, structure not seen before", "inauthentic"))

    fmt = (v.topic or {}).get("format", "")
    recent = [o["topic"].get("format") for o in others[-2:]]
    add("format_variety", not (fmt and len(recent) == 2 and all(r == fmt for r in recent)),
        f"format {fmt or '?'} varies from the last two videos", f"third {fmt} video in a row; vary Made/Moved/Priced",
        "inauthentic", "warn")

    mine_th = [h for h in (_dhash(v.f(n)) for n in ("thumb_a.png", "thumb_b.png", "thumb_c.png") if v.f(n).exists()) if h is not None]
    if not mine_th:
        out.append(Check("distinct_thumbnail", "warn", "thumbnail similarity not checked (no thumbs or no Pillow)", "inauthentic"))
    else:
        theirs = [(h, o["name"]) for o in others for n in ("thumb_a.png", "thumb_b.png", "thumb_c.png") if (o["dir"] / n).exists()
                  for h in [_dhash(o["dir"] / n)] if h is not None]
        dist = min(((bin(a ^ b).count("1"), name) for a in mine_th for b, name in theirs), default=(64, "-"))
        out.append(Check("distinct_thumbnail", "fail" if dist[0] <= 6 else "warn" if dist[0] <= 12 else "pass",
                         f"closest earlier thumbnail: {dist[1]} (distance {dist[0]}/64; fail ≤ 6)", "inauthentic"))

    # ---- kk's structure rule (2026-12-09): intro after the hook + mid-video Tik promo with a subscribe ask ----
    secs_vo = _section_vo(script_md)
    total = sum(len(tu.words(t)) for _, t in secs_vo) or 1
    intro_at = next((i for i, (h, _) in enumerate(secs_vo[:3]) if re.search(r"\bintro", h, re.I)), None)
    intro_words = len(tu.words(secs_vo[intro_at][1])) if intro_at is not None else 0
    add("intro", intro_at is not None and 0 < intro_words <= 50,
        f"intro section after the hook ({intro_words} words)",
        "needs a short '## Intro' section (≤ 50 words) in the first sections saying what the video explains"
        if intro_at is None or not intro_words else f"intro is {intro_words} words; keep it short (≤ 50)", "house")
    starts, pos = [], 0
    for h, t in secs_vo:
        starts.append(pos / total)
        pos += len(tu.words(t))
    asks = [i for i, (_, t) in enumerate(secs_vo[:-1]) if re.search(r"subscrib", t, re.I)]  # last section = outro
    named = [i for i in asks if re.search(r"\btik\b|break|promo", secs_vo[i][0], re.I)]
    promo = (secs_vo[(named or asks)[0]][0], secs_vo[(named or asks)[0]][1], starts[(named or asks)[0]]) if asks else None
    if promo is None:
        out.append(Check("tik_promo", "fail", "no mid-video Tik segment asking viewers to subscribe", "house"))
    else:
        add("tik_promo", 0.2 <= promo[2] <= 0.55,
            f"Tik's subscribe break '{promo[0]}' starts at {promo[2]:.0%} of the narration",
            f"Tik's subscribe break starts at {promo[2]:.0%}; place it after the first quarter, before halfway", "house")
        add("tik_promo_videos", re.search(r"other videos?|our videos?|video on|channel", promo[1], re.I),
            "the break points to the channel / other videos", "the break should point to our channel or other videos",
            "house", "warn")

    approved = v.f("script.approved").exists()
    add("editorial_input", approved, "script approved by a person", "script.approved missing: a person must approve the script", "inauthentic")

    limit = P.get("max_seconds", 300)
    est = tu.script_seconds(script_md, P.get("voice_wpm", 172), P.get("end_screen_seconds", 6))
    add("script_length", est <= limit, f"script runs about {est / 60:.1f} min", f"script runs about {est / 60:.1f} min; cut it to under "
        f"{limit / 60:g} min", "house")
    dur = _duration(v, meta.get("video_file") or "final.mp4")
    if dur is None:
        out.append(Check("length", "warn", "duration unknown (no video or captions)", "house"))
    else:
        add("length", dur <= limit, f"{dur / 60:.1f} min", f"{dur / 60:.1f} min; videos stay under {limit / 60:g} min", "house")
        add("length_min", dur >= 180, "long enough for a full story", f"only {dur / 60:.1f} min", "house", "warn")

    advice = _hits(vo, P.get("advice_terms", []))
    add("ai_persona_sensitive", not advice, "no medical / legal / investment advice phrasing",
        f"advice-like phrasing for an AI narrator: {', '.join(advice)}", "inauthentic", "warn")

    # ---- facts ----
    used = tu.script_claim_ids(script_md)
    missing = sorted(c for c in used if c not in claims)
    unsourced = sorted(c for c in used if c in claims and not claims[c]["sourced"])
    add("claims_sourced", used and not missing and not unsourced, f"{len(used)} claim tags, all sourced in research.md",
        "no claim tags in script" if not used else f"unknown claims {missing} / unsourced {unsourced}", "facts")
    seen_nums: set[str] = set()
    untagged = []
    for p in vo_tagged:  # a number must first appear in a paragraph with a claim tag; repeats later are fine
        nums = set(re.findall(r"\d[\d,.]*\d|\d", tu.CLAIM_TAG.sub("", p)))
        if tu.CLAIM_TAG.search(p):
            seen_nums |= nums
        elif nums - seen_nums:
            untagged.append(f"{sorted(nums - seen_nums)} in '{p[:50]}…'")
    add("numbers_tagged", not untagged, "every spoken number traces to a claim tag",
        f"{len(untagged)} VO paragraph(s) with new numbers but no [C#] tag: {untagged[:2]}", "facts")
    derived_used = [c for c in used if claims.get(c, {}).get("derived")]
    add("derived_labelled", not derived_used or re.search(r"our calculation|we calculated|our (own )?arithmetic", script_md, re.I),
        "derived figures labelled", f"derived claims {derived_used} used but 'our calculation' never appears",
        "facts", "warn")

    # ---- rights ----
    lic = _read(v.f("assets_licenses.md"))
    bad = re.findall(r"\b(unknown|tbd|unclear|todo|resource/songs|output\d{3}\.mp3)\b", lic, re.I)
    add("asset_licenses", lic.strip() and not bad, "assets_licenses.md lists every asset's licence",
        "assets_licenses.md missing" if not lic.strip() else f"unresolved licence notes: {sorted(set(bad))}", "copyright")
    music = re.search(r"music:\s*(.+)", lic, re.I)
    add("music_licence", not music or re.match(r"none|no\b", music.group(1).strip(), re.I)
        or re.search(r"cc0|cc by|licen[cs]ed|royalty|public domain|own", music.group(1), re.I),
        "music: none or licensed", f"music without a licence: {music.group(1) if music else ''}", "copyright")

    # ---- AI disclosure ----
    flag = meta.get("contains_synthetic_media")
    add("disclosure_set", isinstance(flag, bool) and str(meta.get("synthetic_media_note", "")).strip(),
        f"altered/synthetic flag set to {flag}, with a reason", "contains_synthetic_media must be true/false with a note",
        "disclosure")
    realistic = _hits(lic + "\n" + _read(v.f("scenes.json")), P.get("realistic_ai_terms", []))
    add("disclosure_consistent", flag is True or not realistic, "no realistic AI media found, flag consistent",
        f"realistic AI media mentioned ({', '.join(realistic)}) but flag is false", "disclosure")
    clones = _hits(lic + str(meta.get("synthetic_media_note", "")), ["voice clone", "cloned voice", "deepfake", "face swap", "lip-sync"])
    add("no_clones", not clones, "no voice clones or deepfakes", f"banned technique mentioned: {clones}", "disclosure")

    # ---- metadata ----
    add("title_length", 0 < len(title) <= 60, f"title {len(title)} chars", f"title is {len(title)} chars (1–60)", "house")
    caps = [w for w in re.findall(r"\b[A-Z]{4,}\b", title) if w not in P.get("acronyms", [])]
    add("title_caps", len(caps) == 0, "no shouting caps", f"all-caps words in title: {caps}", "spam", "warn")
    corpus = vo + "\n" + research_md + "\n" + script_md
    nums = [n for n in re.findall(r"\d[\d,.]*", title) if n.replace(",", "") not in corpus.replace(",", "")]
    add("title_numbers_true", not nums, "every number in the title is in the script/research",
        f"title numbers not found in script or research: {nums}", "spam")
    content = [w for w in tw if len(w) > 3 and w not in {"this", "that", "your", "more", "than", "what", "with", "really"}]
    found = [w for w in content if w in set(tu.words(corpus))]
    add("title_matches_video", not content or len(found) / len(content) >= 0.5,
        "title words are what the video covers", f"title words missing from the video: {sorted(set(content) - set(found))}",
        "spam", "warn")

    text_all = "\n".join([title, desc, " ".join(tags)])
    strong = _hits(text_all + "\n" + vo, P.get("strong_profanity", []))
    add("profanity_strong", not strong, "no strong profanity", f"strong profanity: {strong} (no ads)", "ads")
    moderate_meta = _hits(title + " " + " ".join(tags), P.get("moderate_profanity", []))
    add("profanity_title", not moderate_meta, "title/tags clean", f"profanity in title/tags: {moderate_meta} (limited ads)", "ads")
    sens = _hits(text_all + "\n" + vo, P.get("ad_sensitive_terms", []))
    add("ad_sensitive_terms", not sens, "no ad-sensitive topics detected",
        f"terms a human should check against advertiser-friendly guidelines: {sens}", "ads", "warn")

    add("description_length", 0 < len(desc) <= 5000, f"description {len(desc)} chars", f"description is {len(desc)} chars (1–5000)", "house")
    chs = tu.description_chapters(desc)
    secs = [sum(int(x) * 60 ** i for i, x in enumerate(reversed(t.split(":")))) for t, _ in chs]
    ok_ch = len(chs) >= 3 and secs[0] == 0 and all(b - a >= 10 for a, b in zip(secs, secs[1:]))
    meta_ch = [c.get("start") for c in meta.get("chapters", [])]
    add("chapters", ok_ch and (not meta_ch or meta_ch == [t for t, _ in chs]),
        f"{len(chs)} chapters from 0:00, each ≥ 10 s, same as metadata.chapters",
        "description needs ≥ 3 chapters starting 0:00, each ≥ 10 s, matching metadata.chapters", "house")
    research_urls = {u.rstrip(".,") for u in tu.URL.findall(research_md)}
    desc_urls = {u.rstrip(".,") for u in tu.URL.findall(desc)}
    add("sources_in_description", desc_urls & research_urls, f"{len(desc_urls & research_urls)} sources from research.md linked",
        "description links no source from research.md", "facts")
    stray = sorted(desc_urls - research_urls)
    add("description_links", not stray, "every link in the description comes from research.md",
        f"links not in research.md: {stray[:3]}", "spam", "warn")
    hashtags = re.findall(r"(?<!\w)#\w+", title + " " + desc)
    add("hashtags", len(hashtags) <= 5, f"{len(hashtags)} hashtags", f"{len(hashtags)} hashtags (keep ≤ 5; over 60 and YouTube ignores all)",
        "spam", "warn" if len(hashtags) <= 15 else "fail")
    add("tags_limit", len(",".join(tags)) <= 500, f"tags {len(','.join(tags))}/500 chars", "tags exceed 500 characters", "spam")
    blocked = _hits(" ".join(tags) + " " + title, P.get("blocked_tag_terms", []))
    add("tags_no_other_channels", not blocked, "no other creators' names in tags/title",
        f"other channels/creators named in tags or title: {blocked}", "spam")
    words_all = set(tu.words(corpus + " " + title + " " + desc))
    loose = [t for t in tags if not any(w in words_all for w in tu.words(t) if len(w) > 3)]
    add("tags_relevant", not loose, "tags describe the video", f"tags unrelated to the content: {loose}", "spam", "warn")
    add("made_for_kids", isinstance(meta.get("made_for_kids"), bool), "made-for-kids set explicitly", "set made_for_kids true/false", "house")
    add("privacy_private", meta.get("privacy_status", "private") == "private", "goes up private",
        "privacy_status must be private (published only via publishAt)", "house")
    pa = (_meta(v.state_path).get("publish_at") or meta.get("publish_at_ist"))
    if not pa:
        out.append(Check("publish_at", "fail", "no publish time", "house"))
    else:
        when = dt.datetime.fromisoformat(pa)
        add("publish_at", when > dt.datetime.now(IST), f"scheduled {when:%a %d %b %Y %H:%M} IST",
            f"publish time {pa} has passed; the upload stage will move it to the next free slot", "house", "warn")

    # ---- packaging files ----
    ideas = meta.get("thumbnail_ideas", [])
    long_text = [str(t.get("text")) for t in ideas if len(str(t.get("text", "")).split()) > 4]
    add("thumbnail_ideas", len({str(t.get("idea", "")).strip().lower() for t in ideas}) >= 3 and not long_text,
        "three different thumbnail ideas, ≤ 4 words each", f"too many words on a thumbnail: {long_text}" if long_text else
        "metadata.thumbnail_ideas needs 3 different ideas [{file, idea, text}]", "house", "warn")
    for n in ("thumb_a.png", "thumb_b.png", "thumb_c.png"):
        f = v.f(n)
        size = _image_size(f) if f.exists() else None
        ok = bool(size) and size[0] >= 1280 and abs(size[0] / size[1] - 16 / 9) < 0.02 and f.stat().st_size <= 2_000_000
        add(f"thumbnail_{n[6]}", ok, f"{n} {size[0]}×{size[1]}, {f.stat().st_size // 1024} KB" if ok else "",
            f"{n} must exist, be PNG/JPG, 16:9, ≥ 1280 wide and ≤ 2 MB (got {size})", "house")
    cues = tu.srt_cues(_read(v.f("captions.srt")))
    add("captions", len(cues) >= 10, f"{len(cues)} caption cues", "captions.srt missing or nearly empty", "house")
    vf = meta.get("video_file") or "final.mp4"
    add("final_video", v.f(vf).exists(), f"{vf} present", f"{vf} not in the video folder", "house")
    return out


def render(report: list[Check], v: Video) -> str:
    icon = {"pass": "✅", "warn": "⚠️", "fail": "❌"}
    fails = sum(c.level == "fail" for c in report)
    warns = sum(c.level == "warn" for c in report)
    now = dt.datetime.now(IST).strftime("%Y-%m-%d %H:%M IST")
    lines = [f"# Policy gate: {v.dir.name}", "",
             f"Checked {now}. **{'BLOCKED' if fails else 'PASSED'}**: {fails} failed, {warns} warnings. "
             "Rules and sources: channel/runner/POLICY.md.", "",
             "| | Check | Rule | Result |", "|---|---|---|---|"]
    order = {"fail": 0, "warn": 1, "pass": 2}
    for c in sorted(report, key=lambda c: order[c.level]):
        lines.append(f"| {icon[c.level]} | {c.id} | {c.rule} | {c.msg.replace('|', '/')} |")
    return "\n".join(lines) + "\n"
