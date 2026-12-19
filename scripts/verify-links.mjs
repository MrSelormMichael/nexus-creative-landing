// Repository hygiene: verify every local page link, asset reference, CSS URL
// and image base path with exact filename casing. This catches problems that
// work on Windows but fail on GitHub Pages' case-sensitive Linux filesystem.
// Run: node scripts/verify-links.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const checked = new Set();

function exactExists(absolutePath) {
  const relative = path.relative(ROOT, absolutePath);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return false;
  let current = ROOT;
  for (const segment of relative.split(path.sep)) {
    if (!segment) continue;
    if (!fs.existsSync(current)) return false;
    const names = fs.readdirSync(current);
    if (!names.includes(segment)) return false;
    current = path.join(current, segment);
  }
  return fs.existsSync(current);
}

function decode(value) {
  return value.replace(/&amp;/g, '&').trim();
}

function checkReference(sourceFile, rawRef, kind) {
  const ref = rawRef.trim();
  if (!ref) return;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)) return;
  const withoutQuery = ref.split(/[?#]/)[0];
  if (!withoutQuery) return;
  let decoded;
  try { decoded = decodeURIComponent(withoutQuery); } catch { decoded = withoutQuery; }
  const target = path.resolve(path.dirname(sourceFile), decoded);
  const key = `${sourceFile} -> ${rawRef}`;
  if (checked.has(key)) return;
  checked.add(key);
  if (!exactExists(target)) {
    failures.push(`${path.relative(ROOT, sourceFile)}: missing ${kind} ${rawRef}`);
  }
}

function checkRootReference(sourceFile, rawRef, kind) {
  const ref = rawRef.trim();
  if (!ref) return;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)) return;
  const withoutQuery = ref.split(/[?#]/)[0];
  if (!withoutQuery) return;
  let decoded;
  try { decoded = decodeURIComponent(withoutQuery); } catch { decoded = withoutQuery; }
  const target = path.resolve(ROOT, decoded);
  const key = `${sourceFile} -> ${rawRef}`;
  if (checked.has(key)) return;
  checked.add(key);
  if (!exactExists(target)) {
    failures.push(`${path.relative(ROOT, sourceFile)}: missing ${kind} ${rawRef}`);
  }
}

function extractIds(text) {
  const ids = new Set();
  for (const match of text.matchAll(/\bid="([^"]+)"/g)) ids.add(match[1]);
  for (const match of text.matchAll(/\bid='([^']+)'/g)) ids.add(match[1]);
  return ids;
}

function auditHtml(file) {
  const text = fs.readFileSync(file, 'utf8');
  const ids = extractIds(text);
  const attrPattern = /\b(?:href|src|poster|data-src)="([^"]*)"/g;
  for (const match of text.matchAll(attrPattern)) {
    const raw = decode(match[1]);
    // Only inspect attribute values, not prose that happens to contain a URL.
    if (raw.startsWith('#')) {
      if (raw.length > 1 && !ids.has(raw.slice(1))) {
        failures.push(`${path.relative(ROOT, file)}: missing anchor ${raw}`);
      }
      continue;
    }
    if (!/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) {
      const [pathPart, hash] = raw.split('#');
      if (pathPart) {
        const target = path.resolve(path.dirname(file), decodeURIComponent(pathPart.split('?')[0]));
        checkReference(file, pathPart, 'reference');
        if (hash && target.endsWith('.html') && exactExists(target)) {
          if (!extractIds(fs.readFileSync(target, 'utf8')).has(hash)) {
            failures.push(`${path.relative(ROOT, file)}: missing anchor ${raw}`);
          }
        }
      }
    }
  }
  // data-hero-base stores an extensionless image key; both crops must exist.
  for (const match of text.matchAll(/\bdata-hero-base="([^"]+)"/g)) {
    const base = decode(match[1]);
    for (const ext of ['.webp', '.jpg']) {
      const key = `${path.relative(ROOT, file)} -> hero-base ${base}${ext}`;
      if (checked.has(key)) continue;
      checked.add(key);
      const target = path.resolve(path.dirname(file), 'assets', 'img', `${base}${ext}`);
      if (!exactExists(target)) failures.push(`${path.relative(ROOT, file)}: missing hero image ${base}${ext}`);
    }
  }
  // srcset is a comma-separated list of candidates.
  for (const match of text.matchAll(/\bsrcset="([^"]+)"/g)) {
    for (const candidate of match[1].split(',')) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url) checkReference(file, url, 'srcset');
    }
  }
  // Root-page meta refresh target.
  for (const match of text.matchAll(/<meta\b[^>]*http-equiv="refresh"[^>]*content="[^"]*url=([^";]+)/gi)) {
    checkReference(file, decode(match[1]), 'meta-refresh');
  }
  // <source> / link rel=preload URLs in CSS url() inline style.
  for (const match of text.matchAll(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/g)) {
    checkReference(file, match[2], 'inline CSS URL');
  }
}

function auditCss(file) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/g)) {
    checkReference(file, match[2], 'CSS URL');
  }
}

function auditJs(file) {
  const text = fs.readFileSync(file, 'utf8');
  // Only literal "assets/..." strings; runtime-derived paths are covered by
  // the browser QA suite, which loads and exercises every build.
  for (const match of text.matchAll(/["'`]((?:assets)\/[^"'`$?]+)["'`]/g)) {
    checkRootReference(file, match[1], 'JS asset');
  }
}

for (const entry of fs.readdirSync(ROOT)) {
  if (!entry.endsWith('.html')) continue;
  auditHtml(path.join(ROOT, entry));
}
for (const dir of ['assets/css', 'assets/js']) {
  const absolute = path.join(ROOT, dir);
  for (const entry of fs.readdirSync(absolute)) {
    if (entry.endsWith('.css')) auditCss(path.join(absolute, entry));
    if (entry.endsWith('.js')) auditJs(path.join(absolute, entry));
  }
}

// Image base paths use extensionless keys in content.js; check both crops.
const contentFile = path.join(ROOT, 'assets/js/content.js');
const contentText = fs.readFileSync(contentFile, 'utf8');
for (const match of contentText.matchAll(/["'](hero|work|services|why|loader)\/([a-z0-9-]+)["']/g)) {
  const base = `${match[1]}/${match[2]}`;
  for (const ext of ['.webp', '.jpg']) {
    const target = path.join(ROOT, 'assets', 'img', `${base}${ext}`);
    const key = `content.js -> ${base}${ext}`;
    if (checked.has(key)) continue;
    checked.add(key);
    if (!exactExists(target)) failures.push(`assets/js/content.js: missing image ${base}${ext}`);
  }
}

console.log(`Checked ${checked.size} local references across HTML, CSS and JS.`);
if (failures.length) {
  console.error(`Missing or mis-cased references: ${failures.length}`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log('All local references resolve with exact filename casing.');
}
