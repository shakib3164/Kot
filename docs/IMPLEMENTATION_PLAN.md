# Implementation Plan — Kot!

This file is the live execution tracker for **Kot!**. `scripts/check-docs.mjs` validates that every chunk row below matches its corresponding file in `docs/plan/**/*.md`, and that every `[x]` chunk has both an **Activity Log** entry and a `docs/learn/<ID>-<slug>.md` learner note.

---

## Status Legend

- `[ ]` — Pending (not started)
- `[~]` — In progress (claimed on `feat/<ID>-<slug>`)
- `[x]` — Complete (verified via `npm run check` with learner note & Activity Log entry)
- `[!]` — Blocked (awaiting human input or `PD-*` sign-off)

---

## Contract Lock Policy

1. **Protocol & Domain Lock (`FND-02`):** Once `FND-02` is marked `[x]`, `@kot/shared` types, item catalog IDs, Socket.IO event names, and Zod schemas are **locked**. Downstream chunks (`ENG-*`, `GFX-*`, `AUD-*`, `UI-*`) must consume `@kot/shared` without ad-hoc payload extensions.
2. **Controlled Amendments:** If gameplay integration reveals a missing field or event, the contributor must:
   - Document the change in `docs/NETWORK_PROTOCOL.md` (and `docs/GAME_RULES.md` if rule-affecting),
   - Record an entry in the **Deviation Log** below, and
   - Re-run `npm run check` across all workspaces.
3. **File Ownership Isolation:** Parallel chunks within the same wave own strictly disjoint file paths so multiple branches never conflict cleanly.

---

## Wave-Ordered Chunk Schedule

| ID | Wave | Domain | Slug / Plan File | Depends | Requires `PD-*` | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :---: |
| `DOC-00` | 0 | `foundation` | [`DOC-00-documentation.md`](./plan/foundation/DOC-00-documentation.md) | — | — | `[x]` |
| `FND-01` | 1 | `foundation` | [`FND-01-scaffold-and-tooling.md`](./plan/foundation/FND-01-scaffold-and-tooling.md) | `DOC-00` | `PD-06` | `[x]` |
| `FND-02` | 2 | `foundation` | [`FND-02-shared-protocol.md`](./plan/foundation/FND-02-shared-protocol.md) | `FND-01` | `PD-01`, `PD-02`, `PD-03`, `PD-04` | `[x]` |
| `FND-03` | 2 | `foundation` | [`FND-03-theme-i18n-and-ui.md`](./plan/foundation/FND-03-theme-i18n-and-ui.md) | `FND-01`, `FND-02` | `PD-01`, `PD-05` | `[x]` |
| `ENG-01` | 3 | `engine` | [`ENG-01-classroom-engine.md`](./plan/engine/ENG-01-classroom-engine.md) | `FND-02` | `PD-01`, `PD-02`, `PD-03`, `PD-04` | `[x]` |
| `GFX-01` | 3 | `gameplay-2d` | [`GFX-01-classroom-and-rigs.md`](./plan/gameplay-2d/GFX-01-classroom-and-rigs.md) | `FND-02`, `FND-03` | — | `[x]` |
| `ENG-02` | 4 | `engine` | [`ENG-02-socket-server.md`](./plan/engine/ENG-02-socket-server.md) | `ENG-01` | `PD-02`, `PD-03`, `PD-04`, `PD-06` | `[x]` |
| `ENG-03` | 4 | `engine` | [`ENG-03-ai-bots.md`](./plan/engine/ENG-03-ai-bots.md) | `ENG-01` | `PD-01` | `[x]` |
| `GFX-02` | 4 | `gameplay-2d` | [`GFX-02-throws-and-fx.md`](./plan/gameplay-2d/GFX-02-throws-and-fx.md) | `FND-02`, `GFX-01` | — | `[x]` |
| `AUD-01` | 4 | `gameplay-2d` | [`AUD-01-classroom-audio.md`](./plan/gameplay-2d/AUD-01-classroom-audio.md) | `FND-02`, `FND-03` | `PD-05` | `[x]` |
| `UI-01` | 5 | `ui` | [`UI-01-lobby-and-tutorial.md`](./plan/ui/UI-01-lobby-and-tutorial.md) | `FND-02`, `FND-03`, `ENG-02`, `ENG-03`, `AUD-01` | `PD-01`, `PD-03`, `PD-05` | `[x]` |
| `UI-02` | 5 | `ui` | [`UI-02-hud-and-responsive.md`](./plan/ui/UI-02-hud-and-responsive.md) | `FND-02`, `FND-03`, `ENG-02`, `GFX-02`, `AUD-01` | `PD-04`, `PD-05` | `[x]` |
| `UI-03` | 6 | `ui` | [`UI-03-round-and-match-end.md`](./plan/ui/UI-03-round-and-match-end.md) | `UI-01`, `UI-02` | `PD-02` | `[x]` |
| `REL-00` | 7 | `release` | [`REL-00-playtest-and-bugfix.md`](./plan/release/REL-00-playtest-and-bugfix.md) | `UI-03` | — | `[x]` |
| `REL-01` | 8 | `release` | [`REL-01-qa-and-render-deploy.md`](./plan/release/REL-01-qa-and-render-deploy.md) | `REL-00`, `ENG-02`, `ENG-03`, `GFX-02`, `AUD-01`, `UI-03` | `PD-06` | `[ ]` |

