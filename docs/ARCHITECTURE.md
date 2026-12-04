# System Architecture — Kot!

## 1. High-Level Topology

**Kot!** is structured as a single-repository TypeScript monorepo using **npm workspaces** (`shared/`, `client/`, `server/`) deployed as a **single Node.js Web Service on Render (Singapore)**.

```mermaid
flowchart LR
  subgraph Browser["Client Browser (Desktop & Mobile Landscape)"]
    Pages["pages/ (Thin Views)"]
    Features["features/* (Lobby, Tutorial, HUD, Summary)"]
    UI["components/ui/ (Tactile Primitives, No Emojis)"]
    Stores["stores/ (Zustand: roomStore, uiStore)"]
    Canvas["game/ (HTML5 Canvas 2D, Rigs, FX @ 60fps)"]
    Audio["audio/ (Procedural Web Audio SFX)"]
    SockClient["services/socket/ (Socket.IO Client Boundary)"]
  end

  subgraph Shared["@kot/shared"]
    Contracts["Types + 17-Item Catalog + Zod Schemas + Seating Math"]
  end

  subgraph Server["Render Single Web Service (Node.js + Express + Socket.IO)"]
    Transport["transport/ (Express Static + /health + Socket.IO Handlers)"]
    Rooms["rooms/ (Room Registry + Tick Scheduler)"]
    Engine["engine/ (Pure Classroom State Machine & Reducer)"]
    Bots["bots/ (Server-Side AI Student Controllers)"]
  end

  Pages --> Features
  Features --> UI
  Features --> Stores
  Features --> SockClient
  Canvas -->|".getState() 60fps"| Stores
  Canvas --> Audio
  SockClient <-->|"WebSocket / Socket.IO"| Transport
  Transport --> Rooms
  Rooms --> Engine
  Rooms --> Bots
  SockClient -.-> Contracts
  Transport -.-> Contracts
  Engine -.-> Contracts
```

---

## 2. Monorepo Workspace Layout

```text
kot/
├── package.json                  # Root workspaces: ["shared", "client", "server"] + check scripts
├── tsconfig.base.json            # Shared strict TypeScript compiler flags
├── eslint.config.mjs             # Flat ESLint config + scripts/eslint-kot-plugin.mjs
├── render.yaml                   # Single-service Render Singapore IaC blueprint
├── .githooks/pre-push            # Runs npm run check before every push
├── .github/workflows/check.yml   # CI pipeline running npm run check
├── scripts/
│   ├── eslint-kot-plugin.mjs     # Custom architectural & no-emoji-button lint rules
│   └── check-docs.mjs            # Docs, plan, learner-note, protocol & dependency verifier
├── shared/                       # @kot/shared — pure TS contracts & Zod schemas
│   └── src/
│       ├── constants.ts
│       ├── types.ts
│       ├── items.ts
│       ├── seating.ts
│       ├── events.ts
│       ├── schemas.ts
│       └── index.ts
├── client/                       # @kot/client — React 19 + Vite + Tailwind + Canvas 2D
│   └── src/
│       ├── pages/                # Thin view wrappers (< 120 lines)
│       ├── features/             # Isolated feature slices: lobby/, tutorial/, hud/, summary/
│       ├── components/ui/        # Tactile Button, PaperCard, Modal, Badge, Toggles
│       ├── game/                 # stage/, rigs/, fx/, viewport.ts, ClassroomCanvas.tsx
│       ├── audio/                # Web Audio procedural synthesizer & sound controller
│       ├── stores/               # Zustand stores (uiStore.ts, gameStore.ts)
│       ├── services/socket/      # Single socket.io-client connection & store sync
│       ├── i18n/                 # en.json, bn.json, typed translation helper
│       └── styles/               # Tailwind theme tokens & classroom CSS utilities
└── server/                       # @kot/server — Node.js + Express + Socket.IO
    └── src/
        ├── engine/               # Pure deterministic classroom state machine (zero IO)
        ├── bots/                 # Pure/seeded AI bot decision module
        ├── rooms/                # Active room manager, tick loop, cleanup timers
        ├── transport/            # Express app, /health, static client/dist, Socket.IO wiring
        └── index.ts              # Production/dev server entrypoint
```

---

## 3. Unidirectional Layering Rules (ESLint-Enforced)

`scripts/eslint-kot-plugin.mjs` enforces the following import rules at lint time:

