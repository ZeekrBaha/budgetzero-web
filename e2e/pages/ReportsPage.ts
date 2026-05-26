import type { Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class ReportsPage extends BasePage {
  async goto() {
    await this.page.goto("/reports");
  }

  get incomeCard(): Locator {
    return this.page.getByLabel("Income report");
  }

  get spentCard(): Locator {
    return this.page.getByLabel("Spent report");
  }

  get netCard(): Locator {
    return this.page.getByLabel("Net report");
  }

  get emptyState(): Locator {
    return this.page.getByText(/no data yet/i);
  }

  get categoryBreakdown(): Locator {
    return this.page.getByRole("list", { name: /spending by category/i });
  }

  categoryRow(name: string | RegExp): Locator {
    return this.categoryBreakdown.getByRole("listitem", { name });
  }

  get breakdownRows(): Locator {
    return this.categoryBreakdown.getByRole("listitem");
  }
}
