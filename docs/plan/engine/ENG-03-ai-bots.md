# ENG-03 — Server-Side AI Student Bots

- **ID:** `ENG-03`
- **Slug:** `ENG-03-ai-bots`
- **Wave:** `4`
- **Domain:** `engine`
- **Depends:** `ENG-01`
- **Requires Decisions:** `PD-01`
- **Status:** `[ ]`

---

## 1. Objective

Implement believable, fun server-side AI classmate bots (`server/src/bots/`) so 1-player solo testers and small 2–3 player rooms can enjoy lively backbencher chaos when the Host toggles **AI Bots ON** (`PD-01`).

---

## 2. Files Owned

- `server/src/bots/botProfiles.ts`
- `server/src/bots/botBrain.ts`
- `server/src/bots/index.ts`
- `server/src/bots/__tests__/botBrain.test.ts`

---

## 3. Subtasks

- [ ] Define playful localized/universal student bot personas (e.g., `Rafi (Bot)`, `Nadia (Bot)`, `Tanvir (Bot)`) that auto-fill empty seats up to `4` total participants when `settings.botsEnabled === true` and shrink automatically as human players join.
- [ ] Implement `botBrain.ts` evaluating per-bot decisions on engine ticks using human-like reaction delays (`220ms–480ms` scaled by room `difficulty`):
  - Initiate `chargeStart` after staggered pauses during `WRITING`.
  - React to `TELEGRAPH` by releasing (`chargeCancel`) most of the time—while occasionally (~15–25% greed factor when charge `> 80%`) gambling to finish the throw or biting on `FAKEOUT`s so bots can both score points **and** get hilariously caught holding their ears!
- [ ] Export the `BotController` adapter consumed by `roomManager` without importing `socket.io` or `express`.
- [ ] Write deterministic Vitest unit tests verifying bot auto-fill counts (`1..4` humans), reaction to `TELEGRAPH`, and occasional catchable greed behavior.

---

## 4. Acceptance Criteria

- Enabling `botsEnabled` allows a single human Host to start a full interactive match (`1 human + 3 bots = 4 seated students`) and play through `MATCH_END`.
- Joining humans smoothly replace bot seats in `WAITING` without exceeding `8` total players.
- `npm run check` passes cleanly.