1. **No Client/Server Cross-Imports:** `client/**` must never import from `server/**`, and `server/**` must never import from `client/**`. Both share code exclusively through `@kot/shared`.
2. **Pure `@kot/shared`:** `shared/src/**` may only import `zod` and internal relative modules. No React, DOM globals, `socket.io`, or Node built-ins.
3. **Pure Server Engine (`server/src/engine/**`):** Must not import `socket.io`, `express`, `http`, or `server/src/transport/**`. All time and randomness pass through explicit function arguments (`nowMs`, `RngFn`) so unit tests are 100% deterministic.
4. **Pure 2D Renderer (`client/src/game/**`):** Must never import `socket.io-client`, `client/src/features/**`, or `client/src/pages/**`. Reads live state synchronously via Zustand `.getState()`.
5. **Single Socket Client Boundary:** `socket.io-client` may **only** be imported inside `client/src/services/socket/**`.
6. **Feature Isolation:** Files inside `client/src/features/<featureA>/**` must never import from `client/src/features/<featureB>/**`. Shared primitives belong in `components/ui/`, `stores/`, `i18n/`, or `@kot/shared`.
7. **Thin Pages:** Files in `client/src/pages/**` compose feature components and layouts only (max 120 lines, no direct socket calls or game math).
8. **No Emojis in Buttons:** Custom AST rule rejects Unicode emoji codepoints inside `<Button>` / `<button>` JSX children or button label props.

---

## 4. Approved Baseline Dependency Registry

`scripts/check-docs.mjs` compares every `dependencies` and `devDependencies` entry across root, `shared/`, `client/`, and `server/` against the approved list below. Adding any non-baseline package requires human approval, an `ADR-*` record in `docs/DECISIONS.md`, and adding the package to this table.

### Runtime Dependencies

| Workspace | Package | Purpose |
| :--- | :--- | :--- |
| `shared` | `zod` | Runtime payload validation & shared schema inference |
| `client` | `react`, `react-dom` | Declarative UI overlays, lobby, modals, and HUD |
| `client` | `zustand` | Low-overhead state store with `.getState()` 60fps canvas reads |
| `client` | `socket.io-client` | Real-time client transport (isolated to `services/socket/`) |
| `client` | `lucide-react` | Clean vector icons for buttons, badges, and HUD (no emojis) |
| `server` | `express` | Serves `client/dist` SPA static files and `GET /health` |
| `server` | `socket.io` | WebSocket / fallback real-time room transport |
| `server` | `zod` | Server boundary validation via `@kot/shared` schemas |

### Development & Build Dependencies

| Scope | Packages | Purpose |
| :--- | :--- | :--- |
| **TypeScript & Node** | `typescript`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/express`, `tsx` | Strict compilation (`tsc --noEmit`), build, and local dev watch (`tsx watch`) |
| **Client Bundler & CSS** | `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite` (or `postcss` + `autoprefixer`) | Fast client dev server, `/socket.io` proxy, and utility CSS compilation |
| **Testing** | `vitest`, `@vitest/ui` (optional), `jsdom`, `@testing-library/react`, `@testing-library/jest-dom` | Unit and component testing across workspaces |
| **Linting** | `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` | Static analysis + custom `scripts/eslint-kot-plugin.mjs` rules |
| **Orchestration** | `concurrently` | Parallel `client` + `server` dev processes (`npm run dev`) |

---

## 5. Single-Service Render Deployment (`PD-06`)

- **Region:** Singapore (`sin`) — lowest RTT (~55–95ms) for South & Southeast Asia players.
- **Build Pipeline:** `npm ci --include=dev && npm run build` compiles:
  1. `shared` -> `shared/dist`
  2. `client` -> `client/dist` (hashed Vite static assets)
  3. `server` -> `server/dist`
- **Runtime Process:** `NODE_ENV=production node server/dist/index.js` binds `process.env.PORT` (`10000` default on Render):
  - `GET /health` returns HTTP `200` JSON `{ status: "ok", uptimeSec, activeRooms, connectedPlayers }`.
  - Static assets served from `client/dist` with immutable cache headers on `/assets/*` and `no-cache` on `index.html`.
  - Socket.IO shares the exact same HTTP server instance—zero cross-origin WebSocket configuration needed.

---

## 6. Automated Guardrail Suite (`npm run check`)

Wired into both `.githooks/pre-push` and `.github/workflows/check.yml`:

1. `npm run typecheck` — `tsc --noEmit` across `shared`, `client`, and `server`.
2. `npm run lint` — ESLint (`0` warnings, `max-lines: 300`, no `any`, boundary + no-emoji-button rules).
3. `npm run test` — Vitest deterministic suite.
4. `npm run check:docs` — `node scripts/check-docs.mjs` verifying:
   - `AGENTS.md` character length `< 12,000`
   - `docs/IMPLEMENTATION_PLAN.md` chunk rows synced with `docs/plan/**/*.md`
   - Every `[x]` chunk has an Activity Log row and `docs/learn/<ID>-<slug>.md`
   - Every Socket.IO event in `shared/` is documented in `docs/NETWORK_PROTOCOL.md`
   - Every installed npm package is listed in Section 4 above
