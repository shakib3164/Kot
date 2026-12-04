# Learner Note — FND-02: Shared Protocol, 17-Item Catalog & Zod Contract Lock

## 1. What Was Built
Implemented the `@kot/shared` Contract Lock (`shared/src/`), providing a single source of truth for game constants, difficulty presets, the 17-item Common/Rare backpack catalog, pure backbencher seating layout math (`Row 3 -> Row 2 -> Row 1`), typed Socket.IO event interfaces, and runtime Zod validation schemas.

## 2. Key Design & Engineering Decisions
- **Injected RNG in `pickRandomItemId`:** Accepting an optional `rng: () => number` parameter lets production code use `Math.random` while unit tests and deterministic engine runs inject exact sequences.
- **Normalized Bench Coordinates (`xNorm`):** Returning `[0.5]`, `[1/3, 2/3]`, and `[1/6, 0.5, 5/6]` keeps `@kot/shared` completely free of pixel/canvas dimensions while allowing `GFX-01` and `UI-01` to project the exact same seating layout at any scale.
- **Strict Zod Pre-Processing:** `playerNameSchema` trims whitespace before checking `min(1)` and `max(18)`, and `roomCodeSchema` trims and uppercases codes before regex matching `^[A-Z0-9]{4,6}$`.

## 3. Tricky Edge Cases & How We Solved Them
- **`noUncheckedIndexedAccess` Safety:** Array lookups like `ROW_ORDER[rowIdx]` and `pool[index]` are guarded with explicit `undefined` checks or safe fallbacks so strict TypeScript compiles cleanly without non-null assertions (`!`).
- **Protocol Drift Prevention:** `scripts/check-docs.mjs` parses every event key in `shared/src/events.ts` and verifies it is documented in `docs/NETWORK_PROTOCOL.md`.

## 4. How Layers Connect
Both `@kot/client` and `@kot/server` import types, constants, seating math, and Zod schemas exclusively from `@kot/shared`, while `@kot/shared` imports only `zod`.

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `15/15` Vitest tests including `seating.test.ts` and `items-and-schemas.test.ts`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Locking shared types, Zod schemas, and seating math early lets Wave 3–5 engine, rendering, and UI chunks build in parallel without contract mismatches.
