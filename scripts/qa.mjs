// End-to-end review QA: loader lifecycle, navigation, sliders, accordions,
// dialogs, forms, selector sync and responsive overflow.
// Run: node scripts/qa.mjs
import { chromium } from 'playwright-core';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = 'http://127.0.0.1:4173';
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const results = [];
const failures = [];
function check(name, condition, detail = '') {
  results.push({ name, ok: !!condition });
  if (!condition) failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail && !condition ? `  (${detail})` : ''}`);
}

async function fresh(viewport = { width: 1440, height: 900 }, extra = {}) {
  const context = await browser.newContext({ viewport, ...extra });
  const page = await context.newPage();
  const errors = [];
  const bad = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (res) => { if (res.status() >= 400) bad.push(`${res.status()} ${res.url()}`); });
  return { context, page, errors, bad };
}
async function waitDone(page) {
  await page.waitForFunction(() => document.documentElement.dataset.nexusLoaderDone === '1' && !document.querySelector('.loader') && !document.documentElement.classList.contains('is-locked'), { timeout: 14000 });
  await page.waitForTimeout(450);
}

/* ------------------------------------------------------------------ loaders */
{
  const { context, page, errors } = await fresh();
  const t0 = Date.now();
  await page.goto(`${BASE}/index-a.html?loader=1`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  check('Loader 1 renders', await page.locator('.loader--counter').count() === 1);
  check('Loader 1 marks page busy', await page.evaluate(() => document.body.getAttribute('aria-busy') === 'true'));
  await waitDone(page);
  const elapsed = Date.now() - t0;
  check('Loader 1 minimum duration respected', elapsed >= 2100, `${elapsed}ms`);
  check('Loader 1 removed and scroll unlocked', await page.evaluate(() => !document.querySelector('.loader') && !document.documentElement.classList.contains('is-loading') && !document.documentElement.classList.contains('is-locked')));
  check('Loader 1 did not leak console errors', errors.length === 0, errors.join(' | '));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  check('Loader skipped on later visit in same session', await page.evaluate(() => !document.querySelector('.loader') && document.documentElement.dataset.nexusLoaderDone === '1'));
  await context.close();
}
{
  const { context, page, errors } = await fresh();
  await page.goto(`${BASE}/index-b.html?loader=2`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  check('Loader 2 renders', await page.locator('.loader--iris').count() === 1);
  await waitDone(page);
  check('Loader 2 finishes cleanly', await page.evaluate(() => !document.querySelector('.loader') && !document.body.hasAttribute('aria-busy')));
  check('Loader 2 did not leak console errors', errors.length === 0, errors.join(' | '));
  await context.close();
}
{
  const { context, page } = await fresh();
  await page.goto(`${BASE}/index-c.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  check('?loader=0 skips the loader', await page.locator('.loader').count() === 0);
  await context.close();
}
{
  const { context, page } = await fresh();
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForURL(/concept-selector\.html$/, { timeout: 6000 });
  check('Repository root opens the review selector', await page.locator('#sel-title').count() === 1);
  await context.close();
}

/* ------------------------------------------------------------------ pages, responsive overflow */
const pages = [
  ['a', 'Accordion Gallery'],
  ['b', 'Cinematic Slider'],
  ['c', 'Aurora Coverflow'],
  ['d', 'Editorial Reel']
];
for (const [key, name] of pages) {
  const { context, page, errors, bad } = await fresh();
  await page.goto(`${BASE}/index-${key}.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  check(`Build ${key.toUpperCase()} loads without console errors`, errors.length === 0, errors.join(' | '));
  check(`Build ${key.toUpperCase()} loads without failed resources`, bad.length === 0, bad.join(' | '));
  check(`Build ${key.toUpperCase()} has all five nav sections`, await page.evaluate(() => ['about', 'services', 'work', 'process', 'contact'].every((id) => document.getElementById(id))));
  check(`Build ${key.toUpperCase()} every image has an alt attribute`, await page.evaluate(() => Array.from(document.images).every((img) => img.hasAttribute('alt'))));
  check(`Build ${key.toUpperCase()} no horizontal overflow at 1440`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  for (const width of [360, 390, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 1000 });
    await page.waitForTimeout(450);
    check(`Build ${key.toUpperCase()} no horizontal overflow at ${width}px`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${await page.evaluate(() => `${document.documentElement.scrollWidth} > ${window.innerWidth}`)}`);
  }
  await context.close();
}

