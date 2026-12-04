# UI-02 — In-Game HUD, Hold-to-Throw Control & Mobile Landscape Mode

- **ID:** `UI-02`
- **Slug:** `UI-02-hud-and-responsive`
- **Wave:** `5`
- **Domain:** `ui`
- **Depends:** `FND-02`, `FND-03`, `ENG-02`, `GFX-02`, `AUD-01`
- **Requires Decisions:** `PD-04`, `PD-05`
- **Status:** `[~]`

---

## 1. Objective

Build the live gameplay HUD and responsive input controls (`client/src/features/hud/` and `client/src/pages/ClassroomPage.tsx`): tactile **Hold-to-Charge / Release-to-Cancel** Throw button + `Space` keyboard binding, smooth 60fps charge bar, Next-Item preview card, live standings & Teacher status/Rage badges, audio cue wiring, and mobile narrow-screen landscape support.

---

## 2. Files Owned

- `client/src/features/hud/TopHudBar.tsx`
- `client/src/features/hud/NextItemCard.tsx`
- `client/src/features/hud/ThrowControlDock.tsx`
- `client/src/features/hud/LandscapePromptBanner.tsx`
- `client/src/features/hud/useThrowInput.ts`
- `client/src/features/hud/useClassroomAudioSync.ts`
- `client/src/features/hud/index.ts`
- `client/src/pages/ClassroomPage.tsx`
- `client/src/__tests__/throwInputAndHud.test.tsx`

---

## 3. Subtasks

- [ ] Implement `useThrowInput.ts` unifying `Space` (`keydown` ignoring key-repeat / `keyup`), pointer/touch hold (`pointerdown`, `pointerup`, `pointercancel`), and safety cancel on `window.blur` / `visibilitychange` so stuck charges can never occur.
- [ ] Build `NextItemCard.tsx` displaying a crisp vector icon of `nextItemId`, localized `en`/`bn` name, Common (`+1 pt`, `1.8s`) vs. Rare (`+2 pts`, `2.2s`) badge, and scolded lock state when `CAUGHT`.
- [ ] Build `ThrowControlDock.tsx` with a 60fps `rAF`-driven charge progress meter (using clock-synced timestamps per `PD-04`) and oversized tactile Throw button (`touch-action: none`, `select-none`, context-menu suppressed, zero emojis).
- [ ] Build `TopHudBar.tsx` (round counter, target score, live teacher state + **Rage Mode** `Flame` badge, compact standings, Mute, `EN/BN`, How to Play, Leave) and `LandscapePromptBanner.tsx` adapting cleanly across desktop, mobile landscape (thumb-zone Throw dock), and narrow portrait phones (`docs/screens/classroom-stage.md`).
- [ ] Implement `useClassroomAudioSync.ts` bridging live room events (`WRITING` chalk loop, `TELEGRAPH` stop, charge hum, launch, item impacts, catches) to `client/src/audio/` and compose everything inside thin `ClassroomPage.tsx`.
- [ ] Write Vitest tests covering hold-to-charge, early release cancel, `window.blur` safety cancel, key-repeat immunity, and caught-state button lock.

---

## 4. Acceptance Criteria

- Holding `Space` or pressing/touching the Throw button starts charging immediately; releasing early cancels cleanly to `0%` every time.
- On `667 × 375` / `844 × 390` mobile landscape viewports, benches, chalkboard, HUD, and thumb-zone Throw button never overlap or clip.
- `npm run check` passes cleanly.
