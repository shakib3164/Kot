# Kot! — Master Guideline & Antigravity Stage-0 Blueprint

This document is the complete **Stage-0 Architect Blueprint** for **Kot!**, a 2D real-time multiplayer classroom party game built with React, TypeScript, HTML5 Canvas 2D, and Node.js + Socket.IO, hosted as a single Web Service on **Render (Singapore)**.

Give this file to your **Antigravity** agent to execute **Stage 0 (`DOC-00`)**, which generates `AGENTS.md` and the full `docs/` tree before any application code or `npm install` runs.

---

## 1. Stage-0 Agent Instructions (`DOC-00`)

You are acting as the **Stage-0 Software Architect** for **Kot!**.
- **DO NOT** run `npm install`, scaffold Vite/Node projects, or write `src/` code during `DOC-00`.
- **DO** generate `AGENTS.md` (strictly `< 12,000` characters) and the complete `docs/` directory tree defined in Section 9.
- **STOP** after completing `DOC-00`, mark `DOC-00` as `[x]` in `docs/IMPLEMENTATION_PLAN.md`, and present all `PD-*` items for human sign-off before starting `FND-01`.

---

## 2. Product Vision & Opening Story

**Game Title:** `Kot!`
**Genre:** 2D web-based multiplayer "Red Light, Green Light" classroom chaos game.
**Players:** Minimum **2 players**, maximum **8 players** per room (plus optional **AI Bots** for solo/2-player playtesting).
**Languages:** **English (`en`)** and **Bangla (`bn`)** via a live language toggle in the lobby, tutorial, and HUD.

### Tutorial Slide 1 — Opening Story (Short, Punchy, 3–4 Sentences)
- **English:**
  > *You're thirty minutes into the most painfully boring lecture of your life, staring at the back of the teacher's head. Every fiber of your soul wants to hurl a brick across the room—of course, in real life you'd get expelled. Not today. Welcome to **Kot!**—empty your backpack, time your throws, and don't get caught!*
- **Bangla (`bn`):**
  > *বিরক্তিকর লেকচারের ৩০ মিনিট পেরিয়ে গেছে, আর স্যারের মাথার পেছন দিকে তাকিয়ে থাকতে থাকতে মেজাজ চরমে। মন চাইছে ব্যাগ থেকে একটা ইট বের করে ছুড়ে মারি—বাস্তবে করলে তো স্কুল থেকেই বের করে দেবে! কিন্তু আজ কোনো বাধা নেই। **Kot!**-এ স্বাগতম—ব্যাগ খালি করো, সুযোগ বুঝে মারো, আর ধরা খেও না!*

---

## 3. Core Gameplay Mechanics & Round Loop

### 3.1 Classroom Seating (Backbencher Fill Order)
- **Layout:** **3 rows of benches** facing the chalkboard at the front, with a **maximum of 3 students per row** (9 seat slots total for up to 8 players).
- **Fill Rule:** Players are seated **from the back row forward** (Row 3 -> Row 2 -> Row 1) to resemble classic backbenchers. Within each occupied row, seated players are **spaced evenly** horizontally (e.g., 1 player centered; 2 players at 1/3 and 2/3; 3 players evenly across left/center/right).

### 3.2 Throw Mechanics, Items & Charging
- **Always-Available Input:** Players can initiate a throw **at any time**, even while the teacher is watching (allowing hilarious accidental catches or risky bluffs).
- **Hold to Charge / Release to Cancel:**
  - Holding the **Throw** button (`Space`, Mouse hold, or Touch-and-hold) charges the throw bar from `0%` to `100%` and plays a clear **throw-charging animation** (student leans back, pulls arm up with the item visibly raised, slight tremor near 100%).
  - **Releasing early** immediately cancels the charge, drops the student's arm back to the desk, and resets the bar to `0%`.
  - Reaching `100%` launches the object along a 2D arc that **physically hits the teacher** (with comic impact stars, stagger/flinch animation, SFX, and item-specific effects like egg yolk splat or water splash).
