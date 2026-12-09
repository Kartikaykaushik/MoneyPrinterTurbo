#!/bin/sh
# Start the pipeline runner with every temp file and tool cache inside the project folder
# (YT Automation/_cache), since Claude may only use its own folder on the Mac. Usage: channel/run.sh [run.py args]
set -e
REPO="$(cd "$(dirname "$0")/.." && pwd)"
CACHE="$(dirname "$REPO")/_cache"
mkdir -p "$CACHE/tmp"
export TMPDIR="$CACHE/tmp" XDG_CACHE_HOME="$CACHE" UV_CACHE_DIR="$CACHE/uv" npm_config_cache="$CACHE/npm" PIP_CACHE_DIR="$CACHE/pip"
cd "$REPO"
exec uv run python channel/run.py "$@"
