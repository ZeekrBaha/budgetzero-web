import { test, expect } from "../../fixtures";

test.describe("Responsive layout", () => {
  test("sidebar is visible on desktop", async ({ page, isMobile }) => {
    test.skip(isMobile, "Sidebar is intentionally hidden in the mobile layout.");

    await page.goto("/");
    await expect(page.getByRole("navigation", { name: /sidebar/i })).toBeVisible();
  });

  test("all main routes render without error", async ({ page }) => {
    const routes = [
      { path: "/", heading: /budget/i },
      { path: "/transactions", heading: /transactions/i },
      { path: "/reports", heading: /reports/i },
      { path: "/plan", heading: /plan/i },
      { path: "/guide", heading: /guide/i },
      { path: "/accounts", heading: /accounts/i },
    ];

    for (const route of routes) {
      await page.goto(route.path);
      await expect(page.getByRole("main")).toBeVisible();
      await expect(page.getByRole("heading", { name: route.heading, level: 1 })).toBeVisible();
    }
  });
});
