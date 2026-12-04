# Learner Note — GFX-02: Throw Animations, 2D Projectile Arcs, Impacts & Speech Bubbles

## 1. What Was Built
Implemented the classroom 2D FX layer (`client/src/game/fx/`): crisp vector sprites for all 17 Common & Rare items (`drawItemSprite.ts`), parabolic 2D projectile flight arcs (`projectileArc.ts`), pre-allocated GC-free particle/decal/popup pools (`impactEffects.ts`), localized `en`/`bn` teacher speech bubbles (`drawSpeechBubble.ts`), and `ClassroomFxManager` (`fxManager.ts`).

## 2. Key Design & Engineering Decisions
- **Zero-Allocation Ring Buffers (`ImpactEffectsPool`):** Pre-allocated fixed-size arrays (`48` particles, `12` decals, `16` popups) with circular cursor overwrite eliminate per-frame garbage collection during intense multi-player throws.
- **Reusable 17-Item Sprite Renderer:** `drawItemSprite` accepts `(ctx, itemId, x, y, scale, rotationRad)` so both airborne 1080p projectiles and UI Next-Item previews share one vector art source.

## 3. Tricky Edge Cases & How We Solved Them
- **Deduplicating Impact & Catch Popups in 60fps `rAF`:** `ClassroomFxManager` tracks `lastHandledImpactId` and `lastHandledCatchAtMs` so each server `throw:impact` or `player:caught` event spawns particles/popups exactly once across 60fps frames.

## 4. How Layers Connect
`ClassroomFxManager.renderOverlay` plugs directly into `ClassroomCanvas`'s `onRenderOverlay` prop and reads `useGameStore.getState()` and `useUiStore.getState().lang` with zero React re-renders.

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `38/38` Vitest tests including `projectileArc.test.ts`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Fixed-size ring-buffer pools give 60fps visual juice with predictable memory on mobile browsers.
