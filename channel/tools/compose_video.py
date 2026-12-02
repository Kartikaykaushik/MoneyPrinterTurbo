#!/usr/bin/env python3
"""Compose a video from a voiceover and a scene list, without stock-video APIs.

Each scene in <video_dir>/scenes.json is a still image (an original chart or card,
or a free-licence photo fetched from Openverse) shown from the moment its anchor
phrase is spoken until the next scene starts. Stills get a slow zoom or pan.

Inputs in the video folder:
  narration.txt   exact voiceover text
  scenes.json     {"scenes": [{"anchor": str, "type": "chart"|"card"|"photo",
                                 "file": str (chart/card) | "query": str (photo)}]}
  voice.mp3       voiceover (or --audio)
  captions.srt    captions with real timings (or --captions)

Outputs in the video folder:
  final.mp4             1920x1080, 30 fps, H.264 + AAC
  scene_timings.json    start/end of every scene (used for chapters and review)
  assets_licenses.md    source and licence of every visual and the voice
  photos/               fetched photos + their metadata (cached for re-runs)
  review/contact_sheet.jpg  one frame per scene, for a quick visual check

Photos come only from Openverse with licences CC0, Public Domain Mark or CC BY,
so every one can be used commercially and modified, with attribution for CC BY.

Usage:
  python channel/tools/compose_video.py channel/videos/<folder>
  python channel/tools/compose_video.py <folder> --preview   # fast 960x540 test
  python channel/tools/compose_video.py <folder> --offline   # placeholder photos
"""
from __future__ import annotations

import argparse
import json
import math
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path

OPENVERSE = "https://api.openverse.org/v1/images/"
ALLOWED_LICENSES = "cc0,pdm,by"
USER_AGENT = "channel-compose/1.0 (video explainer; contact via repository)"
W, H, FPS = 1920, 1080, 30


# ---------- helpers ----------

def ffmpeg_bin() -> str:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg  # bundled with MoneyPrinterTurbo

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:  # pragma: no cover
        sys.exit("ffmpeg not found (install it or `pip install imageio-ffmpeg`).")


FFMPEG = None


def run(args: list[str]) -> None:
    proc = subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", *args],
                          capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg failed: {' '.join(args[:6])}…\n{proc.stderr[-2000:]}")


