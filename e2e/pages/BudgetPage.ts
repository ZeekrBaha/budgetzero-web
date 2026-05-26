import type { Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class BudgetPage extends BasePage {
  async goto() {
    await this.page.goto("/");
  }

  get readyToAssignLabel(): Locator {
    return this.page.getByText(/ready to assign/i);
  }

  readyToAssignAmount(amount: string): Locator {
    return this.page.getByText(amount);
  }

  get emptyState(): Locator {
    return this.page.getByText(/no categories yet/i);
  }

  get addCategoryButton(): Locator {
    return this.page.getByRole("button", { name: /add category/i });
  }

  monthLabel(label: string): Locator {
    return this.page.getByText(label);
  }

  // ── Month navigation ──────────────────────────────────────────────────────

  async previousMonth() {
    await this.page.getByRole("button", { name: /previous month/i }).click();
  }

  async nextMonth() {
    await this.page.getByRole("button", { name: /next month/i }).click();
  }

  // ── Categories ────────────────────────────────────────────────────────────

  categoryRow(name: string | RegExp): Locator {
    return this.page.getByRole("row", { name });
  }

  get categoryRows(): Locator {
    return this.page.getByRole("row").filter({ has: this.page.getByRole("spinbutton") });
  }

  async addCategory(name: string) {
    await this.addCategoryButton.click();
    await this.addCategoryDialog.getByLabel(/category name/i).fill(name);
    await this.addCategoryDialog.getByRole("button", { name: /^add$/i }).click();
  }

  async openCategoryDetail(name: string) {
    await this.categoryRow(new RegExp(name, "i")).getByText(name, { exact: true }).click();
  }

  // ── Add Category dialog ───────────────────────────────────────────────────

  get addCategoryDialog(): Locator {
    return this.page.getByRole("dialog", { name: /add category/i });
  }

  get categoryNameInput(): Locator {
    return this.addCategoryDialog.getByLabel(/category name/i);
  }

  get confirmAddCategoryButton(): Locator {
    return this.addCategoryDialog.getByRole("button", { name: /^add$/i });
  }

  get cancelButton(): Locator {
    return this.addCategoryDialog.getByRole("button", { name: /cancel/i });
  }

  async closeDialogWithKeyboard() {
    await this.page.keyboard.press("Escape");
  }

  // ── Category detail sheet ─────────────────────────────────────────────────

  get categoryDetailSheet(): Locator {
    return this.page.getByRole("dialog").filter({ hasNot: this.addCategoryDialog });
  }

  get targetTypeSelect(): Locator {
    return this.page.getByLabel(/target type/i);
  }

  get saveTargetButton(): Locator {
    return this.page.getByRole("button", { name: /save target/i });
  }

  async setTargetType(type: string) {
    await this.page.getByLabel(/target type/i).selectOption(type);
  }

  async setTargetAmount(amount: string) {
    await this.page.getByLabel(/target amount/i).fill(amount);
  }

  async saveTarget() {
    await this.page.getByRole("button", { name: /save target/i }).click();
  }

  async deleteCategory() {
    await this.page.getByRole("button", { name: /delete category/i }).click();
  }

  // ── Assignment ────────────────────────────────────────────────────────────

  assignedInput(categoryName: string): Locator {
    return this.page.getByRole("spinbutton", {
      name: new RegExp(`assigned amount for ${categoryName}`, "i"),
    });
  }
}
