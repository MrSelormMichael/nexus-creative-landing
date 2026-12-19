// Generates the four static index pages, the internal concept selector and
// assets/js/content.js from one shared content source.
// Run: node scripts/build-pages.mjs

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as content from './content.mjs';
import { createHelpers, esc } from './lib/html.mjs';

const ROOT = path.resolve('.');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/_raw/image-manifest.json'), 'utf8'));

const PAGE_ASSETS = {
  a: {
    themeColor: '#F6F3EE',
    fonts: ['manrope-normal-200800.woff2', 'instrument-serif-italic-400.woff2'],
    preload: 'hero/accordion-photography'
  },
  b: {
    themeColor: '#0B0C10',
    fonts: ['syne-normal-400800.woff2', 'dm-sans-normal-1001000.woff2'],
    preload: 'hero/slide-showreel'
  },
  c: {
    themeColor: '#F7F7FB',
    fonts: ['plus-jakarta-sans-normal-200800.woff2', 'instrument-serif-italic-400.woff2'],
    preload: 'hero/cover-01'
  },
  d: {
    themeColor: '#EEEBE5',
    fonts: ['anton-normal-400.woff2', 'dm-sans-normal-1001000.woff2'],
    preload: 'hero/reel-01'
  }
};

// Lower-case shape consumed by templates, shared.js and the page scripts.
const runtimeContent = {
  brand: content.BRAND,
  labels: content.LABELS,
  hero: content.HERO,
  intro: content.INTRO,
  about: content.ABOUT,
  services: content.SERVICES,
  work: content.WORK,
  clients: content.CLIENTS,
  process: content.PROCESS,
  why: content.WHY,
  contact: content.CONTACT,
  coverflow: content.COVERFLOW,
  reel: content.REEL,
  loaderImages: content.LOADER_IMAGES,
  loaderHero: content.LOADER_HERO,
  builds: content.BUILD_META
};
const h = createHelpers(runtimeContent, manifest);

const OG_IMAGE = 'https://nexuscreative.africa/assets/img/og/og-image.jpg';
const THEME_COLORS = { a: '#F6F3EE', b: '#0B0C10', c: '#F7F7FB', d: '#EEEBE5', selector: '#F3F1EC' };

function buildDocument({ key, mod, meta, bodyAttrs = '', extraHead = '', scripts = [] }) {
  const assets = PAGE_ASSETS[key] || { fonts: [], preload: '' };
  const loader1Theme = content.BUILD_META[key]?.loader1Theme || 'dark';
  const loader2Theme = content.BUILD_META[key]?.loader2Theme || 'dark';
  const defaultLoader = content.BUILD_META[key]?.defaultLoader || 0;
  const fontPreloads = assets.fonts.map((font) => `<link rel="preload" href="assets/fonts/${font}" as="font" type="font/woff2" crossorigin>`).join('\n  ');
  const imagePreload = assets.preload
    ? `<link rel="preload" as="image" href="assets/img/${assets.preload}.webp" type="image/webp" fetchpriority="high">`
    : '';
  const css = ['fonts.css', 'tokens.css', 'base.css', 'loader.css', ...(mod.meta.css || [])];
  const cssLinks = css.map((file) => `<link rel="stylesheet" href="assets/css/${file}">`).join('\n  ');
  const scriptTags = scripts.length
    ? scripts
    : [`assets/js/content.js`, `assets/js/shared.js`, `assets/js/${mod.meta.script}`];
  const scriptsHtml = scriptTags.map((src) => `<script src="${src}" defer></script>`).join('\n  ');
  const buildAttrs = key === 'selector'
    ? ` data-build="${key}"`
    : ` data-build="${key}" data-loader-default="${defaultLoader}" data-loader1-theme="${loader1Theme}" data-loader2-theme="${loader2Theme}"`;

  return `<!doctype html>
<html lang="en"${buildAttrs}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(meta.title)}</title>
  <meta name="description" content="${esc(meta.description)}">
  <meta name="theme-color" content="${THEME_COLORS[key] || '#111111'}">
  <meta name="color-scheme" content="${key === 'b' || key === 'd' ? 'light dark' : 'light'}">
  <link rel="icon" href="assets/img/logos/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="assets/img/logos/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="assets/img/logos/apple-touch-icon.png">
  ${fontPreloads}
  ${imagePreload}
  ${cssLinks}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Nexus Creative Agency">
  <meta property="og:title" content="${esc(meta.title)}">
  <meta property="og:description" content="${esc(meta.description)}">
  <meta property="og:image" content="${OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(meta.title)}">
  <meta name="twitter:description" content="${esc(meta.description)}">
  <meta name="twitter:image" content="${OG_IMAGE}">
  ${extraHead}
  <script src="assets/js/config.js"></script>
  <script src="assets/js/loader.js"></script>
</head>
<body class="page ${mod.meta.pageClass || ''}"${bodyAttrs}>
${mod.render({ c: runtimeContent, h })}
  ${scriptsHtml}
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// content.js
// ---------------------------------------------------------------------------
fs.writeFileSync(
  path.join(ROOT, 'assets/js/content.js'),
  `/* Generated from scripts/content.mjs — do not edit by hand. */\nwindow.NEXUS_CONTENT = ${JSON.stringify(runtimeContent, null, 2)};\n`
);
console.log('wrote assets/js/content.js');

// ---------------------------------------------------------------------------
// Build pages
// ---------------------------------------------------------------------------
const pageFiles = [
  ['a', './pages/a.mjs', 'index-a.html'],
  ['b', './pages/b.mjs', 'index-b.html'],
  ['c', './pages/c.mjs', 'index-c.html'],
  ['d', './pages/d.mjs', 'index-d.html'],
  ['selector', './pages/selector.mjs', 'concept-selector.html']
];

for (const [key, modulePath, outFile] of pageFiles) {
  const fullPath = path.join(ROOT, 'scripts', modulePath.replace('./', ''));
  if (!fs.existsSync(fullPath)) {
    console.log(`skip ${outFile} (no template yet)`);
    continue;
  }
  const mod = await import(pathToFileURL(fullPath).href + `?t=${Date.now()}`);
  const meta = mod.meta;
  const scripts = key === 'selector'
    ? ['assets/js/selector.js']
    : undefined;
  const extraHead = mod.extraHead || '';
  const html = key === 'selector'
    ? buildDocument({ key, mod, meta, scripts, extraHead })
    : buildDocument({ key, mod, meta, extraHead });
  fs.writeFileSync(path.join(ROOT, outFile), html);
  console.log(`wrote ${outFile} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
}
