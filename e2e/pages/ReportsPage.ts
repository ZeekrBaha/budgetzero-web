import type { Page, Locator } from "@playwright/test";
import type { SeedData } from "../../src/data/mock/seed";

export class ReportsPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto("/reports");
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

  get incomeCard(): Locator {
    return this.page.getByTestId("report-income");
  }

  get spentCard(): Locator {
    return this.page.getByTestId("report-spent");
  }

  get netCard(): Locator {
    return this.page.getByTestId("report-net");
  }

  categoryRow(id: string): Locator {
    return this.page.getByTestId(`category-breakdown-${id}`);
  }

  get breakdownRows(): Locator {
    return this.page.locator("[data-testid^='category-breakdown-']");
  }
}