/* ------------------------------------------------------------------ A interactions */
{
  const { context, page, errors } = await fresh();
  await page.goto(`${BASE}/index-a.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  await page.waitForTimeout(3700);
  const first = await page.evaluate(() => Array.from(document.querySelectorAll('[data-acc-panel]')).findIndex((p) => p.classList.contains('is-open')));
  check('A accordion autoplays', first > 0, `active index ${first}`);
  await page.locator('[data-accordion-pause]').click();
  const before = await page.evaluate(() => Array.from(document.querySelectorAll('[data-acc-panel]')).findIndex((p) => p.classList.contains('is-open')));
  await page.waitForTimeout(1700);
  const after = await page.evaluate(() => Array.from(document.querySelectorAll('[data-acc-panel]')).findIndex((p) => p.classList.contains('is-open')));
  check('A accordion pause control stops autoplay', before === after, `${before} -> ${after}`);
  await page.locator('.acc-panel__toggle').first().focus();
  await page.waitForTimeout(120);
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(500);
  check('A accordion arrow keys move between panels', await page.evaluate(() => document.querySelectorAll('[data-acc-panel]')[1].classList.contains('is-open') && document.activeElement?.closest('[data-acc-panel]')?.dataset.index === '1'));
  await page.locator('[data-acc-panel]').nth(2).locator('.acc-panel__toggle').click();
  await page.waitForTimeout(950);
  check('A accordion panel click opens it', await page.evaluate(() => document.querySelectorAll('[data-acc-panel]')[2].classList.contains('is-open')));
  check('A accordion marks only one panel expanded', await page.evaluate(() => Array.from(document.querySelectorAll('.acc-panel__toggle')).filter((b) => b.getAttribute('aria-expanded') === 'true').length === 1));
  await page.locator('[data-acc-panel]').nth(4).hover();
  await page.waitForTimeout(250);
  check('A accordion hover-intent opens a panel', await page.evaluate(() => document.querySelectorAll('[data-acc-panel]')[4].classList.contains('is-open')));
  await page.mouse.move(5, 5);
  // work dialog
  await page.locator('#work').scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.locator('.work-card-a').first().click();
  await page.waitForTimeout(450);
  check('A work card opens the shared detail dialog', await page.evaluate(() => document.querySelector('.detail-dialog')?.open === true));
  check('A detail dialog shows the project title', (await page.locator('#detail-dialog-title').textContent())?.includes('Deedew Foods Gh'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check('A detail dialog closes with Escape', await page.evaluate(() => !document.querySelector('.detail-dialog')?.open));
  // form validation + success
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.locator('#a-contact-form [type=submit]').click();
  await page.waitForTimeout(250);
  check('A form shows inline validation errors', await page.locator('#a-contact-form .field.is-invalid').count() >= 2);
  await page.locator('#a-name').fill('Ama Mensah');
  await page.locator('#a-email').fill('ama@example.com');
  await page.locator('#a-message').fill('We would love to discuss a new brand campaign for our restaurant.');
  await page.locator('#a-service-1').check();
  await page.locator('#a-contact-form [type=submit]').click();
  await page.waitForTimeout(900);
  check('A form shows its success state', await page.locator('#a-contact-form [data-form-success]').isVisible());
  check('A success email draft is populated', (await page.locator('[data-success-mailto]').getAttribute('href') || '').includes('Ama%20Mensah'));
  await page.locator('#a-contact-form [data-form-reset]').click();
  await page.waitForTimeout(300);
  check('A form can be reset after success', await page.locator('#a-contact-form [data-form-fields]').isVisible() && !(await page.locator('#a-contact-form [data-form-success]').isVisible()));
  check('A interactions produced no console errors', errors.length === 0, errors.join(' | '));
  await context.close();
}

/* ------------------------------------------------------------------ B interactions */
{
  const { context, page, errors } = await fresh();
  await page.goto(`${BASE}/index-b.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  await page.locator('[data-b-next]').click();
  await page.waitForTimeout(500);
  check('B slider next control changes slide', (await page.locator('[data-b-count]').textContent()) === '02');
  // drag/swipe the hero stage
  await page.mouse.move(900, 430);
  await page.mouse.down();
  await page.mouse.move(690, 430, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(900);
  const draggedCount = await page.locator('[data-b-count]').textContent();
  check('B slider supports horizontal drag', draggedCount !== '02', `counter ${draggedCount}`);
  await page.locator('[data-dock-thumb="0"]').click();
  await page.waitForTimeout(450);
  check('B dock thumbnail selects a chosen slide', (await page.locator('[data-b-count]').textContent()) === '01');
  await page.locator('[data-b-next]').click();
  await page.waitForTimeout(500);
  check('B next control returns to slide two', (await page.locator('[data-b-count]').textContent()) === '02');
  await page.locator('[data-b-dock]').hover();
  await page.waitForTimeout(150);
  await page.locator('[data-b-pause]').click();
  const pausedCount = await page.locator('[data-b-count]').textContent();
  await page.waitForTimeout(6500);
  check('B paused slider does not autoplay', (await page.locator('[data-b-count]').textContent()) === pausedCount);
  await page.locator('[data-b-dock]').dispatchEvent('pointerleave');
  await page.locator('[data-b-next]').click();
  await page.waitForTimeout(450);
  check('B slider advances while paused manually', (await page.locator('[data-b-count]').textContent()) !== pausedCount);
  // keyboard arrows
  await page.locator('.hero-b__slides').focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(300);
  check('B arrow keys move the slider', (await page.locator('[data-b-count]').textContent()) === '04');
  // service dialog
  await page.locator('#services').scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.locator('.service-card-b').first().click();
  await page.waitForTimeout(400);
  check('B service card opens the detail overlay', await page.evaluate(() => document.querySelector('.detail-dialog')?.open === true));
  check('B service overlay contains all service copy', (await page.locator('.detail-dialog').innerText()).includes('Real estate and property photography'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  // pinned work
  await page.evaluate(() => {
    const pin = document.querySelector('[data-work-b]');
    window.scrollTo({ top: pin.getBoundingClientRect().top + window.scrollY + (pin.offsetHeight - innerHeight) * 0.52, behavior: 'instant' });
  });
  await page.waitForTimeout(800);
  check('B work section becomes a pinned scroller', await page.evaluate(() => document.querySelector('[data-work-b]').classList.contains('is-pinned')));
  check('B case study changes as the pin scrolls', await page.evaluate(() => document.querySelectorAll('[data-case-b]')[1].classList.contains('is-active') || document.querySelectorAll('[data-case-b]')[2].classList.contains('is-active')));
  // pinned process
  await page.evaluate(() => {
    const pin = document.querySelector('[data-process-b]');
    window.scrollTo({ top: pin.getBoundingClientRect().top + window.scrollY + (pin.offsetHeight - innerHeight) * 0.55, behavior: 'instant' });
  });
  await page.waitForTimeout(700);
  check('B process timeline activates a step', await page.evaluate(() => Array.from(document.querySelectorAll('[data-b-panel]')).some((p) => p.classList.contains('is-active'))));
  check('B process ghost numeral tracks the step', (await page.locator('[data-b-ghost]').textContent()) === '03');
  check('B interactions produced no console errors', errors.length === 0, errors.join(' | '));
  await context.close();
}

/* ------------------------------------------------------------------ C interactions */
{
  const { context, page, errors } = await fresh();
  await page.goto(`${BASE}/index-c.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  const before = await page.locator('.cover-card.is-active').getAttribute('data-index');
  await page.locator('[data-cover-next]').click();
  await page.waitForTimeout(1100);
  const after = await page.locator('.cover-card.is-active').getAttribute('data-index');
  check('C coverflow next control moves the deck', before !== after, `${before} -> ${after}`);
  await page.locator('.coverflow__dot').nth(3).click();
  await page.waitForTimeout(1000);
  check('C pagination capsule selects a card', (await page.locator('.cover-card.is-active').getAttribute('data-index')) === '3');
  const sideBox = await page.locator('.cover-card[data-index="2"]').boundingBox();
  await page.mouse.click(sideBox.x + 32, sideBox.y + sideBox.height / 2);
  await page.waitForTimeout(1000);
  check('C clicking a side card centres it', (await page.locator('.cover-card.is-active').getAttribute('data-index')) === '2');
  const activeBox = await page.locator('.cover-card.is-active').boundingBox();
  await page.mouse.move(activeBox.x + activeBox.width / 2, activeBox.y + activeBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(activeBox.x + activeBox.width / 2 - 150, activeBox.y + activeBox.height / 2, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(1100);
  check('C coverflow supports horizontal drag', (await page.locator('.cover-card.is-active').getAttribute('data-index')) !== '2');
  check('C drag does not accidentally open a dialog', await page.evaluate(() => !document.querySelector('.detail-dialog')?.open));
  await page.locator('.cover-card.is-active').click();
  await page.waitForTimeout(450);
  check('C active card opens the shared detail dialog', await page.evaluate(() => document.querySelector('.detail-dialog')?.open === true));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(250);
  // values
  await page.locator('#about').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const chip = page.locator('[data-value-chip]').first();
  await chip.click();
  await page.waitForTimeout(100);
  check('C value chip expands on click', (await chip.getAttribute('aria-expanded')) === 'true');
  // filters
  await page.locator('#work').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.locator('[data-filter="corporate"]').click();
  await page.waitForTimeout(850);
  check('C work filter hides non-corporate projects', await page.evaluate(() => Array.from(document.querySelectorAll('.work-card-c')).filter((c) => !c.hidden).length === 2));
  await page.locator('[data-filter="all"]').click();
  await page.waitForTimeout(500);
  check('C work filter restores all projects', await page.evaluate(() => Array.from(document.querySelectorAll('.work-card-c')).every((c) => !c.hidden)));
  // process nodes
  await page.evaluate(() => {
    const stage = document.querySelector('[data-process-c]');
    window.scrollTo({ top: stage.getBoundingClientRect().top + window.scrollY - 100, behavior: 'instant' });
  });
  await page.waitForTimeout(700);
  check('C curved process path draws on scroll', await page.evaluate(() => parseFloat(document.querySelector('[data-process-path]').style.strokeDashoffset || '1') < 1));
  // pinned services
  await page.evaluate(() => {
    const pin = document.querySelector('[data-services-c]');
    window.scrollTo({ top: pin.getBoundingClientRect().top + window.scrollY + (pin.offsetHeight - innerHeight) * 0.45, behavior: 'instant' });
  });
  await page.waitForTimeout(800);
  check('C services rail is pinned and translated', await page.evaluate(() => {
    const pin = document.querySelector('[data-services-c]');
    return pin.classList.contains('is-pinned') && getComputedStyle(document.querySelector('[data-services-track]')).transform !== 'none';
  }));
  check('C service cards keep their content within view', await page.evaluate(() => Array.from(document.querySelectorAll('.service-card-c')).every((card) => card.scrollHeight <= card.clientHeight + 2)));
  // form + confetti
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.locator('#c-name').fill('Kofi Boateng');
  await page.locator('#c-email').fill('kofi@example.com');
  await page.locator('#c-message').fill('We need a photography and social content partnership for our new product launch.');
  await page.locator('#c-contact-form [type=submit]').click();
  await page.waitForTimeout(900);
  check('C form success state appears', await page.locator('#c-contact-form [data-form-success]').isVisible());
  check('C confetti micro-animation fires', await page.locator('.confetti-c span').count() > 0);
  check('C interactions produced no console errors', errors.length === 0, errors.join(' | '));
  await context.close();
}

/* ------------------------------------------------------------------ D interactions */
{
  const { context, page, errors } = await fresh();
  await page.goto(`${BASE}/index-d.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  await page.locator('#services').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const toggle = page.locator('[data-service-toggle]').first();
  await toggle.click();
  await page.waitForTimeout(700);
  check('D service index row expands', (await toggle.getAttribute('aria-expanded')) === 'true');
  check('D service expanded copy is visible', await page.locator('[data-service-panel]').first().evaluate((el) => el.getBoundingClientRect().height > 80));
  await page.locator('[data-service-toggle]').nth(1).click();
  await page.waitForTimeout(700);
  check('D service accordion closes the previous row', (await page.locator('[data-service-toggle]').first().getAttribute('aria-expanded')) === 'false' && (await page.locator('[data-service-toggle]').nth(1).getAttribute('aria-expanded')) === 'true');
  await page.mouse.move(600, 300);
  // client tile
  await page.locator('.clients-d').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const tile = page.locator('[data-client-tile]').first();
  await tile.click();
  await page.waitForTimeout(300);
  check('D client tile flips to cobalt on tap', await tile.evaluate((el) => el.classList.contains('is-flipped')));
  // process pin
  await page.evaluate(() => {
    const pin = document.querySelector('[data-process-d]');
    window.scrollTo({ top: pin.getBoundingClientRect().top + window.scrollY + (pin.offsetHeight - innerHeight) * 0.55, behavior: 'instant' });
  });
  await page.waitForTimeout(800);
  check('D process stepper activates a giant numeral', await page.evaluate(() => Array.from(document.querySelectorAll('[data-d-panel]')).some((p) => p.classList.contains('is-active'))));
  check('D process ghost numeral matches the active step', (await page.locator('[data-d-ghost]').textContent()) === '03');
  check('D interactions produced no console errors', errors.length === 0, errors.join(' | '));
  await context.close();
}

/* ------------------------------------------------------------------ mobile menu + selector sync */
{
  const { context, page, errors } = await fresh({ width: 390, height: 844 });
  await page.goto(`${BASE}/index-a.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  await page.locator('.nav__burger').click();
  await page.waitForTimeout(400);
  check('Mobile menu opens', await page.locator('.mobile-menu').evaluate((el) => !el.hidden && el.classList.contains('is-open')));
  check('Mobile menu locks page scroll', await page.evaluate(() => document.documentElement.classList.contains('is-locked')));
  check('Mobile menu moves focus into the menu', await page.evaluate(() => !!document.activeElement.closest('.mobile-menu')));
  await page.locator('.mobile-menu__link').first().click();
  await page.waitForTimeout(800);
  check('Mobile menu link closes the menu and navigates', await page.evaluate(() => document.querySelector('.mobile-menu').hidden && !document.documentElement.classList.contains('is-locked')));
  check('Mobile menu navigation moves down the page', await page.evaluate(() => window.scrollY > 100));
  check('Mobile interactions produced no console errors', errors.length === 0, errors.join(' | '));
  await context.close();
}
{
  const { context, page, errors } = await fresh();
  await page.goto(`${BASE}/concept-selector.html`, { waitUntil: 'networkidle' });
  check('Selector loads without a loader', await page.locator('.loader').count() === 0);
  check('Selector has four concept cards', await page.locator('[data-build-card]').count() === 4);
  check('Selector loader toggle defaults to Loader 1', (await page.locator('[data-open-build]').first().getAttribute('href')).includes('?loader=1'));
  await page.locator('label[for="sel-loader-2"]').click();
  await page.waitForTimeout(150);
  check('Selector updates links to Loader 2', (await page.locator('[data-open-build]').first().getAttribute('href')).includes('?loader=2'));
  await page.locator('label[for="sel-loader-0"]').click();
  await page.waitForTimeout(150);
  check('Selector can disable loaders', (await page.locator('[data-open-build]').first().getAttribute('href')).includes('?loader=0'));
  check('Selector robots meta is noindex', (await page.locator('meta[name=robots]').getAttribute('content') || '').includes('noindex'));
  check('Selector preview links open in a new tab', await page.evaluate(() => Array.from(document.querySelectorAll('[data-open-build]')).every((a) => a.target === '_blank' && a.rel.includes('noopener'))));
  check('Selector preview images load', await page.evaluate(async () => {
    const images = Array.from(document.querySelectorAll('.sel-card__preview img'));
    await Promise.all(images.map((img) => img.decode().catch(() => {})));
    return images.length === 4 && images.every((img) => img.naturalWidth > 0);
  }));
  for (const width of [360, 390, 768, 1024, 1920]) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 1000 });
    await page.waitForTimeout(350);
    check(`Selector no horizontal overflow at ${width}px`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  }
  check('Selector produced no console errors', errors.length === 0, errors.join(' | '));
  await page.screenshot({ path: 'assets/_raw/qa-selector-full.png', fullPage: true });
  await context.close();
}

/* ------------------------------------------------------------------ nav sections + scroll-aware switcher */
{
  const { context, page, errors } = await fresh();
  await page.goto(`${BASE}/index-a.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  await page.locator('.nav__link[href="#services"]').click();
  await page.waitForTimeout(1300);
  check('Desktop nav anchor scrolls to its section', await page.evaluate(() => window.location.hash === '#services' && window.scrollY > 400));
  check('Desktop nav highlights the active section', await page.evaluate(() => document.querySelector('.nav__link.is-active')?.getAttribute('href') === '#services'));
  await page.evaluate(() => window.scrollBy({ top: 600, behavior: 'instant' }));
  await page.waitForTimeout(500);
  check('Nav and review pill hide while scrolling down content', await page.evaluate(() => document.querySelector('.nav-wrap').classList.contains('is-hidden') && document.querySelector('.switcher').classList.contains('is-hidden')));
  await page.evaluate(() => window.scrollBy({ top: -200, behavior: 'instant' }));
  await page.waitForTimeout(400);
  check('Review pill returns on upward scroll', await page.evaluate(() => !document.querySelector('.switcher').classList.contains('is-hidden')));
  check('Desktop nav test produced no console errors', errors.length === 0, errors.join(' | '));
  await context.close();
}

/* ------------------------------------------------------------------ review switcher flag */
{
  const { context, page } = await fresh();
  await page.goto(`${BASE}/index-a.html?loader=0`, { waitUntil: 'networkidle' });
  await waitDone(page);
  check('Review switcher is present on builds', await page.locator('.switcher').count() === 1);
  check('Review switcher links to all four builds plus the selector', await page.locator('.switcher a').count() === 5);
  await context.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) {
  console.log('FAILURES:');
  failed.forEach((f) => console.log(' -', f.name));
  process.exitCode = 1;
}