- **Next-Item Preview:** The HUD and the student's desk/hand preview the next random item from their backpack *before* they hold Throw so they can judge the risk.
- **Item Tiers:**
  - **Common Items (`+1 pt`, `1.8s` charge time, ~80% drop rate):**
    - Pen, Pencil, Eraser, Sharpener, Ruler, Chalk Piece, Crumpled Paper Ball, Water Bottle, Rock.
  - **Rare Items (`+2 pts`, `2.2s` charge time, ~20% drop rate; host-toggleable):**
    - Egg (yolk splat), Brick Phone (heavy metallic thud), Calculator, Geometry Box, Brick Chunk, Full Brick (heavy stagger), Water Balloon (water splash), Shoe.

### 3.3 Teacher State Machine & Fairness
Each round cycles through the following authoritative server states:
1. **`WRITING` (Safe Window):** Teacher faces the chalkboard writing equations/diagrams with continuous chalk-scribbling SFX. Duration: random **`2.5s` to `10.0s`**.
2. **`TELEGRAPH` (Warning):** Chalk sound cuts abruptly; teacher's head twitches and shoulders pivot. Duration: **`0.45s`–`0.65s`** (scales with difficulty & Rage Mode).
   - **Fake-Out (~20% chance):** Teacher pauses chalk and half-turns over one shoulder for `0.4s` with a suspicious speech bubble, then returns to `WRITING` without triggering `WATCHING`.
3. **`WATCHING` (Danger Window):** Teacher turns fully toward the class and scans the benches for **`2.5s` to `4.0s`**.
   - **Latency Grace Buffer:** Apply a **`150ms` server-side grace window** after `WATCHING` begins so players on 70–100ms Render Singapore ping are not unfairly penalized for releasing on time.
   - **Catch Condition:** Any player currently **charging** or in the **`0.3s` throw follow-through** during `WATCHING` (post-grace) is **caught**. Once an object is airborne past follow-through, it safely lands for points.
   - **Multiple Catches:** **Multiple players can be caught in the same round.**
   - **Penalty:** Each caught player loses **`-2` points** (clamped at a floor of `0`—scores never go negative) and enters the **Caught / Scolded** state (standing up at their bench holding their ears / *kan dhora* while the teacher points and scolds them).
4. **`ROUND_END` (Scolding & Summary Popup):**
   - When the `WATCHING` window concludes (or after the teacher finishes scolding caught players), display a **Round End Popup** (`4s–5s` auto-advance or host/ready skip) showing:
     - Successful throws & items landed this round
     - Points gained per player
     - Who was **caught and scolded** (and `-2` deductions)
     - Updated live standings toward the target score
5. **`MATCH_END`:** Triggered when any player reaches or exceeds the host's **Target Score** (`5 / 10 / 15 / 20`, default `10`). Displays final podium, match awards (e.g., *Top Backbencher*, *Most Scolded*, *Heavy Artillery*), and a **Play Again** button.

### 3.4 Teacher Rage Escalation
- Once any player reaches **`>= 70%`** of the target score, the teacher enters **Angry Mode**: red-tinted face, shaking chalk, faster telegraph (`0.35s`), shorter safe window (`2.2s–6.5s`), and slightly higher fake-out frequency (`30%`).

---

## 4. Visual Style, UI Consistency & Responsiveness

### 4.1 Classroom Ambience & Color Palette
Match the environment of a classic school classroom:
- **Chalkboard Primary:** Deep slate green (`#1E3A2F` / `#244738`) with chalk-dust texture and wooden frame (`#8B5A2B`).
- **Classroom Walls:** Warm cream / off-white plaster (`#F5F0E1`).
- **Desks & Benches:** Warm varnished wood (`#A46B39` / `#7C4D25`).
- **UI Cards & Modals:** Notebook paper (`#FFFDF7`) with subtle ruled-line or margin accents and crisp dark ink text (`#1F2421`).
- **Accents:** Chalk Yellow (`#F4D35E`) for highlights/rare items, Red Marker (`#D64545`) for danger/caught/penalties, Chalk Green (`#2E8B57`) for success/safe.

