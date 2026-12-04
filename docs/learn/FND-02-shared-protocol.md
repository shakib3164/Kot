# Learner Note — FND-02: Shared Protocol, 17-Item Catalog & Zod Contract Lock

## 1. What Was Built
Implemented the complete `@kot/shared` contract package (`constants.ts`, `types.ts`, `items.ts`, `seating.ts`, `events.ts`, `schemas.ts`) establishing the **Contract Lock** for all downstream engine, 2D canvas, audio, and UI chunks.

## 2. Key Design & Engineering Decisions
- **Single Source of Truth for Seating & Items:** Placed `computeBackbencherSeats` (`Row 3 -> Row 2 -> Row 1`, `[0.5]`, `[1/3, 2/3]`, `[1/6, 1/2, 5/6]`) and `pickRandomItemId` in `@kot/shared` so the server engine, waiting-room bench preview, and 2D classroom canvas share identical coordinate math and item metadata.
- **Strict Socket.IO + Zod Contract Parity:** Every `ClientToServerEvents` payload has a matching runtime Zod schema (`roomCreateSchema`, `roomJoinSchema`, `roomSettingsSchema`, `throwTimingSchema`, `clockPingSchema`) and every event name is checked by `scripts/check-docs.mjs` against `docs/NETWORK_PROTOCOL.md`.

## 3. Tricky Edge Cases & How We Solved Them
- **Rare-OFF Fallback:** `pickRandomItemId(false, rng)` guarantees `Common`-only (`1.8s`, `+1 pt`) drops regardless of RNG roll, while `rareItemsEnabled = true` applies the `80/20` tier split before uniformly sampling within the chosen pool.
- **Input Sanitization at Schema Boundary:** `roomJoinSchema` trims and uppercases `roomCode` (`4–6` chars) and `playerNameSchema` trims whitespace before checking `min(1)` / `max(18)`, rejecting blank-space names cleanly.

## 4. How Layers Connect
`@kot/shared` imports only `zod` and is imported by both `@kot/server` (`engine/`, `bots/`, `transport/`) and `@kot/client` (`services/socket/`, `stores/`, `game/`, `audio/`, `features/`).

## 5. Verification & Takeaway Rule
`npm run check` passed (`16/16` Vitest tests including `11` new `@kot/shared` tests, `typecheck`, `lint`, and `check:docs`). **Takeaway:** Locking shared types, Zod schemas, and seating/item math before building the engine or UI prevents payload drift across parallel waves.
