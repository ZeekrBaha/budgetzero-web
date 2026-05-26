import { test, expect } from "../../fixtures";

test.describe("Guide page", () => {
  test.beforeEach(async ({ guidePage }) => {
    await guidePage.goto();
  });

  test("shows all 5 steps", async ({ guidePage }) => {
    for (let i = 1; i <= 5; i++) {
      await expect(guidePage.stepByNumber(i)).toBeVisible();
    }
  });

  test("step 1 is Add Income", async ({ guidePage }) => {
    await expect(guidePage.step(/1 add income/i)).toBeVisible();
  });
});
