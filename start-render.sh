#!/usr/bin/env bash
set -euo pipefail

cd /srv/back_end
/opt/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 &
api_pid=$!

cd /srv/front_end
./node_modules/.bin/next start --hostname 0.0.0.0 --port "${PORT:-10000}" &
web_pid=$!

trap 'kill "$api_pid" "$web_pid" 2>/dev/null || true' EXIT TERM INT
wait -n "$api_pid" "$web_pid"
