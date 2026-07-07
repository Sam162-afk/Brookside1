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

// simple orbit drag to sanity-check controls work
await page.click('button[data-view="overview"]');
await page.waitForTimeout(900);
await page.mouse.move(800, 500);
await page.mouse.down();
await page.mouse.move(1100, 420, { steps: 20 });
await page.mouse.up();
await page.waitForTimeout(300);
await page.screenshot({ path: `${OUT_DIR}/06-orbit-drag.png` });
console.log('captured orbit-drag');

await browser.close();

if (hadConsoleError) {
  console.error('Console errors were detected during the run.');
  process.exit(1);
}
console.log('All screenshots captured with no console errors.');
