# BudgetZero — Playwright Framework Reference

A zero-based budgeting app built as a **reference implementation for a production-grade Playwright E2E test framework**. The React application is real and fully functional, but the primary purpose of this repo is to demonstrate how to structure Playwright for a medium-complexity TypeScript SPA — with Page Object Models, typed fixtures, visual regression, multi-browser coverage, and clean test isolation.

---

## What this repo demonstrates

| Practice | Where |
|---|---|
| Page Object Model (POM) with shared `BasePage` | `e2e/pages/` |
| Typed `test.extend()` fixtures — one per page | `e2e/fixtures/index.ts` |
| Named dialog locators (`getByRole("dialog", { name })`) | `BudgetPage.ts` |
| `test.step()` for readable multi-action flows | `specs/budget/budget.spec.ts`, `specs/budget/categories.spec.ts` |
| `test.skip(isMobile, reason)` conditional skips | `specs/navigation/navigation.spec.ts`, `specs/budget/budget.spec.ts` |
| Visual regression (`toHaveScreenshot`) on a dedicated project | `specs/visual/visual.spec.ts` |
| `forbidOnly` + `retries` + `screenshot` CI guards | `playwright.config.ts` |
| `locale` + `timezoneId` for deterministic date rendering | `playwright.config.ts` |
| Separate `chromium / firefox / webkit / mobile / visual` projects | `playwright.config.ts` |
| In-process store seeding (`window.__store.seed()`) — no page reloads | `e2e/pages/BasePage.ts` |
| `beforeEach` reset for full test isolation | every spec |

---

## E2E Framework Structure

```
e2e/
├── fixtures/
│   └── index.ts            # test.extend() — budgetPage, transactionsPage,
│                           #   reportsPage, planPage, guidePage, accountsPage
├── pages/
│   ├── BasePage.ts         # seed() + reset() shared by all POMs
│   ├── BudgetPage.ts       # addCategory(), openCategoryDetail(), assignedInput(),
│   │                       #   addCategoryDialog vs categoryDetailSheet (named)
│   ├── TransactionsPage.ts # addIncome(), addExpense(), deleteFirst()
│   ├── ReportsPage.ts      # incomeCard, spentCard, netCard, categoryRow()
│   ├── PlanPage.ts         # planRow(), targetCell()
│   ├── GuidePage.ts        # stepByNumber(), step()
│   └── AccountsPage.ts     # comingSoon, noAccountsMessage
├── support/
│   └── fixtures.ts         # DEFAULT_SEED, EMPTY_SEED (typed SeedData)
└── specs/                  # all test files, grouped by feature
    ├── budget/
    │   ├── budget.spec.ts          # Ready to Assign, month nav, assigned editing
    │   └── categories.spec.ts      # add/delete category, target editor, detail sheet
    ├── transactions/
    │   └── transactions.spec.ts    # add income, add expense, delete
    ├── reports/
    │   └── reports.spec.ts         # summary cards, category breakdown
    ├── plan/
    │   └── plan.spec.ts            # target rows, on track / underfunded status
    ├── pages/
    │   ├── guide.spec.ts           # guide steps
    │   └── accounts.spec.ts        # accounts placeholder
    ├── navigation/
    │   ├── navigation.spec.ts      # sidebar links, active state, page title
    │   └── responsive.spec.ts      # desktop sidebar, all routes render
    └── visual/
        ├── visual.spec.ts          # toHaveScreenshot() for all pages
        └── visual.spec.ts-snapshots/   # committed baselines (chromium, darwin)
```

**Why `specs/` subdirectories?** At scale (hundreds of tests) a flat `e2e/` root becomes unsearchable. Feature folders let you run a focused subset — `npx playwright test e2e/specs/budget/` — and make CI sharding by feature straightforward.

### Key design decisions

**`BasePage` shared class** — All POMs extend `BasePage` which provides `seed(data)` and `reset()`. These call `window.__store` directly so test state is injected in-process without a page reload, making tests fast and deterministic.

**Named dialog locators** — `AddCategoryDialog` gets the accessible name "Add Category" from its `DialogPrimitive.Title`. `CategoryDetailSheet` gets the category name. The POM exposes `addCategoryDialog` (scoped to `getByRole("dialog", { name: /add category/i })`) and uses named locators for the category sheet. This prevents strict-mode violations when both dialogs could theoretically be in the DOM.

**Dedicated `visual` project** — Visual regression runs only on the `visual` project (Desktop Chrome, fixed locale/timezone). Other four projects — `chromium`, `firefox`, `webkit`, `mobile` — ignore `visual.spec.ts` via `testIgnore`. This avoids maintaining per-browser snapshot sets while still catching cross-browser functional regressions.

**`test.use({ viewport })` inside `test.describe`** — The visual spec uses `test.use({ viewport: { width: 1280, height: 800 } })` and `test.use({ viewport: { width: 390, height: 844 } })` at the describe level to capture both desktop and mobile layouts from the same project.

---

## Playwright Config Highlights

