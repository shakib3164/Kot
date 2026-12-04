# Learner Note — FND-03: Classroom Design Tokens, Tactile UI, Bilingual i18n & Stores

## 1. What Was Built
Built the client design and state foundation for **Kot!**: classroom color/typography tokens in `theme.css`, unified tactile Lucide-icon UI primitives (`Button`, `PaperCard`, `Modal`, `Badge`, `LanguageToggle`, `MuteToggle`), complete `en.json` and `bn.json` localization dictionaries, Zustand `uiStore` + `gameStore` slices, and the isolated `socketClient.ts` transport boundary.

## 2. Key Design & Engineering Decisions
- **Pure UI Primitives:** `LanguageToggle` and `MuteToggle` accept state and callbacks as props rather than importing Zustand stores directly, honoring the ESLint rule that `components/ui/` never couples to `stores/`.
- **Rolling-Median Clock Sync (`socketClient.ts`):** Sampling `clock:ping` on connect and every `10s`, taking the median of the last 3 offset estimates, prevents transient network spikes from jittering client charge bars or round countdowns.
- **60fps Store Design (`gameStore.ts`):** Stores `match`, `lastLaunch`, `lastImpact`, `lastCatch`, and `getEstimatedServerNowMs()` cleanly so `GFX-01`/`GFX-02` can read them via `.getState()` inside `requestAnimationFrame` without React re-renders.

## 3. Tricky Edge Cases & How We Solved Them
- **Private-Mode `localStorage` Safety:** Wrapped `localStorage` and `sessionStorage` reads/writes in `try/catch` helpers so strict browser privacy modes never throw runtime exceptions.
- **Bangla Typography & Key Parity:** Added `line-height: 1.55` for `[lang='bn']` so Bangla vowel marks never clip, and added an automated Vitest parity check asserting `en.json` and `bn.json` share the exact same key tree.

## 4. How Layers Connect
`socketClient.ts` is the sole file importing `socket.io-client`, pushing typed `@kot/shared` server events into `gameStore`; `components/ui/` and `i18n/` remain completely decoupled from networking and game rules.

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `20/20` Vitest tests including `ui-and-i18n.test.tsx`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Keeping UI primitives stateless and isolating `socket.io-client` to a single file makes testing and Wave 3–5 parallel development effortless.
