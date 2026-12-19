import fs from 'node:fs';
import path from 'node:path';

const rawDir = path.resolve('assets/_raw');
fs.mkdirSync(rawDir, { recursive: true });

// Source photography is downloaded at a master size, then art-directed and
// cropped by scripts/process-images.py into the named asset folders.
const sources = [
  { key: 'px-12366700', host: 'pexels', id: 12366700, width: 2200 },
  { key: 'px-17112938', host: 'pexels', id: 17112938, width: 2200 },
  { key: 'px-6322363', host: 'pexels', id: 6322363, width: 2200 },
  { key: 'px-30635723', host: 'pexels', id: 30635723, width: 1800 },
  { key: 'px-36519146', host: 'pexels', id: 36519146, width: 2200 },
  { key: 'px-16754490', host: 'pexels', id: 16754490, width: 2200 },
  { key: 'px-23483692', host: 'pexels', id: 23483692, width: 1800 },
  { key: 'px-6592729', host: 'pexels', id: 6592729, width: 2200 },
  { key: 'px-30677710', host: 'pexels', id: 30677710, width: 2200 },
  { key: 'px-30677589', host: 'pexels', id: 30677589, width: 2200 },
  { key: 'px-30688588', host: 'pexels', id: 30688588, width: 2200 },
  { key: 'px-34104580', host: 'pexels', id: 34104580, width: 2200 },
  { key: 'px-37084132', host: 'pexels', id: 37084132, width: 1800 },
  { key: 'px-4011741', host: 'pexels', id: 4011741, width: 2200 },
  { key: 'px-39549081', host: 'pexels', id: 39549081, width: 1800 },
  { key: 'px-7621352', host: 'pexels', id: 7621352, width: 1800 },
  { key: 'px-30228213', host: 'pexels', id: 30228213, width: 1800 },
  { key: 'px-39836723', host: 'pexels', id: 39836723, width: 2200 },
  { key: 'px-832811', host: 'pexels', id: 832811, width: 2200 },
  { key: 'px-38010875', host: 'pexels', id: 38010875, width: 1800 },
  { key: 'px-39159874', host: 'pexels', id: 39159874, width: 2200 },
  { key: 'px-32803403', host: 'pexels', id: 32803403, width: 2200 },
  { key: 'px-36482483', host: 'pexels', id: 36482483, width: 2200 },
  { key: 'px-32477661', host: 'pexels', id: 32477661, width: 2200 },
  { key: 'px-17561663', host: 'pexels', id: 17561663, width: 1800 },
  { key: 'px-39310576', host: 'pexels', id: 39310576, width: 2200 },
  { key: 'u-PqG32DYCTM8', host: 'unsplash', id: 'PqG32DYCTM8', width: 1800 },
  { key: 'u-cKO1o2969ag', host: 'unsplash', id: 'cKO1o2969ag', width: 1800 },
  { key: 'u-YsJUxCIW14U', host: 'unsplash', id: 'YsJUxCIW14U', width: 1800 },
  { key: 'u-lCqrmNYXpPw', host: 'unsplash', id: 'lCqrmNYXpPw', width: 1800 },
];

async function download(src) {
  const file = path.join(rawDir, `${src.key}.jpg`);
  if (fs.existsSync(file) && fs.statSync(file).size > 20000) {
    console.log(`skip ${src.key} (cached)`);
    return;
  }
  const url = src.host === 'pexels'
    ? `https://images.pexels.com/photos/${src.id}/pexels-photo-${src.id}.jpeg?auto=compress&cs=tinysrgb&w=${src.width}`
    : `https://unsplash.com/photos/${src.id}/download?force=true&w=${src.width}`;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { redirect: 'follow' });
      const type = res.headers.get('content-type') || '';
      if (!res.ok || !type.startsWith('image/')) {
        throw new Error(`HTTP ${res.status} (${type})`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 15000) throw new Error(`tiny file (${buf.length} bytes)`);
      fs.writeFileSync(file, buf);
      console.log(`ok   ${src.key} (${(buf.length / 1024).toFixed(0)} KB)`);
      return;
    } catch (err) {
      console.log(`retry ${src.key} (${attempt}/3): ${err.message}`);
      await new Promise(r => setTimeout(r, 1200 * attempt));
    }
  }
  console.log(`FAIL ${src.key}`);
}

for (const src of sources) await download(src);
