# FND-03 — Classroom Design Tokens, Tactile UI, Bilingual i18n & Stores

- **ID:** `FND-03`
- **Slug:** `FND-03-theme-i18n-and-ui`
- **Wave:** `2`
- **Domain:** `foundation`
- **Depends:** `FND-01`, `FND-02`
- **Requires Decisions:** `PD-01`, `PD-05`
- **Status:** `[~]`

---

## 1. Objective

Build the client design foundation: classroom color/typography tokens, reusable tactile Lucide-icon buttons (zero emojis) and notebook-paper card/modal primitives, full English (`en`) and Bangla (`bn`) localization dictionaries, Zustand `uiStore` + `gameStore` slices, and the isolated Socket.IO client service boundary.

---

## 2. Files Owned

- `client/src/styles/theme.css`
- `client/src/components/ui/Button.tsx`
- `client/src/components/ui/PaperCard.tsx`
- `client/src/components/ui/Modal.tsx`
- `client/src/components/ui/Badge.tsx`
- `client/src/components/ui/LanguageToggle.tsx`
- `client/src/components/ui/MuteToggle.tsx`
- `client/src/i18n/en.json`
- `client/src/i18n/bn.json`
- `client/src/i18n/index.ts`
- `client/src/stores/uiStore.ts`
- `client/src/stores/gameStore.ts`
- `client/src/services/socket/socketClient.ts`
- `client/src/__tests__/ui-and-i18n.test.tsx`

---

## 3. Subtasks

- [ ] Author `client/src/styles/theme.css` defining all classroom palette tokens (`#1E3A2F` chalkboard, `#F5F0E1` wall, `#A46B39` wood, `#FFFDF7` notebook paper, `#F4D35E` chalk yellow, `#D64545` red, `#2E8B57` green) and Bangla-friendly line heights.
- [ ] Build `Button.tsx` with unified rounded-rectangle geometry, 3D bottom-bevel press physics (`active:translate-y-[3px]`), `lucide-react` icon slots, and zero emojis; build `PaperCard`, `Modal`, `Badge`, `LanguageToggle`, and `MuteToggle`.
- [ ] Author complete, key-parity-checked `en.json` and `bn.json` covering Lobby, Waiting Room, 4-card Tutorial story, How to Play, HUD, all 17 item names, teacher fake-out/scold bubbles, Round End, Match Awards, and error codes.
- [ ] Create `uiStore.ts` (`lang`, `audioMuted`, `tutorialSeen`, `helpOpen` synced with `localStorage`) and `gameStore.ts` (room/match state, `clockOffsetMs`, local input state readable via `.getState()` at 60fps).
- [ ] Implement `client/src/services/socket/socketClient.ts` as the **sole** `socket.io-client` boundary wiring `ServerToClientEvents` updates and `clock:ping` median offset calculation into `gameStore`.
- [ ] Add Vitest tests verifying `en.json` === `bn.json` key parity, `Button` tactile states, and `uiStore` persistence.

---

## 4. Acceptance Criteria

- Every key in `en.json` exists in `bn.json` with non-empty localized text (including the exact Opening Story in `Guideline.md` Section 2).
- `socket.io-client` is imported nowhere outside `client/src/services/socket/`.
- `npm run check` passes cleanly.
