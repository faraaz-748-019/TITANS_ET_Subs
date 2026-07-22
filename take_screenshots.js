const puppeteer = require('puppeteer');
const fs = require('fs');

(async () => {
  if (!fs.existsSync('docs/images')) {
    fs.mkdirSync('docs/images', { recursive: true });
  }

  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: { width: 1280, height: 720 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  
  // Wait for boot sequence
  await new Promise(r => setTimeout(r, 10000));
  
  // 1. Dashboard View
  await page.screenshot({ path: 'docs/images/01_dashboard.png' });
  
  // 2. Chat Assistant View
  await page.evaluate(() => {
    const chatTab = document.querySelector('[data-tab="chat"]');
    if (chatTab) chatTab.click();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: 'docs/images/02_ai_assistant.png' });
  
  // 3. Compliance Dashboard
  await page.evaluate(() => {
    const complianceNav = document.querySelector('[data-view="compliance"]');
    if (complianceNav) complianceNav.click();
  });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: 'docs/images/03_compliance.png' });
  
  // 4. Inject Scenario & Capture Critical Alert / Reasoning Trail
  await page.evaluate(() => {
    const dashboardNav = document.querySelector('[data-view="dashboard"]');
    if (dashboardNav) dashboardNav.click();
    
    const scenarioBtn = document.querySelector('button[data-scenario="coke-oven-gas-spike"]');
    if (scenarioBtn) scenarioBtn.click();
  });
  
  await new Promise(r => setTimeout(r, 4500));
  await page.screenshot({ path: 'docs/images/04_reasoning_trail.png' });
  
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: 'docs/images/05_critical_alert.png' });
  
  // Acknowledge alert and capture Situation Room
  await page.evaluate(() => {
    const dismissBtn = document.querySelector('#critical-alert-dismiss');
    if (dismissBtn) dismissBtn.click();
  });
  await new Promise(r => setTimeout(r, 3000));
  await page.screenshot({ path: 'docs/images/06_situation_room.png' });
  
  await browser.close();
  console.log('Screenshots captured successfully.');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
