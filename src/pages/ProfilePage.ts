import { Page, expect } from "@playwright/test";

export class ProfilePage {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  get usernameField() {
    return this.page.locator("#userName");
  }

  get passwordField() {
    return this.page.locator("#password");
  }

  get loginButton() {
    return this.page.locator("#login");
  }

  get bookTitlesTable() {
    return this.page.locator(".rt-tbody");
  }

  async verifyBooksVisible(expectedTitles: string[]): Promise<void> {
    await this.bookTitlesTable.waitFor();

    const actualTitles = await this.page
      .locator('.rt-tr-group:not(.-padRow) a[href*="book"]')
      .allTextContents();

    for (const title of expectedTitles) {
      expect(actualTitles).toContain(title);
    }
  }

  async verifyBookNotVisible(deletedTitle: string): Promise<void> {
    const actualTitles = await this.page
      .locator('.rt-tr-group:not(.-padRow) a[href*="book"]')
      .allTextContents();
    expect(actualTitles).not.toContain(deletedTitle);
  }
}
