# BudgetZero — Project Rules (READ BEFORE WRITING ANY CODE)

This project is a from-scratch rewrite of the BudgetZero zero-based budgeting app.
Full design: `../BudgetZero-rewrite-spec.md`. Visual reference: `../screenshots/`.

User global rules (`~/.claude/CLAUDE.md`, Karpathy principles) still apply and
take precedence. This file adds project-specific, non-negotiable rules.

---

## 1. Test-Driven Development is mandatory (red → green)

**Every screen and every flow is built test-first. No exceptions.**

The cycle for each unit of work:

1. **RED** — write the test(s) first and run them. They MUST fail for the right
   reason (assertion fails / element missing), not because of a typo or missing
   import.
2. **GREEN** — write the minimal implementation to make the test(s) pass.
3. **RE-RUN** — run the tests again until they are all green.
4. Only then move on. Refactor with the tests still green if needed.

A screen or flow is **not "done"** until:
- its tests are green, AND
- it visually matches its reference screenshot in `../screenshots/`.

Do not write implementation before its failing test exists. Do not mark a task
complete on a red or skipped test.

## 2. Test layout — separate folders

- `tests/unit/` — **Vitest** unit tests for the pure domain layer
  (`src/domain/**`): budget calculations, target math, money/month helpers.
  No React, no Convex in these tests.
- `tests/component/` — **Vitest + @testing-library/react** tests, one spec per
  screen/component (forms, tables, editors, empty/loading/error states).
- `e2e/` — **Playwright (TypeScript)** end-to-end tests, one spec per user flow
  (auth, create category, assign, set target, add income, add/delete
  transaction, month nav, reports, responsive).

Unit/component (Vitest) and end-to-end (Playwright) are kept in **separate
folders**. Playwright tests live ONLY in `e2e/`.

## 3. Coverage expectations

- **Every screen** has component tests (`tests/component/`) AND is exercised by
  at least one Playwright flow in `e2e/`.
- **Every flow** (each user-facing action sequence) has a Playwright e2e spec.
- **All domain math** has unit tests covering normal + edge cases (cumulative
  rollover, every target type × frequency, hidden/CC categories, empty inputs).

## 4. Architecture / layering rules

- **Pages orchestrate only.** No budget math in pages/components — it lives in
  `src/domain/**` (pure, no React/Convex). No raw Convex queries in pages — they
  go through `src/data/convex/hooks.ts` / the `*-api.ts` boundaries.
- UI must never import `convex/_generated/api` directly. Only the data layer does.
- Keep files focused and small; a large file is a signal to split responsibility.
- Follow the corrected domain model in the spec (income is a transaction;
  `available` and `readyToAssign` are cumulative/rollover).

## 5. Commands (defined in package.json)

```bash
npm run dev              # vite + convex dev
npm run test             # vitest (unit + component) — watch
npm run test:run        # vitest run once (CI)
npm run test:unit       # vitest run tests/unit
npm run test:component  # vitest run tests/component
npm run test:e2e        # playwright test (e2e/)
```

## 6. Definition of Done (per screen/flow)

- [ ] Failing test written first (observed red).
- [ ] Minimal implementation makes it green.
- [ ] `npm run test:run` green; relevant `npm run test:e2e` green.
- [ ] Matches the reference screenshot in `../screenshots/`.
- [ ] No math/Convex leakage into page components.
