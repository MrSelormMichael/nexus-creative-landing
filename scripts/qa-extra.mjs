// Additional deployment-focused QA: loader defaults/replay/skip for every
// build, explicit loader overrides, B/D form behaviour, focus containment
// and duplicate-ID checks.
// Run: node scripts/qa-extra.mjs
import { chromium } from 'playwright-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://127.0.0.1:4173';
const EXPECTED = { a: { loader: 'counter', n: '1' }, b: { loader: 'iris', n: '2' }, c: { loader: 'iris', n: '2' }, d: { loader: 'counter', n: '1' } };
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const results = [];
const failures = [];
function check(name, condition, detail = '') {
  results.push({ name, ok: !!condition });
  if (!condition) failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail && !condition ? `  (${detail})` : ''}`);
}
async function fresh(viewport = { width: 1440, height: 900 }) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return { context, page, errors };
}
async function loaderType(page) {
  return page.evaluate(() => {
    const loader = document.querySelector('.loader');
    if (!loader) return 'none';
    if (loader.classList.contains('loader--counter')) return 'counter';
    if (loader.classList.contains('loader--iris')) return 'iris';
    return 'unknown';
  });
}
async function waitDone(page) {
  await page.waitForFunction(() => document.documentElement.dataset.nexusLoaderDone === '1' && !document.querySelector('.loader') && !document.documentElement.classList.contains('is-locked'), { timeout: 14000 });
  await page.waitForTimeout(250);
}

/* ------------------------------------------------ loader defaults, replay, skip */
for (const key of ['a', 'b', 'c', 'd']) {
  const { context, page, errors } = await fresh();
  await page.goto(`${BASE}/index-${key}.html`, { waitUntil: 'domcontentloaded' });
  const defaultType = await loaderType(page);
  check(`${key.toUpperCase()} uses its default loader on a cold visit`, defaultType === EXPECTED[key].loader, `got ${defaultType}`);
  const dataDefault = await page.evaluate(() => document.documentElement.dataset.loaderDefault);
  check(`${key.toUpperCase()} default loader data attribute is consistent`, dataDefault === EXPECTED[key].n, `got ${dataDefault}`);
  // The loader sets the seen flag at start, so navigating straight to replay
  // tests replay without waiting for the full animation.
  await page.goto(`${BASE}/index-${key}.html?replay=1`, { waitUntil: 'domcontentloaded' });
  const replayType = await loaderType(page);
  check(`${key.toUpperCase()} ?replay=1 reloads the loader`, replayType === EXPECTED[key].loader, `got ${replayType}`);
  await page.goto(`${BASE}/index-${key}.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  const skipped = await page.evaluate(() => !document.querySelector('.loader') && document.documentElement.dataset.nexusLoaderDone === '1' && !document.documentElement.classList.contains('is-locked'));
  check(`${key.toUpperCase()} skips the loader later in the same session`, skipped);
  check(`${key.toUpperCase()} loader flow produced no console errors`, errors.length === 0, errors.join(' | '));
  await context.close();
}