```ts
// playwright.config.ts
{
  forbidOnly: !!process.env.CI,          // no committed test.only() in CI
  retries: process.env.CI ? 2 : 0,      // retry flakes in CI, fail fast locally
  reporter: process.env.CI ? "dot" : "list",
  use: {
    trace: "on-first-retry",             // trace on flake, not every run
    screenshot: "only-on-failure",       // CI artifact on failure only
    locale: "en-US",
    timezoneId: "America/Chicago",       // deterministic date strings
  },
  projects: [
    { name: "chromium", testIgnore: /visual\.spec\.ts/ },
    { name: "firefox",  testIgnore: /visual\.spec\.ts/ },
    { name: "webkit",   testIgnore: /visual\.spec\.ts/ },
    { name: "mobile",   testIgnore: /visual\.spec\.ts/ },   // iPhone 14
    { name: "visual",   testMatch:  /visual\.spec\.ts/ },   // chromium only
  ],
}
```

---

## Running Tests

```bash
# Install
npm install
npx playwright install --with-deps

# All functional tests (4 browsers × 53 tests)
npm run test:e2e

# Visual regression only
npx playwright test e2e/visual.spec.ts --project=visual

# Regenerate visual baselines after intentional UI changes
npx playwright test e2e/visual.spec.ts --project=visual --update-snapshots

# Single spec, single browser
npx playwright test e2e/budget.spec.ts --project=chromium

# Open Playwright UI mode
npx playwright test --ui

# Vitest unit + component tests
npm run test:run
```

### Test counts

| Suite | Files | Tests | Projects |
|---|---|---|---|
| Unit (Vitest) | 4 | 37 | — |
| Component (Vitest) | 11 | 88 | — |
| E2E functional (Playwright) | 10 | 53 per browser | 4 browsers |
| E2E visual (Playwright) | 1 | 9 | chromium only |
| **E2E total** | **11** | **221 runs** | |

All of the above verified passing with a real run (unit/component: 125/125; e2e functional:
217/221 pass + 4 legitimate `test.skip()`s for desktop-only assertions on the mobile
project; visual: 9/9 against the committed macOS baselines).

### CI

`.github/workflows/ci.yml` (GitHub Actions, `ubuntu-latest`) runs on every push/PR:
typecheck → lint → unit/component tests → functional e2e (chromium/firefox/webkit/mobile)
→ `npm audit --audit-level=high`. The `visual` project is intentionally excluded from CI —
its baselines (`*-darwin.png`) were captured on macOS and would false-positive on Linux
font/rendering differences; run it locally instead (`npx playwright test --project=visual`).

---

## Screenshots

| Budget (populated) | Budget (empty) | Add Category |
|---|---|---|
| ![Budget](docs/screenshots/01_budget.png) | ![Budget empty](docs/screenshots/02_budget_empty.png) | ![Add Category](docs/screenshots/03_budget_add_category.png) |

| Category Detail | Transactions | Transactions (empty) |
|---|---|---|
| ![Category Detail](docs/screenshots/04_budget_category_detail.png) | ![Transactions](docs/screenshots/05_transactions.png) | ![Transactions empty](docs/screenshots/06_transactions_empty.png) |

| Add Income | Reports | Plan |
|---|---|---|
| ![Add Income](docs/screenshots/07_transactions_add_income.png) | ![Reports](docs/screenshots/08_reports.png) | ![Plan](docs/screenshots/09_plan.png) |

| Guide | Accounts | Design System |
|---|---|---|
| ![Guide](docs/screenshots/10_guide.png) | ![Accounts](docs/screenshots/11_accounts.png) | ![Design System](docs/screenshots/12_design_system.png) |

---

## Application Overview

BudgetZero implements zero-based budgeting: every dollar of income is assigned to a category before it is spent. The in-memory Zustand store (`window.__store`) replaces a real backend, which is what makes fast, isolation-clean E2E seeding possible.

**Backend status:** the app and every test in this repo run entirely against the mock store above. A real Convex backend exists in code (`convex/`, `src/data/convex/`, with per-user `requireUserId` auth and validated mutations) but is not provisioned — `src/data/convex/client.ts` reads `VITE_CONVEX_URL`, which isn't set anywhere in this repo, so the Convex path is dead code until someone runs `npx convex dev` and wires the app to use it instead of the mock store.

### Budget math

```
readyToAssign = Σ income(≤ month) − Σ assigned(≤ month)

available[cat]  = Σ assigned[cat](≤ month) − Σ spent[cat](≤ month)
activity[cat]   = −Σ spent[cat](= month)
```

### Pages

| Route | Description |
|---|---|
| `/` | Budget — assign income to categories |
| `/transactions` | Add income / expenses, delete |
| `/reports` | Monthly summary + spending by category |
| `/plan` | Categories with spending or savings targets |
| `/guide` | Zero-based budgeting walkthrough |
| `/accounts` | Placeholder (coming soon) |
| `/design-system` | Living component reference |

### Tech stack

| Layer | Technology |
|---|---|
| UI | React 19 + TypeScript 6 |
| Bundler | Vite 8 |
| Styling | Tailwind CSS 3 + Radix UI |
| State | Zustand 5 (in-memory, no backend) |
| Routing | React Router 7 |
| Unit / component tests | Vitest + @testing-library/react |
| E2E tests | Playwright 1.60 |

---

## Setup

```bash
git clone <repo>
cd app
npm install
npm run dev          # http://localhost:5173
```

Seed the store in the browser console for manual exploration:

```js
window.__store.seed(window.__store.getState()) // use existing state
// or paste a SeedData object matching src/data/mock/seed.ts
```
