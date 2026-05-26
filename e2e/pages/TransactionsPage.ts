import type { Page, Locator } from "@playwright/test";
import type { SeedData } from "../../src/data/mock/seed";

export class TransactionsPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto("/transactions");
  }

  async seed(data: SeedData) {
    await this.page.evaluate((d) => {
      (window as Window & { __store?: { seed: (d: unknown) => void } }).__store?.seed(d);
    }, data as unknown);
  }

  async reset() {
    await this.page.evaluate(() => {
      (window as Window & { __store?: { reset: () => void } }).__store?.reset();
    });
  }

  // ── Summary bar ───────────────────────────────────────────────────────────

  get summaryBar(): Locator {
    return this.page.getByTestId("summary-bar");
  }

  // ── Table ─────────────────────────────────────────────────────────────────

  get table(): Locator {
    return this.page.locator("table");
  }

  transactionRow(id: string): Locator {
    return this.page.getByTestId(`transaction-row-${id}`);
  }

  get transactionRows(): Locator {
    return this.page.locator("[data-testid^='transaction-row-']");
  }

  // ── Add income ────────────────────────────────────────────────────────────

  async addIncome(description: string, amount: string) {
    await this.page.getByRole("button", { name: /add income/i }).click();
    const dialog = this.page.getByRole("dialog");
    await dialog.getByLabel(/description/i).fill(description);
    await dialog.getByLabel(/amount/i).fill(amount);
    await dialog.getByRole("button", { name: /^add$/i }).click();
  }

  // ── Add expense ───────────────────────────────────────────────────────────

  async addExpense(description: string, amount: string, categoryName?: string) {
    await this.page.getByRole("button", { name: /add expense/i }).click();
    const dialog = this.page.getByRole("dialog");
    if (categoryName) {
      await dialog.getByLabel(/category/i).selectOption({ label: categoryName });
    }
    await dialog.getByLabel(/description/i).fill(description);
    await dialog.getByLabel(/amount/i).fill(amount);
    await dialog.getByRole("button", { name: /^add$/i }).click();
  }

  // ── Delete ────────────────────────────────────────────────────────────────

  async deleteFirst() {
    await this.page.getByRole("button", { name: /delete transaction/i }).first().click();
  }
}
