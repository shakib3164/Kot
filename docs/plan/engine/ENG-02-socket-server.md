# ENG-02 — Express + Socket.IO Server, Room Registry & Static Hosting

- **ID:** `ENG-02`
- **Slug:** `ENG-02-socket-server`
- **Wave:** `4`
- **Domain:** `engine`
- **Depends:** `ENG-01`
- **Requires Decisions:** `PD-02`, `PD-03`, `PD-04`, `PD-06`
- **Status:** `[ ]`

---

## 1. Objective

Build the real-time server runtime (`server/src/rooms/` and `server/src/transport/`): active room registry, `20 Hz` authoritative tick loop + `10 Hz` compact snapshot broadcaster, Zod-validated Socket.IO event handlers, `clock:ping` sync, stale-room garbage collection (`512MB` RAM budget), `GET /health`, and production `client/dist` static SPA serving.

---

## 2. Files Owned

- `server/src/rooms/roomManager.ts`
- `server/src/rooms/botBridge.ts`
- `server/src/transport/socketHandlers.ts`
- `server/src/transport/httpApp.ts`
- `server/src/index.ts`
- `server/src/__tests__/socketServer.test.ts`

---

## 3. Subtasks

- [ ] Implement `roomManager.ts` managing active rooms by uppercase unambiguous room code, `sessionToken` reconnect grace (`30s` per `PD-03`), `50ms` (`20 Hz`) match tick timer, and automatic stale-room cleanup (`60s` empty, `30m` idle).
- [ ] Expose a clean `BotController` hook interface in `botBridge.ts` so `ENG-03` AI bots plug into the room tick cleanly without circular imports.
- [ ] Implement `socketHandlers.ts` validating every `ClientToServerEvents` payload with `@kot/shared` Zod schemas, enforcing Host-only guards on `room:updateSettings`, `room:startMatch`, `round:next`, and `match:playAgain`, and stripping secret `WRITING` end timestamps before broadcasting `teacher:stateChanged` / `match:snapshot`.
- [ ] Implement `httpApp.ts` providing `GET /health` (`{ status: "ok", uptimeSec, activeRooms, connectedPlayers }`) and, when `NODE_ENV === 'production'`, serving `client/dist` with immutable `/assets/*` caching and SPA `index.html` fallback.
- [ ] Write integration tests spinning up an ephemeral HTTP + Socket.IO server verifying create/join, clock ping, match start, charge/cancel/catch round-trip, and `/health`.

---

## 4. Acceptance Criteria

- Malformed Socket.IO payloads return `room:error` (`INVALID_PAYLOAD`) without throwing unhandled exceptions.
- Secret `WRITING` duration (`stateEndsAtMs`) is never leaked to clients over the wire.
- `GET /health` returns HTTP `200` JSON and `npm run check` passes.
