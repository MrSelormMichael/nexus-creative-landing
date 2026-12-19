// Renders the four selector preview screenshots (1440x900) from the real pages.
// Run: node scripts/build-previews.mjs
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const pages = [
  ['a', 'index-a.html'],
  ['b', 'index-b.html'],
  ['c', 'index-c.html'],
  ['d', 'index-d.html']
];
fs.mkdirSync('assets/img/selector', { recursive: true });
for (const [key, file] of pages) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:4173/${file}?loader=0`, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1800);
  await page.evaluate(() => {
    const switcher = document.querySelector('.switcher');
    if (switcher) switcher.remove();
  });
  await page.waitForTimeout(250);
  await page.screenshot({ path: `assets/img/selector/preview-${key}.jpg`, type: 'jpeg', quality: 86 });
  console.log('preview', key, errors.length ? errors : 'ok');
  await context.close();
}
await browser.close();
