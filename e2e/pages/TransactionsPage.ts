import type { Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class TransactionsPage extends BasePage {
  async goto() {
    await this.page.goto("/transactions");
  }

  // ── Summary bar ───────────────────────────────────────────────────────────

  get summaryBar(): Locator {
    return this.page.getByLabel("Transaction summary");
  }

  get emptyState(): Locator {
    return this.page.getByText(/no transactions this month/i);
  }

  get addIncomeButton(): Locator {
    return this.page.getByRole("button", { name: /add income/i });
  }

  get addExpenseButton(): Locator {
    return this.page.getByRole("button", { name: /add expense/i });
  }

  get addIncomeDialog(): Locator {
    return this.page.getByRole("dialog", { name: /add income/i });
  }

  get addExpenseDialog(): Locator {
    return this.page.getByRole("dialog", { name: /add expense/i });
  }

  get dialog(): Locator {
    return this.page.getByRole("dialog");
  }

  get descriptionInput(): Locator {
    return this.dialog.getByLabel(/description/i);
  }

  get amountInput(): Locator {
    return this.dialog.getByLabel(/amount/i);
  }

  get categorySelect(): Locator {
    return this.dialog.getByLabel(/category/i);
  }

  get cancelButton(): Locator {
    return this.dialog.getByRole("button", { name: /cancel/i });
  }

  // ── Table ─────────────────────────────────────────────────────────────────

  get table(): Locator {
    return this.page.getByRole("table");
  }

  transactionRow(name: string | RegExp): Locator {
    return this.page.getByRole("row", { name });
  }

  get transactionRows(): Locator {
    return this.table.getByRole("row").filter({ hasNot: this.page.getByRole("columnheader") });
  }

  // ── Add income ────────────────────────────────────────────────────────────

  async addIncome(description: string, amount: string) {
    await this.addIncomeButton.click();
    const dialog = this.page.getByRole("dialog");
    await dialog.getByLabel(/description/i).fill(description);
    await dialog.getByLabel(/amount/i).fill(amount);
    await dialog.getByRole("button", { name: /^add$/i }).click();
  }

  // ── Add expense ───────────────────────────────────────────────────────────

  async addExpense(description: string, amount: string, categoryName?: string) {
    await this.addExpenseButton.click();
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
    await this.transactionRows.first().getByRole("button", { name: /delete transaction/i }).click();
  }
}
