#!/usr/bin/env bash
set -euo pipefail

export DISPLAY="${DISPLAY:-:99}"
NOVNC_PORT="${NOVNC_PORT:-6080}"
VNC_ENABLED="${ENABLE_NOVNC:-true}"

pids=()
cleanup() {
  for pid in "${pids[@]:-}"; do
    kill "$pid" 2>/dev/null || true
  done
  wait 2>/dev/null || true
}
trap cleanup TERM INT EXIT

if [ "$VNC_ENABLED" = "true" ]; then
  rm -f /tmp/.X99-lock /tmp/.X11-unix/X99
  Xvfb "$DISPLAY" -screen 0 1280x800x24 -nolisten tcp -ac &
  pids+=($!)

  # Wait briefly for virtual display socket
  for _ in $(seq 1 20); do
    [ -S /tmp/.X11-unix/X99 ] && break
    sleep 0.1
  done

  # VNC server stays strictly localhost-only inside the container
  x11vnc -display "$DISPLAY" -localhost -rfbport 5900 -nopw -forever -shared -quiet &
  pids+=($!)

  # noVNC web proxy (bound on host to Tailscale IP only via docker-compose)
  websockify --web=/usr/share/novnc/ "$NOVNC_PORT" 127.0.0.1:5900 >/dev/null 2>&1 &
  pids+=($!)

  echo "[entrypoint] noVNC ready on port ${NOVNC_PORT} (open /vnc.html via Tailscale)"
fi

# Remove stale PID lock left behind after a container recreate/restart
rm -f "${DATA_DIR:-/app/data}/.tradesync.lock"

npx tsx src/ui-server.ts &
APP_PID=$!
pids+=("$APP_PID")
wait "$APP_PID"
