#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
set -a
source "$HOME/workspace/production-video/config/production.env"
set +a
exec "$P/python-venv/bin/python" render.py "$@"
