# GFX-01 — 3-Row Classroom Stage & Articulated 2D Character Rigs

- **ID:** `GFX-01`
- **Slug:** `GFX-01-classroom-and-rigs`
- **Wave:** `3`
- **Domain:** `gameplay-2d`
- **Depends:** `FND-02`, `FND-03`
- **Requires Decisions:** `—`
- **Status:** `[~]`

---

## 1. Objective

Build the DPR-aware `1920 × 1080` (1080p) HTML5 Canvas 2D classroom stage (`client/src/game/stage/` and `client/src/game/rigs/`): warm classroom architecture, slate-green chalkboard with dynamic equations, 3 wooden bench rows with backbencher seating projection, and articulated human-like 2D student & teacher character rigs reading Zustand state at 60fps.

---

## 2. Files Owned

- `client/src/game/viewport.ts`
- `client/src/game/stage/drawClassroomBg.ts`
- `client/src/game/stage/drawChalkboard.ts`
- `client/src/game/stage/drawBenches.ts`
- `client/src/game/rigs/rigAppearance.ts`
- `client/src/game/rigs/drawStudentRig.ts`
- `client/src/game/rigs/drawTeacherRig.ts`
- `client/src/game/ClassroomCanvas.tsx`
- `client/src/game/__tests__/viewportAndSeats.test.ts`

---

## 3. Subtasks

- [ ] Implement `viewport.ts` handling `1920 × 1080` aspect-preserving DPR scaling (`dpr <= 2`) and mapping `@kot/shared` `(row, xNorm)` bench seats to exact 2D canvas coordinates and depth scales (`Row 1: 0.86`, `Row 2: 0.94`, `Row 3: 1.02`).
- [ ] Implement `drawClassroomBg.ts`, `drawChalkboard.ts`, and `drawBenches.ts` matching `docs/DESIGN_SYSTEM.md` (`#1E3A2F` slate green chalkboard, `#8B5A2B` wood frame, `#F5F0E1` walls, `#A46B39`/`#7C4D25` layered wooden desks) with progressive chalk writing strokes.
- [ ] Implement `rigAppearance.ts` generating deterministic human hair, skin tone, glasses/ribbon, and collar accents per `playerId`.
- [ ] Implement `drawStudentRig.ts` rendering articulated human-like head, torso, upper/lower arms, hands, notebook, desk item preview, nameplate/score pill, and base poses (`idle`, `charging`, `throwing`, `caught` standing *kan dhora*).
- [ ] Implement `drawTeacherRig.ts` rendering articulated front/side/back views (`writing`, `telegraph`, `fakeout`, `watching`, `hit`, `scolding`) plus flushed red **Rage Mode** visuals.
- [ ] Build `ClassroomCanvas.tsx` driving a single `requestAnimationFrame` loop via `useGameStore.getState()` with clean `ResizeObserver` teardown and zero `socket.io-client` imports.

---

## 4. Acceptance Criteria

- Renders `2..8` seated students in exact `Row 3 -> Row 2 -> Row 1` backbencher order with zero clipping across desktop and mobile landscape ratios.
- Zero React state updates inside `requestAnimationFrame`; `npm run check` passes.
