import { test, expect } from "./fixtures";
import { DEFAULT_SEED, EMPTY_SEED } from "./support/fixtures";

test.beforeEach(async ({ reportsPage }) => {
  await reportsPage.goto();
  await reportsPage.reset();
});

test("shows empty state when no transactions", async ({ reportsPage }) => {
  await reportsPage.seed(EMPTY_SEED);
  await expect(reportsPage.page.getByText(/no data yet/i)).toBeVisible();
});

test.describe("Reports — summary cards", () => {
  test.beforeEach(async ({ reportsPage }) => {
    await reportsPage.seed(DEFAULT_SEED);
  });

  test("income card shows correct total", async ({ reportsPage }) => {
    await expect(reportsPage.incomeCard.getByText("$5,000.00")).toBeVisible();
  });

  test("spent card shows correct total", async ({ reportsPage }) => {
    // 127.50 + 1500 + 45 = 1672.50 (E2E fixture has no utilities)
    await expect(reportsPage.spentCard.getByText("$1,672.50")).toBeVisible();
  });

  test("net card shows correct total", async ({ reportsPage }) => {
    // 5000 - 1672.50 = 3327.50
    await expect(reportsPage.netCard.getByText("$3,327.50")).toBeVisible();
  });
});

test.describe("Reports — category breakdown", () => {
  test.beforeEach(async ({ reportsPage }) => {
    await reportsPage.seed(DEFAULT_SEED);
  });

  test("shows Spending by Category heading", async ({ reportsPage }) => {
    await expect(reportsPage.page.getByText(/spending by category/i)).toBeVisible();
  });

  test("shows Rent as the top row", async ({ reportsPage }) => {
    const rentRow = reportsPage.categoryRow("cat-rent");
    await expect(rentRow).toBeVisible();
    await expect(rentRow.getByText("$1,500.00")).toBeVisible();
  });

  test("shows Groceries row", async ({ reportsPage }) => {
    await expect(reportsPage.categoryRow("cat-groceries").getByText("$127.50")).toBeVisible();
  });

  test("shows percentage for each category", async ({ reportsPage }) => {
    // Rent: 1500 / 1672.50 ≈ 90%
    await expect(reportsPage.categoryRow("cat-rent").getByText("90%")).toBeVisible();
  });

  test("categories with no spend are hidden", async ({ reportsPage }) => {
    // Emergency Fund has no transactions
    await expect(reportsPage.categoryRow("cat-savings")).not.toBeVisible();
  });

  test("breakdown rows are sorted by amount descending", async ({ reportsPage }) => {
    const rows = reportsPage.breakdownRows;
    const first = rows.first();
    await expect(first).toHaveAttribute("data-testid", "category-breakdown-cat-rent");
  });
});
