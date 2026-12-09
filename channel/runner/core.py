"""Runner plumbing: config, video folders, logging, lock, retries, shell commands."""
from __future__ import annotations

import csv
import datetime as dt
import json
import os
import shlex
import subprocess
import sys
import time
import uuid
from dataclasses import dataclass, field
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
CHANNEL = REPO / "channel"
IST = dt.timezone(dt.timedelta(hours=5, minutes=30))
WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


class Waiting(Exception):
    """The stage needs something from a person (an approval) or another producer. Not an error."""


class Blocked(Exception):
    """A gate failed (policy, validation). Needs a fix before the video can move on."""


class Permanent(Exception):
    """An error a retry will not fix."""


class QuotaExceeded(Permanent):
    """YouTube daily quota is spent; the upload is queued for the next quota day."""


# ------------------------------------------------------------------ config

def load_env(path: Path) -> dict[str, str]:
    env: dict[str, str] = {}
    if path.exists():
        for line in path.read_text().splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    env.update({k: v for k, v in os.environ.items() if k in env or k.startswith(("OMNIROUTE_", "LLM_", "YAA_"))})
    return env


@dataclass
class Config:
    data: dict
    env: dict

    @classmethod
    def load(cls) -> "Config":
        return cls(json.loads((CHANNEL / "config" / "runner.json").read_text()),
                   load_env(CHANNEL / "config" / ".env"))

    def __getitem__(self, key):
        return self.data[key]

    def get(self, key, default=None):
        return self.data.get(key, default)


# ----------------------------------------------------------------- logging

class Log:
    def __init__(self, logs_dir: Path, dry_run: bool = False):
        self.dir = logs_dir
        self.dir.mkdir(parents=True, exist_ok=True)
        self.dry = dry_run

    def _write(self, name: str, line: str) -> None:
        with open(self.dir / name, "a", encoding="utf-8") as fh:
            fh.write(line + "\n")

    def event(self, vid: str, stage: str, state: str, msg: str = "") -> None:
        now = dt.datetime.now(IST).strftime("%Y-%m-%d %H:%M:%S IST")
        line = f"{now}  {vid:<5} {stage:<17} {state:<8} {msg}".rstrip()
        print(line, flush=True)
        if not self.dry:
            self._write("runner.log", line)
            if state in ("failed", "blocked"):
                self._write("errors.log", line)


class RunLock:
    """One runner at a time; a lock left by a dead process is taken over."""

    def __init__(self, path: Path):
        self.path = path

    def __enter__(self):
        if self.path.exists():
            try:
                pid = int(self.path.read_text().strip() or 0)
                os.kill(pid, 0)
                sys.exit(f"another runner is active (pid {pid}); remove {self.path} if that is wrong")
            except (ValueError, ProcessLookupError, PermissionError):
                pass
        self.path.write_text(str(os.getpid()))
        return self

    def __exit__(self, *exc):
        self.path.unlink(missing_ok=True)


def retry(fn, attempts: int, backoff: float, on_retry=None):
    for i in range(1, attempts + 1):
        try:
            return fn()
        except (Waiting, Blocked, Permanent):
            raise
        except Exception as exc:  # noqa: BLE001 - every other failure is worth another try
            if i == attempts:
                raise
            if on_retry:
                on_retry(i, exc)
            time.sleep(backoff * 2 ** (i - 1))


def work_dir(cfg: "Config", key: str) -> Path:
    """A folder from runner.json (relative to the repo root) that must stay inside the project folder
    (the repo's parent, "YT Automation" on the Mac): Claude may only use its own folder there."""
    root = REPO.parent.resolve()
    path = (REPO / cfg[key]).resolve()
    if path != root and root not in path.parents:
        raise SystemExit(f"{key} {path} is outside {root}; keep it inside the project folder")
    path.mkdir(parents=True, exist_ok=True)
    return path


