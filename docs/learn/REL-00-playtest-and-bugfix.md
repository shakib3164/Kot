# Learner Note — REL-00: Local Multi-Player Playtesting & Bug Fix Pass

## 1. What Was Built
Completed a full local playtesting and UX refinement pass across desktop and mobile (portrait + landscape) viewports on `feat/REL-00-playtest-and-bugfix` before final release (`REL-01`). Fixed Socket.IO reconnect/create-room edge cases, pointer-capture throw cancellation, gameplay tuning (`MAX_PLAYERS = 9`, selectable `botCount: 0..8`, `WATCHING_GRACE_MS = 100`), red caught canvas feedback, decluttered `RoundEndModal`, fixed modal/waiting-room footers, and responsive mobile portrait/landscape layouts.

## 2. Key Design & Engineering Decisions
- **Responsive Stage Layout (`getStageLayout`):** Instead of letterbox or cropping a fixed `1920x1080` stage in portrait, portrait mode adapts the logical stage width to `1080` and dynamically matches container height so all 9 seats remain visible with zero top/bottom empty bars.
- **3-Column Landscape HUD:** In landscape (`ClassroomPage.tsx`), `TopHudBar` moves to the left sidebar and `ThrowControlDock` (with a vertical `--charge-pct` bar) moves to the right sidebar, maximizing 16:9 classroom width on phones.
- **Fixed Action Footers:** Added an optional `footer` slot in `Modal.tsx` and a fixed bottom bar in `WaitingRoomPage.tsx` so **Start Class!**, **Next Round Now**, **Play Again**, and **Leave Room** stay pinned while content scrolls.

## 3. Tricky Edge Cases & How We Solved Them
- **Throw Pointer Capture:** `onPointerLeave={onPointerUp}` on the Throw button cancelled throws immediately on mobile/touch micro-movement; switched to `setPointerCapture` in `useThrowInput.ts` so holding stays active until `pointerup`/`pointercancel`.
- **Portrait Scroll Lock:** Global `overflow: hidden` on `html, body` froze scrolling in `WaitingRoomPage`; moved overflow clipping strictly onto `ClassroomPage` (`h-dvh overflow-hidden`) while keeping `overscroll-behavior-y: contain` globally.
- **Button & Badge Text Overflow:** Removed `whitespace-nowrap` on `Button.tsx` and added `max-w-full` + `truncate` on `Badge.tsx` with compact `max-sm:portrait:` and `max-lg:landscape:` scales.

## 4. How Layers Connect
All protocol changes (`botCount`, `MAX_PLAYERS = 9`, `WATCHING_GRACE_MS = 100`) stayed anchored in `@kot/shared` constants and Zod schemas, propagated cleanly to `server/src/rooms/` and `server/src/bots/`, and rendered reactively across `client/src/features/`, `client/src/game/`, and `client/src/pages/` with zero ESLint boundary violations.

## 5. Verification & Takeaway Rule
`npm run check` passes (`typecheck`, `eslint --max-warnings=0`, `52/52` Vitest tests across `14` files, and `check-docs.mjs`). **Takeaway:** Always test both portrait and narrow mobile landscape aspect ratios with real `div` bounds—a `16:9` desktop stage and fixed-height modals behave very differently on `375x667` and `844x390` viewports.
