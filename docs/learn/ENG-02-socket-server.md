# Learner Note — ENG-02: Express + Socket.IO Server, Room Registry & Static Hosting

## 1. What Was Built
Implemented the real-time server runtime in `server/src/rooms/` (`botBridge.ts`, `roomManager.ts`) and `server/src/transport/` (`socketHandlers.ts`, `httpApp.ts`, `index.ts`), wiring `@kot/shared` Zod validation, `20 Hz` authoritative room ticks, `10 Hz` snapshot broadcasts, `30s` `sessionToken` reconnect recovery, stale-room garbage collection, `GET /health`, and production `client/dist` static SPA serving.

## 2. Key Design & Engineering Decisions
- **`BotController` Bridge (`botBridge.ts`):** Decouples `RoomManager` from `ENG-03` AI bots via a clean interface (`syncBotsForRoom`, `stepBots`) with a `NOOP_BOT_CONTROLLER` default.
- **20 Hz Tick / 10 Hz Snapshots:** Stepping the pure engine every `50ms` keeps `150ms` grace and `300ms` follow-through responsive, while broadcasting `match:snapshot` every 2nd tick (`100ms`) keeps Render Free tier bandwidth well under budget.
- **Single-Origin Production Serving (`httpApp.ts`):** Serving `client/dist` with `immutable` `/assets` cache and `no-cache` SPA fallback on `index.html` allows Socket.IO and static assets to share one Render Singapore port.

## 3. Tricky Edge Cases & How We Solved Them
- **Zod Boundary Guards:** Every incoming `ClientToServerEvents` payload runs through `safeParse` in `socketHandlers.ts` before touching `RoomManager`, emitting `room:error` (`INVALID_PAYLOAD`) on bad input instead of throwing.
- **Clean Timer Shutdown (`dispose()`):** `RoomManager.dispose()` clears the `20 Hz` `setInterval` so ephemeral integration tests exit cleanly without open handle leaks.

## 4. How Layers Connect
`server/src/transport/` handles Express + Socket.IO IO and delegates room lifecycle to `server/src/rooms/RoomManager`, which drives pure `server/src/engine/` functions—preserving strict unidirectional layering.

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `32/32` Vitest tests including `socketServer.test.ts`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Ephemeral port (`listen(0)`) integration tests verify the real Socket.IO + Zod + `/health` wire contract in milliseconds.
