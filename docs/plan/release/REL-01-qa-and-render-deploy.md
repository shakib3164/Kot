# REL-01 — End-to-End Multi-Client QA, Render Singapore Config & Release

- **ID:** `REL-01`
- **Slug:** `REL-01-qa-and-render-deploy`
- **Wave:** `8`
- **Domain:** `release`
- **Depends:** `REL-00`, `ENG-02`, `ENG-03`, `GFX-02`, `AUD-01`, `UI-03`
- **Requires Decisions:** `PD-06`
- **Status:** `[ ]`

---

## 1. Objective

Validate production readiness of **Kot!** as a single Node.js Web Service for **Render (Singapore)**: author `render.yaml`, build an automated production smoke-test script verifying `client/dist` static serving + `/health` + multi-client Socket.IO match simulation, verify mobile landscape responsiveness & bundle/memory budgets, and write the root `README.md`.

---

## 2. Files Owned

- `render.yaml`
- `README.md`
- `scripts/smoke-production.mjs`
- `server/src/__tests__/multiClientMatch.e2e.test.ts`

---

## 3. Subtasks

- [ ] Author `render.yaml` Blueprint for Render Free Web Service in `singapore` (`buildCommand: npm ci --include=dev && npm run build`, `startCommand: NODE_ENV=production node server/dist/index.js`, `healthCheckPath: /health`).
- [ ] Write `server/src/__tests__/multiClientMatch.e2e.test.ts` simulating a full multi-player + AI bot classroom match (`room:create`, `room:join`, backbencher seating check, `throw:chargeStart`, `throw:chargeCancel`, `150ms` grace test, multi-catch `-2` floor clamp, `round:ended`, `match:ended`, `match:playAgain`, and Host disconnect migration).
- [ ] Write `scripts/smoke-production.mjs` building the monorepo, booting `NODE_ENV=production node server/dist/index.js` on an ephemeral port, asserting `GET /` serves built HTML/JS assets, asserting `GET /health` returns HTTP `200`, and verifying gzipped client bundle size (`< 110 KB`) and RSS memory (`< 180 MB`).
- [ ] Write a clear, welcoming root `README.md` covering game overview, local development (`npm install && npm run dev`), `npm run check` architecture guardrails, and 1-click / step-by-step Render Singapore deployment instructions.

---

## 4. Acceptance Criteria

- `npm run build && node scripts/smoke-production.mjs` passes cleanly.
- `npm run check` (`typecheck`, `lint`, `test`, `check:docs`) passes with zero warnings or errors across all 14 completed chunks.
