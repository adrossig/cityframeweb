// Turns the raw simulator captures in assets/app/raw/ into web images and
// writes them into index.html, plus store-listing exports.
//
//   node scripts/build-screens.js
//
// Needs macOS `sips` (AVIF, colour matching, resizing) and `cwebp` (WebP,
// from Homebrew). Runs on the owner's Mac only: its output is committed, so
// the deploy runs nothing. Not deployed (.vercelignore).
//
// Output names carry a content hash because /assets is cached as immutable:
// a new capture gets a new name instead of overwriting a cached file.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const RAW = path.join(ROOT, 'assets', 'app', 'raw');
const OUT = path.join(ROOT, 'assets', 'app');
const STORE = path.join(ROOT, 'store-exports');
const INDEX = path.join(ROOT, 'index.html');
const SRGB = '/System/Library/ColorSync/Profiles/sRGB Profile.icc';

// Every capture is a full iPhone 16 Pro screen.
const RAW_WIDTH = 1206;
const RAW_HEIGHT = 2622;
// 1170 covers 3x phones at the hero's 390 CSS px.
const WIDTHS = [390, 780, 1170];

// One entry per screenshot slot in index.html. `alt` says what the screen proves.
const SCREENS = {
  plan: {
    alt: 'CityFrame plan screen: the sample plan in San Miguel de Allende with 3 stops, their arrival times and the evening golden hour.',
    sizes: '(min-width: 760px) 340px, 300px',
    hero: true
  },
  home: {
    alt: 'CityFrame Home: San Miguel de Allende with today’s golden hour and a row of spots.',
    sizes: '240px',
    // Stop just under the first row of photos: the rating row below reads
    // "0.0" on every card until spots have ratings.
    crop: 1530 / 2622
  },
  sheet: {
    alt: 'Adding a spot to a shoot plan: arrival time and stop notes filled in.',
    sizes: '240px'
  },
  spot: {
    alt: 'A spot in San Miguel de Allende with its golden hour for the day.',
    sizes: '260px'
  },
  map: {
    alt: 'The CityFrame map of Singapore, with a pin for every spot.',
    sizes: '260px'
  }
};

// The phone version of the hero shows only the top of the screen.
const HERO_CROP = 0.55;

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: ['ignore', 'ignore', 'inherit'] });
}

function hash(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 8);
}

/** Writes AVIF and WebP for one PNG and returns their public paths. */
function encode(png, base) {
  const avifTmp = png.replace(/\.png$/, '.avif');
  const webpTmp = png.replace(/\.png$/, '.webp');
  run('sips', ['-s', 'format', 'avif', '-s', 'formatOptions', '82', png, '--out', avifTmp]);
  run('cwebp', ['-quiet', '-q', '90', '-m', '6', png, '-o', webpTmp]);
  const result = {};
  for (const [ext, tmp] of [['avif', avifTmp], ['webp', webpTmp]]) {
    const name = `${base}-${hash(tmp)}.${ext}`;
    fs.copyFileSync(tmp, path.join(OUT, name));
    result[ext] = '/assets/app/' + name;
  }
  return result;
}

function variants(srgb, name, { cropHeight } = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-screens-'));
  const out = [];
  for (const width of WIDTHS) {
    const png = path.join(tmp, `${name}-${width}.png`);
    if (cropHeight) {
      const cropped = path.join(tmp, `${name}-crop.png`);
      // sips ignores an offset of 0 0 and crops from the centre; 1 keeps the top.
      run('sips', ['--cropToHeightWidth', String(cropHeight), String(RAW_WIDTH), '--cropOffset', '1', '0', srgb, '--out', cropped]);
      run('sips', ['--resampleWidth', String(width), cropped, '--out', png]);
    } else {
      run('sips', ['--resampleWidth', String(width), srgb, '--out', png]);
    }
    out.push({ width, ...encode(png, `${name}-${width}`) });
  }
  return out;
}

const srcset = (list, ext) => list.map(v => `${v[ext]} ${v.width}w`).join(', ');

