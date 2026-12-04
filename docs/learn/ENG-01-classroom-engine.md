# Learner Note — ENG-01: Authoritative Classroom Game Engine & State Machine

## 1. What Was Built
Implemented the pure, deterministic server game engine in `server/src/engine/` (`rng.ts`, `teacherMachine.ts`, `throwResolver.ts`, `awards.ts`, `classroomEngine.ts`), covering backbencher seating (`Row 3 -> Row 2 -> Row 1`), `30s` reconnect grace & Host migration, teacher `WRITING -> TELEGRAPH -> FAKEOUT/WATCHING -> ROUND_END -> MATCH_END` loops, `1.8s`/`2.2s` charge & release-to-cancel, `150ms` latency grace, multi-player `-1` catch clamping, and `>= 70%` Rage Mode.

## 2. Key Design & Engineering Decisions
- **Zero-IO Pure Engine:** All randomness (`RngFn`) and timestamps (`nowMs`) are passed explicitly so Vitest can fast-forward or test exact millisecond boundaries (`+149ms` vs `+150ms`) without timers or sockets.
- **No Item-Reroll Exploit:** `cancelCharge` resets `poseState` to `IDLE` while keeping `nextItemId` intact; a fresh item is rolled only when a throw finishes its `300ms` follow-through.
- **No Secret Timer Leakage:** `toMatchSnapshot` sets `stateEndsAtMs: null` whenever `teacher.state === 'WRITING'`, preventing clients from inspecting WebSocket frames to predict when the teacher will turn.

## 3. Tricky Edge Cases & How We Solved Them
- **Follow-Through vs. Airborne Fairness:** `throwResolver` distinguishes players still inside `FOLLOW_THROUGH_MS` (`300ms`, who get caught `-1 pt` and have their panicked throw voided) from players already past follow-through (who are safely `IDLE` while their airborne projectile scores).
- **Consecutive Fake-Out Cap:** `teacherMachine` tracks `consecutiveFakeouts` and forces `WATCHING` after `MAX_CONSECUTIVE_FAKEOUTS = 2` so a round can never stall indefinitely.

## 4. How Layers Connect
`server/src/engine/` imports only `@kot/shared` (enforced by ESLint `kot/layer-boundaries`) and exposes clean state transitions and snapshot builders for `ENG-02` (`rooms/` + `transport/`) and `ENG-03` (`bots/`).

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `27/27` Vitest tests including `classroomEngine.test.ts` and `fairnessAndRage.test.ts`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Separating pure state-machine resolution from Socket.IO transport turns tricky timing rules (`150ms` grace, `300ms` follow-through, `30s` reconnect) into fast, deterministic unit tests.
