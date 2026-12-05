# Journal Manager Pre-prod Env

Playwright browser automation using Cucumber BDD, TypeScript, page objects, hooks, and environment-based test data.

## Setup

1. Install packages with `npm install`.
2. Copy `config/.env.example` to `config/.env`.
3. Set the pre-production URL, credentials, journal details, filenames, and runtime options in `config/.env`.
4. Put configured upload files in `data/uploads/`.
5. Install a Playwright browser if needed: `npx playwright install chromium`.

Never commit `config/.env`; it is ignored because it contains environment credentials.

## Commands

- `npm test` — run all Cucumber scenarios
- `npm run test:smoke` — landing-page smoke test
- `npm run test:login` — login scenario
- `npm run test:submission` — manuscript submission scenario
- `npm run test:headed` — run with a visible browser
- `npm run test:dry-run` — validate feature/step bindings without browser actions
- `npm run typecheck` — validate TypeScript
- `npm run report:pdf` — convert the latest Cucumber HTML report to `reports/cucumber-report.pdf`
- `npm run report:dashboard` — generate an easy-to-read dashboard at `reports/dashboard/index.html`

Cucumber HTML and JUnit reports are written to `reports/`, with dashboard-source JSON under `reports/json/`. Failed scenarios attach a full-page screenshot, and scenario videos are saved under `reports/videos/`.

All npm test commands automatically rebuild the PDF, dashboard, and Allure reports after execution, including failed runs. Open `reports/cucumber-report.pdf`, `reports/cucumber-report.html`, or `reports/dashboard/index.html` for the latest completed run. Reopen or refresh an already-open viewer if it caches the file. Dry runs preserve existing execution reports. Direct `cucumber-js` invocations bypass the report runner; use the npm commands for automatic updates.

## Azure DevOps reporting

The included `azure-pipelines.yml` publishes:

- `reports/cucumber-report.xml` to the Azure Pipeline **Tests** tab as JUnit results.
- The complete `reports/` directory as the `journal-manager-test-report` pipeline artifact, including the readable HTML report, JSON, screenshots, and videos.
- A dashboard report with pass/fail charts, scenario drill-down, durations, execution metadata, and embedded failure evidence at `reports/dashboard/index.html`.

Create an Azure DevOps variable group named `JournalManager-PreProd` and define every variable mapped in the pipeline test step. Mark `USER_EMAIL` and `USER_PASSWORD` as secrets. The pipeline runs Chromium headlessly; local headed runs remain available through the existing command.

## Structure

```text
config/                    Environment parsing and template
data/uploads/              Test upload files
features/                  Gherkin feature files
features/step-definitions/ Cucumber step bindings
features/support/          Browser hooks and custom World
pages/                     Reusable Playwright page objects
```
