const fs = require('fs');
const path = require('path');
const os = require('os');
const reporter = require('multiple-cucumber-html-reporter');

const jsonPath = path.resolve(process.cwd(), 'reports', 'json', 'cucumber-report.json');
const reportPath = path.resolve(process.cwd(), 'reports', 'dashboard');

if (!fs.existsSync(jsonPath)) {
  throw new Error(`Cucumber JSON report not found: ${jsonPath}. Run the tests first.`);
}

reporter.generate({
  jsonDir: path.dirname(jsonPath),
  reportPath,
  pageTitle: 'Journal Manager Pre-prod Test Report',
  reportName: 'Journal Manager Pre-prod Automation',
  displayDuration: true,
  displayReportTime: true,
  openReportInBrowser: false,
  disableLog: true,
  metadata: {
    browser: {
      name: process.env.BROWSER || 'chromium',
      version: 'Playwright managed',
    },
    device: os.hostname(),
    platform: {
      name: os.platform(),
      version: os.release(),
    },
  },
  customData: {
    title: 'Execution information',
    data: [
      { label: 'Project', value: 'Journal Manager' },
      { label: 'Environment', value: 'Pre-production' },
      { label: 'Framework', value: 'Playwright + Cucumber' },
      { label: 'Execution', value: process.env.BUILD_BUILDNUMBER || 'Local' },
    ],
  },
});

console.log(`Dashboard report created: ${path.join(reportPath, 'index.html')}`);
