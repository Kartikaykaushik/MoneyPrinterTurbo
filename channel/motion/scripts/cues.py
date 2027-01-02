"""Caption cues for a video's Remotion composition (src/<ID>/cues.json).

  python channel/motion/scripts/cues.py from-srt <captions.srt> <cues.json>
      Real timings, from the voice render's captions. The runner runs this before every render.
  python channel/motion/scripts/cues.py estimate <narration.txt> <cues.json> [--wpm 150]
      Stand-in timings before the voice exists: lines split like MoneyPrinterTurbo splits subtitles,
      timed by length. Lets scenes be built and previewed silently; every phrase that `at()` looks up
      must still exist in the real captions, or the build fails and names it.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]


def _t(s: str) -> float:
    h, m, rest = s.strip().split(":")
    sec, ms = rest.split(",")
    return int(h) * 3600 + int(m) * 60 + int(sec) + int(ms) / 1000


def from_srt(srt: str) -> list[dict]:
    cues = []
    for block in re.split(r"\n\s*\n", srt.strip()):
        lines = [l for l in block.strip().splitlines() if l.strip()]
        if len(lines) < 3 or "-->" not in lines[1]:
            continue
        a, b = lines[1].split("-->")
        cues.append({"start": round(_t(a), 3), "end": round(_t(b), 3), "text": " ".join(lines[2:]).strip()})
    if not cues:
        raise SystemExit("no cues in the .srt")
    return cues


def _split(text: str) -> list[str]:
    # a full stop after a number ends the sentence too ("about 420. Nothing …"); both splitters below would miss it
    return [piece for sentence in re.split(r"(?<=\d)[.]\s+(?=[A-Z])", text) for piece in _split_sentence(sentence)]


def _split_sentence(text: str) -> list[str]:
    try:  # the exact splitter MPT uses for its subtitles
        sys.path.insert(0, str(REPO))
        from app.utils.utils import split_string_by_punctuations  # type: ignore
        return [re.sub(r"[.,!?;:\"“”]+$", "", s).strip() for s in split_string_by_punctuations(text)]
    except Exception:
        parts = re.split(r"(?<!\d)[.,!?;:](?!\d)", text)
        return [p.strip(" \"“”") for p in parts if p.strip(" \"“”")]


def estimate(text: str, wpm: float) -> list[dict]:
    per_char = 60 / (wpm * 5.6)  # ~5.6 characters per spoken word incl. space
    t, cues = 0.1, []
    for para in [p for p in text.split("\n") if p.strip()]:
        for line in _split(para):
            if not line:
                continue
            d = max(0.6, len(line) * per_char)
            cues.append({"start": round(t, 3), "end": round(t + d, 3), "text": line})
            t += d + 0.4
        t += 0.5
    return cues


def main(argv: list[str]) -> None:
    if len(argv) < 3 or argv[0] not in ("from-srt", "estimate"):
        raise SystemExit(__doc__)
    src, out = Path(argv[1]), Path(argv[2])
    if argv[0] == "from-srt":
        cues = from_srt(src.read_text(encoding="utf-8"))
    else:
        wpm = float(argv[argv.index("--wpm") + 1]) if "--wpm" in argv else 150.0
        cues = estimate(src.read_text(encoding="utf-8"), wpm)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(cues, indent=0, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{len(cues)} cues, {cues[-1]['end']:.1f} s → {out}")


if __name__ == "__main__":
    main(sys.argv[1:])
