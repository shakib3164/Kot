# AGENTS.md — Kot! Global Agent Rulebook

This file is the authoritative operating contract for every AI and human contributor working on **Kot!**, a 2D real-time multiplayer classroom chaos game (`en` / `bn`) built with React 19, TypeScript, HTML5 Canvas 2D, and Node.js + Socket.IO, deployed as a single Web Service on **Render (Singapore)**.

Keep `AGENTS.md` strictly under **12,000 characters** (`npm run check:docs` enforces this limit).

---

## 1. Mandatory Session Read Order

At the start of **every** session, read these files in exact order before inspecting or modifying source code:

1. `AGENTS.md` (this rulebook)
2. `docs/IMPLEMENTATION_PLAN.md` (Contract Lock, wave/chunk status, dependencies, Activity Log)
3. `docs/ARCHITECTURE.md` (monorepo layout, unidirectional layering, package registry, guardrails)
4. `docs/DECISIONS.md` (`ADR-*` accepted decisions and `PD-*` human sign-off status)
5. Relevant domain/screen specs (`docs/PRODUCT_SPEC.md`, `docs/GAME_RULES.md`, `docs/NETWORK_PROTOCOL.md`, `docs/RENDERING_AND_AUDIO.md`, `docs/DESIGN_SYSTEM.md`, `docs/PERFORMANCE.md`, `docs/screens/*.md`)
6. Your assigned chunk plan under `docs/plan/<domain>/<ID>-<slug>.md`

Never rely on memory across sessions. Repository markdown files are the single source of truth.

---

## 2. Four-Gate Agent Session Workflow

Every implementation chunk (`FND-01` through `REL-01`) must follow this exact lifecycle:

### Gate 1 — Dependency & Decision Check
- Verify every chunk listed in your chunk's `Depends` header is marked `[x]` in `docs/IMPLEMENTATION_PLAN.md`.
- Verify every `PD-*` decision listed in your chunk's `Requires Decisions` header has status `Accepted` in `docs/DECISIONS.md`.
- If any dependency is incomplete or any required `PD-*` is still `Proposed`, **STOP** and ask the human.

### Gate 2 — Claim & Branch
- Update the chunk's status from `[ ]` to `[~]` in both `docs/IMPLEMENTATION_PLAN.md` and `docs/plan/<domain>/<ID>-<slug>.md`.
- Create or switch to branch `feat/<ID>-<slug>` and commit `chore(plan): claim <ID>` (once Git is initialized in `FND-01`).

### Gate 3 — Human Approval Gate (MANDATORY STOP)
- Present a concise, plain-language implementation plan containing:
  1. Goal of `<ID>` in 2–4 sentences
  2. Exact `Files owned` you will create or modify
  3. Key edge cases and tests you will write
  4. Confirmation of zero cross-boundary or unlisted dependency changes
- **STOP and wait for explicit human approval** before writing or editing application code.

### Gate 4 — Execute, Verify & Handoff (MANDATORY STOP)
- Implement only within the chunk's `Files owned` boundary. If an out-of-scope file must change, log it in the **Deviation Log** of `docs/IMPLEMENTATION_PLAN.md` and request approval if architectural.
- Tick completed subtasks (`- [x]`) in `docs/plan/<domain>/<ID>-<slug>.md`.
- Write the 1-page learner summary at `docs/learn/<ID>-<slug>.md` using the 5-section template in `docs/learn/README.md`.
- Mark the chunk `[x]` in `docs/IMPLEMENTATION_PLAN.md` and append a row to the **Activity Log**.
- Run `npm run check` (`typecheck` + `lint` + `test` + `check:docs`) and ensure **zero errors and zero warnings**.
- Output the **8-Part Handoff Report** defined in `docs/CONTRIBUTOR_PROMPT.md` and **STOP**. Never auto-chain into the next chunk without fresh human instruction.

---

## 3. Product & Gameplay Non-Negotiables

- **Core Loop:** 2–8 players (plus optional server-side AI bots) sit in a 3-row classroom facing the chalkboard. Seats fill **from the back row forward** (`Row 3 -> Row 2 -> Row 1`, max 3 per row, spaced evenly horizontally).
- **Always-Available Throw Input:** Players may hold Throw (`Space`, mouse hold, or touch hold) at **any** time—even during `WATCHING`. Holding charges `0% -> 100%`; releasing early immediately cancels to `0%` without rerolling `nextItemId`.
- **Item Tiers:** Common (`+1 pt`, `1.8s` charge, ~80% weight) vs. Rare (`+2 pts`, `2.2s` charge, ~20% weight, host-toggleable).
- **Authoritative Teacher Loop:** `WRITING` (`2.5s–10.0s`) -> `TELEGRAPH` (`0.45s–0.65s`, ~20% chance of `0.4s` `FAKEOUT` returning to `WRITING`) -> `WATCHING` (`2.5s–4.0s` with **`150ms` server latency grace buffer**) -> `ROUND_END` (`5s` summary popup or Host skip) -> `MATCH_END` at Target Score (`5 / 10 / 15 / 20`, default `10`).
- **Multi-Catch & Floor Clamping:** Multiple players can be caught in one round (`-2 pts` each, clamped at `0`, standing in *kan dhora* scolded pose). Objects already airborne past the `0.3s` follow-through land safely for points.
- **Rage Mode:** Triggers once any player reaches `>= 70%` of Target Score (`0.35s` telegraph, `2.2s–6.5s` safe window, `30%` fake-out rate, angry red teacher visuals).
- **Live Bilingual UI (`en` / `bn`):** Instant toggle between English and Bangla across Lobby, Tutorial, How to Play, HUD, item labels, and teacher speech bubbles.

