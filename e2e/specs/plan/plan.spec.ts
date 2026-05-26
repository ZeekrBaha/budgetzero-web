import { test, expect } from "../../fixtures";
import { DEFAULT_SEED, EMPTY_SEED } from "../../support/fixtures";

test.describe("Plan page — empty", () => {
  test("shows empty state when no targets", async ({ planPage }) => {
    await planPage.goto();
    await planPage.reset();
    await planPage.seed(EMPTY_SEED);
    await expect(planPage.emptyState).toBeVisible();
  });
});

test.describe("Plan page — with targets", () => {
  test.beforeEach(async ({ planPage }) => {
    await planPage.goto();
    await planPage.reset();
    await planPage.seed(DEFAULT_SEED);
  });

  test("shows Groceries target row", async ({ planPage }) => {
    await expect(planPage.planRow(/groceries/i)).toBeVisible();
  });

  test("shows Monthly Spending label for Groceries", async ({ planPage }) => {
    await expect(planPage.planRow(/groceries/i).getByText(/monthly spending/i)).toBeVisible();
  });

  test("shows On Track for Groceries (assigned = target)", async ({ planPage }) => {
    await expect(planPage.planRow(/groceries/i).getByText(/on track/i)).toBeVisible();
  });

  test("shows Underfunded for Emergency Fund", async ({ planPage }) => {
    await expect(planPage.planRow(/emergency fund/i).getByText(/underfunded/i)).toBeVisible();
  });

  test("does not show categories without targets", async ({ planPage }) => {
    await expect(planPage.planRow(/dining out/i)).not.toBeAttached();
  });
});
