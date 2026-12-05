import { After, AfterAll, Before, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { Browser, BrowserContext, chromium, firefox, Page, webkit } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { envConfig } from '../../config/envConfig';
import { LoginPage } from '../../pages/loginPage';
import { SubmissionPage } from '../../pages/submissionPage';
import { SubmissionInformationPage } from '../../pages/submissionInformationPage';
import { JournalManagerWorld } from './world';

setDefaultTimeout(envConfig.scenarioTimeout);

type SharedRuntime = { browser: Browser; context: BrowserContext; page: Page };
let sharedRuntime: SharedRuntime | undefined;

Before(async function (this: JournalManagerWorld, scenario) {
  const isSubmission = scenario.pickle.tags.some((tag) => tag.name === '@submission');
  const sharesFeatureBrowser = scenario.pickle.tags.some((tag) => tag.name === '@journal-manager');
  const usesSession = scenario.pickle.tags.some((tag) => tag.name === '@session');
  const usesWorkflowSession = scenario.pickle.tags.some((tag) => tag.name === '@workflow-session');
  this.usesSharedSession = sharesFeatureBrowser;
  const authStatePath = path.resolve(process.cwd(), envConfig.authStateFile);
  const submissionStatePath = path.resolve(process.cwd(), envConfig.submissionStateFile);
  if (
    usesSession &&
    !sharedRuntime &&
    !scenario.pickle.tags.some((tag) => tag.name === '@login') &&
    !fs.existsSync(authStatePath)
  ) {
    throw new Error(
      'Authenticated session not found. Run Scenario 2 first with: npm run test:login',
    );
  }
  if (
    usesWorkflowSession &&
    !sharedRuntime &&
    !isSubmission &&
    !fs.existsSync(submissionStatePath)
  ) {
    throw new Error('Workflow session not found. Run the preceding workflow scenario first.');
  }
  if (sharesFeatureBrowser && sharedRuntime) {
    this.browser = sharedRuntime.browser;
    this.context = sharedRuntime.context;
    this.page = sharedRuntime.page;
  } else {
    const browserType = { chromium, firefox, webkit }[envConfig.browser];
    this.browser = await browserType.launch({
      headless: envConfig.headless,
      slowMo: envConfig.slowMo,
      args:
        !envConfig.headless && envConfig.browser === 'chromium' ? ['--start-maximized'] : undefined,
    });
    this.context = await this.browser.newContext({
      baseURL: envConfig.baseUrl,
      viewport: envConfig.headless ? envConfig.viewport : null,
      storageState:
        usesSession && !scenario.pickle.tags.some((tag) => tag.name === '@login')
          ? authStatePath
          : undefined,
      recordVideo: { dir: 'reports/videos' },
    });

    // Tinymce assets are requested from demo-staging.molecularconnections.com and intermittently fail,
    // leaving Step 1 editors uninitialized. Mirror those assets to a stable CDN for reliable runs.
    await this.context.route(
      'https://demo-staging.molecularconnections.com/tinymce/js/tinymce/**',
      async (route) => {
        const requestUrl = route.request().url();
        const suffix = requestUrl.split('/tinymce/js/tinymce/')[1];
        if (!suffix) {
          await route.continue();
          return;
        }
        if (suffix === 'plugins/math/plugin.min.js') {
          await route.fulfill({
            status: 200,
            contentType: 'application/javascript',
            body: 'window.tinymce?.PluginManager?.add?.("math", () => ({}));',
          });
          return;
        }
        await route.continue({ url: `https://cdn.jsdelivr.net/npm/tinymce@6.8.3/${suffix}` });
      },
    );

    this.page = await this.context.newPage();
    if (sharesFeatureBrowser)
      sharedRuntime = {
        browser: this.browser,
        context: this.context,
        page: this.page,
      };
  }
  this.page.setDefaultTimeout(envConfig.defaultTimeout);
  this.loginPage = new LoginPage(this.page);
  this.submissionPage = new SubmissionPage(this.page);
  this.submissionInformationPage = new SubmissionInformationPage(this.page);
});

After(async function (this: JournalManagerWorld, scenario) {
  const usesSession = scenario.pickle.tags.some((tag) => tag.name === '@session');
  const usesWorkflowSession = scenario.pickle.tags.some((tag) => tag.name === '@workflow-session');
  if (usesSession && scenario.result?.status === Status.PASSED && this.context) {
    const authStatePath = path.resolve(process.cwd(), envConfig.authStateFile);
    fs.mkdirSync(path.dirname(authStatePath), { recursive: true });
    await this.context.storageState({ path: authStatePath });
  }
  if (usesWorkflowSession && scenario.result?.status === Status.PASSED && this.page) {
    const submissionStatePath = path.resolve(process.cwd(), envConfig.submissionStateFile);
    fs.mkdirSync(path.dirname(submissionStatePath), { recursive: true });
    fs.writeFileSync(submissionStatePath, JSON.stringify({ url: this.page.url() }), 'utf8');
  }
  if ((scenario.result?.status === Status.FAILED || this.softFailures.length > 0) && this.page) {
    await this.attach(await this.page.screenshot({ fullPage: true }), 'image/png');
  }
  if (!this.usesSharedSession) {
    await this.context?.close();
    await this.browser?.close();
  }
  if (this.softFailures.length > 0) {
    throw new Error(
      `Scenario completed with ${this.softFailures.length} collected failure(s):\n${this.softFailures.join('\n\n')}`,
    );
  }
});

AfterAll(async function () {
  await sharedRuntime?.context.close();
  await sharedRuntime?.browser.close();
  sharedRuntime = undefined;
});
