/**
 * One-shot screenshot capture for README.
 * Run: npx ts-node --esm scripts/take-screenshots.ts
 * Or via: npx playwright test scripts/take-screenshots.ts --project=chromium
 */
import { chromium } from "playwright";
import type { Page } from "playwright";
import path from "path";
import type { SeedData } from "../src/data/mock/seed";

const BASE = "http://127.0.0.1:5176";
const OUT = path.resolve("docs/screenshots");

const DEFAULT_SEED = {
  currentMonth: "2026-05",
  categories: [
    { id: "cat-groceries", name: "Groceries", sortOrder: 0, isHidden: false, targetType: "monthly_spending", targetAmount: 500, targetFrequency: "monthly" },
    { id: "cat-rent",      name: "Rent",      sortOrder: 1, isHidden: false, targetType: "monthly_spending", targetAmount: 1500, targetFrequency: "monthly" },
    { id: "cat-dining",    name: "Dining Out", sortOrder: 2, isHidden: false },
    { id: "cat-savings",   name: "Emergency Fund", sortOrder: 3, isHidden: false, targetType: "monthly_savings", targetAmount: 1000, targetFrequency: "monthly" },
  ],
  categoryBudgets: [
    { id: "b-1", categoryId: "cat-groceries", month: "2026-05", assigned: 500 },
    { id: "b-2", categoryId: "cat-rent",      month: "2026-05", assigned: 1500 },
    { id: "b-3", categoryId: "cat-dining",    month: "2026-05", assigned: 200 },
    { id: "b-4", categoryId: "cat-savings",   month: "2026-05", assigned: 100 },
  ],
  transactions: [
    { id: "tx-income-1",    type: "income",  month: "2026-05", description: "Paycheck",      amount: 5000,   date: "2026-05-01" },
    { id: "tx-groceries-1", type: "expense", month: "2026-05", description: "Whole Foods",   amount: 127.50, date: "2026-05-03", categoryId: "cat-groceries" },
    { id: "tx-rent-1",      type: "expense", month: "2026-05", description: "Monthly Rent",  amount: 1500,   date: "2026-05-01", categoryId: "cat-rent" },
    { id: "tx-dining-1",    type: "expense", month: "2026-05", description: "Restaurant",    amount: 45,     date: "2026-05-07", categoryId: "cat-dining" },
  ],
} satisfies SeedData;

type StoreWindow = Window & {
  __store?: {
    seed: (data: SeedData) => void;
    reset: () => void;
  };
};

async function seed(page: Page, data: SeedData) {
  await page.evaluate((d) => ((window as StoreWindow).__store?.seed(d)), data);
}

async function reset(page: Page) {
  await page.evaluate(() => (window as StoreWindow).__store?.reset());
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();

  // ── Budget — populated ──────────────────────────────────────────────────────
  await page.goto(`${BASE}/`);
  await seed(page, DEFAULT_SEED);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/01_budget.png`, fullPage: false });

  // ── Budget — empty state ───────────────────────────────────────────────────
  await reset(page);
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/02_budget_empty.png`, fullPage: false });

  // ── Budget — add category dialog ───────────────────────────────────────────
  await page.click("button:has-text('Add Category')");
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/03_budget_add_category.png`, fullPage: false });
  await page.keyboard.press("Escape");

  // ── Budget — category detail sheet ────────────────────────────────────────
  await seed(page, DEFAULT_SEED);
  await page.waitForTimeout(200);
  await page.getByText("Groceries").click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/04_budget_category_detail.png`, fullPage: false });
  await page.keyboard.press("Escape");

  // ── Transactions — populated ───────────────────────────────────────────────
  await page.goto(`${BASE}/transactions`);
  await seed(page, DEFAULT_SEED);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/05_transactions.png`, fullPage: false });

  // ── Transactions — empty state ─────────────────────────────────────────────
  await reset(page);
  await seed(page, { currentMonth: "2026-05", categories: [], categoryBudgets: [], transactions: [] });
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/06_transactions_empty.png`, fullPage: false });

  // ── Transactions — add income dialog ──────────────────────────────────────
  await page.click("button:has-text('Add Income')");
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/07_transactions_add_income.png`, fullPage: false });
  await page.keyboard.press("Escape");

  // ── Reports ────────────────────────────────────────────────────────────────
  await page.goto(`${BASE}/reports`);
  await seed(page, DEFAULT_SEED);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/08_reports.png`, fullPage: false });

  // ── Plan ───────────────────────────────────────────────────────────────────
  await page.goto(`${BASE}/plan`);
  await seed(page, DEFAULT_SEED);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/09_plan.png`, fullPage: false });

  // ── Guide ──────────────────────────────────────────────────────────────────
  await page.goto(`${BASE}/guide`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/10_guide.png`, fullPage: false });

  // ── Accounts ───────────────────────────────────────────────────────────────
  await page.goto(`${BASE}/accounts`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/11_accounts.png`, fullPage: false });

  // ── Design System ─────────────────────────────────────────────────────────
  await page.goto(`${BASE}/design-system`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/12_design_system.png`, fullPage: true });

  await browser.close();
  console.log("Screenshots saved to docs/screenshots/");
})();
