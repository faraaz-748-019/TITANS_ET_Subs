const puppeteer = require('puppeteer');
const { PuppeteerScreenRecorder } = require('puppeteer-screen-recorder');

(async () => {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: { width: 1280, height: 720 },
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,720']
  });
  const page = await browser.newPage();
  
  const recorder = new PuppeteerScreenRecorder(page, {
    fps: 30,
    videoFrame: { width: 1280, height: 720 },
    aspectRatio: '16:9'
  });
  
  console.log('Navigating to Sentinel dashboard...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  
  const outputPath = 'C:\\Users\\Acer\\Desktop\\ET_SUBS\\sentinel_demo.mp4';
  await recorder.start(outputPath);
  console.log('Recording started...');
  
  // Wait for boot sequence (approx 10s)
  console.log('Waiting for boot sequence...');
  await new Promise(r => setTimeout(r, 10000));
  
  // Click on Coke Oven Spike scenario
  console.log('Injecting scenario: Coke Oven Spike...');
  await page.evaluate(() => {
    const btn = document.querySelector('button[data-scenario="coke-oven-gas-spike"]');
    if (btn) btn.click();
  });
  
  // Wait for scenario to play out and alert to appear (approx 15s)
  console.log('Waiting for risk escalation...');
  await new Promise(r => setTimeout(r, 15000));
  
  // Acknowledge alert
  console.log('Acknowledging critical alert...');
  await page.evaluate(() => {
    const dismissBtn = document.querySelector('#critical-alert-dismiss');
    if (dismissBtn) dismissBtn.click();
  });
  
  // Wait 6s in situation room
  console.log('Viewing situation room...');
  await new Promise(r => setTimeout(r, 6000));
  
  console.log('Stopping recording...');
  await recorder.stop();
  await browser.close();
  
  console.log(`Video saved to: ${outputPath}`);
})().catch(err => {
  console.error('Error during recording:', err);
  process.exit(1);
});
