# Kot! — Documentation Hub

Welcome to the architecture and engineering documentation for **Kot!**, a 2D real-time multiplayer classroom "Red Light, Green Light" party game built with TypeScript, React 19, HTML5 Canvas 2D, and Node.js + Socket.IO for single-service deployment on **Render (Singapore)**.

---

## Mandatory Read Order for Contributors & Agents

Before claiming or writing code for any implementation chunk, read these documents in order:

1. [`../AGENTS.md`](../AGENTS.md) — Global agent rulebook, 4-gate session workflow, layering constraints, and non-negotiable UI/code rules.
2. [`IMPLEMENTATION_PLAN.md`](./IMPLEMENTATION_PLAN.md) — Wave-ordered chunk tracker, Contract Lock rules, Activity Log, and Deviation Log.
3. [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Monorepo workspace topology (`shared/`, `client/`, `server/`), approved dependency registry, ESLint boundary rules, and Render deployment architecture.
4. [`DECISIONS.md`](./DECISIONS.md) — Accepted Architecture Decision Records (`ADR-*`), Proposed Defaults (`PD-01`..`PD-06`) awaiting or holding human sign-off, and Open Questions.
5. **Domain & Screen Specifications** relevant to your assigned chunk (listed below).
6. **Your Assigned Chunk File** in `docs/plan/<domain>/<ID>-<slug>.md`.

---

## Directory Map

```text
docs/
├── README.md                             # This index, read order, and directory map
├── IMPLEMENTATION_PLAN.md                # Contract Lock, Wave/Chunk table, Activity & Deviation logs
├── DECISIONS.md                          # Accepted ADRs, PD-01..PD-06 defaults, Open Questions
├── CONTRIBUTOR_PROMPT.md                 # Reusable session prompt + 8-part handoff template
├── PRODUCT_SPEC.md                       # Vision, 17-item catalog, tutorial/How-to-Play, scope boundaries
├── ARCHITECTURE.md                       # Stack, npm workspaces, dependency lock, layering, guardrails
├── GAME_RULES.md                         # Authoritative teacher/student state machines, timing, math
├── NETWORK_PROTOCOL.md                   # Socket.IO events, Zod schemas, clock sync & 150ms grace
├── RENDERING_AND_AUDIO.md                # 3-row classroom stage, articulated 2D human rigs, Web Audio SFX
├── DESIGN_SYSTEM.md                      # Classroom palette, notebook cards, tactile no-emoji buttons, landscape
├── PERFORMANCE.md                        # 60fps canvas budget, DPR cap, Render 512MB RAM / 5GB bandwidth budgets
├── screens/
│   ├── landing-lobby.md                  # Home screen, Create/Join room, language & audio toggles
│   ├── room-waiting.md                   # Waiting room roster, 3-row bench preview, host settings, bots
│   ├── tutorial-and-help.md              # 4-card skippable first-time tutorial + How to Play modal
│   ├── classroom-stage.md                # Live 2D classroom canvas, HUD, next-item preview, Throw button
│   ├── round-end-popup.md                # Round summary overlay: hits, points delta, caught/scolded list
│   └── match-summary.md                  # Final podium, match awards, standings, Play Again
├── plan/
│   ├── foundation/
│   │   ├── DOC-00-documentation.md       # Wave 0: Full docs/ tree + AGENTS.md
│   │   ├── FND-01-scaffold-and-tooling.md# Wave 1: Monorepo, strict TS, Vitest, ESLint plugin, check-docs, CI
│   │   ├── FND-02-shared-protocol.md     # Wave 2: shared/ types, item catalog, Zod schemas, Contract Lock
│   │   └── FND-03-theme-i18n-and-ui.md   # Wave 2: Classroom tokens, tactile buttons, en/bn i18n, stores
│   ├── engine/
│   │   ├── ENG-01-classroom-engine.md    # Wave 3: Pure engine (seating, teacher loop, fake-outs, rage)
│   │   ├── ENG-02-socket-server.md       # Wave 4: Express + Socket.IO rooms, 150ms grace, /health, static
│   │   └── ENG-03-ai-bots.md             # Wave 4: Server-side AI student bots & reaction profiles
│   ├── gameplay-2d/
│   │   ├── GFX-01-classroom-and-rigs.md  # Wave 3: 3-row classroom scene, chalkboard, articulated 2D rigs
│   │   ├── GFX-02-throws-and-fx.md       # Wave 4: Charge/throw/caught poses, projectile arcs, splats, bubbles
│   │   └── AUD-01-classroom-audio.md     # Wave 4: Procedural Web Audio SFX & mute persistence
│   ├── ui/
│   │   ├── UI-01-lobby-and-tutorial.md   # Wave 5: Landing, waiting room, host settings, tutorial, help modal
│   │   ├── UI-02-hud-and-responsive.md   # Wave 5: In-game HUD, Throw hold/cancel control, mobile landscape
│   │   └── UI-03-round-and-match-end.md  # Wave 6: Round End popup, Match Summary podium, App screen flow
│   └── release/
│       └── REL-01-qa-and-render-deploy.md# Wave 7: Multi-device QA, Render Singapore config, root README
└── learn/
    ├── README.md                         # 5-section 1-page learner note template
    └── DOC-00-documentation.md           # Stage-0 architecture & blueprint learner note
```
