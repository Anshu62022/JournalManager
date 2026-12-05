const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const resultsDir = path.join(root, 'reports/allure-results');
const previousHistory = path.join(root, 'reports/allure-report/history');

function run(command, args, shell = false) {
  return spawnSync(command, args, { cwd: root, env: process.env, stdio: 'inherit', shell });
}

if (!dryRun) {
  // This fixed directory holds generated results only; keep previous trend history.
  fs.rmSync(resultsDir, { recursive: true, force: true });
  fs.mkdirSync(resultsDir, { recursive: true });
  if (fs.existsSync(previousHistory)) {
    fs.cpSync(previousHistory, path.join(resultsDir, 'history'), { recursive: true });
  }
}

const cucumberCli = path.join(root, 'node_modules/@cucumber/cucumber/bin/cucumber.js');
const startedAt = Date.now();
const testResult = run(process.execPath, [
  cucumberCli,
  ...(dryRun ? ['--profile', 'dryRun'] : []),
  ...args,
]);
const results = [testResult];
if (testResult.error) console.error(`Unable to run tests: ${testResult.error.message}`);

const freshReports =
  dryRun ||
  ['reports/json/cucumber-report.json', 'reports/cucumber-report.html'].every((file) => {
    const report = path.join(root, file);
    return fs.existsSync(report) && fs.statSync(report).mtimeMs >= startedAt;
  });
if (!dryRun && !freshReports) {
  console.error(
    'Tests did not produce fresh reports. Existing reports belong to the previous run.',
  );
  results.push({ status: 1 });
}
if (!dryRun && freshReports) {
  // Run even after test failures, once Cucumber has finished writing its reports.
  for (const script of ['report:dashboard', 'report:pdf', 'report:allure']) {
    const result = run(
      process.platform === 'win32' ? 'npm.cmd' : 'npm',
      ['run', script],
      process.platform === 'win32',
    );
    results.push(result);
    if (result.error || result.status !== 0) {
      console.error(
        `Unable to update ${script}: ${result.error?.message || `exit code ${result.status}`}`,
      );
    }
  }
}

const failed = results.find((result) => result.error || result.status !== 0);
process.exitCode = failed ? (failed.status ?? 1) : 0;
