// Captures key mobile sections for visual QA contact sheets.
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const pages = [
  ['a', 'index-a.html', ['#about', '#services', '#work', '.clients-a', '#process', '#why', '#contact', '.footer-a']],
  ['b', 'index-b.html', ['#about', '#services', '#work', '.clients-b', '#process', '#why', '#contact', '.footer-b']],
  ['c', 'index-c.html', ['#about', '#services', '#work', '.clients-c', '#process', '#why', '#contact', '.footer-c']],
  ['d', 'index-d.html', ['#about', '#services', '#work', '.clients-d', '#process', '#why', '#contact', '.footer-d']]
];
for (const [key, file, sections] of pages) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:4173/${file}?loader=0`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1300);
  let i = 0;
  for (const sel of sections) {
    i += 1;
    await page.evaluate((s) => {
      const el = document.querySelector(s);
      const top = el.getBoundingClientRect().top + window.scrollY - 8;
      window.scrollTo({ top, behavior: 'instant' });
    }, sel);
    await page.waitForTimeout(750);
    await page.screenshot({ path: `assets/_raw/mob-${key}-${String(i).padStart(2, '0')}.png` });
  }
  console.log(key, errors.length ? errors : 'ok');
  await context.close();
}
await browser.close();
