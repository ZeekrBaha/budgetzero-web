import type { Page } from "@playwright/test";
import type { SeedData } from "../../src/data/mock/seed";

export abstract class BasePage {
  constructor(readonly page: Page) {}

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
}
