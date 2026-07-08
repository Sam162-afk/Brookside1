import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE_URL = process.env.SCREENSHOT_URL || 'http://localhost:4173';
const OUT_DIR = 'screenshots';
mkdirSync(OUT_DIR, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });

let hadConsoleError = false;
page.on('console', (msg) => {
  if (msg.type() === 'error') {
    hadConsoleError = true;
    console.error('[console.error]', msg.text());
  }
});
page.on('pageerror', (err) => {
  hadConsoleError = true;
  console.error('[pageerror]', err.message);
});

await page.goto(BASE_URL, { waitUntil: 'load' });
await page.waitForFunction('window.__sceneReady === true', { timeout: 15000 });
await page.waitForTimeout(500);

await page.screenshot({ path: `${OUT_DIR}/01-overview.png` });
console.log('captured overview');

const views = ['bay1', 'bay2', 'bay3', 'lounge'];
for (const view of views) {
  await page.click(`button[data-view="${view}"]`);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT_DIR}/0${views.indexOf(view) + 2}-${view}.png` });
  console.log(`captured ${view}`);
}

// simple orbit drag to sanity-check controls work, and confirm it does NOT
// register as a click (the popup must stay closed after a drag)
await page.click('button[data-view="overview"]');
await page.waitForTimeout(900);
await page.mouse.move(800, 500);
await page.mouse.down();
await page.mouse.move(1100, 420, { steps: 20 });
await page.mouse.up();
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT_DIR}/06-orbit-drag.png` });
const popupAfterDrag = await page.evaluate(() => !document.getElementById('info-popup').classList.contains('hidden'));
if (popupAfterDrag) {
  hadConsoleError = true;
  console.error('BUG: orbit drag incorrectly triggered a hotspot click');
}
console.log('captured orbit-drag, popup opened by drag:', popupAfterDrag);

// click-to-inspect: click the bay1 screen and verify the popup shows real catalog data
await page.click('button[data-view="bay1"]');
await page.waitForTimeout(900);
await page.mouse.click(800, 400);
await page.waitForTimeout(300);
const popupText = await page.evaluate(() => {
  const el = document.getElementById('info-popup');
  return el && !el.classList.contains('hidden') ? el.textContent : null;
});
if (!popupText || !popupText.includes("Carl's Place")) {
  hadConsoleError = true;
  console.error('BUG: clicking the bay1 screen did not show the expected impact-screen popup, got:', popupText);
}
await page.screenshot({ path: `${OUT_DIR}/07-hotspot-popup.png` });
console.log('captured hotspot-popup');

// full cost breakdown panel: open it and confirm the displayed total matches the catalog
await page.evaluate(() => document.getElementById('info-popup').classList.add('hidden'));
const catalogTotal = await page.evaluate(() => window.__costCatalogTotal);
await page.evaluate(() => {
  const panel = document.getElementById('cost-panel');
  if (panel.classList.contains('closed')) document.getElementById('cost-toggle').click();
});
await page.waitForTimeout(400);
const panelTotalText = await page.evaluate(() => document.querySelector('.cost-panel-footer span:last-child').textContent);
const panelTotal = Number(panelTotalText.replace(/[^0-9.]/g, ''));
if (Math.abs(panelTotal - catalogTotal) > 0.01) {
  hadConsoleError = true;
  console.error(`BUG: cost panel total ${panelTotal} does not match catalog total ${catalogTotal}`);
}
await page.screenshot({ path: `${OUT_DIR}/08-cost-panel.png` });
console.log('captured cost-panel, total matches:', Math.abs(panelTotal - catalogTotal) <= 0.01);

await browser.close();

if (hadConsoleError) {
  console.error('Errors were detected during the run.');
  process.exit(1);
}
console.log('All screenshots captured with no console errors.');
