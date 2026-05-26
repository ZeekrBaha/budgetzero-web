import { test, expect } from "./fixtures";
import { DEFAULT_SEED, EMPTY_SEED } from "./support/fixtures";

test.beforeEach(async ({ transactionsPage }) => {
  await transactionsPage.goto();
  await transactionsPage.reset();
});

test("shows empty state when no transactions", async ({ transactionsPage }) => {
  await transactionsPage.seed(EMPTY_SEED);
  await expect(transactionsPage.page.getByText(/no transactions this month/i)).toBeVisible();
});

test("lists transactions for the current month", async ({ transactionsPage }) => {
  await transactionsPage.seed(DEFAULT_SEED);
  await expect(transactionsPage.table.getByText("Whole Foods")).toBeVisible();
  await expect(transactionsPage.table.getByText("Monthly Rent")).toBeVisible();
  await expect(transactionsPage.table.getByText("Paycheck")).toBeVisible();
});

test("income transactions show with + sign", async ({ transactionsPage }) => {
  await transactionsPage.seed(DEFAULT_SEED);
  const incomeRow = transactionsPage.transactionRow("tx-income-1");
  await expect(incomeRow.getByText(/\+/)).toBeVisible();
});

test("shows summary bar with transaction count", async ({ transactionsPage }) => {
  await transactionsPage.seed(DEFAULT_SEED);
  const bar = transactionsPage.summaryBar;
  await expect(bar.getByText(/transactions/i)).toBeVisible();
  await expect(bar.getByText(/income/i)).toBeVisible();
});

test.describe("Add Income flow", () => {
  test("opens income form on button click", async ({ transactionsPage }) => {
    const { page } = transactionsPage;
    await expect(page.getByRole("button", { name: /add income/i })).toBeVisible();
    await page.getByRole("button", { name: /add income/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel(/description/i)).toBeVisible();
    await expect(dialog.getByLabel(/amount/i)).toBeVisible();
  });

  test("add income transaction appears in list", async ({ transactionsPage }) => {
    await transactionsPage.seed(EMPTY_SEED);
    await transactionsPage.addIncome("Freelance", "800");
    await expect(transactionsPage.page.getByRole("dialog")).not.toBeVisible();
    await expect(transactionsPage.table.getByText("Freelance")).toBeVisible();
    await expect(transactionsPage.table.getByText("$800.00")).toBeVisible();
  });

  test("cancel discards income form", async ({ transactionsPage }) => {
    const { page } = transactionsPage;
    await transactionsPage.seed(EMPTY_SEED);
    await page.getByRole("button", { name: /add income/i }).click();
    await page.getByRole("dialog").getByLabel(/description/i).fill("Should not save");
    await page.getByRole("dialog").getByRole("button", { name: /cancel/i }).click();
    await expect(page.getByText(/no transactions this month/i)).toBeVisible();
  });
});

test.describe("Add Expense flow", () => {
  test("opens expense form with category select", async ({ transactionsPage }) => {
    await transactionsPage.seed({
      ...EMPTY_SEED,
      categories: [{ id: "c1", name: "Food", sortOrder: 0, isHidden: false }],
    });
    await transactionsPage.page.getByRole("button", { name: /add expense/i }).click();
    const dialog = transactionsPage.page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel(/category/i)).toBeVisible();
  });

  test("add expense transaction appears in list", async ({ transactionsPage }) => {
    await transactionsPage.seed({
      ...EMPTY_SEED,
      categories: [{ id: "c1", name: "Groceries", sortOrder: 0, isHidden: false }],
    });
    await transactionsPage.addExpense("Whole Foods", "45");
    await expect(transactionsPage.table.getByText("Whole Foods")).toBeVisible();
    await expect(transactionsPage.table.getByText("$45.00")).toBeVisible();
  });
});

test.describe("Delete transaction", () => {
  test("delete button removes transaction from list", async ({ transactionsPage }) => {
    await transactionsPage.seed(DEFAULT_SEED);
    const rows = transactionsPage.transactionRows;
    const initialCount = await rows.count();
    await transactionsPage.deleteFirst();
    await expect(rows).toHaveCount(initialCount - 1);
  });
});
