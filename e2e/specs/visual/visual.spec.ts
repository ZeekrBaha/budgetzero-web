import { test, expect } from "../../fixtures";
import { DEFAULT_SEED, EMPTY_SEED } from "../../support/fixtures";

// Visual regression tests. Run `npx playwright test e2e/visual.spec.ts --update-snapshots`
// once to generate baselines, then they guard against unintended UI regressions.

test.describe("Visual regression — desktop", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("budget page — populated", async ({ budgetPage }) => {
    await budgetPage.goto();
    await budgetPage.reset();
    await budgetPage.seed(DEFAULT_SEED);
    await expect(budgetPage.readyToAssignLabel).toBeVisible();
    await expect(budgetPage.page).toHaveScreenshot("budget-populated.png");
  });

  test("budget page — empty", async ({ budgetPage }) => {
    await budgetPage.goto();
    await budgetPage.reset();
    await budgetPage.seed(EMPTY_SEED);
    await expect(budgetPage.emptyState).toBeVisible();
    await expect(budgetPage.page).toHaveScreenshot("budget-empty.png");
  });

  test("transactions page — populated", async ({ transactionsPage }) => {
    await transactionsPage.goto();
    await transactionsPage.reset();
    await transactionsPage.seed(DEFAULT_SEED);
    await expect(transactionsPage.table).toBeVisible();
    await expect(transactionsPage.page).toHaveScreenshot("transactions-populated.png");
  });

  test("reports page — populated", async ({ reportsPage }) => {
    await reportsPage.goto();
    await reportsPage.reset();
    await reportsPage.seed(DEFAULT_SEED);
    await expect(reportsPage.incomeCard).toBeVisible();
    await expect(reportsPage.page).toHaveScreenshot("reports-populated.png");
  });

  test("plan page — with targets", async ({ planPage }) => {
    await planPage.goto();
    await planPage.reset();
    await planPage.seed(DEFAULT_SEED);
    await expect(planPage.planRow(/groceries/i)).toBeVisible();
    await expect(planPage.page).toHaveScreenshot("plan-with-targets.png");
  });

  test("guide page", async ({ guidePage }) => {
    await guidePage.goto();
    await expect(guidePage.stepByNumber(1)).toBeVisible();
    await expect(guidePage.page).toHaveScreenshot("guide.png");
  });

  test("accounts page", async ({ accountsPage }) => {
    await accountsPage.goto();
    await expect(accountsPage.noAccountsMessage).toBeVisible();
    await expect(accountsPage.page).toHaveScreenshot("accounts.png");
  });
});

test.describe("Visual regression — mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("budget page — mobile", async ({ budgetPage }) => {
    await budgetPage.goto();
    await budgetPage.reset();
    await budgetPage.seed(DEFAULT_SEED);
    await expect(budgetPage.readyToAssignLabel).toBeVisible();
    await expect(budgetPage.page).toHaveScreenshot("budget-mobile.png");
  });

  test("transactions page — mobile", async ({ transactionsPage }) => {
    await transactionsPage.goto();
    await transactionsPage.reset();
    await transactionsPage.seed(DEFAULT_SEED);
    await expect(transactionsPage.table).toBeVisible();
    await expect(transactionsPage.page).toHaveScreenshot("transactions-mobile.png");
  });
});
