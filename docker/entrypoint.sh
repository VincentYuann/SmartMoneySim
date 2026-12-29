#!/usr/bin/env bash
set -euo pipefail

# Remove stale PID lock left behind after a container recreate/restart
rm -f "${DATA_DIR:-/app/data}/.tradesync.lock"

exec node dist/server/ui-server.js
