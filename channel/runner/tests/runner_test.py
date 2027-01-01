"""End-to-end test of channel/run.py with fake MPT, Remotion, OmniRoute and youtube-automation-agent.

Run: python -m pytest channel/runner/tests -q   (or: python channel/runner/tests/runner_test.py)
Builds a throwaway repo tree in a temp dir, so the real channel/ folder is never touched."""
from __future__ import annotations

import json
import shutil
import struct
import subprocess
import sys
import tempfile
import threading
import unittest
import zlib
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

SRC = Path(__file__).resolve().parents[2]  # channel/

RESEARCH = """# Research: Why a steel bucket costs 300 rupees

## Claims

| ID | Claim | Source | Date | Notes |
|---|---|---|---|---|
| C1 | A 10-litre steel bucket sells for 300 rupees in Delhi markets. | [Market survey](https://example.org/survey) | 2026 | |
| C2 | Steel is about 40 percent of the bucket's cost. | [Steel price index](https://example.org/steel) | 2026 | |
| C3 | Labour is 15 percent of the cost. | Same survey | 2026 | |
| C4 | Transport adds 20 rupees per bucket. | [Freight note](https://example.org/freight) | 2026 | |
| C5 | Retail margin is about 25 percent, so roughly 75 rupees. | **derived** from C1 | 2026 | our calculation |

## Not used (couldn't verify)

| C9 | A bucket factory makes 1 million a day. | | | |
"""

SENTENCES = [
    "A shiny steel bucket costs 300 rupees in Delhi markets. [C1]",
    "So where does that money actually go when you buy one? [C1]",
    "Start with the metal itself, rolled from big coils of sheet. [C2]",
    "Steel makes up about 40 percent of what the bucket costs. [C2]",
    "Then come the people who press, weld and polish it by hand. [C3]",
    "Their labour adds 15 percent on top of the metal and power. [C3]",
    "Next, trucks carry buckets from the factory to the city shops. [C4]",
    "That trip adds about 20 rupees to every single bucket sold. [C4]",
    "Finally the shop keeps a margin to pay rent and staff wages. [C5]",
    "By our calculation that is roughly 75 rupees of the 300 rupees. [C5]",
    "So the bucket is mostly metal, hands, a truck and a shopkeeper.",
    "Next time you see one, you will know who got paid for it.",
]


INTRO = "In this video we follow your money from the steel mill to the shop counter, one stop at a time."
PROMO = ("Quick break from Tik! If you like finding out why everyday things cost what they do, subscribe, "
         "and check our other videos on the channel.")


def make_script(intro: bool = True, promo: bool = True) -> str:
    parts = ["# Script: Why a steel bucket costs 300 rupees", ""]
    titles = ["Hook", "The metal", "The people", "The truck", "The shop", "Wrap up"]
    blocks = [(t, " ".join(SENTENCES[2 * i:2 * i + 2])) for i, t in enumerate(titles)]
    if promo:
        blocks.insert(2, ("Tik's break", PROMO))
    if intro:
        blocks.insert(1, ("Intro", INTRO))
    for i, (title, vo) in enumerate(blocks):
        parts += [f"## {i}. {title} (0:00–0:30)", "", "**VO:**", vo, "", "- **ON-SCREEN:** card", ""]
    return "\n".join(parts)


def png(w: int, h: int, seed: int) -> bytes:
    raw = b"".join(b"\x00" + bytes(((x * seed + y) % 256) for x in range(w)) for y in range(h))
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 0, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


