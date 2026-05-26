import { test as base } from "@playwright/test";
import { BudgetPage } from "../pages/BudgetPage";
import { TransactionsPage } from "../pages/TransactionsPage";
import { ReportsPage } from "../pages/ReportsPage";
import { PlanPage } from "../pages/PlanPage";
import { GuidePage } from "../pages/GuidePage";
import { AccountsPage } from "../pages/AccountsPage";

type AppFixtures = {
  budgetPage: BudgetPage;
  transactionsPage: TransactionsPage;
  reportsPage: ReportsPage;
  planPage: PlanPage;
  guidePage: GuidePage;
  accountsPage: AccountsPage;
};

export const test = base.extend<AppFixtures>({
  budgetPage: async ({ page }, run) => {
    await run(new BudgetPage(page));
  },
  transactionsPage: async ({ page }, run) => {
    await run(new TransactionsPage(page));
  },
  reportsPage: async ({ page }, run) => {
    await run(new ReportsPage(page));
  },
  planPage: async ({ page }, run) => {
    await run(new PlanPage(page));
  },
  guidePage: async ({ page }, run) => {
    await run(new GuidePage(page));
  },
  accountsPage: async ({ page }, run) => {
    await run(new AccountsPage(page));
  },
});

export { expect } from "@playwright/test";
export type { Page } from "@playwright/test";
