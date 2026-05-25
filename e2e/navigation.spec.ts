import { test, expect } from "@playwright/test";
import { seedStore, resetStore } from "./support/seed";
import { EMPTY_SEED } from "./support/fixtures";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await resetStore(page);
});

test("sidebar links navigate to all routes", async ({ page }) => {
  await expect(page).toHaveURL("/");

  await page.getByRole("link", { name: /transactions/i }).first().click();
  await expect(page).toHaveURL("/transactions");

  await page.getByRole("link", { name: /accounts/i }).first().click();
  await expect(page).toHaveURL("/accounts");

  await page.getByRole("link", { name: /reports/i }).first().click();
  await expect(page).toHaveURL("/reports");

  await page.getByRole("link", { name: /plan/i }).first().click();
  await expect(page).toHaveURL("/plan");

  await page.getByRole("link", { name: /guide/i }).first().click();
  await expect(page).toHaveURL("/guide");

  await page.getByRole("link", { name: /budget/i }).first().click();
  await expect(page).toHaveURL("/");
});

test("active nav link is highlighted", async ({ page }) => {
  // Budget link should be active on /
  const budgetLink = page.getByRole("link", { name: /budget/i }).first();
  await expect(budgetLink).toHaveClass(/text-primary/);

  await page.goto("/transactions");
  const txLink = page.getByRole("link", { name: /transactions/i }).first();
  await expect(txLink).toHaveClass(/text-primary/);
});

test("budget page shows empty state with no categories", async ({ page }) => {
  await seedStore(page, EMPTY_SEED);
  await expect(page.getByText(/no categories yet/i)).toBeVisible();
  await expect(page.getByText(/\$0\.00/)).toBeVisible();
});

test("page title is BudgetZero", async ({ page }) => {
  await expect(page).toHaveTitle("BudgetZero");
});