---

## 4. Architecture & Layering Rules (ESLint-Enforced)

Kot! uses npm workspaces (`shared/`, `client/`, `server/`) with strict unidirectional imports enforced by `scripts/eslint-kot-plugin.mjs`:

| Layer | Path | Allowed Project Imports | Forbidden |
| :--- | :--- | :--- | :--- |
| **Shared** | `shared/src/**` | `zod` and files inside `shared/src/` | React, DOM APIs, Node `fs`/`http`, `socket.io`, `client/`, `server/` |
| **Engine** | `server/src/engine/**` | `@kot/shared` and `server/src/engine/` | `express`, `socket.io`, `server/src/transport/`, `client/` |
| **Bots** | `server/src/bots/**` | `@kot/shared`, `server/src/engine/` | `express`, `socket.io`, `client/` |
| **Transport** | `server/src/transport/**`, `server/src/rooms/**` | `@kot/shared`, `server/src/engine/`, `server/src/bots/` | `client/` |
| **Socket Svc** | `client/src/services/socket/**` | `@kot/shared`, `socket.io-client`, `client/src/stores/` | `server/`, `client/src/features/`, `client/src/pages/` |
| **2D Game** | `client/src/game/**` | `@kot/shared`, `client/src/stores/`, `client/src/i18n/`, `client/src/audio/` | `socket.io-client`, `client/src/features/`, `client/src/pages/`, `server/` |
| **Audio** | `client/src/audio/**` | `@kot/shared`, Web Audio API | `socket.io-client`, React components, `server/` |
| **UI Primitives** | `client/src/components/ui/**` | `lucide-react`, `client/src/styles/`, `client/src/i18n/` | `socket.io-client`, `client/src/stores/`, `client/src/features/` |
| **Features** | `client/src/features/<name>/**` | `@kot/shared`, `components/ui/`, `stores/`, `services/socket/`, `i18n/`, `audio/`, `game/` | **Other `client/src/features/<other>/**`**, `server/` |
| **Pages** | `client/src/pages/**` | `features/*`, `components/ui/`, `stores/`, `i18n/` | Business logic, direct `socket.io-client`, > 120 lines |

---

## 5. Strict Code, UI & Contract Guardrails

1. **TypeScript Strictness:** `strict: true`, `noUncheckedIndexedAccess: true`, zero `any`, zero `@ts-ignore`. Validate all incoming network payloads at `server/src/transport/` using Zod schemas from `@kot/shared`.
2. **File Size Budget:** Hard ESLint ceiling of **300 lines per file** (`max-lines` skipping blank/comment lines or raw 300 ceiling per config); target **< 200 lines** via cohesive small modules.
3. **NO EMOJIS IN BUTTONS:** Never place Unicode emojis inside `<button>` elements or button labels. Every interactive button must use clean **Lucide icons** (`lucide-react`) + localized text and the shared tactile press-shadow button primitive (`docs/DESIGN_SYSTEM.md`).
4. **60fps Canvas Discipline:** Never drive 60fps animation frames through React component state. `client/src/game/` reads Zustand state synchronously via `useGameStore.getState()` inside `requestAnimationFrame` and respects `devicePixelRatio` (`<= 2` cap on mobile).
5. **Mobile & Landscape Readiness:** Support desktop, tablet, and narrow mobile landscape viewports without clipping benches, teacher, HUD, or the thumb-zone Throw button (`touch-action: none`, `user-select: none`, context menu suppressed on hold).
6. **Contract Lock (`FND-02`):** Once `FND-02` is `[x]`, `shared/` event names and payload shapes are locked. Any change requires updating `docs/NETWORK_PROTOCOL.md`, logging a Deviation in `docs/IMPLEMENTATION_PLAN.md`, and passing `npm run check:docs`.
7. **Dependency Lock:** Do not install any npm package not listed in `docs/ARCHITECTURE.md` without human approval, an `ADR-*` entry in `docs/DECISIONS.md`, and updating the approved dependency table in `docs/ARCHITECTURE.md`.

---

## 6. Verification Command Suite (`npm run check`)

Once `FND-01` is complete, every commit/push and chunk completion must pass:

- `npm run typecheck` — `tsc --noEmit` across `shared`, `client`, and `server`
- `npm run lint` — ESLint + `scripts/eslint-kot-plugin.mjs`
- `npm run test` — Vitest unit/integration suite
- `npm run check:docs` — `node scripts/check-docs.mjs` (verifies `AGENTS.md < 12,000` chars, plan sync, learner notes + Activity Log for `[x]` chunks, Socket.IO protocol sync, and dependency lock)
