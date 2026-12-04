# Learner Note — UI-03: Round End Summary Popup, Match Podium & App Screen Router

## 1. What Was Built
Implemented the end-of-round and end-of-match summary screens (`RoundEndModal`, `PodiumDisplay`, `MatchSummaryModal`) and wired the complete client screen lifecycle (`Landing -> Waiting Room -> Classroom + Round End -> Match Summary -> Play Again`) inside `client/src/App.tsx`.

## 2. Key Design & Engineering Decisions
- **Clock-Synced Round Countdown (`PD-02`):** `RoundEndModal` computes `remainingSec` from `autoAdvanceAtMs - getEstimatedServerNowMs()` so all players see a synchronized `5s -> 0s` countdown even with Render Singapore RTT differences.
- **2nd–1st–3rd Visual Podium Order:** `PodiumDisplay` arranges `[#2, #1, #3]` horizontally with stepped desk heights so the champion stands tallest in the center.

## 3. Tricky Edge Cases & How We Solved Them
- **Match End Precedence Over Round End:** `RoundEndModal` returns `null` when `room?.phase === 'MATCH_END'` so `MatchSummaryModal` never stacks behind a stale round popup.
- **Bilingual Superlative Awards:** `MatchSummaryModal` maps `award.*` keys cleanly to localized `en`/`bn` labels and Lucide icons with zero emojis.

## 4. How Layers Connect
`App.tsx` connects `getSocket()` once on mount, syncs `document.documentElement.lang`, and composes isolated pages (`LandingPage`, `WaitingRoomPage`, `ClassroomPage`) with global modals (`TutorialModal`, `HowToPlayModal`, `RoundEndModal`, `MatchSummaryModal`).

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `51/51` Vitest tests including `roundAndMatchEnd.test.tsx`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Routing views purely from authoritative `room.phase` eliminates client-side navigation desyncs on reconnect or Play Again.
