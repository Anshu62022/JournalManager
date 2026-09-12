import { Page, Locator, expect } from "@playwright/test";

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigateTo(path: string) {
    let lastError: unknown;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        await this.page.goto(path, { waitUntil: "domcontentloaded" });
        return;
      } catch (error) {
        lastError = error;
        if (attempt < 3) await this.page.waitForTimeout(1000);
      }
    }
    throw lastError;
  }

  async clickElement(locator: Locator) {
    await locator.click();
  }

  async fillElement(locator: Locator, text: string) {
    await locator.fill(text);
  }

  async verifyElementVisible(locator: Locator) {
    await expect(locator).toBeVisible();
  }

  async handleCookiePopup() {
    const acceptAllButton = this.page
      .getByRole("button", {
        name: /Accept all/i,
      })
      .first();

    try {
      await acceptAllButton.waitFor({
        state: "visible",
        timeout: 5000,
      });

      await acceptAllButton.click();

      await acceptAllButton.waitFor({
        state: "hidden",
        timeout: 5000,
      });
    } catch {
      console.log("Cookie popup not displayed");
    }
  }
}
