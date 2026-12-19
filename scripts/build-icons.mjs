import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve('.');
const OUT = path.join(ROOT, 'assets', 'img', 'icons');
fs.mkdirSync(OUT, { recursive: true });
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const defs = (id) => `
  <defs>
    <linearGradient id="${id}-amber" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFD36A"/><stop offset=".48" stop-color="#FF9A3E"/><stop offset="1" stop-color="#FF4F1A"/>
    </linearGradient>
    <linearGradient id="${id}-body" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3B4354"/><stop offset=".48" stop-color="#1B202A"/><stop offset="1" stop-color="#080A0F"/>
    </linearGradient>
    <linearGradient id="${id}-glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5E6B84"/><stop offset=".45" stop-color="#222B3D"/><stop offset="1" stop-color="#05070C"/>
    </linearGradient>
    <linearGradient id="${id}-blue" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#BFE3FF"/><stop offset=".45" stop-color="#5C7CFA"/><stop offset="1" stop-color="#6C4DFF"/>
    </linearGradient>
    <linearGradient id="${id}-metal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F3EFE6"/><stop offset=".4" stop-color="#9DA3B1"/><stop offset="1" stop-color="#3E4452"/>
    </linearGradient>
    <filter id="${id}-shadow" x="-40%" y="-40%" width="180%" height="200%">
      <feDropShadow dx="0" dy="12" stdDeviation="11" flood-color="#05060A" flood-opacity=".34"/>
    </filter>
    <filter id="${id}-glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>`;

const camera = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="3D camera icon">
${defs(id)}
<g filter="url(#${id}-shadow)">
  <rect x="38" y="86" width="180" height="118" rx="28" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".17" stroke-width="1.5"/>
  <path d="M84 92 L95 64 Q99 54 110 54 H146 Q157 54 161 64 L172 92" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".15" stroke-width="1.5"/>
  <rect x="60" y="66" width="28" height="16" rx="6" fill="#202632" stroke="#FFFFFF" stroke-opacity=".18"/>
  <rect x="166" y="98" width="26" height="11" rx="5.5" fill="#10141C"/>
  <circle cx="128" cy="145" r="58" fill="url(#${id}-amber)"/>
  <circle cx="128" cy="145" r="48" fill="url(#${id}-glass)" stroke="#FFFFFF" stroke-opacity=".25" stroke-width="2"/>
  <circle cx="128" cy="145" r="33" fill="url(#${id}-glass)" stroke="#FFB347" stroke-opacity=".6" stroke-width="1.5"/>
  <path d="M101 128 A37 37 0 0 1 148 112" fill="none" stroke="#FFFFFF" stroke-opacity=".64" stroke-width="5" stroke-linecap="round"/>
  <circle cx="145" cy="161" r="8" fill="#FFFFFF" fill-opacity=".26"/>
  <circle cx="193" cy="113" r="7" fill="#FF6A2B"/>
  <rect x="50" y="98" width="21" height="10" rx="5" fill="#FFFFFF" fill-opacity=".12"/>
  <path d="M52 128 C54 112 64 104 78 102" fill="none" stroke="#FFFFFF" stroke-opacity=".34" stroke-width="3" stroke-linecap="round"/>
  <rect x="42" y="180" width="172" height="10" fill="#000000" fill-opacity=".18"/>
</g>
</svg>`;

const lens = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="3D camera lens icon">
${defs(id)}
<g filter="url(#${id}-shadow)" transform="rotate(-18 128 128)">
  <circle cx="128" cy="128" r="94" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".18" stroke-width="2"/>
  <circle cx="128" cy="128" r="82" fill="none" stroke="url(#${id}-amber)" stroke-width="7"/>
  <circle cx="128" cy="128" r="73" fill="url(#${id}-glass)" stroke="#FFFFFF" stroke-opacity=".16" stroke-width="2"/>
  <circle cx="128" cy="128" r="55" fill="none" stroke="#FFFFFF" stroke-opacity=".16" stroke-width="2"/>
  <circle cx="128" cy="128" r="42" fill="url(#${id}-glass)" stroke="#FFB347" stroke-opacity=".45" stroke-width="1.2"/>
  <path d="M88 112 A46 46 0 0 1 142 85" fill="none" stroke="#FFFFFF" stroke-opacity=".68" stroke-width="7" stroke-linecap="round"/>
  <path d="M156 168 A46 46 0 0 1 118 178" fill="none" stroke="#FFC56B" stroke-opacity=".52" stroke-width="4" stroke-linecap="round"/>
  <circle cx="152" cy="152" r="10" fill="#FFFFFF" fill-opacity=".23"/>
  <circle cx="80" cy="142" r="5" fill="#FF9B3D"/>
  <circle cx="176" cy="106" r="4" fill="#FF9B3D"/>
  <g fill="none" stroke="#FFFFFF" stroke-opacity=".12" stroke-width="2">
    <path d="M44 128 H62 M194 128 H212 M128 44 V62 M128 194 V212"/>
  </g>
</g>
</svg>`;

