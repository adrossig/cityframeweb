// Builds the captioned store screenshots and the Google Play feature graphic
// from the same simulator captures the website uses (assets/app/raw/).
//
//   node scripts/build-store-screens.js
//
// Output, for the owner to upload (store-exports/ is gitignored):
//   store-exports/listing/app-store-6.9/NN-name.png   1320 × 2868
//   store-exports/listing/google-play/NN-name.png      1080 × 1920
//   store-exports/listing/google-play/feature-graphic.png  1024 × 500
//
// Uses the local Google Chrome (headless), so it runs on the owner's Mac only.
// A tiny static server serves the repository so fonts and captures load from
// one origin. Not deployed (scripts/ is in .vercelignore).
//
// Captions are indexed by App Store search, so they carry the listing's
// keywords. Claims must match what the app ships: the same list the landing
// page is held to (no ratings, prices, or features that do not exist).

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');

const { buildPage } = require('../api/_lib/planView.js');
const { SAMPLE_PLAN, NOW } = require('./build-demo.js');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'store-exports', 'listing');
const RENDER = path.join(OUT, '_render');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// Every capture is a full iPhone 16 Pro screen, like build-screens.js.
const RAW_WIDTH = 1206;
const RAW_HEIGHT = 2622;

/** Store formats. `phone` is the screen width inside the frame, in px. */
const FORMATS = {
  'app-store-6.9': { width: 1320, height: 2868, phone: 950, headline: 104, subline: 50, top: 190 },
  'google-play': { width: 1080, height: 1920, phone: 640, headline: 74, subline: 38, top: 96 }
};

/**
 * The order is the order in the store: the first three are what search shows.
 * `screen` is a capture in assets/app/raw/, or `crew-web` for the plan page as
 * the crew sees it in a browser, rendered from the live renderer.
 */
const SCREENS = [
  { name: 'plan', screen: 'plan', headline: 'Your whole shoot, in one link', subline: 'Spots, times and golden hour for your crew' },
  { name: 'crew-link', screen: 'crew-web', headline: 'Your crew opens it in a browser', subline: 'No app needed to see the plan', bubble: true },
  { name: 'stop', screen: 'sheet', headline: 'Every stop gets a time and a note', subline: 'Build the shoot plan stop by stop' },
  { name: 'golden-hour', screen: 'spot', headline: 'Plan around the golden hour', subline: 'Every spot shows its light for the day' },
  { name: 'spots', screen: 'map', headline: '1,800+ photo spots in 100+ cities', subline: 'Location scouting, done for you' },
  { name: 'browse', screen: 'home', headline: 'Browse spots by city and look', subline: 'Brutalist, Neon Noir, Street Style and more' }
];

const FONTS = `
  @font-face { font-family: "Inter"; font-weight: 400; src: url("/assets/fonts/inter-400-3afab078.woff2") format("woff2"); }
  @font-face { font-family: "Inter"; font-weight: 500; src: url("/assets/fonts/inter-500-b50112e2.woff2") format("woff2"); }
  @font-face { font-family: "Inter"; font-weight: 600; src: url("/assets/fonts/inter-600-cdff2493.woff2") format("woff2"); }`;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};

