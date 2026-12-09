"""Re-time a video's chapters from its captions by hand (the runner does this itself once after the voice step).

  python channel/tools/rebuild_chapters.py channel/videos/<folder>

Reads chapters.json ([{"anchor", "title"}]) and captions.srt and rewrites metadata.json's `chapters` and the
description's Chapters block. Changes nothing if an anchor is missing or a chapter is shorter than 10 s.
Run it before `approve metadata`: changing metadata.json after approval makes the runner ask again."""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from runner import textutil as tu  # noqa: E402

d = Path(sys.argv[1])
meta = tu.retime_metadata(json.loads((d / "metadata.json").read_text()), json.loads((d / "chapters.json").read_text()),
                          tu.srt_cues((d / "captions.srt").read_text()))
(d / "metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n")
print("\n".join(f"{c['start']} {c['title']}" for c in meta["chapters"]))
