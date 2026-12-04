# Learner Note — DOC-00: Stage-0 Architecture & Blueprint Documentation

## 1. What Was Built
Executed Stage 0 (`DOC-00`) for **Kot!**, establishing `AGENTS.md` and the complete 33-file `docs/` engineering specification tree before writing a single line of application code or running `npm install`. This locks product scope, authoritative classroom mechanics, Socket.IO contracts, visual/audio specs, and a 14-chunk wave-ordered roadmap.

## 2. Key Design & Engineering Decisions
- **Pure Engine vs. Transport Split:** Isolated all deterministic classroom rules (`WRITING -> TELEGRAPH -> FAKEOUT/WATCHING`, `150ms` grace window, multi-catch `-2` floor clamping, `>= 70%` Rage Mode) inside `server/src/engine/` with explicit `nowMs` and `RngFn` injection so gameplay fairness is 100% unit-testable without Socket.IO sockets.
- **Zero-Asset 60fps Client:** Combined DPR-capped HTML5 Canvas 2D character rigs reading Zustand `.getState()` with procedural Web Audio API synthesis, keeping the client bundle tiny (`< 110 KB` gzipped) and well inside Render Free tier's `5 GB/month` bandwidth cap.
- **Disjoint Intra-Wave Ownership:** Partitioned `Files owned` across Waves 0–7 so parallel chunks (e.g., `ENG-02`, `ENG-03`, `GFX-02`, `AUD-01` in Wave 4; `UI-01`, `UI-02` in Wave 5) never edit the same files.

## 3. Tricky Edge Cases & How We Solved Them
- **Ping Fairness Without Timestamp Spoofing:** Hiding secret `WRITING` end times (`stateEndsAtMs: null`) prevents WebSocket packet inspection cheats, while the server-enforced `150ms` grace window after `WATCHING` starts protects players on `70–100ms` Singapore RTT.
- **No Item-Reroll Exploit:** Specified in `GAME_RULES.md` that early `throw:chargeCancel` preserves the student's `nextItemId` rather than rolling a fresh item, preventing players from rapid-tapping Throw until a `+2 pt` Rare item appears.
- **Follow-Through vs. Airborne Fairness:** Clarified that throws inside the `0.3s` follow-through post-grace get caught (`-2 pts`, panicked miss), whereas throws already past follow-through leave the student innocently `IDLE` and score full points.

## 4. How Layers Connect
`AGENTS.md` governs contributor behavior; `docs/IMPLEMENTATION_PLAN.md` and `docs/DECISIONS.md` gate execution order (`PD-01`..`PD-06`); domain and screen specs define behavior; and `FND-01` will codify these rules directly into `scripts/eslint-kot-plugin.mjs` and `scripts/check-docs.mjs`.

## 5. Verification & Takeaway Rule
Verified `AGENTS.md < 12,000` characters, 100% directory-tree completeness against `Guideline.md` Section 9, and exact chunk/event parity across `IMPLEMENTATION_PLAN.md`, `NETWORK_PROTOCOL.md`, and `docs/plan/**/*.md`. **Takeaway:** Resolving edge cases and file boundaries in markdown during Stage 0 eliminates architectural rework once multi-wave coding begins.
