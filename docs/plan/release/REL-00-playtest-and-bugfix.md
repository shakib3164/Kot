# REL-00 — Local Multi-Player Playtesting & Bug Fix Pass

- **ID:** `REL-00`
- **Slug:** `REL-00-playtest-and-bugfix`
- **Wave:** `7`
- **Domain:** `release`
- **Depends:** `UI-03`
- **Requires Decisions:** `—`
- **Status:** `[x]`

---

## 1. Objective

Conduct hands-on local playtesting across desktop and mobile viewports (solo with AI bots and multi-tab human rooms) to catch and fix any gameplay, UI/UX, canvas rendering, audio, or Socket.IO edge-case bugs before final Render deployment (`REL-01`).

---

## 2. Files Owned

- `docs/plan/release/REL-00-playtest-and-bugfix.md`
- `docs/learn/REL-00-playtest-and-bugfix.md`
- *(Targeted bug-fix files reported during playtesting, logged in `IMPLEMENTATION_PLAN.md` if crossing chunk boundaries.)*

---

## 3. Subtasks

- [x] Playtest full flow (`Landing -> Tutorial -> Waiting Room + AI Bots -> Classroom Stage -> Round End -> Match Summary -> Play Again`).
- [x] Verify `EN / বাংলা` live toggle, procedural Web Audio SFX + mute toggle, `Space` + touch hold-to-charge / release-to-cancel, and mobile landscape responsiveness.
- [x] Fix any discovered bugs and add regression tests for each fix.
- [x] Pass `npm run check` with `0` errors and `0` warnings.

---

## 4. Acceptance Criteria

- All playtest-reported bugs resolved with regression coverage.
- `npm run check` passes cleanly.
