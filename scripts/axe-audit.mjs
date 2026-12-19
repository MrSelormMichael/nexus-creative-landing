// One-off WCAG A/AA audit with axe-core injected from the public CDN.
import { chromium } from 'playwright-core';
const AXE_URL = 'https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js';
const AXE_SOURCE = await (await fetch(AXE_URL)).text().catch((error) => { console.error('Could not fetch axe-core:', error.message); process.exit(2); });
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const pages = ['index-a.html', 'index-b.html', 'index-c.html', 'index-d.html', 'concept-selector.html'];
for (const width of [1440, 390]) {
  for (const file of pages) {
    const context = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 950 } });
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:4173/${file}${file === 'concept-selector.html' ? '' : '?loader=0'}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(700);
    await page.evaluate(() => { const s = document.querySelector('.switcher'); if (s) s.remove(); });
    await page.addScriptTag({ content: AXE_SOURCE });
    const results = await page.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
      return { violations: result.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })).slice(0, 6), count: v.nodes.length })), incomplete: result.incomplete.map((v) => ({ id: v.id, count: v.nodes.length })) };
    });
    console.log(`\n=== ${file} @ ${width}px — violations: ${results.violations.length} ===`);
    for (const v of results.violations) {
      console.log(`[${v.impact}] ${v.id}: ${v.help} (${v.count} nodes)`);
      for (const n of v.nodes) console.log(`  - ${n.target.join(' ')}\n    ${n.summary.replace(/\n/g, ' ').slice(0, 300)}`);
    }
    if (results.incomplete.length) console.log('incomplete:', results.incomplete.map((i) => `${i.id}(${i.count})`).join(', '));
    await context.close();
  }
}
await browser.close();
