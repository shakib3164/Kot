# UI-03 — Round End Summary Popup, Match Podium & App Screen Router

- **ID:** `UI-03`
- **Slug:** `UI-03-round-and-match-end`
- **Wave:** `6`
- **Domain:** `ui`
- **Depends:** `UI-01`, `UI-02`
- **Requires Decisions:** `PD-02`
- **Status:** `[ ]`

---

## 1. Objective

Implement the **Round End Summary Popup** (`RoundEndModal.tsx`), the **Match Summary Podium & Awards Screen** (`MatchSummaryModal.tsx`), and wire the complete top-level screen lifecycle inside `client/src/App.tsx` (`Landing -> Waiting Room -> Classroom + Round End -> Match Summary -> Play Again`).

---

## 2. Files Owned

- `client/src/features/summary/RoundEndModal.tsx`
- `client/src/features/summary/MatchSummaryModal.tsx`
- `client/src/features/summary/PodiumDisplay.tsx`
- `client/src/features/summary/index.ts`
- `client/src/App.tsx`
- `client/src/__tests__/roundAndMatchEnd.test.tsx`

---

## 3. Subtasks

- [ ] Build `RoundEndModal.tsx` (`docs/screens/round-end-popup.md`) displaying landed throws & item counts, caught/scolded callout (`-2 pts` with `0` floor badge), live standings progress toward Target Score, `5.0s -> 0.0s` auto-advance countdown, and Host **Next Round** immediate skip button (`PD-02`).
- [ ] Build `PodiumDisplay.tsx` and `MatchSummaryModal.tsx` (`docs/screens/match-summary.md`) displaying the 3-step wooden desk podium, classroom superlative awards (`Top Backbencher`, `Most Scolded`, `Heavy Artillery` / `Sharpshooter`) with Lucide icons, full final standings, and Host **Play Again** (`match:playAgain`) + **Leave Room** buttons.
- [ ] Wire `client/src/App.tsx` connecting `LandingPage`, `WaitingRoomPage`, `ClassroomPage`, global `TutorialModal` / `HowToPlayModal`, `RoundEndModal`, and `MatchSummaryModal` with smooth transitions and sound triggers (`playRoundEnd`, `playMatchWin`).
- [ ] Write Vitest component/integration tests verifying multi-player caught display in Round End, Host `Next Round` & `Play Again` permissions, and `en`/`bn` award localization.

---

## 4. Acceptance Criteria

- Complete end-to-end game loop works seamlessly from Landing -> Waiting -> Multi-Round Gameplay -> Round End Popups -> Match Summary Podium -> Play Again without page reload.
- Zero emojis in buttons and strict feature isolation preserved (`npm run check` green).
