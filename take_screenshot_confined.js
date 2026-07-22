const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: { width: 1280, height: 720 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  
  // Wait for boot sequence
  await new Promise(r => setTimeout(r, 10000));
  
  // Inject Confined Space Scenario
  await page.evaluate(() => {
    const btn = document.querySelector('button[data-scenario="confined-space-shift-change"]');
    if (btn) btn.click();
  });
  
  // Wait for the critical alert to appear and animation to finish
  await new Promise(r => setTimeout(r, 6000));
  
  await page.screenshot({ path: 'docs/images/07_confined_space_alert.png' });
  
  await browser.close();
  console.log('Confined space screenshot captured.');
})();
