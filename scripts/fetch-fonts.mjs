import fs from 'node:fs';
import path from 'node:path';

const cssPath = path.resolve('assets/_raw/fonts.css');
const outDir = path.resolve('assets/fonts');
fs.mkdirSync(outDir, { recursive: true });
const css = fs.readFileSync(cssPath, 'utf8');

const blocks = css.split('/*').map(s => s.trim()).filter(Boolean);
const local = [];
let i = 0;
for (const raw of blocks) {
  const commentEnd = raw.indexOf('*/');
  const rangeLabel = (commentEnd >= 0 ? raw.slice(0, commentEnd) : '').trim();
  const body = commentEnd >= 0 ? raw.slice(commentEnd + 2) : raw;
  if (!/^latin$/.test(rangeLabel)) continue;
  const family = (body.match(/font-family:\s*'([^']+)'/) || [])[1];
  const style = (body.match(/font-style:\s*([^;]+);/) || [])[1] || 'normal';
  const weight = (body.match(/font-weight:\s*([^;]+);/) || [])[1] || '400';
  const url = (body.match(/url\((https:[^)]+\.woff2)\)/) || [])[1];
  if (!family || !url) continue;
  const wTag = weight.replace(/\s+/g, '').replace(/\.\./g, '-');
  const file = `${family.toLowerCase().replace(/\s+/g, '-')}-${style}-${wTag}.woff2`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`font fetch failed: ${family} ${style} ${weight} (${res.status})`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(path.join(outDir, file), buf);
  local.push({ family, style, weight, file, bytes: buf.length });
  console.log('font', family, style, weight, `${(buf.length / 1024).toFixed(1)} KB`, '->', file);
  i++;
}

const faceCss = local.map(f => `@font-face {
  font-family: '${f.family}';
  font-style: ${f.style};
  font-weight: ${f.weight};
  font-display: swap;
  src: url('../fonts/${f.file}') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}`).join('\n\n');

fs.writeFileSync(path.resolve('assets/css/fonts.css'), `${faceCss}\n`);
fs.writeFileSync(path.resolve('assets/_raw/fonts-manifest.json'), JSON.stringify(local, null, 2));
console.log(`\nWrote ${local.length} faces to assets/css/fonts.css`);
