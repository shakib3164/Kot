# DOC-00 — Stage-0 Architecture & Blueprint Documentation

- **ID:** `DOC-00`
- **Slug:** `DOC-00-documentation`
- **Wave:** `0`
- **Domain:** `foundation`
- **Depends:** `—`
- **Requires Decisions:** `—`
- **Status:** `[x]`

---

## 1. Objective

Establish the complete Stage-0 governance, product, architecture, rules, network, 2D rendering, audio, design system, screen, and wave-ordered chunk specifications for **Kot!** before any package installation or application code begins.

---

## 2. Files Owned

- `AGENTS.md`
- `docs/README.md`
- `docs/IMPLEMENTATION_PLAN.md`
- `docs/DECISIONS.md`
- `docs/CONTRIBUTOR_PROMPT.md`
- `docs/PRODUCT_SPEC.md`
- `docs/ARCHITECTURE.md`
- `docs/GAME_RULES.md`
- `docs/NETWORK_PROTOCOL.md`
- `docs/RENDERING_AND_AUDIO.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/PERFORMANCE.md`
- `docs/screens/*.md` (`6` screen specs)
- `docs/plan/**/*.md` (`14` chunk plans)
- `docs/learn/README.md`
- `docs/learn/DOC-00-documentation.md`

---

## 3. Subtasks

- [x] Author `AGENTS.md` (`< 12,000` characters) encoding the 4-gate agent workflow, unidirectional layering rules, and zero-emoji tactile button constraints.
- [x] Author governance & architecture docs (`README.md`, `IMPLEMENTATION_PLAN.md`, `DECISIONS.md`, `CONTRIBUTOR_PROMPT.md`, `PRODUCT_SPEC.md`, `ARCHITECTURE.md`).
- [x] Author authoritative gameplay, network, rendering/audio, design system, and Render Singapore performance specs (`GAME_RULES.md`, `NETWORK_PROTOCOL.md`, `RENDERING_AND_AUDIO.md`, `DESIGN_SYSTEM.md`, `PERFORMANCE.md`).
- [x] Author all 6 screen specifications under `docs/screens/`.
- [x] Author all 14 wave-ordered chunk plans (`DOC-00` through `REL-01`) with disjoint intra-wave file ownership.
- [x] Seed `PD-01`..`PD-06` as `Proposed` in `docs/DECISIONS.md`, write `docs/learn/DOC-00-documentation.md`, and mark `DOC-00` `[x]` in `docs/IMPLEMENTATION_PLAN.md`.

---

## 4. Acceptance Criteria

- Every file in Section 9 of `Guideline.md` exists and cross-references align cleanly.
- `AGENTS.md` character count is strictly `< 12,000`.
- Zero `npm install` commands or `src/` files created during Stage 0.
- `PD-01`..`PD-06` presented clearly for human sign-off before `FND-01` begins.
