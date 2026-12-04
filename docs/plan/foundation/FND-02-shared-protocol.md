# FND-02 — Shared Protocol, 17-Item Catalog & Zod Contract Lock

- **ID:** `FND-02`
- **Slug:** `FND-02-shared-protocol`
- **Wave:** `2`
- **Domain:** `foundation`
- **Depends:** `FND-01`
- **Requires Decisions:** `PD-01`, `PD-02`, `PD-03`, `PD-04`
- **Status:** `[x]`

---

## 1. Objective

Implement `@kot/shared` containing all authoritative game constants, backbencher seating coordinates, the 17-item Common/Rare catalog, room/player/teacher/summary domain types, typed Socket.IO event maps, and runtime Zod validators—establishing the **Contract Lock** for all downstream engine, rendering, audio, and UI chunks.

---

## 2. Files Owned

- `shared/src/constants.ts`
- `shared/src/types.ts`
- `shared/src/items.ts`
- `shared/src/seating.ts`
- `shared/src/events.ts`
- `shared/src/schemas.ts`
- `shared/src/index.ts`
- `shared/src/__tests__/seating.test.ts`
- `shared/src/__tests__/items-and-schemas.test.ts`

---

## 3. Subtasks

- [x] Define core constants (`MIN_PLAYERS = 2`, `MAX_PLAYERS = 8`, `COMMON_CHARGE_MS = 1800`, `RARE_CHARGE_MS = 2200`, `FOLLOW_THROUGH_MS = 300`, `WATCHING_GRACE_MS = 150`, `CATCH_PENALTY_POINTS = 2`, `RAGE_THRESHOLD_RATIO = 0.7`, `ROUND_END_AUTO_MS = 5000`, difficulty presets).
- [x] Implement `shared/src/items.ts` with all 9 Common (`+1 pt`, `1.8s`, 80% pool weight) and 8 Rare (`+2 pts`, `2.2s`, 20% pool weight) items and deterministic weighted item picker helper.
- [x] Implement `shared/src/seating.ts` computing pure backbencher fill order (`Row 3 -> Row 2 -> Row 1`, max 3 per row) and normalized horizontal bench spacing (`[0.5]`, `[1/3, 2/3]`, `[1/6, 1/2, 5/6]`).
- [x] Define `RoomSnapshot`, `MatchSnapshot`, `RoundSummaryPayload`, `MatchSummaryPayload`, `ClientToServerEvents`, and `ServerToClientEvents` in `types.ts` and `events.ts` matching `docs/NETWORK_PROTOCOL.md` 1-for-1.
- [x] Implement strict `zod` schemas in `shared/src/schemas.ts` for every `ClientToServerEvents` payload (player name trimming/length, room code normalization, host settings enums).
- [x] Write comprehensive Vitest unit tests for seating layouts (`1..8` players), item pool weights (Rare ON vs. OFF), and Zod boundary validation.

---

## 4. Acceptance Criteria

- `npm run check` passes including `scripts/check-docs.mjs` verifying 100% alignment between `shared/src/events.ts` and `docs/NETWORK_PROTOCOL.md`.
- Zero React, DOM, or Socket.IO runtime imports in `shared/`.