function serve() {
  const server = http.createServer((req, res) => {
    const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function screenshot(url, width, height, out, scale = 1) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-store-'));
  const png = path.join(tmp, 'shot.png');
  // Headless Chrome sometimes stays alive after writing the file, so wait for
  // the PNG and then stop it (as build-share-image.js does).
  const chrome = spawn(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    `--force-device-scale-factor=${scale}`,
    `--window-size=${width},${height}`,
    '--virtual-time-budget=4000',
    `--user-data-dir=${path.join(tmp, 'profile')}`,
    `--screenshot=${png}`,
    url
  ], { stdio: 'ignore' });
  const started = Date.now();
  while (!fs.existsSync(png) || fs.statSync(png).size === 0) {
    if (Date.now() - started > 30000) {
      chrome.kill('SIGKILL');
      throw new Error('Chrome did not write ' + path.basename(out));
    }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  await new Promise(resolve => setTimeout(resolve, 500));
  chrome.kill('SIGKILL');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.copyFileSync(png, out);
}

/** The iPhone 16 Pro viewport in points: the captures are this at 3x. */
const VIEWPORT = { width: 402, height: 874 };

/**
 * Writes the shared plan page exactly as /j/:token serves it for the sample
 * plan, with an iOS-style status bar on top. The slide shows it in an iframe
 * at the phone viewport, because headless Chrome will not open a window that
 * narrow and would lay the page out wider than a phone.
 */
function writeCrewWeb() {
  const { html } = buildPage('example-invite-token', { ok: true, data: SAMPLE_PLAN }, NOW, 'ios');
  const status = `<div style="position:sticky;top:0;z-index:9;height:54px;display:flex;align-items:center;padding:0 0 0 46px;background:#f5f6fc;font:600 17px Inter,system-ui;color:#0d111c">09:41</div>`;
  fs.mkdirSync(RENDER, { recursive: true });
  fs.writeFileSync(path.join(RENDER, 'crew-web.html'), html.replace(/<body([^>]*)>/, `<body$1>${status}`));
  return '/store-exports/listing/_render/crew-web.html';
}

function bubbleHtml(fmt) {
  const s = fmt.phone / 930; // sizes are tuned for the App Store frame
  return `<div class="bubble" style="--s:${s}">
      <div class="card">
        <img src="/assets/share-shoot-day-v2.jpg" alt="" />
        <div class="meta"><b>San Miguel golden hour</b><span>CityFrame</span></div>
      </div>
      <p>Here is the plan for Saturday</p>
    </div>`;
}

function slideHtml(fmt, shot, src) {
  const frame = Math.round(fmt.phone * 0.026);
  const screenHeight = Math.round((fmt.phone * RAW_HEIGHT) / RAW_WIDTH);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><style>
  ${FONTS}
  * { box-sizing: border-box; }
  html, body { width: ${fmt.width}px; height: ${fmt.height}px; margin: 0; overflow: hidden; }
  body {
    position: relative;
    background: radial-gradient(120% 70% at 80% 0%, #ffffff 0%, #f5f6fc 50%, #e8ecfb 100%);
    color: #0d111c; font-family: "Inter", system-ui, sans-serif; -webkit-font-smoothing: antialiased;
  }
  .copy { position: absolute; top: ${fmt.top}px; left: 0; right: 0; padding: 0 ${Math.round(fmt.width * 0.07)}px; text-align: center; }
  h1 { margin: 0; font-size: ${fmt.headline}px; font-weight: 600; line-height: 1.04; letter-spacing: -0.035em; text-wrap: balance; }
  p.sub { margin: ${Math.round(fmt.subline * 0.55)}px 0 0; font-size: ${fmt.subline}px; line-height: 1.25; color: #404a67; text-wrap: balance; }
  .phone {
    position: absolute; left: 50%; bottom: ${Math.round(fmt.height * 0.035)}px; transform: translateX(-50%);
    width: ${fmt.phone + frame * 2}px; height: ${screenHeight + frame * 2}px; padding: ${frame}px;
    border-radius: ${Math.round(fmt.phone * 0.135)}px; background: #0d111c;
    box-shadow: 0 2px 4px rgba(13,17,28,.08), 0 ${Math.round(fmt.phone * 0.05)}px ${Math.round(fmt.phone * 0.12)}px rgba(13,17,28,.18);
  }
  .phone .screen { display: block; width: ${fmt.phone}px; height: ${screenHeight}px; border-radius: ${Math.round(fmt.phone * 0.11)}px; overflow: hidden; background: #f5f6fc; }
  .phone iframe { display: block; border: 0; width: ${VIEWPORT.width}px; height: ${VIEWPORT.height}px; transform: scale(${fmt.phone / VIEWPORT.width}); transform-origin: 0 0; }
  .bubble {
    position: absolute; z-index: 2; left: ${Math.round(fmt.width * 0.05)}px; bottom: ${Math.round(fmt.height * 0.13)}px;
    width: calc(560px * var(--s)); padding: calc(14px * var(--s)); border-radius: calc(34px * var(--s));
    background: #2f7bf6; color: #fff; box-shadow: 0 calc(20px * var(--s)) calc(50px * var(--s)) rgba(13,17,28,.22);
  }
  .bubble .card { border-radius: calc(22px * var(--s)); overflow: hidden; background: #fff; color: #0d111c; }
  .bubble .card img { display: block; width: 100%; aspect-ratio: 1200 / 630; object-fit: cover; }
  .bubble .meta { display: grid; gap: calc(4px * var(--s)); padding: calc(16px * var(--s)) calc(20px * var(--s)); }
  .bubble .meta b { font-size: calc(30px * var(--s)); font-weight: 600; letter-spacing: -0.01em; }
  .bubble .meta span { font-size: calc(24px * var(--s)); color: #5d6785; }
  .bubble p { margin: calc(14px * var(--s)) calc(12px * var(--s)) calc(6px * var(--s)); font-size: calc(32px * var(--s)); }
  </style></head><body>
  <div class="copy"><h1>${esc(shot.headline)}</h1><p class="sub">${esc(shot.subline)}</p></div>
  <div class="phone">${shot.screen === 'crew-web'
    ? `<div class="screen"><iframe src="${src}" scrolling="no"></iframe></div>`
    : `<img class="screen" src="${src}" alt="" />`}</div>
  ${shot.bubble ? bubbleHtml(fmt) : ''}
  </body></html>`;
}

function featureGraphicHtml() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><style>
  ${FONTS}
  * { box-sizing: border-box; }
  html, body { width: 1024px; height: 500px; margin: 0; overflow: hidden; }
  body { position: relative; background: radial-gradient(120% 90% at 85% 10%, #ffffff 0%, #f5f6fc 55%, #e8ecfb 100%);
    color: #0d111c; font-family: "Inter", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  .copy { position: absolute; top: 64px; left: 64px; width: 560px; }
  .brand { display: flex; align-items: center; gap: 12px; font-size: 26px; font-weight: 600; letter-spacing: -0.02em; }
  .brand img { width: 46px; height: 46px; border-radius: 11px; }
  h1 { margin: 40px 0 0; font-size: 66px; font-weight: 600; line-height: 1; letter-spacing: -0.04em; }
  p { margin: 22px 0 0; font-size: 25px; line-height: 1.3; color: #404a67; }
  .phone { position: absolute; right: 70px; top: 52px; width: 300px; padding: 9px; border-radius: 46px; background: #0d111c;
    box-shadow: 0 30px 70px rgba(13,17,28,.2); }
  .phone img { display: block; width: 282px; border-radius: 38px; }
  </style></head><body>
  <div class="copy">
    <div class="brand"><img src="/assets/icon-cityframe-v2-180.png" alt="" />CityFrame</div>
    <h1>Your whole shoot, in one link.</h1>
    <p>Spots, arrival times and the golden hour. Your crew opens it without the app.</p>
  </div>
  <div class="phone"><img src="/assets/app/raw/plan.png" alt="" /></div>
  </body></html>`;
}

async function main() {
  if (!fs.existsSync(CHROME)) throw new Error('Google Chrome not found at ' + CHROME);
  const server = await serve();
  const origin = `http://127.0.0.1:${server.address().port}`;
  try {
    fs.mkdirSync(RENDER, { recursive: true });
    const crewWeb = writeCrewWeb();

    for (const [formatName, fmt] of Object.entries(FORMATS)) {
      for (const [index, shot] of SCREENS.entries()) {
        const src = shot.screen === 'crew-web' ? crewWeb : `/assets/app/raw/${shot.screen}.png`;
        const page = path.join(RENDER, `${formatName}-${shot.name}.html`);
        fs.writeFileSync(page, slideHtml(fmt, shot, src));
        const out = path.join(OUT, formatName, `${String(index + 1).padStart(2, '0')}-${shot.name}.png`);
        await screenshot(`${origin}/store-exports/listing/_render/${path.basename(page)}`, fmt.width, fmt.height, out);
        console.log(path.relative(ROOT, out));
      }
    }

    const page = path.join(RENDER, 'feature-graphic.html');
    fs.writeFileSync(page, featureGraphicHtml());
    const out = path.join(OUT, 'google-play', 'feature-graphic.png');
    await screenshot(`${origin}/store-exports/listing/_render/feature-graphic.html`, 1024, 500, out);
    console.log(path.relative(ROOT, out));
  } finally {
    server.close();
  }
}

if (require.main === module) {
  main().catch(error => {
    console.error(error.message);
    process.exit(1);
  });
}

module.exports = { SCREENS, FORMATS };
