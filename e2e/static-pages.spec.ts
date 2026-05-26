import { test, expect } from "./fixtures";
import { DEFAULT_SEED, EMPTY_SEED } from "./support/fixtures";

// ── Accounts ──────────────────────────────────────────────────────────────────

test.describe("Accounts page", () => {
  test("shows coming soon message", async ({ page }) => {
    await page.goto("/accounts");
    await expect(page.getByText(/coming soon/i)).toBeVisible();
  });

  test("shows no accounts connected", async ({ page }) => {
    await page.goto("/accounts");
    await expect(page.getByText(/no accounts connected/i)).toBeVisible();
  });
});

// ── Guide ─────────────────────────────────────────────────────────────────────

test.describe("Guide page", () => {
  test("shows all 5 steps", async ({ page }) => {
    await page.goto("/guide");
    for (let i = 1; i <= 5; i++) {
      await expect(page.getByTestId(`guide-step-${i}`)).toBeVisible();
    }
  });

  test("step 1 is Add Income", async ({ page }) => {
    await page.goto("/guide");
    await expect(page.getByTestId("guide-step-1").getByText(/add income/i)).toBeVisible();
  });
});

// ── Plan ──────────────────────────────────────────────────────────────────────

test.describe("Plan page — empty", () => {
  test("shows empty state when no targets", async ({ planPage }) => {
    await planPage.goto();
    await planPage.reset();
    await planPage.seed(EMPTY_SEED);
    await expect(planPage.page.getByText(/no targets set/i)).toBeVisible();
  });
});

test.describe("Plan page — with targets", () => {
  test.beforeEach(async ({ planPage }) => {
    await planPage.goto();
    await planPage.reset();
    await planPage.seed(DEFAULT_SEED);
  });

  test("shows Groceries target row", async ({ planPage }) => {
    await expect(planPage.planRow("cat-groceries")).toBeVisible();
  });

  test("shows Monthly Spending label for Groceries", async ({ planPage }) => {
    await expect(
      planPage.planRow("cat-groceries").getByText(/monthly spending/i),
    ).toBeVisible();
  });

  test("shows On Track for Groceries (assigned = target)", async ({ planPage }) => {
    await expect(
      planPage.planRow("cat-groceries").getByText(/on track/i),
    ).toBeVisible();
  });

  test("shows Underfunded for Emergency Fund", async ({ planPage }) => {
    await expect(
      planPage.planRow("cat-savings").getByText(/underfunded/i),
    ).toBeVisible();
  });

  test("does not show categories without targets", async ({ planPage }) => {
    await expect(planPage.planRow("cat-dining")).not.toBeVisible();
  });
});

// ── Responsive layout ─────────────────────────────────────────────────────────

test.describe("Responsive layout", () => {
  test("sidebar is visible on desktop", async ({ page }) => {
    await page.goto("/");
    const sidebar = page.locator("nav").first();
    await expect(sidebar).toBeVisible();
  });

  test("all main routes render without error", async ({ page }) => {
    const routes = ["/", "/transactions", "/reports", "/plan", "/guide", "/accounts"];
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator("main")).toBeVisible();
      await expect(page.getByRole("heading").first()).toBeVisible();
    }
  });
});
