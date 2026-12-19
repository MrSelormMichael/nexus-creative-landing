import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });

// Reduced-motion page behaviour
for (const [key, wait] of [['a', 4000], ['b', 6300], ['c', 4500], ['d', 1500]]) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:4173/index-${key}.html?loader=0`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  if (key === 'a') {
    await page.waitForTimeout(3800);
    const active = await page.evaluate(() => Array.from(document.querySelectorAll('[data-acc-panel]')).findIndex((p) => p.classList.contains('is-open')));
    console.log('reduced A active panel after wait:', active);
    console.log('reduced A pause pressed:', await page.locator('[data-accordion-pause]').getAttribute('aria-pressed'));
  } else if (key === 'b') {
    await page.waitForTimeout(6000);
    console.log('reduced B counter after wait:', await page.locator('[data-b-count]').textContent());
  } else if (key === 'c') {
    await page.waitForTimeout(4200);
    console.log('reduced C active card:', await page.locator('.cover-card.is-active').getAttribute('data-index'));
    await page.screenshot({ path: 'assets/_raw/qa-c-reduced.png' });
  } else {
    await page.screenshot({ path: 'assets/_raw/qa-d-reduced.png' });
    const info = await page.evaluate(() => {
      const hero = document.querySelector('.hero-d');
      const panel = document.querySelector('.hero-d__panel');
      const reel = document.querySelector('.hero-d__reel');
      const pr = panel.getBoundingClientRect(); const rr = reel.getBoundingClientRect();
      return { heroH: hero.getBoundingClientRect().height, panel: [pr.top, pr.height], reel: [rr.top, rr.height], spans: document.querySelectorAll('.reel-set[aria-hidden="true"]').length, visibleDup: Array.from(document.querySelectorAll('.reel-set[aria-hidden="true"]')).map((e) => getComputedStyle(e).display) };
    });
    console.log('reduced D layout:', info);
  }
  console.log('reduced', key, 'errors', errors);
  await context.close();
}

// Reduced-motion loader should be brief
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const t0 = Date.now();
  await page.goto('http://127.0.0.1:4173/index-a.html?loader=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.dataset.nexusLoaderDone === '1' && !document.querySelector('.loader'), { timeout: 10000 });
  console.log('reduced loader done in', Date.now() - t0, 'ms');
  await context.close();
}
await browser.close();
