import { test as base, expect } from "@playwright/test";
import { BudgetPage } from "../pages/BudgetPage";
import { TransactionsPage } from "../pages/TransactionsPage";
import { ReportsPage } from "../pages/ReportsPage";
import { PlanPage } from "../pages/PlanPage";

type AppFixtures = {
  budgetPage: BudgetPage;
  transactionsPage: TransactionsPage;
  reportsPage: ReportsPage;
  planPage: PlanPage;
};

export const test = base.extend<AppFixtures>({
  budgetPage: async ({ page }, use) => {
    await use(new BudgetPage(page));
  },
  transactionsPage: async ({ page }, use) => {
    await use(new TransactionsPage(page));
  },
  reportsPage: async ({ page }, use) => {
    await use(new ReportsPage(page));
  },
  planPage: async ({ page }, use) => {
    await use(new PlanPage(page));
  },
});

export { expect } from "@playwright/test";
export type { Page } from "@playwright/test";