---

## Wave Topology Diagram

```mermaid
flowchart TD
  DOC00["Wave 0: DOC-00 Documentation"] --> FND01["Wave 1: FND-01 Scaffold & Tooling"]
  FND01 --> FND02["Wave 2: FND-02 Shared Protocol"]
  FND02 --> FND03["Wave 2: FND-03 Theme, i18n & UI"]
  FND02 --> ENG01["Wave 3: ENG-01 Classroom Engine"]
  FND03 --> GFX01["Wave 3: GFX-01 Classroom & Rigs"]
  ENG01 --> ENG02["Wave 4: ENG-02 Socket Server"]
  ENG01 --> ENG03["Wave 4: ENG-03 AI Bots"]
  GFX01 --> GFX02["Wave 4: GFX-02 Throws & FX"]
  FND03 --> AUD01["Wave 4: AUD-01 Classroom Audio"]
  ENG02 --> UI01["Wave 5: UI-01 Lobby & Tutorial"]
  ENG03 --> UI01
  AUD01 --> UI01
  ENG02 --> UI02["Wave 5: UI-02 HUD & Responsive"]
  GFX02 --> UI02
  AUD01 --> UI02
  UI01 --> UI03["Wave 6: UI-03 Round & Match End"]
  UI02 --> UI03
  UI03 --> REL00["Wave 7: REL-00 Playtest & Bugfix"]
  REL00 --> REL01["Wave 8: REL-01 QA & Render Deploy"]
```

---

## Activity Log

Every completed (`[x]`) chunk must append a row here and include its learner note under `docs/learn/<ID>-<slug>.md`.

