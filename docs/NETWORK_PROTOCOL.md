# Network Protocol & Socket.IO Contract — Kot!

All real-time communication between `@kot/client` and `@kot/server` runs over a single Socket.IO namespace (`/`) typed via `@kot/shared` (`ServerToClientEvents` and `ClientToServerEvents`) and validated at runtime with **Zod**.

`scripts/check-docs.mjs` verifies that **every** Socket.IO event key in `shared/src/events.ts` appears in this document.

---

## 1. Transport Configuration & Budgets

- **Endpoint:** Same-origin `/socket.io` on the single Express HTTP server (`PORT`).
- **Transports:** `['websocket', 'polling']` (prefers WebSocket immediately to minimize framing overhead on Render).
- **Server Tick Rate:** Engine evaluates state transitions at **`20 Hz` (`50ms` interval)** per active match room, plus immediate event-driven processing on `throw:chargeStart` and `throw:chargeCancel`.
- **Snapshot Cadence:** Rather than streaming redundant 60fps frames over the wire, the server emits compact event deltas (`teacher:stateChanged`, `throw:launched`, `throw:impact`, `player:caught`) and periodic `match:snapshot` syncs at **`10 Hz` (`100ms`)** during active play (`< 600 bytes` per packet), while the client interpolates 60fps progress bars and projectile arcs locally!

---

## 2. Client-to-Server Events (`ClientToServerEvents`)

Every incoming payload is parsed with `schema.safeParse(payload)` in `server/src/transport/` before invoking engine methods. Invalid payloads emit `room:error` (`INVALID_PAYLOAD`) without crashing the server.

| Event Name | Payload (`Zod` Schema) | Ack Response | Authorization & Behavior |
| :--- | :--- | :--- | :--- |
| `room:create` | `{ playerName: string(1..18), lang: 'en' \| 'bn', settings?: Partial<RoomSettings> }` | `{ ok: boolean, roomCode?: string, playerId?: string, sessionToken?: string, serverNowMs?: number, error?: ErrorCode }` | Creates a new room (`WAITING`), seats creator as Host, returns `sessionToken` for reconnects. |
| `room:join` | `{ roomCode: string(4..6), playerName: string(1..18), lang: 'en' \| 'bn', sessionToken?: string }` | `{ ok: boolean, roomCode?: string, playerId?: string, sessionToken?: string, serverNowMs?: number, error?: ErrorCode }` | Joins an existing `WAITING` room (up to 8 players) or restores a disconnected player via `sessionToken`. |
| `room:leave` | `{}` | — | Cleanly removes caller from room, frees bench seat, and migrates Host if needed (`PD-03`). |
| `room:updateSettings` | `{ targetScore: 5 \| 10 \| 15 \| 20, rareItemsEnabled: boolean, difficulty: 'chill' \| 'normal' \| 'strict', botsEnabled: boolean }` | — | **Host only**, valid in `WAITING`. Updates settings and adjusts AI bot roster (`PD-01`). |
| `room:startMatch` | `{}` | `{ ok: boolean, error?: ErrorCode }` | **Host only**, valid in `WAITING` when total participants (humans + bots) `>= 2`. Transitions to Round 1 `WRITING`. |
| `throw:chargeStart` | `{ clientSentMs: number }` | — | Valid during active round when caller is `IDLE`. Starts charging `nextItemId` (`1800ms` or `2200ms`). |
| `throw:chargeCancel` | `{ clientSentMs: number }` | — | Valid when caller is `CHARGING`. Cancels charge to `0%`, preserving `nextItemId`. |
| `round:next` | `{}` | — | **Host only**, valid during `ROUND_END`. Skips remaining `5.0s` summary countdown (`PD-02`). |
| `match:playAgain` | `{}` | — | **Host only**, valid during `MATCH_END`. Resets scores/round counter and returns room to `WAITING` (preserving roster & settings). |
| `clock:ping` | `{ clientSentMs: number }` | `{ clientSentMs: number, serverNowMs: number }` | Lightweight RTT & clock-offset probe (polled every `10s` and once on connect). |

---

## 3. Server-to-Client Events (`ServerToClientEvents`)

