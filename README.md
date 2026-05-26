# BudgetZero

A zero-based budgeting web app where every dollar gets assigned a job. Built with React 19, Vite, TypeScript, and a Zustand in-memory store — no backend required. The focus is on comprehensive Playwright E2E tests covering every user flow.

---

## Screenshots

| Budget (populated) | Budget (empty) | Add Category |
|--------------------|----------------|--------------|
| ![Budget](docs/screenshots/01_budget.png) | ![Budget empty](docs/screenshots/02_budget_empty.png) | ![Add Category](docs/screenshots/03_budget_add_category.png) |

| Category Detail | Transactions | Transactions (empty) |
|-----------------|--------------|----------------------|
| ![Category Detail](docs/screenshots/04_budget_category_detail.png) | ![Transactions](docs/screenshots/05_transactions.png) | ![Transactions empty](docs/screenshots/06_transactions_empty.png) |

| Add Income | Reports | Plan |
|------------|---------|------|
| ![Add Income](docs/screenshots/07_transactions_add_income.png) | ![Reports](docs/screenshots/08_reports.png) | ![Plan](docs/screenshots/09_plan.png) |

| Guide | Accounts | Design System |
|-------|----------|---------------|
| ![Guide](docs/screenshots/10_guide.png) | ![Accounts](docs/screenshots/11_accounts.png) | ![Design System](docs/screenshots/12_design_system.png) |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| UI | React 19 + TypeScript 6 |
| Bundler | Vite 8 |
| Styling | Tailwind CSS 3 + Radix UI primitives |
| State | Zustand 5 (in-memory store) |
| Routing | React Router 7 |
| Component variants | class-variance-authority (CVA) |
| Unit / component tests | Vitest + @testing-library/react |
| E2E tests | Playwright (TypeScript, Page Object Model) |
| Error monitoring | Sentry (`@sentry/react` + source-map upload) |
| Logging | loglevel (debug in dev, warn in prod) |
| Code intelligence MCP | Serena (oraios/serena) |
| Docs MCP | Context7 |

---

## Architecture

### Layer overview

```
┌─────────────────────────────────────────────────────┐
│                       App                            │
│   main.tsx → Sentry.init → <App /> → <Providers>    │
│               ↓                                      │
│        BrowserRouter → Layout → <Routes>             │
└─────────────────────────┬───────────────────────────┘
                          │
             ┌────────────┴────────────┐
             │      Feature Pages      │
             │                         │
             │  BudgetPage             │
             │  TransactionsPage       │
             │  ReportsPage            │
             │  PlanPage               │
             │  GuidePage              │
             │  AccountsPage           │
             │  DesignSystemPage       │
             └────────────┬────────────┘
                          │ hooks (data/hooks.ts)
             ┌────────────┴────────────┐
             │   Zustand MockStore     │
             │   (in-memory, SST)      │
             │   window.__store.seed() │  ← Playwright seed
             └────────────┬────────────┘
                          │
             ┌────────────┴────────────┐
             │    Domain Layer         │
             │  (pure TypeScript)      │
             │  budget-calculations.ts │
             │  target-math.ts         │
             │  money.ts / month.ts    │
             └─────────────────────────┘
```

### Data flow

```
User action (click / form submit)
    │
    ▼
Feature Page component
    │  calls hook
    ▼
data/hooks.ts   (useAddTransaction, useBudgetMonth, …)
    │  reads / writes
    ▼
useMockStore (Zustand)
    │  pure computation
    ▼
domain/budget/budget-calculations.ts
    └─ calculateBudgetMonth → BudgetMonthView
           readyToAssign, categories[], archivedCategories[]
```

### Zero-based budget math

```
readyToAssign = Σ income(≤ month) − Σ assigned(≤ month)

For each category:
  available    = Σ assigned[cat](≤ month) − Σ spent[cat](≤ month)
  activity     = −Σ spent[cat](= month)
  targetNeeded = computeTargetNeeded(cat, assigned, available, month)
```

### Target types

```
monthly_spending  →  needed = max(0, targetAmount − assignedThisMonth)
monthly_savings   →  needed = max(0, targetAmount − available)
balance_by_date   →  needed = remaining shortfall ÷ months left

Status: met (≤0 needed) | underfunded (>0 needed)
```

### E2E test architecture (Page Object Model)

