# FND-01 — Monorepo Scaffold, Strict TypeScript & Automated Guardrails

- **ID:** `FND-01`
- **Slug:** `FND-01-scaffold-and-tooling`
- **Wave:** `1`
- **Domain:** `foundation`
- **Depends:** `DOC-00`
- **Requires Decisions:** `PD-06`
- **Status:** `[~]`

---

## 1. Objective

Initialize Git (with `.githooks/pre-push`), scaffold the npm workspaces monorepo (`shared/`, `client/`, `server/`) using only approved baseline dependencies in `docs/ARCHITECTURE.md`, and wire the full `npm run check` guardrail pipeline (`typecheck`, `lint` + custom plugin, `test`, and `check:docs`) plus GitHub Actions CI.

---

## 2. Files Owned

- `.gitignore`
- `package.json`, `package-lock.json`
- `tsconfig.base.json`
- `eslint.config.mjs`
- `vitest.config.ts`
- `scripts/eslint-kot-plugin.mjs`
- `scripts/check-docs.mjs`
- `.githooks/pre-push`
- `.github/workflows/check.yml`
- `shared/package.json`, `shared/tsconfig.json`, `shared/src/index.ts`
- `client/package.json`, `client/tsconfig.json`, `client/vite.config.ts`, `client/index.html`, `client/src/main.tsx`, `client/src/App.tsx`, `client/src/vite-env.d.ts`
- `server/package.json`, `server/tsconfig.json`, `server/src/index.ts`

---

## 3. Subtasks

- [ ] Initialize Git repository (if not yet initialized), configure `core.hooksPath .githooks`, and create `.gitignore`.
- [ ] Configure root `package.json` workspaces (`["shared", "client", "server"]`) and scripts (`dev`, `build`, `start`, `typecheck`, `lint`, `test`, `check:docs`, `check`).
- [ ] Configure `tsconfig.base.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`) and minimal compiling entrypoints in `shared/`, `client/` (Vite `/socket.io` proxy to `localhost:3001`), and `server/`.
- [ ] Implement `scripts/eslint-kot-plugin.mjs` enforcing:
  - `max-lines: 300`, no explicit `any`
  - Unidirectional boundaries (`shared`, `engine`, `transport`, `game`, `services/socket`, no cross-feature imports, thin `pages/`, no client/server cross-imports)
  - `kot/no-emoji-in-buttons` rejecting Unicode emojis inside `<button>` / `<Button>` JSX
- [ ] Implement `scripts/check-docs.mjs` verifying `AGENTS.md < 12,000` chars, `IMPLEMENTATION_PLAN.md` <-> `docs/plan/**/*.md` sync, Activity Log + `docs/learn/<ID>-<slug>.md` for `[x]` chunks, Socket.IO event doc sync, and approved dependency lock.
- [ ] Add smoke Vitest tests for `eslint-kot-plugin` / workspace wiring, `.githooks/pre-push`, and `.github/workflows/check.yml`.

---

## 4. Acceptance Criteria

- `npm run build` cleanly builds `shared`, `client`, and `server`.
- `npm run check` passes with `0` errors and `0` warnings across all four sub-checks.
- Introducing a forbidden cross-feature import or an emoji inside a `<button>` triggers an immediate `npm run lint` error.
