# UI-01 — Landing Lobby, Waiting Room, Host Settings, Tutorial & Help

- **ID:** `UI-01`
- **Slug:** `UI-01-lobby-and-tutorial`
- **Wave:** `5`
- **Domain:** `ui`
- **Depends:** `FND-02`, `FND-03`, `ENG-02`, `ENG-03`, `AUD-01`
- **Requires Decisions:** `PD-01`, `PD-03`, `PD-05`
- **Status:** `[ ]`

---

## 1. Objective

Implement the pre-match classroom onboarding and room management screens: **Landing Lobby** (Create/Join room, URL `?room=` auto-fill), **Room Waiting** (live 3-row backbencher seat diagram, copy code/invite link, Host room settings + AI Bots toggle), the **4-Card Skippable Story Tutorial**, and the persistent **How to Play Modal** in English (`en`) and Bangla (`bn`).

---

## 2. Files Owned

- `client/src/features/lobby/LobbyForm.tsx`
- `client/src/features/lobby/BenchPreviewCard.tsx`
- `client/src/features/lobby/HostSettingsCard.tsx`
- `client/src/features/lobby/RoomHeaderBar.tsx`
- `client/src/features/lobby/index.ts`
- `client/src/features/tutorial/TutorialModal.tsx`
- `client/src/features/tutorial/HowToPlayModal.tsx`
- `client/src/features/tutorial/index.ts`
- `client/src/pages/LandingPage.tsx`
- `client/src/pages/WaitingRoomPage.tsx`
- `client/src/__tests__/lobbyAndTutorial.test.tsx`

---

## 3. Subtasks

- [ ] Build `LobbyForm.tsx` & thin `LandingPage.tsx` implementing nickname persistence (`kot_player_name`), Create/Join room flows, `?room=CODE` query parsing, cold-start connection indicator, and localized validation errors (`docs/screens/landing-lobby.md`).
- [ ] Build `RoomHeaderBar.tsx`, `BenchPreviewCard.tsx` (live `Row 3 -> Row 2 -> Row 1` visual bench preview), `HostSettingsCard.tsx` (`PD-01`: Target Score `5/10/15/20`, Difficulty `Chill/Normal/Strict`, Rare Items toggle, AI Bots toggle), and thin `WaitingRoomPage.tsx` (`docs/screens/room-waiting.md`).
- [ ] Build `TutorialModal.tsx` with the 4 skippable story/mechanic cards (`kot_tutorial_seen`), inline `EN / বাংলা` toggle, and **Skip / Back / Next** tactile Lucide buttons (`docs/screens/tutorial-and-help.md`).
- [ ] Build `HowToPlayModal.tsx` documenting all 17 Common/Rare items, charge/cancel timings, fake-outs, `150ms` grace fairness, Rage Mode, `-2` penalties, and desktop/mobile controls, plus a **Replay Tutorial** trigger.
- [ ] Verify strict feature isolation (`features/lobby/` never imports `features/tutorial/` directly; pages compose them cleanly) and write component tests for first-visit tutorial skip/complete, `en`/`bn` switching, and Host vs. Guest controls.

---

## 4. Acceptance Criteria

- Zero Unicode emojis inside any button (`lucide-react` icons + tactile press styles everywhere).
- Host can create a room, toggle settings/AI bots, copy invite link, and start a match once `>= 2` participants are seated.
- `npm run check` passes cleanly.