```
e2e/
├── fixtures/
│   └── index.ts            test.extend() — budgetPage, transactionsPage,
│                           reportsPage, planPage fixtures
├── pages/
│   ├── BudgetPage.ts       addCategory(), openCategoryDetail(), assignedInput()
│   ├── TransactionsPage.ts addIncome(), addExpense(), deleteFirst()
│   ├── ReportsPage.ts      incomeCard, spentCard, netCard, categoryRow()
│   └── PlanPage.ts         planRow(), targetCell()
├── support/
│   ├── seed.ts             seedStore(), resetStore() helpers
│   └── fixtures.ts         DEFAULT_SEED, EMPTY_SEED
├── budget.spec.ts
├── categories.spec.ts
├── transactions.spec.ts
├── reports.spec.ts
├── static-pages.spec.ts
└── navigation.spec.ts
```

---

## Project Structure

```
app/
├── src/
│   ├── app/
│   │   ├── layout/          Sidebar, MobileNav, Layout
│   │   └── providers.tsx    Sentry ErrorBoundary
│   ├── domain/
│   │   ├── budget/          budget-model.ts, budget-calculations.ts
│   │   ├── money/           money.ts, month.ts
│   │   └── targets/         target-math.ts
│   ├── data/
│   │   ├── mock/            store.ts (Zustand), seed.ts
│   │   └── hooks.ts         React hook interface over the store
│   ├── features/
│   │   ├── budget/          BudgetPage, AddCategoryDialog,
│   │   │                    CategoryDetailSheet, TargetEditor
│   │   ├── transactions/    TransactionsPage, AddTransactionDialog
│   │   ├── reports/         ReportsPage
│   │   ├── plan/            PlanPage
│   │   ├── guide/           GuidePage
│   │   ├── accounts/        AccountsPage
│   │   └── design-system/   DesignSystemPage
│   └── shared/
│       ├── ui/              Button, Input, Label, Badge, AmountDisplay,
│       │                    Spinner, EmptyState, PageHeader, Textarea
│       └── lib/             cn.ts, logger.ts
├── tests/
│   ├── unit/                Domain math (budget calculations, target math,
│   │                        money, month helpers)
│   └── component/           One spec per page/component
├── e2e/                     Playwright specs (see above)
├── docs/screenshots/        Auto-generated README screenshots
└── scripts/
    └── take-screenshots.ts  Playwright screenshot capture script
```

---

## Setup

### Prerequisites

- Node.js 20+
- npm 10+

### Install & run

```bash
git clone <repo>
cd app
npm install
npm run dev
```

Open **http://localhost:5173** (Vite picks the next free port if 5173 is taken).

### Sentry (optional)

Copy `.env.example` to `.env.local` and fill in your DSN and auth token:

```bash
cp .env.example .env.local
```

```env
VITE_SENTRY_DSN=https://<key>@o0.ingest.sentry.io/<project>
SENTRY_ORG=your-org
SENTRY_PROJECT=your-project
SENTRY_AUTH_TOKEN=sntrys_...
```

Without `VITE_SENTRY_DSN` the app runs normally — Sentry is silently skipped.

---

## Running Tests

```bash
# All Vitest tests (unit + component) — watch mode
npm run test

# All Vitest tests — single run
npm run test:run

# Unit tests only
npm run test:unit

# Component tests only
npm run test:component

# All Playwright E2E tests
npm run test:e2e

# E2E — single spec
npx playwright test e2e/budget.spec.ts --project=chromium

# Regenerate screenshots
npx tsx scripts/take-screenshots.ts
```

### Test counts

| Suite | Files | Tests |
|-------|-------|-------|
| Unit (Vitest) | 4 | 37 |
| Component (Vitest) | 14 | 88 |
| E2E (Playwright) | 6 | 53 |
| **Total** | **24** | **178** |

---

## Pages

| Route | Description |
|-------|-------------|
| `/` | Budget — assign income to categories, track Ready to Assign |
| `/transactions` | Add income / expenses, delete transactions |
| `/reports` | Monthly summary cards + spending breakdown by category |
| `/plan` | Overview of all categories with a savings or spending target |
| `/guide` | Step-by-step zero-based budgeting walkthrough |
| `/accounts` | Placeholder — account linking coming soon |
| `/design-system` | Living component reference for all shared UI primitives |

---

## Key Design Decisions

**In-memory store instead of a backend** — Zustand replaces a real database so the app can be developed, tested, and demoed without any provisioning. `window.__store.seed(data)` lets Playwright inject test state directly without page reloads.

**Page Object Model for E2E** — Each page has a typed POM class wired into Playwright fixtures via `test.extend()`. Tests import from `./fixtures` instead of `@playwright/test` and interact through scoped locators, eliminating strict-mode violations from ambiguous selectors.

**Domain layer is pure TypeScript** — All budget math lives in `src/domain/` with no React or store imports. Unit tests run in milliseconds and cover every edge case (rollover, every target type × frequency combination, hidden categories).

**YNAB-style cumulative rollover** — `readyToAssign` and `available` accumulate across months. Assigning more than you have rolls a negative balance forward rather than resetting each month.