class Fake(BaseHTTPRequestHandler):
    calls: list = []

    def log_message(self, *a):
        pass

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])) or b"{}")
        Fake.calls.append((self.path, body, dict(self.headers)))
        if self.path.endswith("/chat/completions"):
            system = body["messages"][0]["content"]
            if system.startswith("You write scripts"):
                content = make_script()
            else:
                content = "```json\n" + json.dumps({
                    "title": "Why a Steel Bucket Costs 300 Rupees",
                    "title_alternatives": ["Where your bucket money goes"],
                    "summary": "A steel bucket costs 300 rupees. We follow the money from metal to shop.",
                    "sources": [{"title": "Market survey", "url": "https://example.org/survey"},
                                {"title": "Made up", "url": "https://example.org/not-in-research"}],
                    "tags": ["steel bucket price", "where money goes", "economics"],
                    "hashtags": ["economics"],
                    "chapters": [{"anchor": "A shiny steel bucket", "title": "The 300 rupee bucket"},
                                 {"anchor": "Then come the people", "title": "The people"},
                                 {"anchor": "Finally the shop", "title": "The shop"}],
                }) + "\n```"
            out = {"choices": [{"message": {"content": content}}]}
        elif self.path == "/api/content/import":
            out = {"success": True, "result": {"productionId": "prod_import_t900"}}
        elif self.path.endswith("/approve"):
            out = {"success": True, "result": {"id": "sched_1", "status": "scheduled"}}
        else:
            self.send_response(404)
            self.end_headers()
            return
        data = json.dumps(out).encode()
        self.send_response(201 if self.path.endswith("import") else 200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


FAKE_VOICE = r'''
import sys, pathlib, re
task, text = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]).read_text()
task.mkdir(parents=True, exist_ok=True)
(task / "audio.mp3").write_bytes(b"ID3fake")
lines = [s.strip() for s in re.split(r"(?<=[.?!])\s+", text) if s.strip()]
def ts(t): return f"00:{int(t)//60:02d}:{int(t)%60:02d},000"
(task / "subtitle.srt").write_text("\n\n".join(f"{i+1}\n{ts(i*18)} --> {ts(i*18+17)}\n{l}" for i, l in enumerate(lines)))
'''


class RunnerE2E(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        ch = self.tmp / "channel"
        shutil.copytree(SRC / "runner", ch / "runner", ignore=shutil.ignore_patterns("tests", "__pycache__"))
        shutil.copy(SRC / "run.py", ch / "run.py")
        shutil.copytree(SRC / "config" / "prompts", ch / "config" / "prompts")
        (ch / "logs").mkdir()
        (ch / "backlog").mkdir()
        (ch / "backlog" / "topics.csv").write_text(
            "queue_order,id,title_idea,format,angle,status\n"
            "1,T002,Popcorn,Priced,old,approved\n"
            '2,T900,"Why a steel bucket costs ₹300",Priced,follow the money,backlog\n')
        vids = ch / "videos"
        (vids / "2026-12-11_T002-popcorn").mkdir(parents=True)
        (vids / "2026-12-11_T002-popcorn" / "script.md").write_text(
            "# Script\n\n## 0. Hook\n\n**VO:**\nPopcorn costs more than the ticket at the cinema. [C1]\n")
        motion = ch / "motion" / "src"
        motion.mkdir(parents=True)
        (motion / "Root.tsx").write_text('<Composition id="T900Full" /><Composition id="T900ThumbA" />'
                                         '<Composition id="T900ThumbB" />')
        (self.tmp / "fake_voice.py").write_text(FAKE_VOICE)
        (self.tmp / "thumb_a.png").write_bytes(png(1280, 720, 3))
        (self.tmp / "thumb_b.png").write_bytes(png(1280, 720, 7))
        (self.tmp / "thumb_c.png").write_bytes(png(1280, 720, 11))
        cfg = json.loads((SRC / "config" / "runner.json").read_text())
        cfg["retries"] = {"attempts": 2, "backoff_seconds": 0}
        py = sys.executable
        cfg["commands"]["voice"] = [f"{py} {{repo}}/fake_voice.py {{repo}}/channel/.mpt/storage/tasks/{{mpt_task_id}} {{narration_file}}"]
        cfg["commands"]["visuals"] = ["printf 'fakevideo' > {video_dir}/final.mp4",
                                      'printf "%s" "$TMPDIR" > {repo}/tmpdir_seen.txt']
        cfg["bin_dir"], cfg["cache_dir"] = "_bin", "_cache"  # inside the temp tree
        cfg["commands"]["thumbnails"] = ["cp {repo}/thumb_a.png {repo}/thumb_b.png {repo}/thumb_c.png {video_dir}/"]
        (ch / "config" / "runner.json").write_text(json.dumps(cfg))
        self.srv = HTTPServer(("127.0.0.1", 0), Fake)
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        port = self.srv.server_address[1]
        (ch / "config" / ".env").write_text(
            f"OMNIROUTE_BASE_URL=http://127.0.0.1:{port}/v1\nOMNIROUTE_API_KEY_QUALITY=test\n"
            f"LLM_COMBO_QUALITY=yt-quality\nYAA_BASE_URL=http://127.0.0.1:{port}\nYAA_API_KEY=k\n")
        self.ch = ch
        Fake.calls = []

    def tearDown(self):
        self.srv.shutdown()
        self.srv.server_close()
        shutil.rmtree(self.tmp)

    def run_cli(self, *args) -> str:
        p = subprocess.run([sys.executable, str(self.ch / "run.py"), *args], capture_output=True, text=True,
                           env={"PATH": "/usr/bin:/bin", "HOME": str(self.tmp)})
        self.assertEqual(p.returncode, 0, p.stdout + p.stderr)
        return p.stdout

    def video(self) -> Path:
        return next((self.ch / "videos").glob("*_T900-*"))

    def test_full_flow(self):
        out = self.run_cli("--next", "2")
        self.assertIn("research.md", out)  # waits for research; T002 is excluded
        self.assertNotIn("T002 ", out)
        v = self.video()
        (v / "research.md").write_text(RESEARCH)

        out = self.run_cli()
        self.assertIn("drafted with yt-quality", out)
        self.assertIn("approve script.md", out)
        n_llm = sum(c[0].endswith("chat/completions") for c in Fake.calls)
        self.run_cli()  # idempotent: no second draft, still waiting
        self.assertEqual(sum(c[0].endswith("chat/completions") for c in Fake.calls), n_llm)

        self.run_cli("approve", "script", "T900")
        out = self.run_cli()
        for f in ("voice.mp3", "captions.srt", "final.mp4", "thumb_a.png", "metadata.json", "assets_licenses.md"):
            self.assertTrue((v / f).exists(), f)
        self.assertIn("approve title + thumbnail", out)
        meta = json.loads((v / "metadata.json").read_text())
        self.assertEqual(meta["privacy_status"], "private")
        self.assertIn("0:00 The 300 rupee bucket", meta["description"])
        self.assertNotIn("not-in-research", meta["description"])  # only research.md sources survive

        # editing the script after approval makes the approval stale
        s = (v / "script.md").read_text()
        (v / "script.md").write_text(s + "\n")
        self.assertIn("changed since it was approved", self.run_cli())
        (v / "script.md").write_text(s)

        self.run_cli("approve", "metadata", "T900")
        out = self.run_cli()
        self.assertIn("scheduled private", out, out)
        report = (v / "policy_report.md").read_text()
        self.assertIn("PASSED", report)
        imp = next(b for p, b, _ in Fake.calls if p == "/api/content/import")
        self.assertTrue(imp["folder"].endswith("/upload"))
        appr = next(b for p, b, _ in Fake.calls if p.endswith("/approve"))
        self.assertEqual(appr["privacyStatus"], "private")
        self.assertIn("+05:30", appr["publishTime"])
        self.assertIn("T900,", (self.ch / "backlog" / "topics.csv").read_text().split("T900")[0] + "T900,")
        self.assertIn("scheduled", (self.ch / "backlog" / "topics.csv").read_text().splitlines()[2])
        # cleanup moved the staging folder and narration to the bin, kept the deliverables
        self.assertFalse((v / "upload").exists())
        self.assertFalse((v / "narration.txt").exists())
        self.assertTrue((v / "final.mp4").exists() and (v / "research.md").exists())
        self.assertTrue((self.ch / "logs" / "bin_manifest.csv").exists())
        self.assertTrue(any((self.tmp / "_bin").iterdir()))  # no ~/.Trash in the test HOME → project bin
        self.assertEqual((self.tmp / "tmpdir_seen.txt").read_text(), str((self.tmp / "_cache" / "tmp").resolve()))
        self.assertIn("nothing to do", self.run_cli())

    def test_policy_gate_blocks(self):
        self.run_cli()
        v = self.video()
        (v / "research.md").write_text(RESEARCH)
        self.run_cli()
        self.run_cli("approve", "script", "T900")
        self.run_cli()
        meta = json.loads((v / "metadata.json").read_text())
        meta["title"] = "This F*cking Bucket Costs 999 Rupees and Nobody Will Tell You Why Ever"
        meta["tags"].append("economics explained")
        meta["contains_synthetic_media"] = None
        (v / "metadata.json").write_text(json.dumps(meta))
        self.run_cli("approve", "metadata", "T900")
        out = self.run_cli()
        self.assertIn("blocked", out)
        report = (v / "policy_report.md").read_text()
        for cid in ("title_length", "title_numbers_true", "tags_no_other_channels", "disclosure_set"):
            self.assertRegex(report, rf"❌ \| {cid} ")
        self.assertFalse(any(p == "/api/content/import" for p, _, _ in Fake.calls))
        self.assertIn("blocked", (self.ch / "logs" / "errors.log").read_text())


class GateCase(unittest.TestCase):
    def report(self, script: str) -> dict:
        sys.path.insert(0, str(SRC))
        from runner import policy
        from runner.core import Config, Video
        with tempfile.TemporaryDirectory() as d:
            vd = Path(d) / "2026-12-15_T900-x"
            vd.mkdir()
            (vd / "script.md").write_text(script)
            (vd / "research.md").write_text(RESEARCH)
            cfg = Config(json.loads((SRC / "config" / "runner.json").read_text()), {})
            return {c.id: c.level for c in policy.check(cfg, Video("T900", vd, {}), Path(d))}


class StructureRule(GateCase):
    """kk's rule (2026-12-09): intro after the hook, Tik's subscribe break between the first quarter and halfway."""

    def test_passes_with_intro_and_break(self):
        r = self.report(make_script())
        self.assertEqual((r["intro"], r["tik_promo"], r["tik_promo_videos"]), ("pass", "pass", "pass"))

    def test_missing_intro_or_break_fails(self):
        self.assertEqual(self.report(make_script(intro=False))["intro"], "fail")
        self.assertEqual(self.report(make_script(promo=False))["tik_promo"], "fail")

    def test_break_too_late_fails(self):
        late = make_script(promo=False).replace("## 6. Wrap up", "## 6. Tik's break (0:00–0:30)\n\n**VO:**\n"
                                                + PROMO + "\n\n## 7. Wrap up")
        self.assertEqual(self.report(late)["tik_promo"], "fail")


class ViralityRule(GateCase):
    """kk's rule (2027-01-01): under 5 minutes, a strong hook. See channel/config/virality.md."""

    def test_short_script_passes(self):
        r = self.report(make_script())
        self.assertEqual((r["script_length"], r["hook_length"], r["hook_opener"]), ("pass",) * 3)

    def test_long_script_fails(self):
        long = make_script() + "\n\n## 9. More (0:00)\n\n**VO:**\n" + "another plain word here " * 220
        self.assertEqual(self.report(long)["script_length"], "fail")

    def test_weak_opener_and_slow_first_line_fail(self):
        hook = make_script().split("**VO:**\n", 1)
        self.assertEqual(self.report(hook[0] + "**VO:**\nIn this video, we look at a bucket. " + hook[1])["hook_opener"], "fail")
        slow = "A bucket like the one that you can buy in any shop near your home costs quite a lot. "
        self.assertEqual(self.report(hook[0] + "**VO:**\n" + slow + hook[1])["hook_first_line"], "fail")
        self.assertNotEqual(self.report(hook[0] + "**VO:**\nHistory has a bucket. " + hook[1])["hook_opener"], "fail")

    def test_dated_wording_warns(self):
        self.assertEqual(self.report(make_script().replace("**VO:**\n", "**VO:**\nLast year it fell. ", 1))["dated_wording"], "warn")


if __name__ == "__main__":
    unittest.main()
