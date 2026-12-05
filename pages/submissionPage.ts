import { expect, Page } from '@playwright/test';
import { BasePage } from './basePage';
import { resolveUploadFile } from '../utils/uploadFile';

export class SubmissionPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async openHome() {
    await this.navigateTo('/app/home');
    await expect(this.page.locator('a[href="/app/home"]')).toHaveAttribute('aria-current', 'page');
  }

  async openJournalIndex() {
    await this.page
      .getByText('Journal Index', { exact: true })
      .filter({ visible: true })
      .first()
      .click();
  }

  async selectJournal(journalName: string) {
    await this.page.getByText(journalName, { exact: true }).first().click();
  }

  async verifyStartSubmissionPage() {
    await expect(this.page.getByText(/Start your Submission/i)).toBeVisible();
  }

  async selectArticleType(articleType: string) {
    const manuscriptTypeButton = this.page.locator('button[name="articleTypeSelection"]');
    await expect(manuscriptTypeButton).toBeVisible();
    await manuscriptTypeButton.click();
    const option = this.page.getByRole('menuitem', {
      name: articleType,
      exact: true,
    });
    await expect(option).toBeVisible();
    await option.click();
  }

  async verifyArticleType(articleType: string) {
    await expect(this.page.locator('button[name="articleTypeSelection"]')).toContainText(
      articleType,
    );
  }

  async selectArticleLanguage(language: string) {
    await this.page
      .locator('select#ArticleLanguage[name="metadata.articleLanguage"]')
      .selectOption({ label: language });
  }

  async verifyArticleLanguage(language: string) {
    await expect(
      this.page.locator('select#ArticleLanguage[name="metadata.articleLanguage"]'),
    ).toHaveValue(language);
  }

  async uploadManuscript(fileName: string) {
    await this.uploadInput(
      'input[type="file"][accept="application/vnd.openxmlformats,.docx"]',
      fileName,
    );
  }

  async uploadTitlePage(fileName: string) {
    await this.uploadInput(
      'input[type="file"][accept="application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx"]',
      fileName,
    );
  }

  async clickContinue() {
    const button = this.page.getByRole('button', {
      name: 'Continue',
      exact: true,
    });
    await expect(button).toBeEnabled();
    await button.click();
  }

  async verifyExtractionProgress() {
    await expect(this.page.getByText(/Extraction/i).first()).toBeVisible();
    const progress = this.page.getByRole('progressbar').first();
    const percent = this.page.getByText(/\d+\s*%/).first();
    await expect(progress.or(percent).first()).toBeVisible();
  }

  async waitForExtractionCompletion(timeout: number) {
    const progress = this.page.getByRole('progressbar').first();
    const hundredPercent = this.page.getByText(/100\s*%/).first();
    const next = this.page.getByRole('button', { name: 'Next', exact: true });
    await expect
      .poll(
        async () => {
          if (await hundredPercent.isVisible().catch(() => false)) return true;

          const progressVisible = await progress.isVisible().catch(() => false);
          if (progressVisible) {
            const value = Number((await progress.getAttribute('aria-valuenow')) || '0');
            if (Number.isFinite(value) && value >= 100) return true;
            return false;
          }

          // Fallback: some runs hide the progress widget at completion.
          // Accept completion only when Next is enabled and no percent label is shown.
          const [nextEnabled, percentStillVisible] = await Promise.all([
            next.isEnabled().catch(() => false),
            this.page.getByText(/\d+\s*%/).first().isVisible().catch(() => false),
          ]);
          return nextEnabled && !percentStillVisible;
        },
        { timeout },
      )
      .toBe(true);

    // Give the backend a brief moment to finalize extracted metadata before opening Step 1.
    await this.page.waitForTimeout(1000);
  }

  async verifyNextEnabled() {
    await expect(this.page.getByRole('button', { name: 'Next', exact: true })).toBeEnabled();
  }

  async clickNext() {
    await this.page.getByRole('button', { name: 'Next', exact: true }).click();
  }

  async verifySubmissionInformationPage() {
    await expect(this.page.getByText('Step 1 of 4', { exact: true })).toBeVisible({
      timeout: 30000,
    });
  }

  private async uploadInput(selector: string, fileName: string) {
    const filePath = resolveUploadFile(fileName);
    const input = this.page.locator(selector);
    await expect(input).toHaveCount(1);
    await input.setInputFiles(filePath);
    await expect(this.page.getByText(fileName, { exact: true }).first()).toBeVisible();
  }
}
