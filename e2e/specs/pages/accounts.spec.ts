import { test, expect } from "../../fixtures";

test.describe("Accounts page", () => {
  test.beforeEach(async ({ accountsPage }) => {
    await accountsPage.goto();
  });

  test("shows coming soon message", async ({ accountsPage }) => {
    await expect(accountsPage.comingSoon).toBeVisible();
  });

  test("shows no accounts connected", async ({ accountsPage }) => {
    await expect(accountsPage.noAccountsMessage).toBeVisible();
  });
});
