# TradeSync — Tradovate Trade Copier

Local Master → Follower trade copier and risk cockpit for Tradovate accounts (including prop-firm-hosted Tradovate logins) using browser-captured session tokens and WebSockets.

![TradeSync Cockpit](docs/cockpit-demo.png)

## Quick Start

### Universal (Windows / macOS / Linux)
```bash
npm start
```
Then open `http://localhost:5173`, go to **Connections → Add Connection**, click the **Tradovate** logo, enter your username and password, and switch to **Cockpit**. Sign-in runs silently in the background via headless Playwright (no browser popout or VNC needed).

### Windows Double-Click Launcher
Double-click **`start.bat`** *(Windows only)* in the project folder. It installs dependencies if needed, starts the backend + UI, and opens `http://localhost:5173`.

## Windows Launcher

- **`start.bat`** *(Windows)* — One-click launcher that installs missing dependencies, starts the app, and opens `http://localhost:5173`. (Does not affect macOS or Linux users.)

## Safety & Reliability
- **Tagged orders:** Copies are tagged (`clOrdId`/`text`) and persisted in SQLite so restarts clean up leftover orders.
- **Orphan TP/SL guard:** Child orders whose parent entry failed on a follower are skipped immediately.
- **Flat-account failsafe:** Closes stray follower positions if the main account goes flat while a follower stays open.
- **No accidental flips:** Closing orders are capped to the follower's actual open size.
- **No blind retries:** Timed-out orders are marked uncertain and reconciled by tag instead of resent.
- **Consistent rounding:** Small multipliers (e.g., `0.25x` on 1 lot) skip consistently across Market and Limit/Stop orders.
- **Broker-driven limits:** Warns using Tradovate's real account limits (`userAccountPositionLimit` / `userAccountRiskParameter`) — nothing hardcoded.
- **Single-instance lock:** Blocks a second copy on the same PC with a native OS warning pop-up.
- **Encrypted local storage:** Both `data/.credentials.json` and `data/.token.json` use AES-256-GCM with the machine-local key stored outside OneDrive (`%LOCALAPPDATA%\tradesync\credentials.key` on Windows, `~/.config/tradesync/credentials.key` on Linux/Docker).
- **Clear alerts:** Tradovate rejections and warnings show in Cockpit and via optional desktop notifications.
- **Offline tests:** Unit tests run against a mock broker (never real accounts); always verify positions directly in Tradovate after disconnects.

## Where Everything Lives (Plain English)

| Path | What it is | Where it runs | Privacy |
|---|---|---|---|
| `client/`, `index.html`, `public/` | React + Vite web UI (compiled to `dist/client/`) | Your browser | Code is public-safe (no secrets) |
| `src/` | Node.js API, WebSockets, trade copier, and headless Playwright login | Your PC or private VM | Server stays private (Tailscale) |
| `data/` | SQLite DB, encrypted `.token.json` & `.credentials.json`, browser session | Local disk / Docker volume | **Strictly private** (gitignored) |
| `credentials.key` | Encryption key for saved credentials and tokens | Outside repo / separate Docker volume | **Strictly private** |
| `Dockerfile`, `docker-compose.yml` | Container build and runtime config | GitHub Actions / VM | Public-safe (no VM info or secrets) |

## How Automatic Deployment Works (Plain English)

Every time you push to `main`:
1. **Verify (tests first):** GitHub Actions runs `typecheck`, `npm test`, and `npm run build`. If anything fails, deployment stops right there and your VM stays untouched.
2. **Build lean Docker image:** A 2-stage [Dockerfile](Dockerfile) builds the Vite frontend (`dist/client`) and compiles the Node backend (`dist/server`), then discards all dev tools (Vite, TypeScript, Vitest, `tsx`) so the production image stays small and fast. The image is published to GitHub Container Registry (`ghcr.io/vincentyuann/prop-firm-trade-syncer:latest`).
3. **Instant private deploy:** Using **`tailscale/github-action@v4`**, GitHub temporarily joins your private Tailnet as an ephemeral node (`tag:ci`), connects to `tradesync-vm` over **Tailscale SSH** (restricted by ACL to user `ubuntu` on port `22` only — no open public ports and no SSH private key stored in GitHub), runs `docker compose pull tradesync && docker compose up -d tradesync`, and disconnects. Your saved data and encryption key stay safe in persistent Docker volumes across every update.

## Dev & Test Commands
- `npm test` — Run unit tests (`vitest`)
- `npm run build` — Typecheck and build client bundle
- `npm run typecheck` — Run TypeScript checks

## Tradovate API Spec (Optional for AI Agents / Contributors)
`openapi.json` is gitignored so we don't redistribute Tradovate's spec. To enable local schema lookups for [`.agents/skills/tradovate-api/SKILL.md`](.agents/skills/tradovate-api/SKILL.md), open `https://api.tradovate.com/`, click **Download** under *Org Admin Tradovate API*, and save the file to `.agents/skills/tradovate-api/references/openapi.json`.

See [ARCHITECTURE.md](ARCHITECTURE.md) for non-obvious syncer, risk, and security rules, and [docs/open-source-research.md](docs/open-source-research.md) for notes comparing public Tradovate copiers.
