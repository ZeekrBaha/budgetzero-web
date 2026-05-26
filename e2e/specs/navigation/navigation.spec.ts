import { test, expect } from "../../fixtures";
import { EMPTY_SEED } from "../../support/fixtures";
import type { Page } from "@playwright/test";

test.beforeEach(async ({ budgetPage }) => {
  await budgetPage.goto();
  await budgetPage.reset();
});

const sidebarLink = (page: Page, name: RegExp) =>
  page.getByRole("navigation", { name: /sidebar/i }).getByRole("link", { name });

test("sidebar links navigate to all routes", async ({ page, isMobile }) => {
  test.skip(isMobile, "Sidebar navigation is replaced by the mobile navigation.");

  await expect(page).toHaveURL("/");

  await sidebarLink(page, /transactions/i).click();
  await expect(page).toHaveURL("/transactions");

  await sidebarLink(page, /accounts/i).click();
  await expect(page).toHaveURL("/accounts");

  await sidebarLink(page, /reports/i).click();
  await expect(page).toHaveURL("/reports");

  await sidebarLink(page, /plan/i).click();
  await expect(page).toHaveURL("/plan");

  await sidebarLink(page, /guide/i).click();
  await expect(page).toHaveURL("/guide");

  await sidebarLink(page, /budget/i).click();
  await expect(page).toHaveURL("/");
});

test("active nav link is highlighted", async ({ page, isMobile }) => {
  test.skip(isMobile, "Sidebar navigation is replaced by the mobile navigation.");

  await expect(sidebarLink(page, /budget/i)).toHaveAttribute("aria-current", "page");

  await page.goto("/transactions");
  await expect(sidebarLink(page, /transactions/i)).toHaveAttribute("aria-current", "page");
});

test("budget page shows empty state with no categories", async ({ budgetPage }) => {
  await budgetPage.seed(EMPTY_SEED);
  await expect(budgetPage.emptyState).toBeVisible();
  await expect(budgetPage.readyToAssignAmount("$0.00")).toBeVisible();
});

test("page title is BudgetZero", async ({ page }) => {
  await expect(page).toHaveTitle("BudgetZero");
});
