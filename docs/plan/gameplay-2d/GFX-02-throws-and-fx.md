# GFX-02 — Throw Animations, 2D Projectile Arcs, Impacts & Speech Bubbles

- **ID:** `GFX-02`
- **Slug:** `GFX-02-throws-and-fx`
- **Wave:** `4`
- **Domain:** `gameplay-2d`
- **Depends:** `FND-02`, `GFX-01`
- **Requires Decisions:** `—`
- **Status:** `[ ]`

---

## 1. Objective

Bring the classroom action to life (`client/src/game/fx/`): distinct vector sprites for all 17 Common & Rare items, smooth charge wind-up & `>= 75%` tremor, parabolic 2D projectile flight arcs, comic impact stars, item-specific decals/particles (egg yolk splat, water balloon splash, chalk/brick dust), floating `+1`/`+2`/`-2` popups, and localized `en`/`bn` teacher speech bubbles.

---

## 2. Files Owned

- `client/src/game/fx/drawItemSprite.ts`
- `client/src/game/fx/projectileArc.ts`
- `client/src/game/fx/impactEffects.ts`
- `client/src/game/fx/drawSpeechBubble.ts`
- `client/src/game/fx/fxManager.ts`
- `client/src/game/__tests__/projectileArc.test.ts`

---

## 3. Subtasks

- [ ] Implement `drawItemSprite.ts` drawing recognizable, crisp 2D vector icons for all 17 items (`pen`..`rock` Common + `egg`..`shoe` Rare), reusable both in student hands/desks, airborne arcs, and Next-Item HUD preview canvas/SVG.
- [ ] Implement `projectileArc.ts` computing parabolic flight trajectories $x(u), y(u)$, spin rotation $\theta(u)$, motion trails, and depth scaling from thrower hand to teacher target.
- [ ] Implement pre-allocated `impactEffects.ts` pools (`<= 48` particles, `<= 12` chalkboard decals) rendering comic Chalk Yellow impact stars, dripping egg yolk splats, radial blue water droplets, chalk/clay dust puffs, bouncing deflected items, and `+1`/`+2`/`-2` score popups.
- [ ] Implement `drawSpeechBubble.ts` rendering comic classroom speech bubbles in English or Bangla (`uiStore.getState().lang`) during `FAKEOUT` (*"Who whispered?!"* / *"কে কথা বলে?!"*) and `SCOLDING` (*"Hold your ears!"* / *"কান ধরে দাঁড়াও!"*).
- [ ] Wire `fxManager.ts` cleanly into `ClassroomCanvas` and write unit tests for parabolic arc interpolation and bounded pool recycling.

---

## 4. Acceptance Criteria

- Charging visibly raises the exact upcoming item in the student's hand with tremor near `100%`; releasing early drops the arm smoothly back to `idle` with zero orphaned projectiles.
- Landed Common and Rare items trigger distinct visual impacts and stagger intensity on the teacher rig at 60fps.
