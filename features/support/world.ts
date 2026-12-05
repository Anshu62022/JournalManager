import { IWorldOptions, World, setWorldConstructor } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page } from '@playwright/test';
import { LoginPage } from '../../pages/loginPage';
import { SubmissionPage } from '../../pages/submissionPage';
import { SubmissionInformationPage } from '../../pages/submissionInformationPage';

export class JournalManagerWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  loginPage!: LoginPage;
  submissionPage!: SubmissionPage;
  submissionInformationPage!: SubmissionInformationPage;
  usesSharedSession = false;
  readonly softFailures: string[] = [];
  constructor(options: IWorldOptions) {
    super(options);
  }

  async continueOnFailure(label: string, action: () => Promise<void>) {
    try {
      await action();
    } catch (error) {
      const details = error instanceof Error ? error.message : String(error);
      this.softFailures.push(`${label}: ${details}`);
      await this.attach(`Continuing after failure - ${label}:\n${details}`, 'text/plain');
      if (this.page && !this.page.isClosed()) {
        await this.attach(await this.page.screenshot({ fullPage: true }), 'image/png');
      }
    }
  }
}

setWorldConstructor(JournalManagerWorld);
