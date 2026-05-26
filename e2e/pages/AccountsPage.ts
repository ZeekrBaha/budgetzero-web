import type { Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class AccountsPage extends BasePage {
  async goto() {
    await this.page.goto("/accounts");
  }

  get comingSoon(): Locator {
    return this.page.getByText(/coming soon/i);
  }

  get noAccountsMessage(): Locator {
    return this.page.getByText(/no accounts connected/i);
  }
}