/* ------------------------------------------------ explicit loader overrides */
{
  const { context, page } = await fresh();
  await page.goto(`${BASE}/index-a.html?loader=2`, { waitUntil: 'domcontentloaded' });
  check('A accepts explicit Loader 2 override', (await loaderType(page)) === 'iris');
  await context.close();
}
{
  const { context, page } = await fresh();
  await page.goto(`${BASE}/index-b.html?loader=1`, { waitUntil: 'domcontentloaded' });
  check('B accepts explicit Loader 1 override', (await loaderType(page)) === 'counter');
  await context.close();
}
{
  const { context, page } = await fresh();
  await page.goto(`${BASE}/index-d.html?loader=0&replay=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  check('loader=0 wins over replay=1', await page.evaluate(() => !document.querySelector('.loader') && document.documentElement.dataset.nexusLoaderDone === '1'));
  await context.close();
}

/* ------------------------------------------------ forms on B and D */
for (const key of ['b', 'd']) {
  const { context, page, errors } = await fresh();
  await page.goto(`${BASE}/index-${key}.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.locator(`#${key}-contact-form [type=submit]`).click();
  await page.waitForTimeout(200);
  check(`${key.toUpperCase()} form validates required fields`, (await page.locator(`#${key}-contact-form .field.is-invalid`).count()) >= 2);
  await page.locator(`#${key}-name`).fill('Nana Owusu');
  await page.locator(`#${key}-email`).fill('not-an-email');
  await page.locator(`#${key}-message`).fill('We would like to discuss a campaign for our new product launch this quarter.');
  await page.locator(`#${key}-contact-form [type=submit]`).click();
  await page.waitForTimeout(250);
  check(`${key.toUpperCase()} form rejects an invalid email`, await page.evaluate((selector) => document.querySelector(selector).closest('.field').classList.contains('is-invalid'), `#${key}-email`));
  await page.locator(`#${key}-email`).fill('nana@example.com');
  await page.locator(`#${key}-contact-form [type=submit]`).click();
  await page.waitForTimeout(850);
  check(`${key.toUpperCase()} form reaches success with a valid submission`, await page.locator(`#${key}-contact-form [data-form-success]`).isVisible());
  const mailto = await page.locator(`#${key}-contact-form [data-success-mailto]`).getAttribute('href');
  check(`${key.toUpperCase()} success draft contains the submitted name`, (mailto || '').includes('Nana%20Owusu'));
  check(`${key.toUpperCase()} form flow produced no console errors`, errors.length === 0, errors.join(' | '));
  await context.close();
}

/* ------------------------------------------------ focus containment and duplicate IDs */
{
  const { context, page, errors } = await fresh();
  await page.goto(`${BASE}/index-a.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  await page.locator('#work').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const trigger = page.locator('.work-card-a').first();
  await trigger.click();
  await page.waitForTimeout(350);
  check('Detail dialog moves focus to its close button', await page.evaluate(() => document.activeElement?.matches('.detail-dialog__close')));
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  check('Detail dialog keeps keyboard focus inside', await page.evaluate(() => !!document.activeElement?.closest('.detail-dialog')));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check('Detail dialog returns focus to its trigger', await page.evaluate(() => document.activeElement?.classList.contains('work-card-a')));
  check('A dialog focus test produced no console errors', errors.length === 0, errors.join(' | '));
  await context.close();
}
{
  const { context, page, errors } = await fresh({ width: 390, height: 844 });
  await page.goto(`${BASE}/index-a.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  await page.locator('.nav__burger').click();
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    const visible = (el) => {
      const style = getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null;
    };
    const nodes = Array.from(document.querySelectorAll('.nav-wrap a[href], .nav-wrap button:not([disabled]), .mobile-menu a[href], .mobile-menu button:not([disabled])')).filter(visible);
    window.__menuTrapNodes = nodes;
    nodes[0].focus();
  });
  await page.keyboard.press('Shift+Tab');
  check('Mobile menu Shift+Tab wraps focus from first to last focusable', await page.evaluate(() => document.activeElement === window.__menuTrapNodes[window.__menuTrapNodes.length - 1]));
  await page.keyboard.press('Tab');
  check('Mobile menu Tab wraps focus from last back to first', await page.evaluate(() => document.activeElement === window.__menuTrapNodes[0]));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  check('Escape closes the mobile menu', await page.evaluate(() => document.querySelector('.mobile-menu').hidden));
  check('Mobile menu restores focus to the burger', await page.evaluate(() => document.activeElement?.classList.contains('nav__burger')));
  check('Mobile menu removes inert/scroll lock after Escape', await page.evaluate(() => !document.documentElement.classList.contains('is-locked') && !document.querySelector('[data-site]').inert));
  await page.locator('.nav__burger').click();
  await page.waitForTimeout(350);
  await page.locator('.nav-wrap .brand').click();
  await page.waitForTimeout(450);
  check('Activating the brand closes the open mobile menu', await page.evaluate(() => document.querySelector('.mobile-menu').hidden && !document.documentElement.classList.contains('is-locked')));
  check('A mobile menu focus test produced no console errors', errors.length === 0, errors.join(' | '));
  await context.close();
}
for (const key of ['a', 'b', 'c', 'd']) {
  const { context, page } = await fresh();
  await page.goto(`${BASE}/index-${key}.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  const duplicates = await page.evaluate(() => {
    const seen = new Map();
    for (const el of document.querySelectorAll('[id]')) seen.set(el.id, (seen.get(el.id) || 0) + 1);
    return Array.from(seen.entries()).filter(([, count]) => count > 1);
  });
  check(`${key.toUpperCase()} has no duplicate element IDs`, duplicates.length === 0, JSON.stringify(duplicates));
  await context.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} extended checks passed`);
if (failed.length) {
  console.log('FAILURES:');
  failed.forEach((f) => console.log(' -', f.name));
  process.exitCode = 1;
}
