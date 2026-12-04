# Design System & Responsive UI Rules — Kot!

**Kot!** pairs a warm, nostalgic South Asian school classroom aesthetic with crisp notebook-paper UI cards and tactile physical-feeling buttons.

---

## 1. Classroom Color Tokens

Define these canonical tokens in `client/src/styles/theme.css` (Tailwind v4 `@theme` / CSS custom properties):

| Token | Hex | Usage |
| :--- | :---: | :--- |
| `--color-chalkboard` | `#1E3A2F` | Primary chalkboard surface, hero headers, dark contrast panels |
| `--color-chalkboard-light` | `#244738` | Elevated chalkboard gradients, secondary dark badges |
| `--color-wood-frame` | `#8B5A2B` | Chalkboard frame, panel borders, tactile button shadows |
| `--color-wall-cream` | `#F5F0E1` | Classroom plaster background, viewport letterbox fill |
| `--color-desk-wood` | `#A46B39` | Student benches/desks primary surface |
| `--color-desk-shadow` | `#7C4D25` | Bench depth bevels, dark wood trim |
| `--color-paper-card` | `#FFFDF7` | Modals, lobby cards, scoreboard sheets |
| `--color-paper-rule` | `#E4DEC9` | Subtle notebook horizontal rules & card dividers |
| `--color-ink` | `#1F2421` | Primary readable body & heading text (`> 12:1` contrast on paper) |
| `--color-ink-muted` | `#525B56` | Secondary labels, helper hints, timestamps |
| `--color-chalk-yellow` | `#F4D35E` | Primary CTA accent, Rare item (`+2 pt`) highlight, impact stars |
| `--color-chalk-yellow-dark` | `#C8A227` | Bottom 3D press border for Chalk Yellow primary buttons |
| `--color-danger-red` | `#D64545` | `WATCHING` warning state, `-2` penalties, Caught badges, Leave button |
| `--color-safe-green` | `#2E8B57` | `WRITING` safe badge, `+1`/`+2` score popups, Ready/Start accents |

---

## 2. Typography (`en` & `bn`)

- **English Display / UI:** Clean geometric rounded sans (`'Plus Jakarta Sans'`, `'Inter'`, system sans fallback) for crisp numbers and tactile buttons.
- **Bangla (`bn`) Harmony:** Pair with `'Hind Siliguri'` / `'Noto Sans Bengali'` (loaded cleanly with `font-display: swap` and system Bangla fallbacks) with `line-height: 1.55` on Bangla body copy so *matra* and conjunct vowel marks (`কার` / `ফলা`) never clip inside buttons or badges.
- **Tabular Numerals:** Scoreboards, timers, and charge percentages always apply `font-variant-numeric: tabular-nums` to prevent layout jitter.

---

## 3. Strict Button Rules (NO EMOJIS + Tactile Physics)

### 3.1 Zero-Emoji Rule (Mandatory)
- **NEVER place Unicode emojis inside any `<button>` or clickable action control** (e.g., no rocket, dice, speaker, globe, or trophy emojis in buttons).
- Every button uses crisp **`lucide-react` icons** (`size={18}` or `size={20}`, `strokeWidth={2.25}`) paired with concise localized text labels (or `aria-label` for compact HUD icon buttons like Mute / Help).
- Enforced automatically by `scripts/eslint-kot-plugin.mjs` (`kot/no-emoji-in-buttons`).

### 3.2 Unified Tactile Button Specification (`client/src/components/ui/Button.tsx`)
All buttons share one component primitive with consistent geometry and press physics:
- **Shape:** Rounded rectangle (`rounded-xl` / `12px` radius), `2px` crisp border, bold label (`font-semibold`), `gap-2` icon-text spacing, minimum tap target **`44 × 44px`** (`56px+` height for the main Throw button).
- **Tactile Press Animation:**
  - Resting: Solid bottom bevel shadow (`shadow-[0_4px_0_0_var(--btn-edge)]`), `translate-y-0`.
  - Hover (`@media (hover: hover)`): `-translate-y-[1px]` + `shadow-[0_5px_0_0_var(--btn-edge)]` (`transition-transform duration-100`).
  - Active / Pressed (`:active` or keyboard active): `translate-y-[3px]` + `shadow-[0_1px_0_0_var(--btn-edge)]`—giving immediate physical switch feedback.
  - Disabled: `opacity-55 cursor-not-allowed translate-y-0 shadow-[0_2px_0_0_var(--btn-edge)]`.
- **Variants:**
  - `primary` (Chalk Yellow `#F4D35E`, dark ink `#1F2421`, edge `#B8921E`) — Create Room, Start Match, Play Again.
  - `secondary` (Notebook Paper `#FFFDF7`, ink `#1F2421`, border/edge `#8B5A2B`) — Join Room, How to Play, Next/Back, Language Toggle.
  - `success` (Chalk Green `#2E8B57`, white text, edge `#1D5E3A`) — Ready / Next Round.
  - `danger` (Red Marker `#D64545`, white text, edge `#982929`) — Leave Room.
  - `throw` (Dedicated oversized tactile hold-action button with circular/bar progress ring, `touch-action: none`, `select-none`, context-menu disabled).

---

## 4. Notebook Paper Cards & Modals

- Lobby panels, Tutorial cards, How to Play, Round End, and Match Summary render as **Notebook Paper sheets** (`bg-[#FFFDF7]`, `border-2 border-[#8B5A2B]`, soft drop shadow, subtle left red margin line accent on large modals).
- Header strips use Chalkboard Slate (`#1E3A2F`) with Chalk Yellow / Cream typography so players always feel anchored inside the classroom.

---

## 5. Responsive & Mobile Landscape Rules

1. **Desktop & Tablet (`>= 768px`):**
   - Centered classroom stage canvas surrounded by slim top HUD bar (Room code, Target score, Mini standings, Mute, Language, Help, Leave) and bottom dock (Next-Item preview card, linear charge meter, and Hold-to-Throw CTA + `Space` keycap hint).
2. **Mobile Landscape (`max-height: 540px` and `orientation: landscape`):**
   - Full-viewport classroom stage maximizing vertical bench visibility.
   - Ultra-compact translucent top HUD strip (`36px` height) showing top scores, teacher status pill, and icon controls (`Volume2`/`VolumeX`, `Languages`, `CircleHelp`).
   - **Right-Thumb Action Zone:** Oversized tactile **HOLD TO THROW** button (`>= 84 × 84px`) + Next-Item preview anchored in the bottom-right corner (`env(safe-area-inset-right)` respected) so the player's thumb never blocks the chalkboard or their seated student!
3. **Narrow Portrait Phones (`max-width: 640px` and `orientation: portrait` during Classroom Stage):**
   - Lobby and Waiting Room work comfortably in **both** portrait and landscape so typing names/room codes with the mobile keyboard is effortless.
   - Once the **Classroom Stage** opens on a narrow portrait viewport, render a clean, dismissible **Rotate to Landscape Banner / Adaptive Stage Frame** (`Smartphone` Lucide icon rotated + localized prompt) while still keeping the scaled `16:9` canvas + bottom thumb Throw dock 100% playable even if OS rotation lock is enabled!
4. **Touch Hygiene on Throw Control:**
   - Apply `touch-action: none`, `-webkit-touch-callout: none`, `user-select: none`, and `onContextMenu={(e) => e.preventDefault()}` on the Throw button and canvas container; listen to `pointerdown`, `pointerup`, `pointercancel`, and `window.blur` so stuck charges can **never** occur.