| Date | Chunk ID | Branch | Summary | Learner Note |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-04 | `DOC-00` | `stage-0` | Generated `AGENTS.md`, full `docs/` specification tree, 6 screen specs, 14 wave-ordered chunk plans, and seeded `PD-01`..`PD-06` for human sign-off. | [`DOC-00-documentation.md`](./learn/DOC-00-documentation.md) |
| 2026-12-04 | `FND-01` | `feat/FND-01-scaffold-and-tooling` | Scaffolded npm workspaces (`shared`, `client`, `server`), strict TypeScript, custom ESLint boundary/no-emoji plugin, Vitest, `check-docs.mjs`, pre-push hook, and CI. | [`FND-01-scaffold-and-tooling.md`](./learn/FND-01-scaffold-and-tooling.md) |
| 2026-12-04 | `FND-02` | `feat/FND-02-shared-protocol` | Implemented `@kot/shared` Contract Lock: constants, 17-item catalog, backbencher seating math, typed Socket.IO events, Zod validators, and unit tests. | [`FND-02-shared-protocol.md`](./learn/FND-02-shared-protocol.md) |
| 2026-12-04 | `FND-03` | `feat/FND-03-theme-i18n-and-ui` | Built classroom theme tokens, tactile Lucide-icon UI primitives, `en`/`bn` dictionaries, Zustand stores, isolated `socketClient.ts`, and unit tests. | [`FND-03-theme-i18n-and-ui.md`](./learn/FND-03-theme-i18n-and-ui.md) |
| 2026-12-04 | `ENG-01` | `feat/ENG-01-classroom-engine` | Implemented pure deterministic classroom engine (`teacherMachine`, `throwResolver`, `awards`, `classroomEngine`) with `30s` reconnect grace, `-1` catch penalty, `150ms` grace, and Rage Mode. | [`ENG-01-classroom-engine.md`](./learn/ENG-01-classroom-engine.md) |
| 2026-12-05 | `GFX-01` | `feat/GFX-01-classroom-and-rigs` | Built 1080p (`1920x1080`) DPR-aware HTML5 Canvas 2D classroom stage, 3-row wooden benches, articulated student & teacher rigs, and 60fps `ClassroomCanvas`. | [`GFX-01-classroom-and-rigs.md`](./learn/GFX-01-classroom-and-rigs.md) |
| 2026-12-05 | `ENG-02` | `feat/ENG-02-socket-server` | Built `RoomManager` (`20 Hz` tick, `10 Hz` snapshots, `30s` reconnect grace, GC), `botBridge`, Zod-validated Socket.IO handlers, Express `/health` & SPA static serving, and integration tests. | [`ENG-02-socket-server.md`](./learn/ENG-02-socket-server.md) |
| 2026-12-05 | `ENG-03` | `feat/ENG-03-ai-bots` | Implemented server-side AI student bots (`botProfiles`, `botBrain`, `createBotController`) with auto-fill to 4 seats, staggered throws, and greedy gamble behavior. | [`ENG-03-ai-bots.md`](./learn/ENG-03-ai-bots.md) |
| 2026-12-05 | `GFX-02` | `feat/GFX-02-throws-and-fx` | Implemented 17-item vector sprites, parabolic 2D projectile arcs, bounded GC-free particle/decal pools, `+1`/`+2`/`-1` popups, and bilingual teacher speech bubbles. | [`GFX-02-throws-and-fx.md`](./learn/GFX-02-throws-and-fx.md) |
| 2026-12-05 | `AUD-01` | `feat/AUD-01-classroom-audio` | Implemented zero-asset procedural Web Audio SFX engine (`chalk_loop`, `telegraph_tick`, `charge_hum`, item impacts, `caught_sting`, chimes) synced with `uiStore.audioMuted`. | [`AUD-01-classroom-audio.md`](./learn/AUD-01-classroom-audio.md) |
| 2026-12-05 | `UI-01` | `feat/UI-01-lobby-and-tutorial` | Built Landing Lobby, Waiting Room (bench preview, host settings, bots), 4-card skippable TutorialModal, HowToPlayModal, and component tests. | [`UI-01-lobby-and-tutorial.md`](./learn/UI-01-lobby-and-tutorial.md) |
| 2026-12-05 | `UI-02` | `feat/UI-02-hud-and-responsive` | Built `TopHudBar`, `NextItemCard` vector preview, 60fps `ThrowControlDock`, `useThrowInput` (`Space`/touch/blur cancel), `useClassroomAudioSync`, `ClassroomPage`, and HUD tests. | [`UI-02-hud-and-responsive.md`](./learn/UI-02-hud-and-responsive.md) |
| 2026-12-05 | `UI-03` | `feat/UI-03-round-and-match-end` | Built `RoundEndModal`, `PodiumDisplay`, `MatchSummaryModal`, wired full screen lifecycle in `App.tsx`, and added summary/localization tests. | [`UI-03-round-and-match-end.md`](./learn/UI-03-round-and-match-end.md) |
| 2026-12-05 | `REL-00` | `feat/REL-00-playtest-and-bugfix` | Completed playtesting & bug-fix pass: selectable `botCount`, `MAX_PLAYERS = 9`, `100ms` grace, pointer-capture throw fix, red caught tint, compact `RoundEndModal`, fixed footers, fullscreen toggle, and mobile portrait/landscape layouts. | [`REL-00-playtest-and-bugfix.md`](./learn/REL-00-playtest-and-bugfix.md) |

---

## Deviation Log

Record any approved deviation from chunk `Files owned`, Contract Lock, or architectural defaults here.

| Date | Chunk ID | Category | Description & Justification | Approved By |
| :--- | :--- | :--- | :--- | :--- |
| 2026-12-04 | `ENG-01` | Contract Amendment | Updated catch penalty from `-2` to `-1` (`CATCH_PENALTY_POINTS = 1`, `penaltyPoints: 1`) in `@kot/shared`, `i18n`, `AGENTS.md`, and `docs/GAME_RULES.md`. | User |
| 2026-12-05 | `REL-00` | Contract Amendment | Replaced fixed `botsEnabled` auto-fill-to-4 with selectable `botCount` (`0..7`, capped by `MAX_PLAYERS - humanCount`) across `@kot/shared`, `server/src/bots/`, `HostSettingsCard`, and `i18n`. | User |
| 2026-12-05 | `REL-00` | Gameplay Tuning | Tightened `WATCHING_GRACE_MS` by 50ms (`150ms -> 100ms`) in `@kot/shared`, `i18n`, and `AGENTS.md`. | User |
| 2026-12-05 | `REL-00` | Contract Amendment | Increased `MAX_PLAYERS` from `8` to `9` (`MAX_BOT_COUNT = 8`, 9th seat in Row 1) across `@kot/shared`, `bots`, `BenchPreviewCard`, `i18n`, and tests. | User |
