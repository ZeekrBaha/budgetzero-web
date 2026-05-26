import { test, expect } from "../../fixtures";
import { DEFAULT_SEED, EMPTY_SEED } from "../../support/fixtures";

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
    await expect(budgetPage.readyToAssignLabel).toBeVisible();
    await expect(budgetPage.readyToAssignAmount("$2,700.00")).toBeVisible();
  });

  test("shows all category rows", async ({ budgetPage }) => {
    await expect(budgetPage.categoryRow(/groceries/i)).toBeVisible();
    await expect(budgetPage.categoryRow(/rent/i)).toBeVisible();
    await expect(budgetPage.categoryRow(/dining out/i)).toBeVisible();
    await expect(budgetPage.categoryRow(/emergency fund/i)).toBeVisible();
  });

  test("shows correct activity for Groceries", async ({ budgetPage, isMobile }) => {
    test.skip(isMobile, "Activity column is hidden in the compact mobile budget table.");

    await expect(budgetPage.categoryRow(/groceries/i).getByText("-$127.50")).toBeVisible();
  });

  test("shows correct available for Rent (assigned=spent → $0)", async ({ budgetPage }) => {
    const rentRow = budgetPage.categoryRow(/rent/i);
    await expect(rentRow.getByText("$0.00")).toBeVisible();
  });
});

test.describe("Budget page — month navigation", () => {
  test("displays current month label", async ({ budgetPage }) => {
    await budgetPage.seed({ ...EMPTY_SEED, currentMonth: "2026-05" });
    await expect(budgetPage.monthLabel("May 2026")).toBeVisible();
  });

  test("navigates to previous month", async ({ budgetPage }) => {
    await budgetPage.seed({ ...EMPTY_SEED, currentMonth: "2026-05" });
    await budgetPage.previousMonth();
    await expect(budgetPage.monthLabel("April 2026")).toBeVisible();
  });

  test("navigates to next month", async ({ budgetPage }) => {
    await budgetPage.seed({ ...EMPTY_SEED, currentMonth: "2026-05" });
    await budgetPage.nextMonth();
    await expect(budgetPage.monthLabel("June 2026")).toBeVisible();
  });
});

test.describe("Budget page — editing assigned", () => {
  test("changing assigned amount updates available and ready to assign", async ({ budgetPage }) => {
    await test.step("seed a one-category budget with income", async () => {
      await budgetPage.seed({
        currentMonth: "2026-05",
        categories: [{ id: "c1", name: "Food", sortOrder: 0, isHidden: false }],
        categoryBudgets: [{ id: "b1", categoryId: "c1", month: "2026-05", assigned: 100 }],
        transactions: [
          { id: "t1", type: "income", month: "2026-05", description: "Pay", amount: 500, date: "2026-05-01" },
        ],
      });
    });

    await test.step("change assigned amount to $200", async () => {
      const input = budgetPage.assignedInput("Food");
      await input.fill("200");
      await input.press("Tab");
    });

    await test.step("verify Ready to Assign drops to $300", async () => {
      await expect(budgetPage.readyToAssignAmount("$300.00")).toBeVisible();
    });
  });
});
