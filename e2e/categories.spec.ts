import { test, expect } from "@playwright/test";
import { seedStore, resetStore } from "./support/seed";
import { EMPTY_SEED, DEFAULT_SEED } from "./support/fixtures";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await resetStore(page);
});

test.describe("Add category flow", () => {
  test("add category button opens dialog", async ({ page }) => {
    await expect(page.getByRole("button", { name: /add category/i })).toBeVisible();
    await page.getByRole("button", { name: /add category/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("create a category and see it in the table", async ({ page }) => {
    await seedStore(page, EMPTY_SEED);
    await page.getByRole("button", { name: /add category/i }).click();
    await page.getByLabel(/category name/i).fill("Transport");
    await page.getByRole("button", { name: /^add$/i }).click();

    // dialog should close
    await expect(page.getByRole("dialog")).not.toBeVisible();
    // category appears in table
    await expect(page.getByText("Transport")).toBeVisible();
  });

  test("empty name does not create category — dialog stays open", async ({ page }) => {
    await seedStore(page, EMPTY_SEED);
    await page.getByRole("button", { name: /add category/i }).click();
    await page.getByRole("button", { name: /^add$/i }).click();
    // dialog stays open (no category was created)
    await expect(page.getByRole("dialog")).toBeVisible();
    // close dialog and verify empty state still shows
    await page.keyboard.press("Escape");
    await expect(page.getByText(/no categories yet/i)).toBeVisible();
  });

  test("cancel closes dialog without creating", async ({ page }) => {
    await seedStore(page, EMPTY_SEED);
    await page.getByRole("button", { name: /add category/i }).click();
    await page.getByLabel(/category name/i).fill("Discard me");
    await page.getByRole("button", { name: /cancel/i }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.getByText(/no categories yet/i)).toBeVisible();
  });
});

test.describe("Category detail sheet", () => {
  test("clicking a category row opens the detail sheet", async ({ page }) => {
    await seedStore(page, DEFAULT_SEED);
    await page.getByText("Groceries").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    // sheet should show category name in title
    await expect(page.getByText(/groceries/i).first()).toBeVisible();
  });

  test("target editor visible in sheet", async ({ page }) => {
    await seedStore(page, DEFAULT_SEED);
    await page.getByText("Groceries").click();
    await expect(page.getByLabel(/target type/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /save target/i })).toBeVisible();
  });

  test("set monthly_spending target and save", async ({ page }) => {
    await seedStore(page, EMPTY_SEED);
    // create category first
    await page.getByRole("button", { name: /add category/i }).click();
    await page.getByLabel(/category name/i).fill("Food");
    await page.getByRole("button", { name: /^add$/i }).click();
    // open detail sheet
    await page.getByText("Food").click();
    // set target
    await page.getByLabel(/target type/i).selectOption("monthly_spending");
    await page.getByLabel(/target amount/i).fill("300");
    await page.getByRole("button", { name: /save target/i }).click();
    // sheet closes and budget page visible
    await expect(page.getByRole("dialog")).not.toBeVisible();
  });

  test("delete category removes it from the table", async ({ page }) => {
    await seedStore(page, DEFAULT_SEED);
    const initialRows = await page.locator("[data-testid^='category-row-']").count();
    await page.getByText("Dining Out").click();
    await page.getByRole("button", { name: /delete category/i }).click();
    await expect(page.locator("[data-testid^='category-row-']")).toHaveCount(
      initialRows - 1,
    );
  });
});

test.describe("Full budget flow with income", () => {
  test("add income → assign to category → Ready to Assign updates", async ({ page }) => {
    await page.evaluate(() => {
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
    await expect(page.getByText("$2,000.00")).toBeVisible();

    // assign 1500 to Rent
    const input = page.getByRole("spinbutton", { name: /assigned amount for rent/i });
    await input.fill("1500");
    await input.press("Tab");

    // ready to assign should be $500
    await expect(page.getByText("$500.00")).toBeVisible();
  });
});
