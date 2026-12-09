#!/usr/bin/env python3
"""One-command channel pipeline: stages 2–8 for the next N topics in channel/backlog/topics.csv.

  python channel/run.py                      # next 3 topics (default), all stages that can run
  python channel/run.py --next 5             # next 5 topics
  python channel/run.py --topic T003 T007    # these topics only
  python channel/run.py --dry-run            # show what would run; writes nothing
  python channel/run.py status               # where every topic stands
  python channel/run.py approve script T003  # human checkpoint: approve script.md as it is now
  python channel/run.py approve metadata T003  # human checkpoint: approve title + thumbnails
  python channel/run.py check T003           # run the policy gate only

Idempotent: a stage whose outputs exist (and whose inputs haven't changed) is skipped. A stage that needs a person
(approval) or a producer that isn't automated (research, scene design) stops that video and moves on to the next.
Logs: channel/logs/runner.log (every event), errors.log (failures), runner_status.md (latest summary).
"""
from __future__ import annotations

import argparse
import datetime as dt
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from runner import policy, stages  # noqa: E402
from runner.core import (CHANNEL, IST, Blocked, Config, Log, Permanent, RunLock, Waiting,  # noqa: E402
                         read_topics, retry)

LOGS = CHANNEL / "logs"


def pick(cfg: Config, n: int, ids: list[str] | None) -> list[dict]:
    _, rows = read_topics(stages.TOPICS)
    if ids:
        by = {r["id"]: r for r in rows}
        unknown = [i for i in ids if i not in by]
        if unknown:
            sys.exit(f"not in topics.csv: {', '.join(unknown)}")
        return [by[i] for i in ids]
    live = [r for r in rows if r.get("status", "").strip().lower() not in cfg["done_statuses"]
            and r["id"] not in cfg["exclude_ids"]]
    live.sort(key=lambda r: (int(r["queue_order"]) if r.get("queue_order", "").strip().isdigit() else 10**6))
    return live[:n]


def run_video(ctx: stages.Ctx, row: dict) -> tuple[str, str, str]:
    """Run one video's stages in order until one waits, blocks or fails. Returns (stage, state, note)."""
    v = stages.plan(ctx, row)
    r = ctx.cfg["retries"]
    for name, fn in stages.STAGES:
        try:
            note = retry(lambda: fn(ctx, v), r["attempts"], r["backoff_seconds"],
                         on_retry=lambda i, e: ctx.log.event(v.id, name, "retry", f"attempt {i} failed: {e}"))
        except Waiting as w:
            ctx.log.event(v.id, name, "waiting", str(w))
            return name, "waiting", str(w)
        except Blocked as b:
            ctx.log.event(v.id, name, "blocked", str(b))
            return name, "blocked", str(b)
        except (Permanent, Exception) as e:  # noqa: BLE001 - log every failure and go on to the next video
            ctx.log.event(v.id, name, "failed", f"{type(e).__name__}: {e}")
            return name, "failed", str(e)
        ctx.log.event(v.id, name, "skip" if note == "skip" else "done", "" if note == "skip" else note)
    return "done", "scheduled", "scheduled private with publishAt"


def write_status(results: list[tuple[dict, tuple[str, str, str]]], dry: bool) -> None:
    now = dt.datetime.now(IST).strftime("%Y-%m-%d %H:%M IST")
    lines = [f"# Runner status ({now}{', dry run' if dry else ''})", "",
             "| Topic | Title | Stopped at | State | Needs |", "|---|---|---|---|---|"]
    for row, (stage, state, note) in results:
        lines.append(f"| {row['id']} | {row['title_idea']} | {stage} | {state} | {note.replace('|', '/')} |")
    text = "\n".join(lines) + "\n"
    print("\n" + text)
    if not dry:
        (LOGS / "runner_status.md").write_text(text)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("command", nargs="*", help="(empty) | status | approve script|metadata ID | check ID")
    ap.add_argument("--next", type=int, default=3, help="how many topics to work on (default 3)")
    ap.add_argument("--topic", nargs="+", help="topic ids instead of the next N")
    ap.add_argument("--dry-run", action="store_true", help="show what would happen; write nothing")
    ap.add_argument("--by", default="kk", help="name recorded in approval markers")
    a = ap.parse_args()
    cfg = Config.load()
    cmd = a.command

    if cmd[:1] == ["approve"]:
        if len(cmd) != 3 or cmd[1] not in ("script", "metadata"):
            sys.exit("usage: run.py approve script|metadata ID")
        v = stages.plan(stages.Ctx(cfg, Log(LOGS, True), True), pick(cfg, 0, [cmd[2]])[0])
        if not v.dir.exists():
            sys.exit(f"{cmd[2]} has no video folder yet")
        stages.approve(v, cmd[1], a.by)
        Log(LOGS).event(v.id, f"approve {cmd[1]}", "done", f"by {a.by}")
        return

    if cmd[:1] == ["check"]:
        if len(cmd) != 2:
            sys.exit("usage: run.py check ID")
        v = stages.plan(stages.Ctx(cfg, Log(LOGS, True), True), pick(cfg, 0, [cmd[1]])[0])
        report = policy.check(cfg, v, stages.VIDEOS)
        print(policy.render(report, v))
        sys.exit(1 if any(c.level == "fail" for c in report) else 0)

    dry = a.dry_run or cmd[:1] == ["status"]
    rows = pick(cfg, 10**6 if cmd[:1] == ["status"] else a.next, a.topic)
    if not rows:
        print("nothing to do: no topics left in the backlog")
        return
    log = Log(LOGS, dry)
    ctx = stages.Ctx(cfg, log, dry)
    if dry:
        results = [(r, run_video(ctx, r)) for r in rows]
    else:
        with RunLock(LOGS / ".runner.lock"):
            results = [(r, run_video(ctx, r)) for r in rows]
    write_status(results, dry)


if __name__ == "__main__":
    main()
