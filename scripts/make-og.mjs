// Draws the link-preview images (src/meta.ts): one 1200x630 PNG per page in public/og/, plus home.png.
// Desktop teal, the title in W95FA, the page's icon and the site name small at the top.
// Uses headless Chrome or Edge (set CHROME to its path if it is not found). Run `npm run og` after a title changes.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITE_NAME } from '../src/meta.ts';
import { PAGES } from '../src/pages.ts';

const W = 1200;
const H = 630;
const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'public', 'og');

function browser() {
  const candidates = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ];
  const found = candidates.find((c) => c && existsSync(c));
  if (!found) throw new Error('No Chrome or Edge found: set CHROME to its path.');
  return found;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const asset = (p) => pathToFileURL(join(root, 'public', p)).href;

/** `corner`: the page's icon and the site name, top left. Left out on the home card, whose title is the site name. */
function cardHtml(title, icon) {
  const corner = icon
    ? `<div class="corner"><img src="${asset(icon)}" alt="" /><span>${esc(SITE_NAME)}</span></div>`
    : '';
  return `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: W95FA; src: url('${asset('fonts/w95fa.woff2')}') format('woff2'); }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: #387f81; }
body { box-sizing: border-box; padding: 80px; display: flex; flex-direction: column; justify-content: space-between;
  font-family: W95FA, sans-serif; color: #fff; }
.corner { display: flex; align-items: center; gap: 20px; font-size: 36px; }
.corner img { width: 64px; height: 64px; image-rendering: pixelated; }
h1 { margin: 0; font-size: 80px; line-height: 1.15; font-weight: normal; max-height: calc(80px * 1.15 * 3);
  overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
</style><body>${corner || '<div></div>'}<h1>${esc(title)}</h1></body>`;
}

/** Width and height from the PNG header. */
function pngSize(file) {
  const b = readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

const cards = [{ name: 'home', title: SITE_NAME }, ...PAGES.map((p) => ({ name: p.id.toLowerCase(), title: p.title, icon: p.icon }))];
const chrome = browser();
const tmp = mkdtempSync(join(tmpdir(), 'og-'));
mkdirSync(out, { recursive: true });
try {
  for (const c of cards) {
    const html = join(tmp, `${c.name}.html`);
    const png = join(out, `${c.name}.png`);
    writeFileSync(html, cardHtml(c.title, c.icon));
    execFileSync(chrome, [
      '--headless',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--allow-file-access-from-files',
      '--virtual-time-budget=2000', // lets the font load before the screenshot
      `--window-size=${W},${H}`,
      `--screenshot=${png}`,
      pathToFileURL(html).href,
    ], { stdio: 'ignore' });
    const { w, h } = pngSize(png);
    const kb = Math.round(statSync(png).size / 1024);
    if (w !== W || h !== H || kb >= 300) throw new Error(`${png}: ${w}x${h}, ${kb} KB (need ${W}x${H}, under 300 KB)`);
    console.log(`public/og/${c.name}.png  ${w}x${h}  ${kb} KB`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
