# Architecture & Product Decisions — Kot!

This ledger tracks two classes of decisions:
1. **Accepted Architecture Decisions (`ADR-*`):** Locked baseline choices from the Master Blueprint.
2. **Proposed Defaults (`PD-*`):** Concrete engineering & gameplay defaults seeded during `DOC-00` that **require explicit human confirmation** (`Proposed` -> `Accepted`) before dependent implementation chunks begin.

---

## 1. Proposed Defaults Requiring Human Sign-Off (`PD-*`)

| ID | Title | Status | Dependent Chunks | Proposed Specification |
| :--- | :--- | :---: | :--- | :--- |
| `PD-01` | Host Room Settings | `Accepted` | `FND-02`, `FND-03`, `ENG-01`, `ENG-03`, `UI-01` | Host configures four room settings in Waiting Room: **Target Score** (`5 / 10 / 15 / 20`, default `10`), **Rare Items** toggle (default `ON`), **Teacher Difficulty** (`Chill / Normal / Strict`, default `Normal`), and **AI Bots** toggle (default `OFF`; when `ON`, auto-fills bot students up to `4` total seats if fewer than 4 humans are present). |
| `PD-02` | Round End Popup Duration | `Accepted` | `FND-02`, `ENG-01`, `ENG-02`, `UI-03` | At `ROUND_END`, the server holds the Round End Summary Popup for **`5.0s`** (`autoAdvanceAtMs`) before starting the next round's `WRITING` window, or advances immediately when the Host clicks **Next Round** (`round:next`). |
| `PD-03` | Disconnect & Host Migration | `Accepted` | `FND-02`, `ENG-01`, `ENG-02`, `UI-01` | Disconnected players get a **`30s` (`30,000ms`) reconnect grace period** via `sessionToken` (seat and score are held while any active charge is canceled). If they do not reconnect within `30s` (or on explicit `room:leave`), their bench seat is freed, Host is promoted to the earliest-joined remaining human if needed, and if fewer than `2` active participants (humans + enabled bots, with at least `1` human) remain, the active match ends cleanly and returns to Waiting Lobby (`WAITING`). |
| `PD-04` | Clock Sync & Latency Grace | `Accepted` | `FND-02`, `ENG-01`, `ENG-02`, `UI-02` | Server includes `serverNowMs` on join/snapshots and answers `clock:ping` acks for smooth client progress bars; server enforces a strict **`150ms` grace window** after `WATCHING` starts before penalizing players in `CHARGING` or `0.3s` `THROWING` follow-through, protecting 70–100ms Render Singapore connections. |
| `PD-05` | Audio Defaults | `Accepted` | `FND-03`, `AUD-01`, `UI-01`, `UI-02` | Procedural Web Audio API classroom SFX are **enabled by default** (unlocked automatically on first pointer/keyboard gesture) with zero external audio asset downloads, paired with a persistent mute toggle (`localStorage` key `kot_audio_muted`) accessible in both Lobby and In-Game HUD. |
| `PD-06` | Render Deployment | `Accepted` | `FND-01`, `ENG-02`, `REL-01` | Deploy as a **single Render Free Web Service** in the **Singapore** region (`Build Command`: `npm ci --include=dev && npm run build`; `Start Command`: `NODE_ENV=production node server/dist/index.js`), serving `client/dist` static assets, Socket.IO over the same origin/port, and `GET /health` returning `{ status: "ok", uptimeSec, rooms }`. |

---

## 2. Accepted Baseline Architecture Decisions (`ADR-*`)

### `ADR-01` — Single-Service Monorepo with npm Workspaces
- **Status:** `Accepted`
- **Context:** Separate frontend/backend hosts introduce CORS friction, split deploys, and WebSocket origin issues on free tiers.
- **Decision:** Use a single repository with npm workspaces (`shared`, `client`, `server`). In production, Express serves `client/dist` and upgrades Socket.IO connections on the same `PORT`.

### `ADR-02` — Authoritative Server State Machine with Pure Engine Separation
- **Status:** `Accepted`
- **Context:** "Red Light, Green Light" fairness breaks down if clients self-report catches or teacher timings.
- **Decision:** `server/src/engine/` implements a deterministic, pure TypeScript state machine (`WRITING -> TELEGRAPH -> FAKEOUT/WATCHING -> ROUND_END -> MATCH_END`) completely decoupled from Socket.IO, enabling fast deterministic Vitest unit tests.

### `ADR-03` — HTML5 Canvas 2D + Zustand `.getState()` Render Loop
- **Status:** `Accepted`
- **Context:** Articulated 2D rigs for up to 8 students + 1 teacher, flying projectiles, splats, and charge tremors must run at a steady 60fps even on mid-range phones without React reconciliation overhead.
- **Decision:** Render the classroom stage on a single DPR-aware `<canvas>` driven by `requestAnimationFrame` reading transient/authoritative state from Zustand via `.getState()`, while keeping Lobby, Tutorial, Modals, and HUD buttons in accessible React + Tailwind DOM overlays.

### `ADR-04` — Procedural Web Audio API Sound Engine
- **Status:** `Accepted`
- **Context:** Audio cues (continuous chalk scribbling cutting abruptly on `TELEGRAPH`) are core gameplay mechanics, while Render Free tier has a 5GB monthly bandwidth budget.
- **Decision:** Synthesize all SFX procedurally via the browser Web Audio API (filtered noise for chalk/splashes, oscillators + envelopes for charge hum, thuds, metallic clangs, and scolding voice cadence). Bandwidth cost: `0 KB`.

### `ADR-05` — Tactile Icon+Text Button System (Zero Emojis)
- **Status:** `Accepted`
- **Context:** Emoji glyphs render inconsistently across Windows, Android, and iOS and undermine classroom notebook visual cohesion.
- **Decision:** Prohibit Unicode emojis in all buttons (`scripts/eslint-kot-plugin.mjs` + code review). Standardize on `lucide-react` vector icons paired with localized `en`/`bn` labels and a tactile 3D bottom-border press animation.

---

## 3. Open Questions

*None blocking `DOC-00`. Confirm or adjust `PD-01`..`PD-06` to unblock Wave 1 (`FND-01`).*
