import type { Page } from "@playwright/test";
import type { SeedData } from "../../src/data/mock/seed";

/**
 * Seeds the Zustand store via window.__store.seed().
 * Call this at the start of each test that needs specific state.
 */
export async function seedStore(page: Page, data: SeedData): Promise<void> {
  await page.evaluate((d) => {
    (
      window as Window & {
        __store?: { seed: (data: unknown) => void; reset: () => void };
      }
    ).__store?.seed(d);
  }, data as unknown);
}

export async function resetStore(page: Page): Promise<void> {
  await page.evaluate(() => {
    (
      window as Window & {
        __store?: { seed: (data: unknown) => void; reset: () => void };
      }
    ).__store?.reset();
  });
}
