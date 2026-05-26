import { test, expect } from "./fixtures";
import { EMPTY_SEED, DEFAULT_SEED } from "./support/fixtures";

test.beforeEach(async ({ budgetPage }) => {
  await budgetPage.goto();
  await budgetPage.reset();
});

test.describe("Add category flow", () => {
  test("add category button opens dialog", async ({ budgetPage }) => {
    await expect(budgetPage.page.getByRole("button", { name: /add category/i })).toBeVisible();
    await budgetPage.page.getByRole("button", { name: /add category/i }).click();
    await expect(budgetPage.detailSheet).toBeVisible();
  });

  test("create a category and see it in the table", async ({ budgetPage }) => {
    await budgetPage.seed(EMPTY_SEED);
    await budgetPage.addCategory("Transport");

    // dialog should close
    await expect(budgetPage.detailSheet).not.toBeVisible();
    // category appears in table
    await expect(budgetPage.page.getByText("Transport")).toBeVisible();
  });

  test("empty name does not create category — dialog stays open", async ({ budgetPage }) => {
    await budgetPage.seed(EMPTY_SEED);
    await budgetPage.page.getByRole("button", { name: /add category/i }).click();
    await budgetPage.page.getByRole("dialog").getByRole("button", { name: /^add$/i }).click();
    // dialog stays open (no category was created)
    await expect(budgetPage.detailSheet).toBeVisible();
    // close dialog and verify empty state still shows
    await budgetPage.page.keyboard.press("Escape");
    await expect(budgetPage.page.getByText(/no categories yet/i)).toBeVisible();
  });

  test("cancel closes dialog without creating", async ({ budgetPage }) => {
    await budgetPage.seed(EMPTY_SEED);
    await budgetPage.page.getByRole("button", { name: /add category/i }).click();
    await budgetPage.page.getByRole("dialog").getByLabel(/category name/i).fill("Discard me");
    await budgetPage.page.getByRole("dialog").getByRole("button", { name: /cancel/i }).click();
    await expect(budgetPage.detailSheet).not.toBeVisible();
    await expect(budgetPage.page.getByText(/no categories yet/i)).toBeVisible();
  });
});

test.describe("Category detail sheet", () => {
  test("clicking a category row opens the detail sheet", async ({ budgetPage }) => {
    await budgetPage.seed(DEFAULT_SEED);
    await budgetPage.openCategoryDetail("Groceries");
    await expect(budgetPage.detailSheet).toBeVisible();
    await expect(budgetPage.page.getByText(/groceries/i).first()).toBeVisible();
  });

  test("target editor visible in sheet", async ({ budgetPage }) => {
    await budgetPage.seed(DEFAULT_SEED);
    await budgetPage.openCategoryDetail("Groceries");
    await expect(budgetPage.detailSheet.getByLabel(/target type/i)).toBeVisible();
    await expect(budgetPage.detailSheet.getByRole("button", { name: /save target/i })).toBeVisible();
  });

  test("set monthly_spending target and save", async ({ budgetPage }) => {
    await budgetPage.seed(EMPTY_SEED);
    await budgetPage.addCategory("Food");
    await budgetPage.openCategoryDetail("Food");
    await budgetPage.setTargetType("monthly_spending");
    await budgetPage.setTargetAmount("300");
    await budgetPage.saveTarget();
    // sheet closes
    await expect(budgetPage.detailSheet).not.toBeVisible();
  });

  test("delete category removes it from the table", async ({ budgetPage }) => {
    await budgetPage.seed(DEFAULT_SEED);
    const initialRows = await budgetPage.page.locator("[data-testid^='category-row-']").count();
    await budgetPage.openCategoryDetail("Dining Out");
    await budgetPage.deleteCategory();
    await expect(budgetPage.page.locator("[data-testid^='category-row-']")).toHaveCount(
      initialRows - 1,
    );
  });
});

test.describe("Full budget flow with income", () => {
  test("add income → assign to category → Ready to Assign updates", async ({ budgetPage }) => {
    await budgetPage.page.evaluate(() => {
      (window as Window & { __store?: { seed: (d: unknown) => void } }).__store?.seed({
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

    // ready to assign should be $2,000
    await expect(budgetPage.page.getByText("$2,000.00")).toBeVisible();

    // assign 1500 to Rent
    const input = budgetPage.assignedInput("Rent");
    await input.fill("1500");
    await input.press("Tab");

    // ready to assign should be $500
    await expect(budgetPage.page.getByText("$500.00")).toBeVisible();
  });
});