### 4.2 Human-Like 2D Character Rigs & Animations
Render articulated 2D human-like characters on HTML5 Canvas 2D (head, torso, upper/lower arms, hands, hair/accessory variations, seated legs behind bench):
- **Student States:** `idle` (writing in notebook), `charging` (leaning back, arm raised with item clearly visible, charge tremor), `throwing` (forward arm snap + follow-through), `caught` (standing up at bench, holding ears / shocked expression).
- **Teacher States:** `writing` (arm moving across chalkboard), `telegraph` (head turn + shoulder pivot), `fakeout` (glancing over shoulder), `watching` (facing class, eyes scanning left-to-right), `hit` (flinch/stagger + impact stars + bouncing projectile), `scolding` (pointing angrily at caught student(s) with localized speech bubble).

### 4.3 Strict UI & Button Rules
- **NO EMOJIS IN BUTTONS:** Never use Unicode emojis inside any button. Use clean **Lucide icons** paired with concise text labels.
- **Consistent Button System:** Every button shares a unified rounded-rectangle shape, clear typography, and **tactile hover & press animations** (e.g., solid bottom border shadow that depresses smoothly on `:active` / `active:translate-y-[2px]` with subtle hover lift).
- **Mobile & Narrow-Screen Landscape Support:**
  - Fully responsive across desktop, tablet, and mobile browsers.
  - Scale the 2D classroom canvas cleanly using aspect-ratio preserving DPR-aware scaling so benches, teacher, HUD, and Throw button never clip or overlap.
  - On **narrow portrait phones**, automatically adapt or prompt/support **Landscape Mode** (with a compact landscape HUD placing the Throw button in the thumb zone, `touch-action: none`, `select-none`, and disabled context menu on long-press).

---

## 5. Tutorial, How to Play & Localization (`en` / `bn`)

- **Skippable Tutorial (First-Time Overlay):**
  - 4 short, specific cards with a **Skip** button and **Next / Back** controls; completion/skip is saved in `localStorage` (`kot_tutorial_seen`).
  - **Card 1:** The opening classroom story (Section 2).
  - **Card 2:** *Hold to Charge, Release to Cancel* — Common items (`1.8s`, `+1 pt`) vs. Rare items (`2.2s`, `+2 pts`).
  - **Card 3:** *Watch & Listen for the Teacher* — Chalk stops before the teacher turns (`2.5s–4s` scan); watch out for fake-outs!
  - **Card 4:** *Don't Get Caught* — Caught charging = `-2 pts` & scolded; first to the target score wins!
- **How to Play Modal:** Accessible anytime from the Lobby and In-Game HUD. Shows full, detailed instructions: item list & points, charge times, release-to-cancel, fake-outs, Rage Mode, scolding penalties, and desktop/mobile controls.
- **Localization (`client/src/i18n/en.json` & `bn.json`):** Drives all UI labels, buttons, tutorial cards, How to Play text, item names, and live teacher speech bubbles.

---

## 6. Tech Stack & Single-Service Render Architecture

| Layer | Choice | Purpose |
| :--- | :--- | :--- |
| **Workspace** | TypeScript (`strict: true`) + npm workspaces (`shared/`, `client/`, `server/`) | Single-project monorepo with strict shared types. |
| **Client UI** | React 19 + Vite + Tailwind CSS + Lucide Icons | Lobby, modals, HUD, tactile buttons, responsive layout. |
| **Client State** | Zustand | Zero-rerender 60fps canvas reads via `.getState()`. |
| **2D Stage** | HTML5 Canvas 2D (`requestAnimationFrame`) | Articulated human-like rigs, projectile arcs, splats, classroom scene. |
| **Audio** | Web Audio API procedural SFX | Chalk scribble loop, charge hum, whoosh, thud/splat, teacher scold, mute toggle. |
| **Server** | Node.js + Express + Socket.IO + Zod | Authoritative teacher loop, 150ms grace buffer, room state, static client serving. |
| **Hosting** | **Render Free Web Service (Singapore)** | Single service serving built `client/dist` + Socket.IO (`NODE_ENV=production node server/dist/index.js`). |
| **Quality** | Vitest + ESLint (custom plugin) + `tsc --noEmit` + `check-docs.mjs` | Automated `npm run check` guardrail suite. |

