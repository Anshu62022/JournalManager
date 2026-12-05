const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('@playwright/test');

async function generatePdfReport() {
  const htmlPath = path.resolve(process.cwd(), 'reports', 'cucumber-report.html');
  const pdfPath = path.resolve(process.cwd(), 'reports', 'cucumber-report.pdf');

  if (!fs.existsSync(htmlPath)) {
    throw new Error(`HTML report not found: ${htmlPath}. Run the tests first.`);
  }

  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
    await page.emulateMedia({ media: 'screen' });
    await page.pdf({
      path: pdfPath,
      format: 'A4',
      landscape: true,
      printBackground: true,
      margin: { top: '12mm', right: '10mm', bottom: '12mm', left: '10mm' },
    });
  } finally {
    await browser.close();
  }

  console.log(`PDF report created: ${pdfPath}`);
}

generatePdfReport().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
