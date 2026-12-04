# Learner Notes (`docs/learn/`) — 1-Page Template

Every completed chunk (`[x]` in `docs/IMPLEMENTATION_PLAN.md`) **must** create a concise 1-page learner note named `docs/learn/<ID>-<slug>.md` using the exact 5-section template below.

`scripts/check-docs.mjs` verifies that every `[x]` chunk has its corresponding `docs/learn/<ID>-<slug>.md` file and that all 5 section headings are present.

---

## Mandatory 5-Section Template

```markdown
# Learner Note — <ID>: <Title>

## 1. What Was Built
2–4 sentences explaining the concrete problem solved by this chunk and how it fits into Kot!'s overall architecture.

## 2. Key Design & Engineering Decisions
Bullets highlighting the non-obvious design choices, algorithms, data structures, or UI patterns chosen (and trade-offs rejected).

## 3. Tricky Edge Cases & How We Solved Them
Specific timing, concurrency, network latency, canvas scaling, or localization (`en`/`bn`) pitfalls handled and tested.

## 4. How Layers Connect
How this chunk's `Files owned` interact with upstream/downstream layers while respecting unidirectional ESLint boundaries.

## 5. Verification & Takeaway Rule
What tests/checks prove correctness, plus a 1-sentence engineering takeaway to remember for future chunks.
```
