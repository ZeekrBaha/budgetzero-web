import type { Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class PlanPage extends BasePage {
  async goto() {
    await this.page.goto("/plan");
  }

  get emptyState(): Locator {
    return this.page.getByText(/no targets set/i);
  }

  planRow(name: string | RegExp): Locator {
    return this.page.getByRole("row", { name });
  }

  targetCell(categoryName: string | RegExp): Locator {
    return this.planRow(categoryName).getByRole("cell").nth(2);
  }
}
