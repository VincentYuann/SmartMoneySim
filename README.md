# TradeSync

Local Master-to-Follower trade copier and risk cockpit for Tradovate accounts (including prop-firm-hosted logins). Uses headless Playwright login, encrypted local storage, and WebSockets.

![TradeSync Cockpit](docs/cockpit-demo.png)

## Quick start

### Run from the terminal (Windows, macOS, Linux)

```bash
npm start
```

1. Open `http://localhost:5173`.
2. Go to **Connections → Add Connection**.
3. Click the **Tradovate** logo, enter your username and password, and click **Sign In**.
4. Switch to **Cockpit**.

Sign-in runs in the background through headless Playwright without a browser popup or VNC window.

### Run with `start.bat` (Windows)

Double-click `start.bat` in the project folder. It installs missing dependencies, starts the backend and UI, and opens `http://localhost:5173`.

## Project layout

| Path | Role | Runtime | Privacy |
|---|---|---|---|
| `client/`, `index.html`, `public/` | React and Vite UI (built to `dist/client/`) | Browser | Public-safe |
| `src/` | Node.js API, WebSockets, trade copier, and headless Playwright auth | Local PC or private VM | Keep running server private |
| `data/` | SQLite database, encrypted `.token.json` and `.credentials.json`, browser session | Local disk or Docker volume | Private (gitignored) |
| `credentials.key` | AES-256-GCM key for credentials and tokens | Outside repo or separate volume | Private |
| `Dockerfile`, `docker-compose.yml` | Container build and runtime configuration | GitHub Actions and VM | Public-safe |

## Safety and reliability

- **Tagged orders:** Copies carry `clOrdId` and `text` tags persisted in SQLite so restarts reconcile leftover orders.
- **Bounded SQLite storage:** Startup loads the last 14 days of `copier_order_map` rows and prunes mapping and audit rows older than 30 days.
- **Orphan TP/SL guard:** Child orders whose parent entry fails on a follower are skipped immediately.
- **Flat-account failsafe:** Stray follower positions close automatically if the master account goes flat.
- **No accidental flips:** Closing orders are capped to the follower's open size.
- **No blind retries:** Timed-out orders are marked uncertain and reconciled by tag instead of resent.
- **Consistent rounding:** Fractional multipliers (for example, `0.25x` on 1 lot) skip consistently across Market, Limit, and Stop orders.
- **Broker-driven limits:** Warnings use Tradovate's `userAccountPositionLimit` and `userAccountRiskParameter` values rather than hardcoded limits.
- **Single-instance lock:** A native OS warning blocks a second copy on the same PC.
- **Encrypted local storage:** `data/.credentials.json` and `data/.token.json` use AES-256-GCM with the key stored outside OneDrive (`%LOCALAPPDATA%\tradesync\credentials.key` on Windows, `~/.config/tradesync/credentials.key` on Linux and Docker).
- **Clear alerts:** Tradovate rejections and warnings appear in **Cockpit** and optional desktop notifications.
- **Offline tests:** Automated tests use a mock broker instead of live accounts. Always verify open positions directly in Tradovate after disconnects.

## Deployment

GitHub Actions handles checks, image builds, and VM updates:

- **Pull requests (`.github/workflows/ci.yml`):** Runs `npm run typecheck`, `npm test`, and `npm run build` on non-docs changes, canceling older runs when you push a newer commit.
- **Pushes to `main` (`.github/workflows/docker-publish.yml`):** Skips docs-only edits (`*.md`, `docs/**`, `.agents/**`, `.impeccable/**`). For code changes, it runs in three steps:
  1. **Verify:** Runs `npm run typecheck`, `npm test`, and `npm run build`. Any failure stops the release before an image is built.
  2. **Build and publish:** Builds the 2-stage [Dockerfile](Dockerfile) natively on an ARM64 runner (`ubuntu-24.04-arm`, no QEMU emulation) and pushes `ghcr.io/vincentyuann/prop-firm-trade-syncer:latest`.
  3. **Deploy:** Joins the tailnet temporarily as `tag:ci` via `tailscale/github-action@v4`, connects to `tradesync-vm` over Tailscale SSH (restricted by ACL to user `ubuntu` on TCP port `22`), runs `docker compose pull tradesync && docker compose up -d --remove-orphans tradesync && docker image prune -f`, and disconnects.

The VM only needs `docker-compose.yml` and `.env` in `~/tradovate-syncer` — Docker pulls the compiled image from `ghcr.io` and keeps `data/` and `credentials.key` in persistent named volumes. Back-to-back pushes queue safely so deploys never overlap.

## Development commands

- `npm run typecheck` — Check server and client TypeScript types
- `npm test` — Run unit tests (`vitest`)
- `npm run build` — Run typechecks and build the Vite client bundle

## Optional: Tradovate API spec

`openapi.json` is gitignored so Tradovate's specification is not redistributed. To enable local schema lookups for [`.agents/skills/tradovate-api/SKILL.md`](.agents/skills/tradovate-api/SKILL.md), download it from `https://api.tradovate.com/` under **Org Admin Tradovate API** and save it to `.agents/skills/tradovate-api/references/openapi.json`.

## Further reading

- [ARCHITECTURE.md](ARCHITECTURE.md) — Syncer guarantees, risk rules, and security constraints
- [docs/open-source-research.md](docs/open-source-research.md) — Notes comparing public Tradovate copiers