def media_duration(path: Path) -> float:
    proc = subprocess.run([FFMPEG, "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    m = re.search(r"Duration: (\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr)
    if not m:
        raise RuntimeError(f"could not read duration of {path}")
    h, mnt, s = m.groups()
    return int(h) * 3600 + int(mnt) * 60 + float(s)


def norm(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", text.lower())


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:60]


# ---------- timing ----------

def parse_srt(path: Path) -> list[tuple[float, float, str]]:
    def ts(t: str) -> float:
        h, m, rest = t.replace(",", ".").split(":")
        return int(h) * 3600 + int(m) * 60 + float(rest)

    cues = []
    for block in re.split(r"\n\s*\n", path.read_text(encoding="utf-8-sig").strip()):
        lines = [l for l in block.splitlines() if l.strip()]
        for i, line in enumerate(lines):
            if "-->" in line:
                a, b = [x.strip() for x in line.split("-->")]
                cues.append((ts(a), ts(b.split()[0]), " ".join(lines[i + 1:])))
                break
    return cues


def anchor_times(scenes, cues, narration: str, duration: float) -> list[tuple[float, str]]:
    """Start time of each scene's anchor: caption-based, else proportional estimate."""
    stream, owner = "", []
    for idx, (_, _, text) in enumerate(cues):
        n = norm(text)
        stream += n
        owner += [idx] * len(n)
    narr_norm = norm(narration)
    out, search_from = [], 0
    for sc in scenes:
        a = norm(sc["anchor"])
        pos = stream.find(a, search_from)
        if pos >= 0:
            out.append((cues[owner[pos]][0], "captions"))
            search_from = pos + len(a)
            continue
        p = narr_norm.find(a)
        if p < 0:
            raise SystemExit(f"anchor not in narration.txt: {sc['anchor']!r}")
        out.append((duration * p / max(1, len(narr_norm)), "estimated"))
    out[0] = (0.0, out[0][1])  # first scene always opens the video
    for i in range(1, len(out)):  # keep order monotonic
        if out[i][0] <= out[i - 1][0] + 0.5:
            out[i] = (out[i - 1][0] + 0.5, out[i][1] + "+nudged")
    return out


# ---------- photos ----------

def fetch_photo(query: str, dest_dir: Path, used: set[str], offline: bool, photo_id: str | None = None) -> dict:
    dest_dir.mkdir(parents=True, exist_ok=True)
    meta_path = dest_dir / f"{slug(query)}.json"
    if meta_path.exists():
        meta = json.loads(meta_path.read_text())
        meta["file"] = str(dest_dir / Path(meta["file"]).name)  # survives moving the project folder
        if Path(meta["file"]).exists() and photo_id in (None, meta.get("id")):
            used.add(meta.get("id", ""))
            return meta
    if offline:
        return {"placeholder": True, "query": query}
    params = urllib.parse.urlencode({
        "q": query, "license": ALLOWED_LICENSES, "mature": "false",
        "aspect_ratio": "wide", "size": "large", "page_size": 20,
    })
    # a reviewed photo can be pinned with "photo_id" in scenes.json
    url = f"{OPENVERSE}{urllib.parse.quote(photo_id)}/" if photo_id else f"{OPENVERSE}?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                data = json.load(r)
                results = [data] if photo_id else data.get("results", [])
            break
        except Exception as e:  # network or rate limit: back off
            if attempt == 2:
                print(f"  ! Openverse search failed for {query!r}: {e}")
                return {"placeholder": True, "query": query}
            time.sleep(3 * (attempt + 1))
    for res in results:
        if res.get("license") not in ALLOWED_LICENSES.split(","):
            continue
        if res.get("id") in used or (res.get("width") or 0) < 1280:
            continue
        ext = Path(urllib.parse.urlparse(res["url"]).path).suffix.lower()
        if ext not in (".jpg", ".jpeg", ".png", ".webp"):
            ext = ".jpg"
        target = dest_dir / f"{slug(query)}{ext}"
        try:
            img_req = urllib.request.Request(res["url"], headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(img_req, timeout=60) as r, open(target, "wb") as fh:
                fh.write(r.read())
        except Exception as e:
            print(f"  ! download failed for {query!r} ({res.get('source')}): {e}")
            target.unlink(missing_ok=True)
            continue
        meta = {
            "file": str(target), "id": res.get("id"), "query": query,
            "title": res.get("title") or "Untitled", "creator": res.get("creator") or "Unknown",
            "license": res.get("license"), "license_version": res.get("license_version"),
            "license_url": res.get("license_url"), "source_page": res.get("foreign_landing_url"),
            "provider": res.get("source") or res.get("provider"),
        }
        meta_path.write_text(json.dumps(meta, indent=2))
        used.add(res.get("id"))
        return meta
    print(f"  ! no usable photo for {query!r}")
    return {"placeholder": True, "query": query}


# ---------- frames ----------

def prepare_still(src: Path | None, out: Path, w: int, h: int, label: str = "") -> None:
    from PIL import Image, ImageDraw, ImageFont, ImageOps

    if src is None:  # placeholder
        img = Image.new("RGB", (w, h), (32, 36, 45))
        d = ImageDraw.Draw(img)
        try:
            font = ImageFont.truetype("Arial.ttf", h // 18)
        except Exception:
            font = ImageFont.load_default()
        d.text((w // 12, h // 2), f"[photo: {label}]", fill=(154, 160, 171), font=font)
    else:
        img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        img = ImageOps.fit(img, (w, h), method=Image.LANCZOS, centering=(0.5, 0.45))
    # 2x supersampling keeps the zoom smooth
    img.resize((w * 2, h * 2), Image.LANCZOS).save(out)


MOVES = [  # (zoom expression end, x expr, y expr) — varied per photo scene
    ("in", "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"),
    ("in", "0", "ih/2-(ih/zoom/2)"),
    ("out", "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)"),
    ("in", "iw-(iw/zoom)", "ih/2-(ih/zoom/2)"),
]


def build_group(sc: dict) -> str | None:
    """Build-up steps of one card share a group: k05_gst_tickets_r1.png, k05_gst_tickets.png."""
    return re.sub(r"_r\d+$", "", Path(sc["file"]).stem) if sc.get("file") else None


def render_scene(still: Path, seconds: float, kind: str, idx: int, out: Path, w: int, h: int, fps: int,
                 joins_prev: bool = False, joins_next: bool = False) -> None:
    frames = max(1, round(seconds * fps))
    amount = 0.10 if kind == "photo" else 0.03  # charts and cards barely move: text stays readable
    direction, x, y = MOVES[idx % len(MOVES)] if kind == "photo" else ("in", "iw/2-(iw/zoom/2)", "ih/2-(ih/zoom/2)")
    z = f"1+{amount}*on/{frames}" if direction == "in" else f"{1 + amount}-{amount}*on/{frames}"
    if joins_prev or joins_next:  # build-up steps: same framing, no blink between them
        z = "1"
    fade = min(6, frames // 4)
    fades = ([] if joins_prev else [f"fade=t=in:st=0:n={fade}"]) + (
        [] if joins_next else [f"fade=t=out:s={max(0, frames - fade)}:n={fade}"])
    vf = (f"zoompan=z='{z}':x='{x}':y='{y}':d={frames}:s={w}x{h}:fps={fps},"
          + "".join(f"{f}," for f in fades) + "format=yuv420p")
    run(["-i", str(still), "-vf", vf, "-frames:v", str(frames), "-r", str(fps),
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", str(out)])


# ---------- main ----------

def main() -> None:
    global FFMPEG
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video_dir", type=Path)
    ap.add_argument("--audio", type=Path)
    ap.add_argument("--captions", type=Path)
    ap.add_argument("--out", type=Path)
    ap.add_argument("--preview", action="store_true", help="960x540 at 15 fps, for a quick test")
    ap.add_argument("--offline", action="store_true", help="use placeholders instead of fetching photos")
    args = ap.parse_args()
    FFMPEG = ffmpeg_bin()

    vd = args.video_dir.resolve()
    audio = (args.audio or vd / "voice.mp3").resolve()
    captions = (args.captions or vd / "captions.srt").resolve()
    out = (args.out or vd / ("preview.mp4" if args.preview else "final.mp4")).resolve()
    w, h, fps = (960, 540, 15) if args.preview else (W, H, FPS)

    narration = (vd / "narration.txt").read_text(encoding="utf-8")
    scenes = json.loads((vd / "scenes.json").read_text(encoding="utf-8"))["scenes"]
    duration = media_duration(audio)
    cues = parse_srt(captions) if captions.exists() else []
    starts = anchor_times(scenes, cues, narration, duration)
    end_pad = 1.0

    timings, used_ids, licences = [], set(), []
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        clips = []
        for i, sc in enumerate(scenes):
            start = starts[i][0]
            end = starts[i + 1][0] if i + 1 < len(scenes) else duration + end_pad
            # frame-accurate: rounding from absolute times cannot drift across scenes
            seconds = (round(end * fps) - round(start * fps)) / fps
            if sc["type"] == "photo":
                meta = fetch_photo(sc["query"], vd / "photos", used_ids, args.offline, sc.get("photo_id"))
                src = None if meta.get("placeholder") else Path(meta["file"])
                if src is not None:
                    licences.append(meta)
            else:
                src, meta = vd / sc["file"], {}
                if not src.exists():
                    raise SystemExit(f"missing scene file: {src}")
            still = tmp / f"s{i:03d}.png"
            prepare_still(src, still, w, h, sc.get("query", ""))
            clip = tmp / f"c{i:03d}.mp4"
            grp = build_group(sc)
            prev_grp = build_group(scenes[i - 1]) if i else None
            next_grp = build_group(scenes[i + 1]) if i + 1 < len(scenes) else None
            render_scene(still, seconds, sc["type"], i, clip, w, h, fps,
                         grp is not None and grp == prev_grp, grp is not None and grp == next_grp)
            clips.append(clip)
            timings.append({"scene": i + 1, "type": sc["type"], "start": round(start, 2), "end": round(end, 2),
                            "anchor": sc["anchor"], "timing": starts[i][1],
                            "visual": sc.get("file") or (meta.get("file") if meta and not meta.get("placeholder") else f"PLACEHOLDER: {sc.get('query')}")})
            print(f"  scene {i + 1:02d}/{len(scenes)} {sc['type']:5s} {start:7.2f}s +{seconds:5.2f}s ({starts[i][1]})")

        listing = tmp / "clips.txt"
        listing.write_text("".join(f"file '{c}'\n" for c in clips))
        silent = tmp / "video.mp4"
        run(["-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", str(silent)])
        run(["-i", str(silent), "-i", str(audio), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
             "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)])

        # contact sheet: one frame per scene, 6 per row
        review = vd / "review"
        review.mkdir(exist_ok=True)
        cols = 6
        rows = math.ceil(len(timings) / cols)
        mids = [(t["start"] + t["end"]) / 2 for t in timings]
        frames = []
        for i, t in enumerate(mids):
            f = tmp / f"m{i:03d}.png"
            run(["-ss", f"{t:.2f}", "-i", str(out), "-frames:v", "1", "-vf", "scale=320:-1", str(f)])
            frames.append(f)
        inputs = sum([["-i", str(f)] for f in frames], [])
        pad = cols * rows - len(frames)
        filt = "".join(f"[{i}:v]" for i in range(len(frames)))
        if pad:
            inputs += ["-f", "lavfi", "-i", f"color=c=black:s=320x180:d=1"]
            filt += "".join(f"[{len(frames)}:v]" for _ in range(pad))
        filt += f"xstack=inputs={cols * rows}:layout=" + "|".join(
            f"{(k % cols) * 320}_{(k // cols) * 180}" for k in range(cols * rows))
        run([*inputs, "-filter_complex", filt, "-frames:v", "1", str(review / "contact_sheet.jpg")])

    (vd / "scene_timings.json").write_text(json.dumps(timings, indent=2))
    write_licences(vd, scenes, licences)
    est = sum(1 for t in timings if t["timing"] != "captions")
    print(f"done: {out} ({media_duration(out):.1f}s); {len(timings)} scenes, {est} timed by estimate")


def write_licences(vd: Path, scenes, photos: list[dict]) -> None:
    lines = ["# Asset sources and licences", "",
             f"Generated by `channel/tools/compose_video.py`. Photos are cropped and animated (zoom/pan).", "",
             "## Photos (Openverse; CC0, Public Domain Mark or CC BY only)", ""]
    if not photos:
        lines.append("- none")
    for p in photos:
        lic = f"{(p.get('license') or '').upper()} {p.get('license_version') or ''}".strip()
        lines.append(f"- **{p['title']}** by {p['creator']}, {lic} ({p.get('license_url')}). "
                     f"Source: {p.get('source_page')} (via {p.get('provider')}). Query: \"{p['query']}\"")
    lines += ["", "## Charts and cards", "",
              "- Original graphics made for this video (`charts/`, `cards/`); data sources are printed on each one and listed in research.md.",
              "", "## Voice and music", "",
              "- Narration: synthetic voice, Microsoft Edge TTS `en-US-AndrewMultilingualNeural` (via MoneyPrinterTurbo).",
              "- Music: none."]
    (vd / "assets_licenses.md").write_text("\n".join(lines) + "\n")


if __name__ == "__main__":
    main()
