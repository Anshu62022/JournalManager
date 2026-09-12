const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function runNpmScript(scriptName) {
  return spawnSync(npmCommand, ['run', scriptName], {
    cwd: process.cwd(),
    env: process.env,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
}

function prepareAllureResults() {
  const resultsDir = path.resolve(process.cwd(), 'reports/allure-results');
  const previousHistory = path.resolve(process.cwd(), 'reports/allure-report/history');
  const resultsHistory = path.join(resultsDir, 'history');

  fs.rmSync(resultsDir, { recursive: true, force: true });
  fs.mkdirSync(resultsDir, { recursive: true });

  if (fs.existsSync(previousHistory)) {
    fs.cpSync(previousHistory, resultsHistory, { recursive: true });
  }
}

prepareAllureResults();
const testResult = runNpmScript('test:headed:raw');

// Cucumber writes its JSON/HTML/JUnit output even when scenarios fail. Always
// rebuild the derived reports so they describe the most recent completed run.
const dashboardResult = runNpmScript('report:dashboard');
const pdfResult = runNpmScript('report:pdf');
const allureResult = runNpmScript('report:allure');

if (testResult.error) {
  console.error(`Unable to run headed tests: ${testResult.error.message}`);
}
if (dashboardResult.error) {
  console.error(`Unable to update dashboard report: ${dashboardResult.error.message}`);
}
if (pdfResult.error) {
  console.error(`Unable to update PDF report: ${pdfResult.error.message}`);
}
if (allureResult.error) {
  console.error(`Unable to update Allure report: ${allureResult.error.message}`);
}

const results = [testResult, dashboardResult, pdfResult, allureResult];
const failedResult = results.find((result) => result.error || result.status !== 0);
const exitCode = failedResult ? (failedResult.status ?? 1) : 0;

process.exitCode = exitCode;
