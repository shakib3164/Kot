# ENG-01 — Authoritative Classroom Game Engine & State Machine

- **ID:** `ENG-01`
- **Slug:** `ENG-01-classroom-engine`
- **Wave:** `3`
- **Domain:** `engine`
- **Depends:** `FND-02`
- **Requires Decisions:** `PD-01`, `PD-02`, `PD-03`, `PD-04`
- **Status:** `[~]`

---

## 1. Objective

Implement the pure, deterministic server game engine in `server/src/engine/` with zero Socket.IO or Express dependencies, modeling room lifecycle, backbencher seating, teacher `WRITING -> TELEGRAPH -> FAKEOUT/WATCHING -> ROUND_END -> MATCH_END` transitions, `1.8s`/`2.2s` hold-to-charge & release-to-cancel, `150ms` grace window, multi-player catch & `-1` floor clamping, `>= 70%` Rage Mode, and disconnect/host migration.

---

## 2. Files Owned

- `server/src/engine/rng.ts`
- `server/src/engine/teacherMachine.ts`
- `server/src/engine/throwResolver.ts`
- `server/src/engine/awards.ts`
- `server/src/engine/classroomEngine.ts`
- `server/src/engine/index.ts`
- `server/src/engine/__tests__/classroomEngine.test.ts`
- `server/src/engine/__tests__/fairnessAndRage.test.ts`

---

## 3. Subtasks

- [ ] Implement injectable `RngFn` (`Math.random` in prod, seeded PRNG in tests) and explicit `nowMs` clock injection across all engine methods.
- [ ] Implement room roster & `PD-03` disconnect/reconnect/host-migration reducer using `@kot/shared` backbencher seating (`Row 3 -> Row 2 -> Row 1`) and returning to `WAITING` if `< 2` participants remain.
- [ ] Implement `teacherMachine.ts` handling difficulty presets (`Chill / Normal / Strict`), random `WRITING` windows, `TELEGRAPH`, `~20%` (`30%` Rage) `0.4s` `FAKEOUT` (capped at 2 consecutive fake-outs), `WATCHING`, and `>= 70%` **Rage Mode** escalation.
- [ ] Implement `throwResolver.ts`:
  - Always-available `chargeStart` and `chargeCancel` (cancel preserves `nextItemId`—no reroll exploit).
  - `1800ms` Common (`+1 pt`) and `2200ms` Rare (`+2 pts`) completion -> `300ms` `THROWING` follow-through -> airborne projectile arc (`420ms/500ms/580ms` by row).
  - `150ms` grace window after `WATCHING` starts; post-grace multi-player catch for anyone in `CHARGING` or `THROWING` follow-through (`score = Math.max(0, score - 1)`), while projectiles already past follow-through score normally.
- [ ] Implement `ROUND_END` summary generation (`5.0s` `autoAdvanceAtMs` + Host `round:next` skip) and `MATCH_END` podium + superlative awards (`Top Backbencher`, `Most Scolded`, `Heavy Artillery` / `Sharpshooter`).
- [ ] Write thorough deterministic Vitest tests covering every rule in `Guideline.md` Section 8.3.

---

## 4. Acceptance Criteria

- 100% pure TypeScript in `server/src/engine/` (zero IO/network imports).
- Vitest verifies: backbencher seating (`1..8`), `1.8s`/`2.2s` charge completion, release-to-cancel preserving `nextItemId`, `150ms` grace boundary (`+149ms` safe vs. `+150ms` caught), multi-player simultaneous catches, `-1` clamping at `0`, airborne-past-follow-through scoring, and `>= 70%` Rage Mode trigger.