const aperture = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="3D aperture icon">
${defs(id)}
<g filter="url(#${id}-shadow)">
  <circle cx="128" cy="128" r="100" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".16" stroke-width="2"/>
  <circle cx="128" cy="128" r="88" fill="none" stroke="url(#${id}-amber)" stroke-width="5"/>
  <circle cx="128" cy="128" r="73" fill="#0C111B"/>
  <g transform="translate(128 128)" fill="none" stroke-linecap="round">
    <g stroke="url(#${id}-amber)" stroke-width="10" opacity=".88">
      <path d="M-54 -18 L4 48" transform="rotate(0)"/>
      <path d="M-54 -18 L4 48" transform="rotate(60)"/>
      <path d="M-54 -18 L4 48" transform="rotate(120)"/>
      <path d="M-54 -18 L4 48" transform="rotate(180)"/>
      <path d="M-54 -18 L4 48" transform="rotate(240)"/>
      <path d="M-54 -18 L4 48" transform="rotate(300)"/>
    </g>
    <circle cx="0" cy="0" r="25" fill="#090C13" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="2"/>
    <path d="M-18 -12 A22 22 0 0 1 10 -20" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="4"/>
  </g>
  <circle cx="128" cy="128" r="88" fill="none" stroke="#FFFFFF" stroke-opacity=".07" stroke-width="1"/>
</g>
</svg>`;

const clapper = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="3D clapperboard icon">
${defs(id)}
<g filter="url(#${id}-shadow)">
  <g transform="rotate(-5 128 128)">
    <rect x="36" y="112" width="184" height="98" rx="18" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".16" stroke-width="2"/>
    <rect x="36" y="112" width="184" height="22" rx="10" fill="#FFFFFF" fill-opacity=".07"/>
    <rect x="58" y="128" width="7" height="68" rx="3.5" fill="#FF6A2B"/>
    <g stroke="#FFFFFF" stroke-opacity=".3" stroke-width="3" stroke-linecap="round">
      <path d="M84 148 H190 M84 167 H166 M84 186 H180"/>
    </g>
    <rect x="36" y="84" width="184" height="29" rx="10" fill="url(#${id}-glass)" stroke="#FFFFFF" stroke-opacity=".17" stroke-width="2"/>
    <g fill="#F5F1E8" opacity=".85">
      <path d="M62 88 L83 88 L71 108 L50 108 Z"/><path d="M112 88 L133 88 L121 108 L100 108 Z"/><path d="M162 88 L183 88 L171 108 L150 108 Z"/>
    </g>
    <g transform="rotate(-17 61 103)">
      <rect x="35" y="73" width="185" height="27" rx="10" fill="url(#${id}-glass)" stroke="#FFFFFF" stroke-opacity=".2" stroke-width="2"/>
      <g fill="#F5F1E8" opacity=".92">
        <path d="M60 78 L81 78 L69 96 L48 96 Z"/><path d="M110 78 L131 78 L119 96 L98 96 Z"/><path d="M160 78 L181 78 L169 96 L148 96 Z"/>
      </g>
    </g>
    <circle cx="47" cy="97" r="7" fill="url(#${id}-amber)" stroke="#FFFFFF" stroke-opacity=".4" stroke-width="1.5"/>
  </g>
</g>
</svg>`;

const pen = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="3D pen tool icon">
${defs(id)}
<g filter="url(#${id}-shadow)">
  <g fill="none" stroke="url(#${id}-amber)" stroke-opacity=".55" stroke-width="2.5">
    <path d="M32 190 C74 190 92 110 132 92 C170 76 202 106 226 74"/>
    <path d="M32 190 L132 92" stroke-dasharray="2 8" stroke-opacity=".35"/>
  </g>
  <g fill="#FFF2D6" stroke="#FF9B3D" stroke-width="1.5">
    <circle cx="32" cy="190" r="7"/><circle cx="132" cy="92" r="7"/><circle cx="226" cy="74" r="7"/>
    <path d="M132 72 V52 H166" fill="none" stroke-opacity=".45"/>
    <rect x="160" y="47" width="12" height="12" rx="3" fill="url(#${id}-amber)" stroke="none"/>
  </g>
  <g transform="rotate(32 128 128)">
    <path d="M128 42 C151 70 168 99 168 128 C168 158 148 184 128 206 C108 184 88 158 88 128 C88 99 105 70 128 42 Z" fill="url(#${id}-amber)" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="2"/>
    <path d="M128 50 C147 76 160 101 160 128 C160 152 144 174 128 192 C121 174 117 158 118 144 C119 127 123 116 128 50 Z" fill="#FFFFFF" fill-opacity=".18"/>
    <path d="M128 150 V194" stroke="#491B06" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/>
    <circle cx="128" cy="142" r="7" fill="#6B2809" fill-opacity=".8" stroke="#FFD58A" stroke-opacity=".65" stroke-width="1.5"/>
    <path d="M102 128 C104 110 112 92 121 79" fill="none" stroke="#FFE6B2" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
  </g>
