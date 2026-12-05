const os = require('node:os');

module.exports = {
  default: {
    paths: ['features/**/*.feature'],
    requireModule: ['ts-node/register'],
    require: ['features/support/**/*.ts', 'features/step-definitions/**/*.ts'],
    format: [
      'progress-bar',
      'allure-cucumberjs/reporter',
      'html:reports/cucumber-report.html',
      'json:reports/json/cucumber-report.json',
      'junit:reports/cucumber-report.xml',
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      resultsDir: 'reports/allure-results',
      environmentInfo: {
        os_platform: os.platform(),
        os_release: os.release(),
        os_version: os.version(),
        node_version: process.version,
        browser: process.env.BROWSER || 'chromium',
        headless: process.env.HEADLESS || 'true',
      },
    },
    parallel: 1,
    publishQuiet: true,
  },
};

// Validate steps without overwriting reports from the latest actual execution.
module.exports.dryRun = {
  ...module.exports.default,
  dryRun: true,
  format: ['summary'],
};
