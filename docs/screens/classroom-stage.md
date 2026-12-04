# Screen Spec: Classroom Stage & In-Game HUD (`docs/screens/classroom-stage.md`)

- **Owning Chunks:** `GFX-01`, `GFX-02` (2D Canvas) + `UI-02` (HUD & Responsive Controls)
- **View Component:** `client/src/pages/ClassroomPage.tsx`
- **Active When:** Room `phase` is `'IN_MATCH'` (`WRITING`, `TELEGRAPH`, `FAKEOUT`, `WATCHING`, or `ROUND_END` background).

---

## 1. Layer Stack

1. **Base Layer (`ClassroomCanvas`):** Full-container DPR-aware `1920 × 1080` (1080p) HTML5 Canvas 2D rendering the chalkboard, teacher rig, 3 rows of wooden benches seated back-to-front, student rigs, desk items, projectile arcs, splats, and localized speech bubbles at 60fps.
2. **Top HUD Bar (Compact Non-Occluding Overlay):**
   - **Left:** Round badge (`Round 3`) + Target Score pill (`Target` Lucide icon + `10 pts`) + Teacher State Pill (`WRITING` in Chalk Green `#2E8B57`, `WAIT…` in Chalk Yellow `#F4D35E`, `WATCHING!` in Red Marker `#D64545`, plus `Flame` icon badge when **Rage Mode** is active).
   - **Center:** Compact live leaderboard chips (top 4 + local player always visible with live tabular scores).
   - **Right:** Tactile compact buttons (Lucide icons, zero emojis): `Volume2`/`VolumeX` (Mute), `Languages` (`EN/BN`), `CircleHelp` (How to Play), `LogOut` (Leave confirmation).
3. **Action & Next-Item Dock (Bottom / Thumb Zone):**
   - **Next-Item Preview Card:** Notebook mini-card displaying a clean vector preview of `nextItemId`, localized item name, tier badge (`Common +1` or `Rare +2` in Chalk Yellow), and charge duration (`1.8s` / `2.2s`).
   - **Charge Progress Bar:** High-contrast smooth 60fps fill bar (`0% -> 100%`) driven via `requestAnimationFrame` from `chargeStartedAtMs`, turning Chalk Yellow above `75%` and flashing Red if holding during `WATCHING`.
   - **Tactile HOLD TO THROW Button (`ThrowButton.tsx`):**
     - Uses `Send` / `Crosshair` Lucide icon + `HOLD TO THROW` (`ধরে রাখো = মারো` / release hint `ছেড়ে দাও = থামো`).
     - Supports simultaneous `Space` key hold and pointer/touch hold (`pointerdown` -> `throw:chargeStart`, `pointerup`/`pointercancel`/`blur` -> `throw:chargeCancel`).
     - When local player is `CAUGHT` for the remainder of the round, displays disabled scolded state (`AlertTriangle` icon + *"Caught! Wait for next round"* / *"কট খেয়েছ! পরের রাউন্ডের অপেক্ষা করো"*).

---

## 2. Mobile Landscape & Narrow-Screen Adaptation

- **Landscape Mode (`orientation: landscape` and `height <= 540px`):**
  - Top HUD collapses into a slim `36px` floating corner strip so 100% of the 3-row classroom remains unobstructed.
  - **Next-Item Pill + Oversized Thumb Throw Button (`88 × 88px`)** dock cleanly into the bottom-right thumb zone (`padding-right: max(12px, env(safe-area-inset-right))`).
- **Narrow Portrait Prompt (`orientation: portrait` and `width < 640px`):**
  - Displays a non-blocking top prompt banner (`RotateCcw` / `Smartphone` Lucide icon + *"Rotate phone to landscape for the best classroom view"* / *"ভালোভাবে খেলতে ফোনটি আড়াআড়ি (Landscape) করো"*) with a dismiss `X` button, while scaling the `16:9` canvas above a dedicated bottom thumb Throw dock so portrait-locked users can still play without overlap.