</g>
</svg>`;

const play = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="3D play button icon">
${defs(id)}
<g filter="url(#${id}-shadow)">
  <rect x="62" y="58" width="136" height="150" rx="37" fill="#121722" stroke="#FFFFFF" stroke-opacity=".15" stroke-width="2" transform="rotate(8 130 132)"/>
  <rect x="52" y="49" width="136" height="150" rx="37" fill="url(#${id}-amber)" stroke="#FFFFFF" stroke-opacity=".34" stroke-width="2"/>
  <rect x="60" y="57" width="120" height="134" rx="30" fill="none" stroke="#FFFFFF" stroke-opacity=".23" stroke-width="2"/>
  <path d="M74 72 C88 58 130 55 158 61 C174 64 183 74 185 86 C167 73 141 68 111 71 C93 73 82 80 74 72 Z" fill="#FFFFFF" fill-opacity=".26"/>
  <path d="M104 91 C104 85 111 81 116 85 L171 116 C177 119 177 128 171 131 L116 162 C111 165 104 162 104 156 Z" fill="#FFF9ED" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="1.5"/>
  <path d="M108 97 L108 151" stroke="#D5C6A9" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>
</g>
</svg>`;

const megaphone = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="3D megaphone icon">
${defs(id)}
<g filter="url(#${id}-shadow)">
  <g transform="rotate(-10 128 128)">
    <rect x="78" y="142" width="42" height="70" rx="17" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".16" stroke-width="2" transform="rotate(8 99 177)"/>
    <path d="M62 110 L178 76 Q201 70 201 94 V174 Q201 198 178 192 L62 158 C50 154 50 114 62 110 Z" fill="url(#${id}-amber)" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="2"/>
    <path d="M62 110 L178 76 Q201 70 201 94 V118 Q150 107 62 124 Z" fill="#FFFFFF" fill-opacity=".18"/>
    <ellipse cx="193" cy="134" rx="21" ry="59" fill="url(#${id}-glass)" stroke="#FFFFFF" stroke-opacity=".2" stroke-width="2"/>
    <ellipse cx="193" cy="134" rx="13" ry="42" fill="url(#${id}-amber)" opacity=".8"/>
    <rect x="44" y="115" width="32" height="40" rx="14" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".16" stroke-width="2"/>
    <g fill="none" stroke="url(#${id}-amber)" stroke-width="3.5" stroke-linecap="round">
      <path d="M221 103 Q232 134 221 165" opacity=".8"/><path d="M235 91 Q251 134 235 177" opacity=".45"/>
    </g>
  </g>
</g>
</svg>`;

const monitor = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="3D display icon">
${defs(id)}
<g filter="url(#${id}-shadow)">
  <path d="M92 220 H164 L156 188 H100 Z" fill="url(#${id}-metal)" stroke="#FFFFFF" stroke-opacity=".2"/>
  <rect x="78" y="207" width="100" height="17" rx="8.5" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".14"/>
  <rect x="28" y="44" width="200" height="146" rx="22" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".18" stroke-width="2"/>
  <rect x="39" y="55" width="178" height="116" rx="13" fill="url(#${id}-blue)" opacity=".95"/>
  <rect x="39" y="55" width="178" height="116" rx="13" fill="#0B1220" opacity=".72"/>
  <rect x="39" y="55" width="178" height="24" rx="13" fill="#FFFFFF" fill-opacity=".11"/>
  <circle cx="56" cy="67" r="4" fill="#FF6A2B"/><circle cx="70" cy="67" r="4" fill="#FFD36A"/><circle cx="84" cy="67" r="4" fill="#BFE3FF" fill-opacity=".8"/>
  <g fill="url(#${id}-amber)">
    <rect x="58" y="94" width="67" height="10" rx="5"/><rect x="58" y="112" width="96" height="8" rx="4" opacity=".5"/><rect x="58" y="128" width="77" height="8" rx="4" opacity=".3"/>
  </g>
  <rect x="150" y="94" width="48" height="53" rx="10" fill="#FFFFFF" fill-opacity=".12" stroke="#FFFFFF" stroke-opacity=".18"/>
  <path d="M162 134 L174 116 L184 127 L191 118" fill="none" stroke="#FFD36A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M48 66 C62 53 119 50 172 54" fill="none" stroke="#FFFFFF" stroke-opacity=".27" stroke-width="3" stroke-linecap="round"/>
</g>
</svg>`;

