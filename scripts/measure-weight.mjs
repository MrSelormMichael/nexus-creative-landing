// Measure initial page weight and list the heaviest resources for each build.
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
for (const width of [1440, 390]) {
  for (const key of ['a', 'b', 'c', 'd']) {
    const context = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 } });
    const page = await context.newPage();
    const failed = [];
    page.on('response', (res) => { if (res.status() >= 400) failed.push(`${res.status()} ${res.url()}`); });
    await page.goto(`http://127.0.0.1:4173/index-${key}.html?loader=0`, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(700);
    const data = await page.evaluate(() => {
      const entries = performance.getEntriesByType('resource');
      const nav = performance.getEntriesByType('navigation')[0];
      const rows = entries.map((e) => ({ url: e.name.replace(location.origin + '/', ''), type: e.initiatorType, transfer: e.transferSize || 0, encoded: e.encodedBodySize || 0 })).sort((a, b) => b.transfer - a.transfer);
      const total = rows.reduce((sum, r) => sum + r.transfer, 0) + (nav ? nav.transferSize || 0 : 0);
      const eagerBelowFold = Array.from(document.images).filter((img) => {
        const rect = img.getBoundingClientRect();
        return img.loading === 'eager' && rect.top > innerHeight + 100;
      }).map((img) => ({ src: img.currentSrc.split('/').slice(-1)[0], top: Math.round(img.getBoundingClientRect().top) }));
      return { total, doc: nav ? nav.transferSize : 0, rows, eagerBelowFold: eagerBelowFold.slice(0, 15), imageCount: document.images.length, lazyCount: Array.from(document.images).filter((i) => i.loading === 'lazy').length };
    });
    console.log(`\nBuild ${key.toUpperCase()} @ ${width}px — initial weight ${(data.total / 1024 / 1024).toFixed(2)} MB (doc ${(data.doc / 1024).toFixed(0)} KB, resources ${data.rows.length}); images ${data.imageCount}, lazy ${data.lazyCount}; eager below fold ${data.eagerBelowFold.length}`);
    data.rows.slice(0, 8).forEach((r) => console.log(`  ${(r.transfer / 1024).toFixed(0).padStart(5)} KB  ${r.type.padEnd(9)} ${r.url}`));
    if (data.eagerBelowFold.length) console.log('  eager below fold:', data.eagerBelowFold.map((x) => x.src).join(', '));
    if (failed.length) console.log('  FAILED:', failed.join(' | '));
    await context.close();
  }
}
await browser.close();