### Unidirectional Layering Rules (ESLint-Enforced)
- `shared/`: Pure TypeScript types, item catalog, Zod validators, Socket.IO event contracts (no React, DOM, or Socket.IO runtime).
- `server/src/engine/`: Pure authoritative game state machine & room reducer (no direct Socket.IO emits).
- `server/src/transport/`: Thin Socket.IO handlers + Express static serving + `/health` endpoint.
- `client/src/pages/`: Thin view wrappers only.
- `client/src/features/<feature>/`: Feature-scoped components/hooks (**no cross-feature imports**).
- `client/src/game/`: Pure 2D canvas renderer, articulated rigs, projectile physics, particles (**no `socket.io-client` imports**).
- `client/src/services/socket/`: Single Socket.IO client boundary.

---

## 7. Proposed Defaults (`PD-*`) for `docs/DECISIONS.md`

Seed these as `Proposed` in `docs/DECISIONS.md` (requiring human confirmation before dependent chunks begin):
- **`PD-01` Host Room Settings:** Target score (`5 / 10 / 15 / 20`, default `10`), Rare Items toggle (default `ON`), Teacher Difficulty (`Chill / Normal / Strict`, default `Normal`), AI Bots toggle (default `OFF`, fills up to 4 players when enabled).
- **`PD-02` Round End Popup Duration:** Auto-advances after `5s` (or immediately if the Host clicks **Next Round**).
- **`PD-03` Disconnect & Host Migration:** If a player disconnects mid-match, free their bench seat; if Host disconnects, promote earliest-joined human; if `< 2` players remain, return to Lobby.
- **`PD-04` Clock Sync & Latency Grace:** Server broadcasts `serverNowMs` on connect/sync; `150ms` grace window after `WATCHING` begins.
- **`PD-05` Audio Defaults:** Procedural Web Audio API SFX enabled by default after first user interaction, with a persistent mute toggle in Lobby & HUD.
- **`PD-06` Render Deployment:** Single Web Service in Singapore (`Build: npm ci --include=dev && npm run build`, `Start: NODE_ENV=production node server/dist/index.js`) plus `GET /health`.

---

## 8. Machine-Enforced Guardrails (`npm run check`)

Wire all four checks into `.githooks/pre-push` and `.github/workflows/check.yml`:
1. `npm run typecheck` — `tsc --noEmit` across `shared`, `client`, and `server`.
2. `npm run lint` — ESLint + `scripts/eslint-kot-plugin.mjs` enforcing: no `any`, `max-lines: 300` (target `< 200`), thin pages, no `socket.io-client` in `game/` or UI primitives, no cross-feature imports, no client/server cross-imports.
3. `npm run test` — Vitest unit tests (backbencher seating order, 1.8s/2.2s charge completion, release-to-cancel, 150ms grace buffer, multi-player catch & `-2` floor clamping, Rage Mode thresholds).
4. `npm run check:docs` — `node scripts/check-docs.mjs` verifying: `AGENTS.md < 12,000` chars, `IMPLEMENTATION_PLAN.md` sync with `docs/plan/**/*.md`, Activity Log + `docs/learn/<ID>-<slug>.md` for every `[x]` chunk, all Socket.IO events documented in `docs/NETWORK_PROTOCOL.md`, and all non-baseline packages logged in `docs/ARCHITECTURE.md`.

---

## 9. Required Directory Tree & Wave-Ordered Chunk Plan

Generate `AGENTS.md` and every file under `docs/` during `DOC-00`:

