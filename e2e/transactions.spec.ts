import { test, expect } from "@playwright/test";
import { seedStore, resetStore } from "./support/seed";
import { DEFAULT_SEED, EMPTY_SEED } from "./support/fixtures";

test.beforeEach(async ({ page }) => {
  await page.goto("/transactions");
  await resetStore(page);
});

test("shows empty state when no transactions", async ({ page }) => {
  await seedStore(page, EMPTY_SEED);
  await expect(page.getByText(/no transactions this month/i)).toBeVisible();
});

test("lists transactions for the current month", async ({ page }) => {
  await seedStore(page, DEFAULT_SEED);
  await expect(page.getByText("Whole Foods")).toBeVisible();
  await expect(page.getByText("Monthly Rent")).toBeVisible();
  await expect(page.getByText("Paycheck")).toBeVisible();
});

test("income transactions show with + sign", async ({ page }) => {
  await seedStore(page, DEFAULT_SEED);
  const incomeRow = page.getByTestId("transaction-row-tx-income-1");
  await expect(incomeRow.getByText(/\+/)).toBeVisible();
});