const phone = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="3D mobile content icon">
${defs(id)}
<g filter="url(#${id}-shadow)">
  <rect x="78" y="29" width="104" height="195" rx="29" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".18" stroke-width="2"/>
  <rect x="88" y="43" width="84" height="158" rx="20" fill="url(#${id}-blue)" opacity=".95"/>
  <rect x="88" y="43" width="84" height="158" rx="20" fill="#0B1220" opacity=".38"/>
  <rect x="113" y="37" width="34" height="10" rx="5" fill="#0B0D12"/>
  <rect x="101" y="65" width="58" height="66" rx="11" fill="#FFFFFF" fill-opacity=".15" stroke="#FFFFFF" stroke-opacity=".26"/>
  <circle cx="119" cy="86" r="8" fill="#FFD36A"/><path d="M102 117 L122 99 L138 114 L149 103 L160 118 V130 H102 Z" fill="#FF9B3D"/>
  <rect x="101" y="147" width="47" height="8" rx="4" fill="#FFFFFF" fill-opacity=".65"/>
  <rect x="101" y="162" width="32" height="7" rx="3.5" fill="#FFFFFF" fill-opacity=".35"/>
  <g transform="translate(176 60)">
    <circle cx="0" cy="0" r="29" fill="url(#${id}-glass)" stroke="#FFFFFF" stroke-opacity=".22"/>
    <path d="M0 14 C-23 0 -19 -20 -8 -20 C-3 -20 0 -16 0 -12 C0 -16 3 -20 8 -20 C19 -20 23 0 0 14 Z" fill="#FF6A2B" stroke="#FFFFFF" stroke-opacity=".4"/>
  </g>
  <circle cx="200" cy="163" r="20" fill="url(#${id}-amber)" stroke="#FFFFFF" stroke-opacity=".25"/>
  <path d="M191 163 H209 M200 154 V172" stroke="#241006" stroke-width="4" stroke-linecap="round" opacity=".7"/>
</g>
</svg>`;

const softbox = (id) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img" aria-label="3D studio softbox icon">
${defs(id)}
<g filter="url(#${id}-shadow)">
  <rect x="80" y="181" width="96" height="15" rx="7.5" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".15"/>
  <path d="M128 170 V212" stroke="url(#${id}-metal)" stroke-width="8" stroke-linecap="round"/>
  <g transform="rotate(-8 128 104)">
    <rect x="42" y="34" width="172" height="140" rx="20" fill="url(#${id}-body)" stroke="#FFFFFF" stroke-opacity=".2" stroke-width="2"/>
    <rect x="53" y="45" width="150" height="118" rx="13" fill="url(#${id}-amber)" opacity=".35"/>
    <rect x="57" y="49" width="142" height="110" rx="11" fill="#FFF4D9" fill-opacity=".95"/>
    <rect x="57" y="49" width="142" height="110" rx="11" fill="url(#${id}-amber)" opacity=".25"/>
    <g stroke="#3A240A" stroke-opacity=".25" stroke-width="2">
      <path d="M90 50 V159 M126 50 V159 M162 50 V159 M58 85 H198 M58 122 H198"/>
    </g>
    <ellipse cx="128" cy="104" rx="58" ry="42" fill="#FFFFFF" fill-opacity=".35" filter="url(#${id}-glow)"/>
    <path d="M64 62 C84 48 151 45 191 52" fill="none" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
  </g>
<g fill="none" stroke="url(#${id}-amber)" stroke-width="3" stroke-linecap="round" opacity=".55">
    <path d="M40 48 Q28 102 40 156"/><path d="M27 38 Q11 102 27 166"/>
  </g>
</g>
</svg>`;

const icons = [
  ['camera', camera],
  ['lens', lens],
  ['aperture', aperture],
  ['clapperboard', clapper],
  ['pen-tool', pen],
  ['play', play],
  ['megaphone', megaphone],
  ['monitor', monitor],
  ['phone', phone],
  ['softbox', softbox],
];

for (const [name, fn] of icons) {
  fs.writeFileSync(path.join(OUT, `${name}.svg`), fn(name.replace(/-/g, '')));
  console.log('svg', name);
}

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 256, height: 256 }, deviceScaleFactor: 2 });
for (const [name, fn] of icons) {
  const svg = fn(name.replace(/-/g, ''));
  await page.setContent(`<!doctype html><html><head><style>html,body{margin:0;background:transparent}svg{display:block;width:256px;height:256px}</style></head><body>${svg}</body></html>`);
  await page.locator('svg').screenshot({ path: path.join(OUT, `${name}.png`), omitBackground: true });
  console.log('png', name);
}
await browser.close();
console.log('Icons built.');
