import type { Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class GuidePage extends BasePage {
  async goto() {
    await this.page.goto("/guide");
  }

  step(nameOrIndex: string | RegExp): Locator {
    return this.page.getByRole("listitem", { name: nameOrIndex });
  }

  stepByNumber(n: number): Locator {
    return this.page.getByTestId(`guide-step-${n}`);
  }
}
