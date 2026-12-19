// Loader smoke + visual test. Use: node scripts/qa-loaders.mjs
import { chromium } from 'playwright-core';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({ executablePath: CHROME, headless: true });

async function run(name, url, width = 1440, height = 900) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1250);
  const loading = await page.evaluate(() => ({
    isLoader: !!document.querySelector('.loader'),
    cls: document.documentElement.className,
    after: getComputedStyle(document.querySelector('.loader') || document.body).opacity,
    aria: document.body.getAttribute('aria-busy')
  }));
  await page.screenshot({ path: `assets/_raw/qa-${name}-loading.png` });
  await page.waitForFunction(() => document.documentElement.dataset.nexusLoaderDone === '1' && !document.querySelector('.loader'), { timeout: 12000 }).catch((e) => console.log('wait failed', name, e.message));
  await page.waitForTimeout(1500);
  const done = await page.evaluate(() => ({
    loader: !!document.querySelector('.loader'),
    done: document.documentElement.dataset.nexusLoaderDone,
    cls: document.documentElement.className,
    inert: document.querySelector('[data-site]')?.inert,
    scroll: [window.scrollY, document.documentElement.scrollHeight],
    session: sessionStorage.getItem('nexus-loader-seen-v1')
  }));
  await page.screenshot({ path: `assets/_raw/qa-${name}-done.png` });
  console.log(name, JSON.stringify({ loading, done, errors }, null, 2));
  await context.close();
}

await run('a-loader1', 'http://127.0.0.1:4173/index-a.html?loader=1');
await run('b-loader2', 'http://127.0.0.1:4173/index-b.html?loader=2');
await run('b-loader1', 'http://127.0.0.1:4173/index-b.html?loader=1');
await run('c-loader2', 'http://127.0.0.1:4173/index-c.html?loader=2');
await run('d-loader1', 'http://127.0.0.1:4173/index-d.html?loader=1');
await browser.close();
