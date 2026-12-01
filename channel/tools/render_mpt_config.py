"""Build MoneyPrinterTurbo's config.toml from channel/config/.env.

MPT reads most credentials from ``$MPT_HOME/config.toml`` rather than the
environment. This bridge keeps secrets in the git-ignored ``.env`` file and
writes them into a git-ignored config under ``MPT_HOME`` (default
``channel/.mpt``). It also forces the channel's guardrail settings: Upload-Post
cross-posting stays off, because YouTube publishing must always be scheduled
through the project's own uploader.

Usage (from the repo root):
    uv run python channel/tools/render_mpt_config.py [--env channel/config/.env]

Values are never printed. Existing settings in config.toml (for example from the
WebUI) are preserved; only the keys below are overwritten when set in .env.
"""

from __future__ import annotations

import argparse
import os
import re
import sys
import tempfile
from pathlib import Path

import toml

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_ENV = REPO_ROOT / "channel" / "config" / ".env"
TEMPLATE = REPO_ROOT / "config.example.toml"

# Settings that must hold regardless of .env or WebUI edits.
FORCED_APP_SETTINGS = {
    "upload_post_enabled": False,
    "upload_post_auto_upload": False,
    "upload_post_platforms": [],
    "upload_post_youtube_privacy_status": "private",
}

LIST_KEYS = {
    "PEXELS_API_KEYS": ("app", "pexels_api_keys"),
    "PIXABAY_API_KEYS": ("app", "pixabay_api_keys"),
    "COVERR_API_KEYS": ("app", "coverr_api_keys"),
}

STRING_KEYS = {
    "SONILO_API_KEY": ("app", "sonilo_api_key"),
    "ELEVENLABS_API_KEY": ("elevenlabs", "api_key"),
    "AZURE_SPEECH_KEY": ("azure", "speech_key"),
    "AZURE_SPEECH_REGION": ("azure", "speech_region"),
}

_LINE = re.compile(r"^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$")


def read_env_file(path: Path) -> dict[str, str]:
    """Parse KEY=VALUE lines; supports quotes and full-line comments."""
    values: dict[str, str] = {}
    for raw in path.read_text(encoding="utf-8").splitlines():
        if not raw.strip() or raw.lstrip().startswith("#"):
            continue
        match = _LINE.match(raw)
        if not match:
            raise SystemExit(f"{path}: cannot parse a line starting with {raw[:12]!r}")
        key, value = match.groups()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        values[key] = value
    return values


def resolve_home(env: dict[str, str]) -> Path:
    home = os.environ.get("MPT_HOME") or env.get("MPT_HOME") or "channel/.mpt"
    path = Path(home).expanduser()
    return path if path.is_absolute() else REPO_ROOT / path


def build_config(base: dict, env: dict[str, str]) -> tuple[dict, list[str]]:
    """Return the updated config and the list of config keys that were set."""
    template = toml.load(TEMPLATE)
    changed: list[str] = []

    def put(section: str, key: str, value) -> None:
        base.setdefault(section, {})[key] = value
        changed.append(f"{section}.{key}")

    provider = env.get("MPT_LLM_PROVIDER", "").strip()
    if provider:
        app_template = template.get("app", {})
        if not any(key.startswith(f"{provider}_") for key in app_template):
            raise SystemExit(
                f"MPT_LLM_PROVIDER={provider!r} matches no provider settings in "
                "config.example.toml; check app/models/llm_provider.py for valid ids"
            )
        put("app", "llm_provider", provider)
        # When MPT talks to the OmniRoute gateway, reuse its key instead of
        # asking for the same secret twice in .env.
        if (
            not env.get("MPT_LLM_API_KEY", "").strip()
            and env.get("OMNIROUTE_API_KEY_CHEAP", "").strip()
            and env.get("MPT_LLM_BASE_URL", "").strip().rstrip("/")
            == env.get("OMNIROUTE_BASE_URL", "").strip().rstrip("/")
        ):
            env = {**env, "MPT_LLM_API_KEY": env["OMNIROUTE_API_KEY_CHEAP"]}
        for env_name, suffix in (
            ("MPT_LLM_API_KEY", "api_key"),
            ("MPT_LLM_MODEL_NAME", "model_name"),
            ("MPT_LLM_BASE_URL", "base_url"),
        ):
            value = env.get(env_name, "").strip()
            if not value:
                continue
            key = f"{provider}_{suffix}"
            if key not in app_template:
                raise SystemExit(
                    f"{env_name} is set, but provider {provider!r} has no "
                    f"'{key}' setting in config.example.toml"
                )
            put("app", key, value)

    for env_name, (section, key) in LIST_KEYS.items():
        items = [v.strip() for v in env.get(env_name, "").split(",") if v.strip()]
        if items:
            put(section, key, items)

    for env_name, (section, key) in STRING_KEYS.items():
        value = env.get(env_name, "").strip()
        if value:
            put(section, key, value)

    for key, value in FORCED_APP_SETTINGS.items():
        base.setdefault("app", {})[key] = value
    return base, changed


def write_private(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    fd, tmp = tempfile.mkstemp(prefix=".config-", suffix=".toml", dir=path.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            toml.dump(data, handle)
        os.chmod(tmp, 0o600)
        os.replace(tmp, path)
    except BaseException:
        Path(tmp).unlink(missing_ok=True)
        raise


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--env", type=Path, default=DEFAULT_ENV)
    args = parser.parse_args(argv)

    if not args.env.is_file():
        print(f"missing {args.env}; copy channel/config/.env.example first", file=sys.stderr)
        return 2

    env = read_env_file(args.env)
    home = resolve_home(env)
    target = home / "config.toml"
    base = toml.load(target) if target.is_file() else toml.load(TEMPLATE)
    config, changed = build_config(base, env)
    write_private(target, config)

    print(f"wrote {target.relative_to(REPO_ROOT) if target.is_relative_to(REPO_ROOT) else target}")
    print("set: " + (", ".join(changed) if changed else "(no credentials in .env)"))
    print("forced: upload_post disabled, YouTube privacy private")
    print(f"run MPT with: MPT_HOME={home} uv run python cli.py ...")
    return 0


if __name__ == "__main__":
    sys.exit(main())
