# Learner Note — FND-01: Monorepo Scaffold, Strict TypeScript & Automated Guardrails

## 1. What Was Built
Scaffolded the **Kot!** npm workspaces monorepo (`shared/`, `client/`, `server/`) with strict TypeScript compiler settings (`strict: true`, `noUncheckedIndexedAccess: true`), Vite + React 19 + Tailwind CSS v4, Express `/health` entrypoint, and the full automated `npm run check` guardrail suite (`typecheck`, `lint`, `test`, `check:docs`) wired into `.githooks/pre-push` and GitHub Actions CI.

## 2. Key Design & Engineering Decisions
- **Custom AST ESLint Plugin (`scripts/eslint-kot-plugin.mjs`):** Encoded all architectural boundaries (`kot/layer-boundaries`) and the zero-emoji button policy (`kot/no-emoji-in-buttons` using `\p{Extended_Pictographic}`) directly into ESLint so violations fail fast at lint time.
- **Vitest Projects (`vitest.config.ts`):** Configured separate `node` and `client` (`jsdom`) test projects with `@kot/shared` aliased directly to `shared/src/index.ts` for instant test execution without stale build artifacts.
- **Docs & Dependency Lock Gate (`scripts/check-docs.mjs`):** Enforces `AGENTS.md < 12,000` chars, plan status parity, Activity Log + learner-note presence, and ensures every installed npm package is registered in `docs/ARCHITECTURE.md`.

## 3. Tricky Edge Cases & How We Solved Them
- **ESLint 9 Flat-Config `Linter.verify` Matching:** ESLint 9's programmatic `Linter` ignores `.ts`/`.tsx` strings unless `files: ['**/*.ts', '**/*.tsx']` is provided alongside a relative repo path; testing against `client/src/...` and `server/src/...` caught and resolved this cleanly.
- **Windows Path Normalization:** Normalized `context.filename` backslashes (`\`) to forward slashes (`/`) inside `eslint-kot-plugin.mjs` so boundary checks behave identically on Windows dev machines and Ubuntu CI runners.

## 4. How Layers Connect
`@kot/shared` is consumed by both `@kot/client` and `@kot/server` while remaining pure; `client/vite.config.ts` proxies `/socket.io` and `/health` to `localhost:3001` in development, mirroring single-service production routing on Render Singapore.

## 5. Verification & Takeaway Rule
Verified `npm run build` and `npm run check` (`typecheck`, `lint`, `5/5` Vitest plugin tests, and `check:docs`) pass with `0` errors and `0` warnings. **Takeaway:** Machine-enforcing architectural boundaries and documentation invariants in Wave 1 prevents silent drift across every subsequent wave.