| Event Name | Payload Summary | Trigger Condition |
| :--- | :--- | :--- |
| `room:state` | `RoomSnapshot` (`roomCode`, `phase`, `hostId`, `settings`, `seats`, `players`, `serverNowMs`) | Player joins/leaves, Host migrates, settings/bots change, or room phase changes. |
| `match:snapshot` | `MatchSnapshot` (`roundNumber`, `teacher`, `players`, `projectiles`, `rageActive`, `serverNowMs`) | `10 Hz` (`100ms`) heartbeat during active rounds and immediately on phase transitions. |
| `teacher:stateChanged` | `{ state: TeacherState, prevState: TeacherState, stateStartedAtMs: number, stateEndsAtMs: number \| null, rageActive: boolean, bubbleKey: string \| null }` | Teacher transitions between `WRITING`, `TELEGRAPH`, `FAKEOUT`, `WATCHING`, or `SCOLDING`. *(Note: during `WRITING`, `stateEndsAtMs` is `null` on wire so clients cannot cheat by inspecting WebSocket frames to predict exact turn times!)* |
| `throw:launched` | `{ projectileId: string, throwerId: string, seatIndex: number, row: 1 \| 2 \| 3, xNorm: number, itemId: ItemId, tier: 'common' \| 'rare', launchedAtMs: number, impactAtMs: number }` | Student's charge hits `100%`, entering `300ms` follow-through and spawning the 2D projectile arc. |
| `throw:impact` | `{ projectileId: string, throwerId: string, itemId: ItemId, pointsAwarded: 1 \| 2, newScore: number, rageJustTriggered: boolean, serverNowMs: number }` | Airborne projectile reaches chalkboard/teacher (`impactAtMs`) without having been voided by a follow-through catch. |
| `player:caught` | `{ caughtPlayerIds: string[], penaltyPoints: 1, updatedScores: Record<string, number>, scoldBubbleKey: string, serverNowMs: number }` | One or more students are caught post-grace during `WATCHING`. |
| `round:ended` | `RoundSummaryPayload` (`roundNumber`, `throwsLanded`, `caughtPlayers`, `pointsDeltaByPlayer`, `standings`, `autoAdvanceAtMs`, `serverNowMs`) | `WATCHING` window finishes; drives the `ROUND_END` popup (`5.0s` auto-advance). |
| `match:ended` | `MatchSummaryPayload` (`winnerId`, `targetScore`, `roundCount`, `podium`, `awards`, `standings`, `serverNowMs`) | Any player reaches `>= targetScore`; drives the final podium & awards screen. |
| `room:error` | `{ code: ErrorCode, messageKey: string }` | Validation error, full room (`ROOM_FULL`), unknown code (`ROOM_NOT_FOUND`), or unauthorized host action. |

---

## 4. Anti-Cheat & Clock Sync Mechanics (`PD-04`)

1. **No Secret Timer Leakage:** `teacher:stateChanged` and `match:snapshot` **never** broadcast the secret `WRITING` duration (`stateEndsAtMs: null` while `WRITING`). Clients only learn the teacher is turning when `teacher:stateChanged` emits `TELEGRAPH`!
2. **Clock Offset Estimation:**
   - Client measures $\text{RTT} = t_{\text{recv}} - t_{\text{sent}}$ via `clock:ping` and estimates $\Delta = \text{serverNowMs} - (t_{\text{sent}} + \text{RTT}/2)$ using a rolling median of the last 3 samples.
   - Local UI charge bars and `ROUND_END` countdown timers render smoothly at 60fps using `estimatedServerNow = performance.timeOrigin + performance.now() + clockOffsetMs`.
3. **Server-Authoritative `150ms` Grace Window:**
   - When `WATCHING` begins at $T_{\text{watch}}$, the server waits until $T_{\text{watch}} + 150\text{ms}$ before running catch checks.
   - Even without trusting `clientSentMs` blindly (preventing forged timestamps), a player on a `90ms` one-way Singapore connection who releases Throw the instant `WATCHING` appears on their screen has their `throw:chargeCancel` arrive well inside the `150ms` grace buffer + `0.45s–0.65s` prior `TELEGRAPH` window.
