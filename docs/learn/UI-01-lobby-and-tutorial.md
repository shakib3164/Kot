# Learner Note — UI-01: Landing Lobby, Waiting Room, Host Settings, Tutorial & Help

## 1. What Was Built
Implemented the pre-match classroom UI and onboarding flows: **Landing Lobby** (`LobbyForm`, `LandingPage`), **Waiting Room** (`RoomHeaderBar`, `BenchPreviewCard`, `HostSettingsCard`, `WaitingRoomPage`), the **4-Card Skippable Story Tutorial** (`TutorialModal`), and the persistent **How to Play Modal** (`HowToPlayModal`) with full `en`/`bn` live switching.

## 2. Key Design & Engineering Decisions
- **Zero-Emoji Tactile Buttons:** Every interactive button uses `lucide-react` icons and the shared `Button` primitive (`kot/no-emoji-in-buttons` enforced at lint time).
- **Strict Feature Isolation:** `features/lobby/` and `features/tutorial/` never import each other; `pages/` compose them cleanly under 120 lines.
- **Audio Gesture Unlock on Click:** Create/Join/Start handlers invoke `classroomAudio.unlock()` so Web Audio is ready before the first round starts.

## 3. Tricky Edge Cases & How We Solved Them
- **URL Invite Prefill (`?room=CODE`):** `LobbyForm` reads `window.location.search` on mount, normalizes uppercase `4–6` character codes, and clears validation banners as soon as the user edits their name or room code.
- **Host vs. Guest Settings:** `HostSettingsCard` disables inputs and renders a `Lock` badge (`Host Only`) for non-host players while allowing the Host to toggle Target Score, Difficulty, Rare Items, and AI Bots live.

## 4. How Layers Connect
Pages compose isolated `features/lobby/` and `features/tutorial/` slices; `LobbyForm`, `HostSettingsCard`, `RoomHeaderBar`, and `WaitingRoomPage` call typed actions in `services/socket/socketClient.ts` while reading reactive state from `useGameStore` and `useUiStore`.

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `46/46` Vitest tests including `lobbyAndTutorial.test.tsx`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Keeping features isolated and pages thin makes complex onboarding and room flows easy to test and maintain.
