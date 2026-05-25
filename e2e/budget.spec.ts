import { test, expect } from "@playwright/test";
import { seedStore, resetStore } from "./support/seed";
import { DEFAULT_SEED, EMPTY_SEED } from "./support/fixtures";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await resetStore(page);
});

test.describe("Budget page — populated", () => {
  test.beforeEach(async ({ page }) => {
    await seedStore(page, DEFAULT_SEED);
  });

  test("shows Ready to Assign amount", async ({ page }) => {
    // income 5000 - assigned (500+1500+200+100=2300) = 2700
    await expect(page.getByText(/ready to assign/i)).toBeVisible();
    await expect(page.getByText(/\$2,700/)).toBeVisible();
  });

  test("shows all category rows", async ({ page }) => {
    await expect(page.getByText("Groceries")).toBeVisible();
    await expect(page.getByText("Rent")).toBeVisible();
    await expect(page.getByText("Dining Out")).toBeVisible();
    await expect(page.getByText("Emergency Fund")).toBeVisible();
  });

  test("shows correct activity for Groceries", async ({ page }) => {
    await expect(page.getByText("-$127.50")).toBeVisible();
  });

  test("shows correct available for Rent (assigned=spent → $0)", async ({ page }) => {
    const rentRow = page.getByTestId("category-row-cat-rent");
    await expect(rentRow.getByText("$0.00")).toBeVisible();
  });
});

test.describe("Budget page — month navigation", () => {
  test("displays current month label", async ({ page }) => {
    await seedStore(page, { ...EMPTY_SEED, currentMonth: "2026-05" });
    await expect(page.getByText("May 2026")).toBeVisible();
  });

  test("navigates to previous month", async ({ page }) => {
    await seedStore(page, { ...EMPTY_SEED, currentMonth: "2026-05" });
    await page.getByRole("button", { name: /previous month/i }).click();
    await expect(page.getByText("April 2026")).toBeVisible();
  });

  test("navigates to next month", async ({ page }) => {
    await seedStore(page, { ...EMPTY_SEED, currentMonth: "2026-05" });
    await page.getByRole("button", { name: /next month/i }).click();
    await expect(page.getByText("June 2026")).toBeVisible();
  });
});

test.describe("Budget page — editing assigned", () => {
  test("changing assigned amount updates available and ready to assign", async ({ page }) => {
    await seedStore(page, EMPTY_SEED);
    // Seed a single category and income so we can test assignment
    await page.evaluate(() => {
      (window as Window & { __store?: { seed: (d: unknown) => void } }).__store?.seed({
        currentMonth: "2026-05",
        categories: [{ id: "c1", name: "Food", sortOrder: 0, isHidden: false }],
        categoryBudgets: [{ id: "b1", categoryId: "c1", month: "2026-05", assigned: 100 }],
        transactions: [
          { id: "t1", type: "income", month: "2026-05", description: "Pay", amount: 500, date: "2026-05-01" },
        ],
      });
    });

    const input = page.getByRole("spinbutton", { name: /assigned amount for food/i });
    await input.fill("200");
    await input.press("Tab");

    // ready to assign should drop to 300 (500 income - 200 assigned)
    await expect(page.getByText("$300.00")).toBeVisible();
  });
});
