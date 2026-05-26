import type { Page, Locator } from "@playwright/test";
import type { SeedData } from "../../src/data/mock/seed";

export class BudgetPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto("/");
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

  // ── Month navigation ──────────────────────────────────────────────────────

  async previousMonth() {
    await this.page.getByRole("button", { name: /previous month/i }).click();
  }

  async nextMonth() {
    await this.page.getByRole("button", { name: /next month/i }).click();
  }

  // ── Categories ────────────────────────────────────────────────────────────

  categoryRow(id: string): Locator {
    return this.page.getByTestId(`category-row-${id}`);
  }

  async addCategory(name: string) {
    await this.page.getByRole("button", { name: /add category/i }).click();
    const dialog = this.page.getByRole("dialog");
    await dialog.getByLabel(/category name/i).fill(name);
    await dialog.getByRole("button", { name: /^add$/i }).click();
  }

  async openCategoryDetail(name: string) {
    await this.page.getByText(name).click();
  }

  // ── Category detail sheet ─────────────────────────────────────────────────

  get detailSheet(): Locator {
    return this.page.getByRole("dialog");
  }

  async setTargetType(type: string) {
    await this.detailSheet.getByLabel(/target type/i).selectOption(type);
  }

  async setTargetAmount(amount: string) {
    await this.detailSheet.getByLabel(/target amount/i).fill(amount);
  }

  async saveTarget() {
    await this.detailSheet.getByRole("button", { name: /save target/i }).click();
  }

  async deleteCategory() {
    await this.detailSheet.getByRole("button", { name: /delete category/i }).click();
  }

  // ── Assignment ────────────────────────────────────────────────────────────

  assignedInput(categoryName: string): Locator {
    return this.page.getByRole("spinbutton", {
      name: new RegExp(`assigned amount for ${categoryName}`, "i"),
    });
  }
}
