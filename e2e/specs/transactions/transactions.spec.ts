import { test, expect } from "../../fixtures";
import { DEFAULT_SEED, EMPTY_SEED } from "../../support/fixtures";

test.beforeEach(async ({ transactionsPage }) => {
  await transactionsPage.goto();
  await transactionsPage.reset();
});

test("shows empty state when no transactions", async ({ transactionsPage }) => {
  await transactionsPage.seed(EMPTY_SEED);
  await expect(transactionsPage.emptyState).toBeVisible();
});

test("lists transactions for the current month", async ({ transactionsPage }) => {
  await transactionsPage.seed(DEFAULT_SEED);
  await expect(transactionsPage.transactionRow(/whole foods/i)).toBeVisible();
  await expect(transactionsPage.transactionRow(/monthly rent/i)).toBeVisible();
  await expect(transactionsPage.transactionRow(/paycheck/i)).toBeVisible();
});

test("income transactions show with + sign", async ({ transactionsPage }) => {
  await transactionsPage.seed(DEFAULT_SEED);
  const incomeRow = transactionsPage.transactionRow(/paycheck/i);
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
    await expect(transactionsPage.addIncomeButton).toBeVisible();
    await transactionsPage.addIncomeButton.click();
    await expect(transactionsPage.dialog).toBeVisible();
    await expect(transactionsPage.descriptionInput).toBeVisible();
    await expect(transactionsPage.amountInput).toBeVisible();
  });

  test("add income transaction appears in list", async ({ transactionsPage }) => {
    await transactionsPage.seed(EMPTY_SEED);
    await transactionsPage.addIncome("Freelance", "800");
    await expect(transactionsPage.dialog).not.toBeVisible();
    await expect(transactionsPage.transactionRow(/freelance/i)).toBeVisible();
    await expect(transactionsPage.transactionRow(/freelance/i).getByText("$800.00")).toBeVisible();
  });

  test("cancel discards income form", async ({ transactionsPage }) => {
    await transactionsPage.seed(EMPTY_SEED);
    await transactionsPage.addIncomeButton.click();
    await transactionsPage.descriptionInput.fill("Should not save");
    await transactionsPage.cancelButton.click();
    await expect(transactionsPage.emptyState).toBeVisible();
  });
});

test.describe("Add Expense flow", () => {
  test("opens expense form with category select", async ({ transactionsPage }) => {
    await transactionsPage.seed({
      ...EMPTY_SEED,
      categories: [{ id: "c1", name: "Food", sortOrder: 0, isHidden: false }],
    });
    await transactionsPage.addExpenseButton.click();
    await expect(transactionsPage.dialog).toBeVisible();
    await expect(transactionsPage.categorySelect).toBeVisible();
  });

  test("add expense transaction appears in list", async ({ transactionsPage }) => {
    await transactionsPage.seed({
      ...EMPTY_SEED,
      categories: [{ id: "c1", name: "Groceries", sortOrder: 0, isHidden: false }],
    });
    await transactionsPage.addExpense("Whole Foods", "45");
    await expect(transactionsPage.transactionRow(/whole foods/i)).toBeVisible();
    await expect(transactionsPage.transactionRow(/whole foods/i).getByText("$45.00")).toBeVisible();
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
