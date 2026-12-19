import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve('.');
const OUT = path.join(ROOT, 'assets', 'img', 'logos');
fs.mkdirSync(OUT, { recursive: true });
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const fontB64 = fs.readFileSync(path.join(ROOT, 'assets/fonts/manrope-normal-200800.woff2')).toString('base64');

function mark({ light = false, accent = '#FF5A1F', includeBg = false } = {}) {
  const fg = light ? '#F2F2F0' : '#111111';
  return `
  <g fill="none" stroke="${fg}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M16 48 V16 L48 48 V16"/>
    <path d="M32 32 L16 16 M32 32 L48 48" stroke-width="1.15" opacity=".38"/>
  </g>
  <g fill="${fg}">
    <circle cx="16" cy="48" r="4.1"/><circle cx="16" cy="16" r="4.1"/>
    <circle cx="48" cy="48" r="4.1"/><circle cx="48" cy="16" r="4.1"/>
  </g>
  <circle cx="32" cy="32" r="3.6" fill="${accent}"/>
  `;
}

function markSvg({ light = false, accent = '#FF5A1F' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Nexus Creative Agency connected-nodes mark">
  <title>Nexus Creative Agency mark</title>
  ${mark({ light, accent })}
</svg>
`;
}

function logoSvg({ light = false, accent = '#FF7A18', withFont = true } = {}) {
  const fg = light ? '#F2F2F0' : '#111111';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 96" width="430" height="96" role="img" aria-label="Nexus Creative Agency">
  <title>Nexus Creative Agency</title>
  ${withFont ? `<style>@font-face{font-family:'Manrope';src:url(data:font/woff2;base64,${fontB64}) format('woff2');font-weight:200 800;font-style:normal}</style>` : ''}
  <g transform="translate(4 16)">${mark({ light, accent })}</g>
  <text x="84" y="52" font-family="'Manrope', Arial, sans-serif" font-weight="800" font-size="43" letter-spacing="5.4" fill="${fg}">NEXUS</text>
  <text x="86" y="72" font-family="'Manrope', Arial, sans-serif" font-weight="600" font-size="7.8" letter-spacing="3.55" fill="${fg}" opacity=".58">CREATIVE AGENCY</text>
</svg>
`;
}

function faviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Nexus Creative Agency">
  <rect width="64" height="64" rx="16" fill="#111111"/>
  <g transform="translate(8 8) scale(.75)">
    ${mark({ light: true, accent: '#FF7A18' })}
  </g>
</svg>
`;
}

fs.writeFileSync(path.join(OUT, 'nexus-mark-dark.svg'), markSvg());
fs.writeFileSync(path.join(OUT, 'nexus-mark-light.svg'), markSvg({ light: true }));
fs.writeFileSync(path.join(OUT, 'nexus-mark.svg'), markSvg());
fs.writeFileSync(path.join(OUT, 'nexus-logo-dark.svg'), logoSvg());
fs.writeFileSync(path.join(OUT, 'nexus-logo-light.svg'), logoSvg({ light: true }));
fs.writeFileSync(path.join(OUT, 'favicon.svg'), faviconSvg());

// Raster previews / OG usages via the real browser so the embedded wordmark font is honoured.
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
async function rasterize(svg, outfile, width, height, scale = 2) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  await page.setContent(`<!doctype html><html><head><style>html,body{margin:0;background:transparent}svg{display:block;width:${width}px;height:${height}px}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('svg').screenshot({ path: outfile, omitBackground: true });
  await page.close();
  console.log('png', path.relative(ROOT, outfile));
}

for (const light of [false, true]) {
  const suffix = light ? 'light' : 'dark';
  await rasterize(logoSvg({ light, accent: light ? '#FF7A18' : '#FF5A1F' }), path.join(OUT, `nexus-logo-${suffix}.png`), 430, 96, 3);
}
await rasterize(faviconSvg(), path.join(OUT, 'favicon-192.png'), 192, 192, 1);
await rasterize(faviconSvg(), path.join(OUT, 'apple-touch-icon.png'), 180, 180, 1);
await rasterize(faviconSvg(), path.join(OUT, 'favicon-32.png'), 32, 32, 1);

await browser.close();
console.log('Logo system built.');
