import { test, expect } from "../../fixtures";
import { EMPTY_SEED, DEFAULT_SEED } from "../../support/fixtures";

test.beforeEach(async ({ budgetPage }) => {
  await budgetPage.goto();
  await budgetPage.reset();
});

test.describe("Add category flow", () => {
  test("add category button opens dialog", async ({ budgetPage }) => {
    await expect(budgetPage.addCategoryButton).toBeVisible();
    await budgetPage.addCategoryButton.click();
    await expect(budgetPage.addCategoryDialog).toBeVisible();
  });

  test("create a category and see it in the table", async ({ budgetPage }) => {
    await budgetPage.seed(EMPTY_SEED);
    await budgetPage.addCategory("Transport");

    // dialog should close
    await expect(budgetPage.addCategoryDialog).not.toBeVisible();
    // category appears in table
    await expect(budgetPage.categoryRow(/transport/i)).toBeVisible();
  });

  test("empty name does not create category — dialog stays open", async ({ budgetPage }) => {
    await budgetPage.seed(EMPTY_SEED);
    await budgetPage.addCategoryButton.click();
    await budgetPage.confirmAddCategoryButton.click();
    // dialog stays open (no category was created)
    await expect(budgetPage.addCategoryDialog).toBeVisible();
    // close dialog and verify empty state still shows
    await budgetPage.closeDialogWithKeyboard();
    await expect(budgetPage.emptyState).toBeVisible();
  });

  test("cancel closes dialog without creating", async ({ budgetPage }) => {
    await budgetPage.seed(EMPTY_SEED);
    await budgetPage.addCategoryButton.click();
    await budgetPage.categoryNameInput.fill("Discard me");
    await budgetPage.cancelButton.click();
    await expect(budgetPage.addCategoryDialog).not.toBeVisible();
    await expect(budgetPage.emptyState).toBeVisible();
  });
});

test.describe("Category detail sheet", () => {
  test("clicking a category row opens the detail sheet", async ({ budgetPage }) => {
    await budgetPage.seed(DEFAULT_SEED);
    await budgetPage.openCategoryDetail("Groceries");
    await expect(budgetPage.page.getByRole("dialog", { name: /groceries/i })).toBeVisible();
  });

  test("target editor visible in sheet", async ({ budgetPage }) => {
    await budgetPage.seed(DEFAULT_SEED);
    await budgetPage.openCategoryDetail("Groceries");
    await expect(budgetPage.targetTypeSelect).toBeVisible();
    await expect(budgetPage.saveTargetButton).toBeVisible();
  });

  test("set monthly_spending target and save", async ({ budgetPage }) => {
    await budgetPage.seed(EMPTY_SEED);
    await budgetPage.addCategory("Food");
    await budgetPage.openCategoryDetail("Food");
    await budgetPage.setTargetType("monthly_spending");
    await budgetPage.setTargetAmount("300");
    await budgetPage.saveTarget();
    // sheet closes
    await expect(budgetPage.page.getByRole("dialog", { name: /food/i })).not.toBeVisible();
  });

  test("delete category removes it from the table", async ({ budgetPage }) => {
    await budgetPage.seed(DEFAULT_SEED);
    const initialRows = await budgetPage.categoryRows.count();
    await budgetPage.openCategoryDetail("Dining Out");
    await budgetPage.deleteCategory();
    await expect(budgetPage.categoryRows).toHaveCount(initialRows - 1);
  });
});

test.describe("Full budget flow with income", () => {
  test("add income → assign to category → Ready to Assign updates", async ({ budgetPage }) => {
    await test.step("seed with $2,000 income and a Rent category", async () => {
      await budgetPage.seed({
        currentMonth: "2026-05",
        categories: [{ id: "c1", name: "Rent", sortOrder: 0, isHidden: false }],
        categoryBudgets: [{ id: "b1", categoryId: "c1", month: "2026-05", assigned: 0 }],
        transactions: [
          {
            id: "t1",
            type: "income",
            month: "2026-05",
            description: "Paycheck",
            amount: 2000,
            date: "2026-05-01",
          },
        ],
      });
    });

    await test.step("verify Ready to Assign starts at $2,000", async () => {
      await expect(budgetPage.readyToAssignAmount("$2,000.00")).toBeVisible();
    });

    await test.step("assign $1,500 to Rent", async () => {
      const input = budgetPage.assignedInput("Rent");
      await input.fill("1500");
      await input.press("Tab");
    });

    await test.step("verify Ready to Assign is $500", async () => {
      await expect(budgetPage.readyToAssignAmount("$500.00")).toBeVisible();
    });
  });
});
