"""Narration → voice.mp3 + captions.srt with Edge TTS, one request per paragraph (a single long request tends to fail).

  python channel/tools/record_voice.py <video folder> [--voice en-US-AndrewMultilingualNeural] [--gap 0.35]

Reads narration.txt. Caption lines are split exactly as scripts/cues.py splits them and timed from the voice's own word
timings, so `cues.py from-srt` and every scene anchor line up. Needs edge-tts and ffmpeg.
"""
from __future__ import annotations

import argparse
import asyncio
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "motion" / "scripts"))
from cues import _split  # noqa: E402

RATE = 24000


def plain(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


async def record(text: str, voice: str, out: Path) -> list[tuple[float, float, str]]:
    import edge_tts
    for attempt in range(4):
        words, audio = [], b""
        try:
            async for m in edge_tts.Communicate(text, voice, boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY")).stream():
                if m["type"] == "audio":
                    audio += m["data"]
                elif m["type"] == "WordBoundary":
                    words.append((m["offset"] / 1e7, (m["offset"] + m["duration"]) / 1e7, m["text"]))
            if audio and words:
                out.write_bytes(audio)
                return words
        except Exception as exc:  # the service drops requests now and then
            print(f"  retry {attempt + 1}: {exc}", file=sys.stderr)
        await asyncio.sleep(3 * (attempt + 1))
    raise SystemExit(f"Edge TTS failed for: {text[:60]}")


def lines_of(text: str, words: list[tuple[float, float, str]]) -> list[tuple[float, float, str]]:
    """Time each caption line by walking through the spoken words' letters."""
    letters = [(a, b) for a, b, w in words for _ in plain(w)]
    spoken, out, pos = "".join(plain(w) for _, _, w in words), [], 0
    for line in _split(text):
        n = len(plain(line))
        if spoken[pos:pos + n] != plain(line):
            raise SystemExit(f"caption line and voice differ: {line!r} vs {spoken[pos:pos + n]!r}")
        out.append((letters[pos][0], letters[pos + n - 1][1], line))
        pos += n
    return out


def stamp(t: float) -> str:
    ms = round(t * 1000)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


async def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("folder", type=Path)
    ap.add_argument("--voice", default="en-US-AndrewMultilingualNeural")
    ap.add_argument("--gap", type=float, default=0.35)
    a = ap.parse_args()
    paras = [p.strip() for p in (a.folder / "narration.txt").read_text(encoding="utf-8").split("\n") if p.strip()]
    pcm, cues = bytearray(), []
    with tempfile.TemporaryDirectory() as d:
        for i, p in enumerate(paras):
            f = Path(d) / f"{i:03d}.mp3"
            words = await record(p, a.voice, f)
            raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(RATE), "-f", "s16le", "-"],
                                 capture_output=True, check=True).stdout
            start = len(pcm) / 2 / RATE
            cues += [(start + x, start + y, t) for x, y, t in lines_of(p, words)]
            pcm += raw[: int((words[-1][1] + 0.12) * RATE) * 2] + bytes(int(a.gap * RATE) * 2)  # same gap after each paragraph
            print(f"{i + 1}/{len(paras)}  {start:6.1f} s  {p[:60]}")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-b:a", "128k",
                    str(a.folder / "voice.mp3")], input=bytes(pcm), check=True)
    (a.folder / "captions.srt").write_text("\n\n".join(f"{i + 1}\n{stamp(x)} --> {stamp(y)}\n{t}" for i, (x, y, t) in enumerate(cues)) + "\n", encoding="utf-8")
    print(f"{cues[-1][1]:.1f} s, {len(cues)} caption lines")


if __name__ == "__main__":
    asyncio.run(main())
