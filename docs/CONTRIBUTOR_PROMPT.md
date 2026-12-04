# Contributor Session Prompt & Handoff Template

Use the prompt below to start any new agent coding session after `DOC-00` has been approved.

---

## 1. Reusable Session Starter Prompt

Copy and paste this prompt into Antigravity, replacing `<ID>` with the target chunk (for example, `FND-01`):

```text
You are working on Kot! Execute chunk <ID>.
1. Follow the mandatory Read Order in AGENTS.md:
   - AGENTS.md
   - docs/IMPLEMENTATION_PLAN.md
   - docs/ARCHITECTURE.md
   - docs/DECISIONS.md
   - Relevant domain and screen docs for <ID>
   - docs/plan/<domain>/<ID>-<slug>.md
2. Verify all Depends chunks are [x] and all required PD-* items are Accepted.
3. Claim <ID> as [~], present your plain-language plan + exact Files owned, and STOP for my approval before writing code.
4. After approval, implement only within Files owned, write tests, create docs/learn/<ID>-<slug>.md, mark <ID> as [x] with an Activity Log entry, run npm run check, output the 8-part handoff report, and STOP.
```

---

## 2. Mandatory Pre-Code Approval Brief (Gate 3)

Before creating or editing source files in any chunk, present this compact brief and wait for human sign-off:

1. **Chunk & Goal:** `<ID>` — 2–4 plain-language sentences describing what will be built.
2. **Preconditions Verified:** Confirm `Depends` chunks are `[x]` and required `PD-*` items are `Accepted`.
3. **Exact `Files owned`:** Bullet list of every file to be created or modified.
4. **Verification Plan:** Unit/integration tests and `npm run check` gates that will validate completion.

---

## 3. Mandatory 8-Part Handoff Report (Gate 4)

At the end of every completed chunk, output this exact 8-part structure and **STOP**:

```markdown
## Handoff Report — <ID>: <Chunk Title>

1. **Status & Branch:** `[x]` on `feat/<ID>-<slug>`
2. **Summary of Changes:** Concise overview of what was built and why.
3. **Files Created / Modified:** Exact list of touched paths (confirming match with `Files owned`).
4. **Tests Added & Coverage Highlights:** Key scenarios and edge cases covered in Vitest.
5. **`npm run check` Output Summary:** Results of `typecheck`, `lint`, `test`, and `check:docs`.
6. **Contract / Decision Compliance:** Confirmation of Contract Lock, Dependency Lock, and `PD-*` adherence (or Deviation Log reference).
7. **Learner Note:** Link to `docs/learn/<ID>-<slug>.md`.
8. **Next Eligible Chunk(s):** Which chunk(s) in `docs/IMPLEMENTATION_PLAN.md` are now unblocked.
```
