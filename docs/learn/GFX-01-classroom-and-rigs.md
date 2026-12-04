# Learner Note — GFX-01: 3-Row Classroom Stage & Articulated 2D Character Rigs

## 1. What Was Built
Built the DPR-aware **1080p (`1920 × 1080`)** HTML5 Canvas 2D classroom stage (`client/src/game/stage/` and `client/src/game/rigs/`): sunlit classroom walls, slate-green chalkboard with progressive chalk writing, 3 wooden bench rows with backbencher seating projection, articulated human-like student & teacher rigs, and the 60fps `ClassroomCanvas` loop.

## 2. Key Design & Engineering Decisions
- **1080p Logical Coordinate Space (`1920 × 1080`):** Scaling via `Math.min(w / 1920, h / 1080)` and capping `dpr <= 2` keeps vector lines razor-sharp on Retina/1080p displays while preventing mobile GPU fill-rate stalls.
- **Bench Layering Sandwich:** Drawing `drawBenchBack -> drawStudentRig -> drawBenchFront -> drawStudentDeskProps` per row (`1 -> 2 -> 3`) makes students look genuinely seated behind wooden desks, while `CAUGHT` (`-44px` Y offset) elevates them clearly into *kan dhora* standing pose.
- **Zero React Re-Renders in `rAF`:** `ClassroomCanvas` reads `useGameStore.getState()` directly inside `requestAnimationFrame` and exposes an `onRenderOverlay` callback for `GFX-02` FX/projectiles.

## 3. Tricky Edge Cases & How We Solved Them
- **Mobile Landscape & Portrait Letterboxing:** `computeViewportTransform` centers the `16:9` classroom inside warm `#F5F0E1` wall fill so benches, chalkboard, and nameplates never stretch or clip on any screen ratio.
- **Deterministic Rig Identity:** `rigAppearance.ts` uses an FNV-1a string hash of `playerId` so every student keeps consistent skin tone, hair style, tie color, and glasses/ribbon across reconnects.

## 4. How Layers Connect
`client/src/game/` imports only `@kot/shared` and `useGameStore.getState()`, never `socket.io-client`, `features/`, or `pages/`, enforced by ESLint `kot/layer-boundaries`.

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `31/31` Vitest tests including `viewportAndSeats.test.ts`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Separating logical 1080p stage math from DPR physical scaling lets the same 2D classroom look crisp on both 4K monitors and mobile landscape phones.