```text
./
├── AGENTS.md                                 # Global agent rulebook (< 12,000 chars)
└── docs/
    ├── README.md                             # Index, read order, directory map
    ├── IMPLEMENTATION_PLAN.md                # Contract Lock, Wave/Chunk tables, Activity & Deviation logs
    ├── DECISIONS.md                          # Accepted decisions, PD-01..PD-06, Open Questions
    ├── CONTRIBUTOR_PROMPT.md                 # Session starter template + 8-part handoff report
    ├── PRODUCT_SPEC.md                       # Complete specs, item catalog, tutorial/How-to-Play, out-of-scope
    ├── ARCHITECTURE.md                       # Stack, workspace layout, dependency policy, layering, checks
    ├── GAME_RULES.md                         # Teacher/student state machine, Mermaid diagram, timing & scoring
    ├── NETWORK_PROTOCOL.md                   # Socket.IO events, Zod payloads, clock sync & grace buffer
    ├── RENDERING_AND_AUDIO.md                # 3-row classroom stage, articulated human rigs, animations, SFX
    ├── DESIGN_SYSTEM.md                      # Classroom theme tokens, tactile button spec (no emojis), landscape rules
    ├── PERFORMANCE.md                        # 60fps canvas budget, mobile scaling, Render 512MB RAM / 5GB bandwidth budgets
    ├── screens/
    │   ├── landing-lobby.md                  # Home / Create / Join / Language toggle / How to Play
    │   ├── room-waiting.md                   # Roster, bench preview, host settings, bots, Start
    │   ├── tutorial-and-help.md              # 4-card skippable tutorial + full How to Play modal
    │   ├── classroom-stage.md                # 2D canvas, HUD, next-item preview, Throw button, landscape layout
    │   ├── round-end-popup.md                # Round summary: throws, points, caught/scolded list
    │   └── match-summary.md                  # Final podium, awards, Play Again
    ├── plan/
    │   ├── foundation/
    │   │   ├── DOC-00-documentation.md       # Wave 0: Full docs/ tree + AGENTS.md (mark [x] at end of Stage 0)
    │   │   ├── FND-01-scaffold-and-tooling.md# Wave 1: Monorepo, TS strict, Vitest, ESLint plugin, check-docs, CI
    │   │   ├── FND-02-shared-protocol.md     # Wave 2: shared/ types, item catalog, Zod schemas, Contract Lock
    │   │   └── FND-03-theme-i18n-and-ui.md   # Wave 2: Classroom tokens, tactile buttons (no emojis), en/bn i18n, Zustand store
    │   ├── engine/
    │   │   ├── ENG-01-classroom-engine.md    # Wave 3: Pure state machine (backbencher seating, teacher loop, fake-outs, multi-catch, rage)
    │   │   ├── ENG-02-socket-server.md       # Wave 4: Express + Socket.IO rooms, 150ms grace buffer, /health, static serving
    │   │   └── ENG-03-ai-bots.md             # Wave 4: Server-side bot students (charge/cancel reactions to teacher telegraph)
    │   ├── gameplay-2d/
    │   │   ├── GFX-01-classroom-and-rigs.md  # Wave 3: 3-row classroom stage, chalkboard, articulated human-like student & teacher rigs
    │   │   ├── GFX-02-throws-and-fx.md       # Wave 4: Charge/throw/caught animations, projectile arcs, item impacts, speech bubbles
    │   │   └── AUD-01-classroom-audio.md     # Wave 4: Web Audio procedural SFX (chalk loop, charge, throws, impacts, scold)
    │   ├── ui/
    │   │   ├── UI-01-lobby-and-tutorial.md   # Wave 5: Landing, waiting room, host settings, 4-card skippable tutorial, How to Play
    │   │   ├── UI-02-hud-and-responsive.md   # Wave 5: Throw hold/cancel button, charge bar, next-item preview, mobile landscape mode
    │   │   └── UI-03-round-and-match-end.md  # Wave 6: Round End popup (throws/caught/scolded) + Match Summary podium
    │   └── release/
    │       └── REL-01-qa-and-render-deploy.md# Wave 7: Multi-device/mobile landscape QA, Render Singapore config, README
    └── learn/
        └── README.md                         # 5-section 1-page learner note template
```

---

## 10. Agent Session Workflow (To Bake Into `AGENTS.md`)

1. **Read Order:** `AGENTS.md` -> `IMPLEMENTATION_PLAN.md` -> `ARCHITECTURE.md` -> `DECISIONS.md` -> relevant spec/screen docs -> assigned chunk `.md`.
2. **Claim & Branch:** Verify all `Depends` are `[x]` and required `PD-*` items are `Accepted`. Claim `[~]` in `IMPLEMENTATION_PLAN.md`, commit `chore(plan): claim <ID>`, and create `feat/<ID>-<slug>`.
3. **Human Approval Gate:** Present plain-language plan + exact `Files owned` and **STOP** for human approval before writing code.
4. **Execute & Verify:** Complete subtasks, tick `- [x]`, write `docs/learn/<ID>-<slug>.md`, mark `[x]` + Activity Log, run `npm run check`, output the 8-part handoff report, and **STOP**.