def workspace_env(cfg: "Config") -> dict:
    """Environment for child commands: temp files and tool caches (npm, uv, pip, Remotion's temp) go to
    cache_dir inside the project folder instead of the home folder or /tmp."""
    cache = work_dir(cfg, "cache_dir")
    tmp = cache / "tmp"
    tmp.mkdir(exist_ok=True)
    env = dict(os.environ)
    env.update({"TMPDIR": str(tmp), "TMP": str(tmp), "TEMP": str(tmp), "XDG_CACHE_HOME": str(cache),
                "npm_config_cache": str(cache / "npm"), "UV_CACHE_DIR": str(cache / "uv"),
                "PIP_CACHE_DIR": str(cache / "pip")})
    return env


def run_commands(templates: list[str], values: dict, log_file: Path, env: dict | None = None) -> None:
    """Run shell command templates in order; values are shell-quoted (paths may contain spaces)."""
    quoted = {k: shlex.quote(str(v)) for k, v in values.items()}
    for tpl in templates:
        cmd = tpl.format(**quoted)
        with open(log_file, "a", encoding="utf-8") as out:
            out.write(f"\n$ {cmd}\n")
            out.flush()
            proc = subprocess.run(cmd, shell=True, stdout=out, stderr=subprocess.STDOUT, cwd=REPO, env=env)
        if proc.returncode != 0:
            raise RuntimeError(f"command failed ({proc.returncode}): {tpl.split()[0]}… see {log_file.name}")


# ------------------------------------------------------------------ topics

def read_topics(path: Path) -> tuple[list[str], list[dict]]:
    with open(path, newline="", encoding="utf-8") as fh:
        reader = csv.DictReader(fh)
        return list(reader.fieldnames or []), list(reader)


def set_topic_status(path: Path, topic_id: str, status: str) -> None:
    fields, rows = read_topics(path)
    for r in rows:
        if r.get("id") == topic_id:
            r["status"] = status
    tmp = path.with_suffix(".tmp")
    with open(tmp, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    tmp.replace(path)


# ------------------------------------------------------------------ videos

@dataclass
class Video:
    id: str
    dir: Path
    topic: dict = field(default_factory=dict)

    def f(self, name: str) -> Path:
        return self.dir / name

    def has(self, *names: str) -> bool:
        return all(self.f(n).exists() and self.f(n).stat().st_size > 0 for n in names)

    @property
    def state_path(self) -> Path:
        return self.f("topic.json")

    def load_state(self) -> dict:
        return json.loads(self.state_path.read_text()) if self.state_path.exists() else {}

    def save_state(self, state: dict) -> None:
        self.state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n")

    @property
    def mpt_task_id(self) -> str:
        return str(uuid.uuid5(uuid.NAMESPACE_URL, f"channel/{self.dir.name}"))


def find_video_dir(videos: Path, topic_id: str) -> Path | None:
    hits = sorted(p for p in videos.glob(f"*_{topic_id}-*") if p.is_dir())
    return hits[0] if hits else None


def taken_dates(videos: Path) -> set[dt.date]:
    out = set()
    for p in videos.iterdir():
        try:
            out.add(dt.date.fromisoformat(p.name[:10]))
        except ValueError:
            continue
        state = p / "topic.json"
        if state.exists():
            pa = json.loads(state.read_text()).get("publish_at")
            if pa:
                out.add(dt.datetime.fromisoformat(pa).date())
    return out


def next_slot(cfg: Config, taken: set[dt.date], today: dt.date | None = None,
              earliest: dt.datetime | None = None) -> dt.datetime:
    s = cfg["schedule"]
    hh, mm = (int(x) for x in s["time"].split(":"))
    days = {WEEKDAYS.index(d) for d in s["days"]}
    today = today or dt.datetime.now(IST).date()
    d = today + dt.timedelta(days=s["min_lead_days"])
    while True:
        slot = dt.datetime(d.year, d.month, d.day, hh, mm, tzinfo=IST)
        if d.weekday() in days and d not in taken and (earliest is None or slot >= earliest):
            return slot
        d += dt.timedelta(days=1)
