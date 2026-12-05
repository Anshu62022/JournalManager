import { test, expect } from '@playwright/test';

test('launch browser and navigate to base URL and validate elements', async ({ page }) => {
  // Automatically handle the cookie pop-up whenever it appears
  await page.addLocatorHandler(page.getByText('We use cookies on Journal Manager'), async () => {
    await page.getByRole('button', { name: /Accept all/i }).click();
  });

  await page.goto('/');

  // Validate SCUP logo is visible (using the aria-label from HTML)
  const logo = page.locator('img[aria-label="SCUP logo"]').first();
  await expect.soft(logo).toBeVisible();

  // Validate 'Journal Manager' text is present below logo
  await expect.soft(page.getByText('Journal Manager', { exact: true }).first()).toBeVisible();

  // Validate 'Submit, track and manage your papers.' text is present
  await expect.soft(page.getByText('Submit, track and manage your papers.').first()).toBeVisible();

  // Validate Sign In and Sign Up buttons/links are present
  const signIn = page.locator('button:has-text("Sign In"), a:has-text("Sign In")').first();
  await expect.soft(signIn).toBeVisible();

  const signUp = page.locator('button:has-text("Sign Up"), a:has-text("Sign Up")').first();
  await expect.soft(signUp).toBeVisible();

  // Validate footer elements
  const footer = page.locator('footer');

  // Footer logo
  const footerLogo = footer.locator('img[aria-label="Logo"]').first();
  await expect.soft(footerLogo).toBeVisible();

  // Footer links
  await expect
    .soft(footer.getByRole('link', { name: /Terms and Conditions/i }).first())
    .toBeVisible();
  await expect.soft(footer.getByRole('link', { name: /Privacy Policy/i }).first()).toBeVisible();
  await expect.soft(footer.getByRole('link', { name: /Contact Support/i }).first()).toBeVisible();

  // Cookie Settings (since it lacks an href, getByRole('link') can fail, so using a tag locator)
  await expect.soft(footer.locator('a:has-text("Cookie Settings")').first()).toBeVisible();

  // --- Sign In Action ---
  // Click on the initial Sign In button
  await signIn.click();

  // Enter username (reading from environment variable to avoid hardcoding)
  const usernameInput = page
    .locator('input[name="email"], input[type="email"], input[name="username"]')
    .first();
  await usernameInput.waitFor({ state: 'visible' });
  await usernameInput.fill(process.env.USER_EMAIL!);

  // Enter password (reading from environment variable)
  const passwordInput = page.locator('input[type="password"], input[name="password"]').first();
  await passwordInput.fill(process.env.USER_PASSWORD!);

  // Click on the Sign In submit button within the form
  const submitButton = page
    .locator('form button[type="submit"], button:has-text("Sign In")')
    .last();
  await submitButton.click();

  // Validate that user lands on 'Home' tab by default after login
  // Based on the HTML, the Home tab is actually a button element
  const homeTab = page.getByRole('button', { name: 'Home', exact: true });
  await expect(homeTab).toBeVisible({ timeout: 15000 });
});
