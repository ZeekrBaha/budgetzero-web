import { test, expect } from "./fixtures";
import { DEFAULT_SEED, EMPTY_SEED } from "./support/fixtures";

test.beforeEach(async ({ budgetPage }) => {
  await budgetPage.goto();
  await budgetPage.reset();
});

test.describe("Budget page — populated", () => {
  test.beforeEach(async ({ budgetPage }) => {
    await budgetPage.seed(DEFAULT_SEED);
  });

  test("shows Ready to Assign amount", async ({ budgetPage }) => {
    // income 5000 - assigned (500+1500+200+100=2300) = 2700
    await expect(budgetPage.page.getByText(/ready to assign/i)).toBeVisible();
    await expect(budgetPage.page.getByText(/\$2,700/)).toBeVisible();
  });

  test("shows all category rows", async ({ budgetPage }) => {
    await expect(budgetPage.page.getByText("Groceries")).toBeVisible();
    await expect(budgetPage.page.getByText("Rent")).toBeVisible();
    await expect(budgetPage.page.getByText("Dining Out")).toBeVisible();
    await expect(budgetPage.page.getByText("Emergency Fund")).toBeVisible();
  });

  test("shows correct activity for Groceries", async ({ budgetPage }) => {
    await expect(budgetPage.page.getByText("-$127.50")).toBeVisible();
  });

  test("shows correct available for Rent (assigned=spent → $0)", async ({ budgetPage }) => {
    const rentRow = budgetPage.categoryRow("cat-rent");
    await expect(rentRow.getByText("$0.00")).toBeVisible();
  });
});

test.describe("Budget page — month navigation", () => {
  test("displays current month label", async ({ budgetPage }) => {
    await budgetPage.seed({ ...EMPTY_SEED, currentMonth: "2026-05" });
    await expect(budgetPage.page.getByText("May 2026")).toBeVisible();
  });

  test("navigates to previous month", async ({ budgetPage }) => {
    await budgetPage.seed({ ...EMPTY_SEED, currentMonth: "2026-05" });
    await budgetPage.previousMonth();
    await expect(budgetPage.page.getByText("April 2026")).toBeVisible();
  });

  test("navigates to next month", async ({ budgetPage }) => {
    await budgetPage.seed({ ...EMPTY_SEED, currentMonth: "2026-05" });
    await budgetPage.nextMonth();
    await expect(budgetPage.page.getByText("June 2026")).toBeVisible();
  });
});

test.describe("Budget page — editing assigned", () => {
  test("changing assigned amount updates available and ready to assign", async ({ budgetPage }) => {
    await budgetPage.seed(EMPTY_SEED);
    await budgetPage.page.evaluate(() => {
      (window as Window & { __store?: { seed: (d: unknown) => void } }).__store?.seed({
        currentMonth: "2026-05",
        categories: [{ id: "c1", name: "Food", sortOrder: 0, isHidden: false }],
        categoryBudgets: [{ id: "b1", categoryId: "c1", month: "2026-05", assigned: 100 }],
        transactions: [
          { id: "t1", type: "income", month: "2026-05", description: "Pay", amount: 500, date: "2026-05-01" },
        ],
      });
    });

    const input = budgetPage.assignedInput("Food");
    await input.fill("200");
    await input.press("Tab");

    // ready to assign should drop to 300 (500 income - 200 assigned)
    await expect(budgetPage.page.getByText("$300.00")).toBeVisible();
  });
});
