#!/usr/bin/env bash
# Launches the FastAPI backend with the project venv activated, regardless
# of which directory you run this script from.
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" &>/dev/null && pwd)"
cd "$SCRIPT_DIR"

if [[ -f "myenv/bin/activate" ]]; then
  # shellcheck disable=SC1091
  source myenv/bin/activate
else
  echo "warning: myenv not found at $SCRIPT_DIR/myenv — using system python" >&2
fi

exec uvicorn main:app --reload --app-dir backend "$@"
