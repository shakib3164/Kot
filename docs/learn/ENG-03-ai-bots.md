# Learner Note — ENG-03: Server-Side AI Student Bots

## 1. What Was Built
Implemented server-side AI classmate bots in `server/src/bots/` (`botProfiles.ts`, `botBrain.ts`, `index.ts`): 3 distinct bot personas (`Rafi (Bot)`, `Nadia (Bot)`, `Tanvir (Bot)`) that auto-fill empty seats up to `4` total participants when `botsEnabled` is `true`, shrink automatically as humans join, and play with staggered `WRITING` charges, `TELEGRAPH` reaction delays, and occasional greedy commits.

## 2. Key Design & Engineering Decisions
- **`WeakMap<ClassroomRoomState, Map<string, BotMemory>>`:** Keeps per-bot timing memory completely outside `ClassroomRoomState` so `ENG-01` stays untouched and bot memory is automatically garbage-collected when a room expires.
- **Pluggable `BotController` Adapter:** `createBotController()` implements `ENG-02`'s `BotController` interface without importing `socket.io` or `express`.

## 3. Tricky Edge Cases & How We Solved Them
- **Human-Join Seat Shrinking:** `syncBotsForRoom` recomputes `Math.max(0, 4 - humanCount)` whenever roster or settings change in `WAITING`, removing excess bots cleanly via `removePlayerFromRoom` so `MAX_PLAYERS` is never exceeded.
- **Natural Bot Catches:** When a bot is `>= 80%` charged at `TELEGRAPH`, it rolls against `greedChance` (`16%–25%`) to gamble finishing the throw instead of canceling—making solo bot matches genuinely funny and competitive.

## 4. How Layers Connect
`server/src/bots/` imports only `@kot/shared` and `server/src/engine/`, plugging into `RoomManager` via `BotController`.

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `35/35` Vitest tests including `botBrain.test.ts`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Using `WeakMap` state keyed by room instance keeps AI bot scheduling cleanly decoupled from the core authoritative engine.
