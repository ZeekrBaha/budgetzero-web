import type { Page, Locator } from "@playwright/test";
import type { SeedData } from "../../src/data/mock/seed";

export class PlanPage {
  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto("/plan");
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

  planRow(categoryId: string): Locator {
    return this.page.getByTestId(`plan-row-${categoryId}`);
  }

  targetCell(categoryId: string): Locator {
    return this.page.getByTestId(`plan-target-${categoryId}`);
  }
}
