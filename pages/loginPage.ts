import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./basePage";

export class LoginPage extends BasePage {
  readonly signInButton: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly homeButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);

    // Sign In button on landing page
    this.signInButton = page
      .locator('button:has-text("Sign In"), a:has-text("Sign In")')
      .first();

    // Email field
    this.emailInput = page
      .locator(
        'input[name="email"], input[type="email"], input[name="username"]',
      )
      .first();

    // Password field
    this.passwordInput = page
      .locator('input[type="password"], input[name="password"]')
      .first();

    // Sign In button inside login form
    this.loginButton = page
      .locator('form button[type="submit"], button:has-text("Sign In")')
      .last();

    // Home button after successful login
    this.homeButton = page.locator(
      'a[href="/app/home"][aria-current="page"] button',
    );

    // Error message
    this.errorMessage = page.locator(".error-message").first();
  }

  async openLoginPage() {
    // Open application
    await this.navigateTo("/");

    // Handle cookie popup
    await this.handleCookiePopup();

    // Click Sign In
    await this.clickElement(this.signInButton);
  }

  async openApplication() {
    await this.navigateTo("/");
    await this.handleCookiePopup();
  }

  async verifyHeaderLogo() {
    await this.verifyElementVisible(
      this.page.locator('img[aria-label="SCUP logo"]').first(),
    );
  }

  async verifyTitleAndTagline() {
    await this.verifyElementVisible(
      this.page.getByText("Journal Manager", { exact: true }).first(),
    );
    await this.verifyElementVisible(
      this.page
        .getByText("Submit, track and manage your papers.", { exact: true })
        .first(),
    );
  }

  async verifyAuthenticationControls() {
    await this.verifyElementVisible(this.signInButton);
    await this.verifyElementVisible(
      this.page
        .locator('button:has-text("Sign Up"), a:has-text("Sign Up")')
        .first(),
    );
  }

  async verifyFooterLogo() {
    await this.verifyElementVisible(
      this.page.locator("footer").locator('img[aria-label="Logo"]').first(),
    );
  }

  async verifyFooterLinks() {
    const footer = this.page.locator("footer");
    await this.verifyElementVisible(
      footer.getByRole("link", { name: /Terms and Conditions/i }).first(),
    );
    await this.verifyElementVisible(
      footer.getByRole("link", { name: /Privacy Policy/i }).first(),
    );
    await this.verifyElementVisible(
      footer.getByRole("link", { name: /Contact Support/i }).first(),
    );
    await this.verifyElementVisible(
      footer.locator('a:has-text("Cookie Settings")').first(),
    );
  }

  async login(email: string, password: string) {
    await this.enterCredentials(email, password);
    await this.submitLogin();
  }

  async clickLandingPageSignIn() {
    await this.clickElement(this.signInButton);
    await this.verifyElementVisible(this.emailInput);
    await this.verifyElementVisible(this.passwordInput);
  }

  async enterCredentials(email: string, password: string) {
    await this.fillElement(this.emailInput, email);
    await this.fillElement(this.passwordInput, password);
  }

  async submitLogin() {
    await this.clickElement(this.loginButton);
  }

  async verifyLoginSuccessful() {
    await this.verifyElementVisible(this.homeButton);
  }

  async verifyHomeTabSelected() {
    await this.verifyElementVisible(this.homeButton);
    await expect(this.page.locator('a[href="/app/home"]')).toHaveAttribute(
      "aria-current",
      "page",
    );
  }
}