function picture(name, full, crop) {
  const screen = SCREENS[name];
  const height = screen.crop ? Math.round(RAW_HEIGHT * screen.crop) : RAW_HEIGHT;
  const frame = screen.crop ? ' class="shot cropped"' : ' class="shot"';
  const sources = [];
  if (crop) {
    sources.push(`<source media="(max-width: 759px)" type="image/avif" srcset="${srcset(crop, 'avif')}" sizes="300px" />`);
    sources.push(`<source media="(max-width: 759px)" type="image/webp" srcset="${srcset(crop, 'webp')}" sizes="300px" />`);
  }
  sources.push(`<source type="image/avif" srcset="${srcset(full, 'avif')}" sizes="${screen.sizes}" />`);
  sources.push(`<source type="image/webp" srcset="${srcset(full, 'webp')}" sizes="${screen.sizes}" />`);
  const fallback = full[full.length - 1];
  const loading = screen.hero ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<picture${frame}>${sources.join('')}<img src="${fallback.webp}" width="${RAW_WIDTH}" height="${height}" alt="${screen.alt}" ${loading} /></picture>`;
}

function preload(full) {
  return `<link rel="preload" as="image" type="image/avif" media="(min-width: 760px)" imagesrcset="${srcset(full, 'avif')}" imagesizes="340px" />`;
}

/** Store-listing sizes from the same captures, for the owner to upload. */
function storeExports(srgb, name) {
  const apple = path.join(STORE, 'app-store-6.9');
  const play = path.join(STORE, 'google-play');
  fs.mkdirSync(apple, { recursive: true });
  fs.mkdirSync(play, { recursive: true });
  // App Store 6.9-inch: 1320 × 2868 (same aspect as the capture).
  run('sips', ['--resampleHeightWidth', '2868', '1320', srgb, '--out', path.join(apple, `${name}.png`)]);
  // Google Play allows at most 2:1, so the capture gets side margins in the page colour.
  run('sips', ['--padToHeightWidth', String(RAW_HEIGHT), '1311', '--padColor', 'F5F6FC', srgb, '--out', path.join(play, `${name}.png`)]);
}

function replaceBlock(html, name, content) {
  const pattern = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!pattern.test(html)) throw new Error(`index.html has no ${name} block`);
  return html.replace(pattern, (_, start, end) => `${start}${content}${end}`);
}

function main() {
  fs.mkdirSync(OUT, { recursive: true });
  let html = fs.readFileSync(INDEX, 'utf8');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-srgb-'));
  let done = 0;
  for (const name of Object.keys(SCREENS)) {
    const raw = path.join(RAW, `${name}.png`);
    if (!fs.existsSync(raw)) {
      console.warn(`skip ${name}: no ${path.relative(ROOT, raw)}`);
      continue;
    }
    const srgb = path.join(tmp, `${name}.png`);
    run('sips', ['--matchTo', SRGB, raw, '--out', srgb]);
    const screen = SCREENS[name];
    const full = screen.crop
      ? variants(srgb, `${name}-top`, { cropHeight: Math.round(RAW_HEIGHT * screen.crop) })
      : variants(srgb, name);
    const crop = SCREENS[name].hero ? variants(srgb, `${name}-top`, { cropHeight: Math.round(RAW_HEIGHT * HERO_CROP) }) : null;
    html = replaceBlock(html, `screen:${name}`, picture(name, full, crop));
    if (SCREENS[name].hero) html = replaceBlock(html, 'preload', preload(full));
    storeExports(srgb, name);
    done++;
  }
  fs.writeFileSync(INDEX, html);
  // Remove images from earlier runs that index.html no longer uses.
  for (const file of fs.readdirSync(OUT)) {
    if (/\.(avif|webp)$/.test(file) && !html.includes('/assets/app/' + file)) fs.unlinkSync(path.join(OUT, file));
  }
  console.log(`${done} of ${Object.keys(SCREENS).length} screens written`);
}

if (require.main === module) main();

module.exports = { SCREENS, RAW_WIDTH, RAW_HEIGHT };
