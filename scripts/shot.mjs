// Ad-hoc review screenshot helper.
// node scripts/shot.mjs <url> <outfile> [width] [height] [fullPage:0|1] [waitMs] [scrollToSelector]
import { chromium } from 'playwright-core';
import fs from 'node:fs';

const [, , url, out, width = '1440', height = '900', full = '0', wait = '1200', scrollSel = ''] = process.argv;
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (msg) => { if (['error', 'warning'].includes(msg.type())) errors.push(`${msg.type()}: ${msg.text()}`); });
page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(Number(wait));
if (scrollSel) {
  await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top, behavior: 'instant' });
    }
  }, scrollSel).catch(() => {});
  await page.waitForTimeout(900);
}
await page.screenshot({ path: out, fullPage: full === '1' });
const info = await page.evaluate(() => ({
  title: document.title,
  htmlClass: document.documentElement.className,
  bodyClass: document.body.className,
  scrollH: document.documentElement.scrollHeight,
  scrollY: window.scrollY,
  loaderDone: document.documentElement.dataset.nexusLoaderDone,
  sw: document.documentElement.scrollWidth,
  cw: document.documentElement.clientWidth
}));
console.log(JSON.stringify({ status: response ? response.status() : null, info, errors }, null, 2));
await browser.close();
