# Learner Note — UI-02: In-Game HUD, Hold-to-Throw Control & Mobile Landscape Mode

## 1. What Was Built
Built the live gameplay HUD and responsive input layer (`client/src/features/hud/` and `client/src/pages/ClassroomPage.tsx`): unified `Space` + touch/pointer hold input (`useThrowInput`), 60fps `rAF` charge progress meter (`ThrowControlDock`), Next-Item vector preview (`NextItemCard`), compact `TopHudBar` with Teacher & Rage Mode badges, `useClassroomAudioSync`, and `LandscapePromptBanner`.

## 2. Key Design & Engineering Decisions
- **Zero-Rerender Charge Progress Bar:** `ThrowControlDock` updates `barRef.current.style.width` directly inside `requestAnimationFrame` reading `useGameStore.getState()`, keeping React idle during 60fps charging.
- **Unified Hold Hygiene:** `useThrowInput` uses a `holdingRef` guard to ignore keyboard `e.repeat` and deduplicate `pointerup`, `pointercancel`, `window.blur`, and `visibilitychange`, guaranteeing charges never get stuck.

## 3. Tricky Edge Cases & How We Solved Them
- **Mobile Touch Callout Prevention:** Applied `touch-action: none`, `select-none`, `-webkit-touch-callout: none`, and `onContextMenu={(e) => e.preventDefault()}` on `ThrowControlDock` so long-pressing Throw on iOS/Android never pops a context menu.
- **Caught Input Lock:** When `poseState === 'CAUGHT'`, `useThrowInput(disabled)` automatically cancels any local hold state without emitting extra cancel packets and locks the Throw button.

## 4. How Layers Connect
`ClassroomPage.tsx` (35 lines) composes `ClassroomCanvas` + `ClassroomFxManager` with `features/hud/` components, while `useClassroomAudioSync` bridges `gameStore` events to `classroomAudio`.

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `49/49` Vitest tests including `throwInputAndHud.test.tsx`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Combining `holdingRef` deduplication with `window.blur` and `visibilitychange` listeners eliminates stuck-input bugs across desktop and mobile browsers.
