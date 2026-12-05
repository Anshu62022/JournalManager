import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { JournalManagerWorld } from '../support/world';
import { envConfig } from '../../config/envConfig';

Given(
  'the author continues with the workflow session from Scenario 119',
  async function (this: JournalManagerWorld) {
    await this.submissionInformationPage.verifyWorkflowStep(4);
  },
);

When(
  'the author clicks Submit on the manuscript preview',
  async function (this: JournalManagerWorld) {
    await this.page.locator('button[type="submit"][data-cy="button-submit"]').click();
  },
);

Then(
  'the submission confirmation displays {string}',
  async function (this: JournalManagerWorld, heading: string) {
    await expect(this.page.getByText(heading, { exact: true })).toBeVisible({
      timeout: envConfig.defaultTimeout,
    });
  },
);

Then(
  'the confirmation displays an assigned manuscript ID',
  async function (this: JournalManagerWorld) {
    // The anchor has no href, so getByRole('link') would miss it.
    const label = this.page.locator('a:visible').filter({ hasText: /^\s*Manuscript ID\s*:/i });
    await expect(label).toBeVisible();
    const readId = () =>
      label.evaluate((anchor: HTMLElement) => {
        const inline = anchor.innerText.replace(/^\s*Manuscript ID\s*:\s*/i, '').trim();
        if (inline) return inline;
        // Some layouts render the ID as a text node or a span immediately after the label.
        let node = anchor.nextSibling;
        while (node && !node.textContent?.trim()) node = node.nextSibling;
        if (node?.nodeType === Node.TEXT_NODE) return node.textContent!.trim();
        return node instanceof HTMLElement && node.checkVisibility() ? node.innerText.trim() : '';
      });
    await expect
      .poll(readId, {
        timeout: envConfig.defaultTimeout,
        message:
          'Expected an assigned identifier after Manuscript ID :, not a blank label or placeholder',
      })
      .toMatch(/^(?!(?:null|undefined|pending|n\/a|loading)$)(?=.*[a-z0-9])[^\s{}:]+$/i);
    await this.attach(`Manuscript ID: ${await readId()}`, 'text/plain');
  },
);

Then(
  'the confirmation displays the submission thank-you message',
  async function (this: JournalManagerWorld) {
    await expect(
      this.page.getByText(
        'Thank you for submitting your manuscript. You will receive an email confirmation, and our editorial team will review your submission.',
        { exact: true },
      ),
    ).toBeVisible();
  },
);

Then(
  'the confirmation offers {string} and {string}',
  async function (this: JournalManagerWorld, first: string, second: string) {
    for (const name of [first, second])
      await expect(this.page.getByRole('button', { name, exact: true })).toBeVisible();
  },
);
