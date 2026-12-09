"""Chapter list timed from captions (Stage 7). Usage: chapters_from_srt.py VIDEO_DIR
Reads VIDEO_DIR/chapters.json ([{"anchor": "...", "title": "..."}], first one starts at 0:00) and
VIDEO_DIR/captions.srt; prints YouTube chapter lines and writes them into metadata.json "chapters".
A chapter starts at the caption whose text begins with its anchor (case-insensitive)."""
import json
import re
import sys
from pathlib import Path


def cues(srt: str):
    for block in re.split(r"\n\s*\n", srt.strip()):
        lines = block.splitlines()
        if len(lines) >= 3 and "-->" in lines[1]:
            h, m, s = lines[1].split(" --> ")[0].replace(",", ".").split(":")
            yield int(h) * 3600 + int(m) * 60 + float(s), " ".join(lines[2:])


def stamp(sec: float) -> str:
    sec = int(sec)
    return f"{sec // 3600}:{sec % 3600 // 60:02d}:{sec % 60:02d}" if sec >= 3600 else f"{sec // 60}:{sec % 60:02d}"


def main() -> None:
    vd = Path(sys.argv[1])
    spec = json.loads((vd / "chapters.json").read_text())
    caps = list(cues((vd / "captions.srt").read_text()))
    out = []
    for i, ch in enumerate(spec):
        if i == 0:
            t = 0.0
        else:
            hit = [a for a, text in caps if text.lower().startswith(ch["anchor"].lower())]
            if not hit:
                sys.exit(f"anchor not found in captions: {ch['anchor']!r}")
            t = hit[0]
        out.append({"start": stamp(t), "seconds": round(t, 2), "title": ch["title"]})
    for a, b in zip(out, out[1:]):
        if b["seconds"] - a["seconds"] < 10:
            sys.exit(f"chapter shorter than 10 s (YouTube minimum): {a['title']!r}")
    meta_path = vd / "metadata.json"
    meta = json.loads(meta_path.read_text()) if meta_path.exists() else {}
    meta["chapters"] = out
    meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n")
    print("\n".join(f"{c['start']} {c['title']}" for c in out))


if __name__ == "__main__":
    main()
