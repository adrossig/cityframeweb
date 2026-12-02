// Run with: node --test tests/*.test.js
// Static checks for the pages and the Vercel config. No dependencies.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const PAGES = ['index.html', 'link.html', 'support.html', 'privacy.html', 'terms.html'];
const IOS_STORE = 'https://apps.apple.com/app/id6792087013';
const PLAY_STORE = 'https://play.google.com/store/apps/details?id=com.aequinovare.cityframe';

test('the home page demo matches the plan page renderer', () => {
  const { render } = require('../scripts/build-demo.js');
  const html = read('index.html');
  assert.equal(render(html), html, 'run: node scripts/build-demo.js');
});

test('the app link association files are unchanged', () => {
  // Universal Links and App Links depend on these bytes; change them on purpose only.
  const sha = file => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex');
  assert.equal(sha('.well-known/apple-app-site-association'), 'a45fbc9894d71d249ba16d030da20a8a2463ae9a33207e395ad4d7399c8ac4cb');
  assert.equal(sha('.well-known/assetlinks.json'), '513c9d6fedaf8661681e573d0ad3daeae2a315bb81198aaf1f33d967f05c8fe9');
});

test('vercel.json keeps shared links and association files away from redirects', () => {
  const config = JSON.parse(read('vercel.json'));
  const rewrites = Object.fromEntries(config.rewrites.map(r => [r.source, r.destination]));
  assert.equal(rewrites['/s/:id'], '/link');
  assert.equal(rewrites['/j/:token'], '/api/plan?token=:token');
  for (const redirect of config.redirects) {
    assert.doesNotMatch(redirect.source, /^\/(s|j|\.well-known)(\/|$)/, redirect.source);
    assert.equal(redirect.permanent, false, 'browsers must not cache ' + redirect.source);
  }
  const get = config.redirects.filter(r => r.source === '/get');
  assert.equal(get.length, 3);
  assert.ok(get[0].destination.startsWith(PLAY_STORE + '&referrer='));
  assert.equal(get[1].destination, IOS_STORE);
  assert.equal(get[2].destination, '/');
  assert.equal(get[2].has, undefined, 'the last rule catches everyone else');
  const json = config.headers.filter(h => h.source.startsWith('/.well-known/'));
  assert.equal(json.length, 2);
  for (const h of json) assert.deepEqual(h.headers, [{ key: 'Content-Type', value: 'application/json' }]);
});

test('every local link and asset exists', () => {
  const exists = ref => {
    const clean = ref.split(/[?#]/)[0];
    if (clean === '/' || clean === './' || clean === '') return true;
    const file = path.join(ROOT, clean.replace(/^\//, ''));
    return fs.existsSync(file) || fs.existsSync(file + '.html');
  };
  const refsOf = html => {
    const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
    for (const [, set] of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) {
      for (const part of set.split(',')) refs.push(part.trim().split(/\s+/)[0]);
    }
    return refs;
  };
  for (const page of PAGES) {
    const html = read(page);
    for (const ref of refsOf(html)) {
      // Served by Vercel at deploy time, not a file in the repo.
      if (ref === '/_vercel/insights/script.js') continue;
      if (/^(https?:|mailto:|com\.aequinovare\.cityframe:)/.test(ref)) continue;
      if (ref.startsWith('#')) {
        assert.ok(html.includes('id="' + ref.slice(1) + '"'), `${page}: missing anchor ${ref}`);
        continue;
      }
      assert.ok(exists(ref), `${page}: missing ${ref}`);
    }
  }
});

test('pages served under /s/ use root paths only', () => {
  const html = read('link.html');
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    assert.ok(/^(\/|https:|#)/.test(ref), 'relative path in link.html: ' + ref);
  }
});

test('every page uses base.css, self-hosted Inter and the light theme colour', () => {
  for (const page of PAGES) {
    const html = read(page);
    assert.match(html, /<link rel="stylesheet" href="\/base\.css" \/>/, page);
    assert.match(html, /<meta name="theme-color" content="#f5f6fc" \/>/, page);
    assert.match(html, /\/assets\/fonts\/inter-600-[0-9a-f]{8}\.woff2/, page);
    assert.doesNotMatch(html, /fonts\.googleapis|Bricolage|Instrument\+Sans|site\.css/, page);
  }
  const css = read('base.css');
  for (const [, file] of css.matchAll(/url\("(\/assets\/fonts\/[^"]+)"\)/g)) {
    assert.ok(fs.existsSync(path.join(ROOT, file)), file);
  }
  assert.equal([...css.matchAll(/font-family: "Inter";/g)].length, 3, 'Inter 400, 500 and 600');
});

test('cookieless analytics runs on the marketing pages only, never on shared links', () => {
  for (const page of ['index.html', 'privacy.html', 'terms.html', 'support.html']) {
    assert.match(read(page), /<script defer src="\/_vercel\/insights\/script\.js"><\/script>/, page);
  }
  // /s/:id and /j/:token carry ids and tokens in their paths.
  assert.doesNotMatch(read('link.html'), /insights/);
  assert.doesNotMatch(read('api/_lib/planView.js'), /insights/);
  assert.match(read('privacy.html'), /Vercel Web Analytics/);
});

test('images carry alt text and a size', () => {
  for (const page of PAGES) {
    for (const [tag] of read(page).matchAll(/<img\b[^>]*>/g)) {
      assert.match(tag, /\balt="/, `${page}: ${tag}`);
      assert.match(tag, /\bwidth="\d+"/, `${page}: ${tag}`);
    }
  }
});

test('the home page claims only what the product does', () => {
  const text = read('index.html')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .toLowerCase();
  for (const phrase of [
    'collection',
    'blue hour',
    'power',
    'parking',
    'permit',
    'call sheet',
    'offline',
    'weather',
    'sun direction',
    'booking',
    'availability',
    'rating',
    'review',
    '€',
    '$',
    'cityframe.io',
    'every spot'
  ]) {
    assert.ok(!text.includes(phrase), 'home page mentions: ' + phrase);
  }
  assert.ok(text.includes('free: 1 shoot plan, up to 2 crew. account required.'));
});

test('store links point at the real listings and never carry a token', () => {
  const html = read('index.html');
  assert.ok(html.includes(`href="${IOS_STORE}"`));
  const play = [...html.matchAll(/href="(https:\/\/play\.google\.com[^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
  assert.ok(play.length >= 2);
  for (const url of play) {
    assert.ok(url.startsWith(PLAY_STORE + '&referrer='), url);
    assert.equal(decodeURIComponent(new URL(url).searchParams.get('referrer')), 'utm_source=cityframe_web&utm_medium=home');
  }
});

test('robots.txt does not block shared links, so chat previews keep working', () => {
  const robots = read('robots.txt');
  assert.doesNotMatch(robots, /Disallow:\s*\/(j|s)\b/);
  assert.match(robots, /Sitemap: https:\/\/www\.cityframeapp\.com\/sitemap\.xml/);
});

test('the pages name the site domain, never the frozen invite host', () => {
  // cityframe-eight.vercel.app stays only for invite links (/j, /s) and the
  // association files, because shipped app builds have it baked in.
  for (const page of PAGES) {
    const html = read(page);
    for (const [, url] of html.matchAll(/(?:rel="canonical" href|property="og:(?:url|image)" content)="([^"]+)"/g)) {
      assert.ok(url.startsWith('https://www.cityframeapp.com/'), page + ': ' + url);
    }
    assert.ok(!html.includes('https://cityframe-eight.vercel.app'), page);
  }
  for (const [, url] of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    assert.ok(url.startsWith('https://www.cityframeapp.com/'), url);
  }
});

test('the sitemap lists pages that exist', () => {
  for (const [, url] of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const page = new URL(url).pathname.replace(/^\//, '') || 'index';
    assert.ok(fs.existsSync(path.join(ROOT, page + '.html')), url);
  }
});

test('link.html keeps its open-in-app and install hand-off behaviour', () => {
  const html = read('link.html');
  assert.match(html, /navigator\.clipboard\.writeText\(window\.location\.href\)/);
  assert.match(html, /var deepLink = APP_SCHEME \+ ':\/\/' \+ path/);
  assert.match(html, /setTimeout\(function \(\) \{[\s\S]*?\}, 1500\)/);
  assert.ok(html.includes(`var IOS_STORE_URL = '${IOS_STORE}'`));
});

test('the QR code is only paths', () => {
  const qr = read('index.html').match(/<!-- qr:start -->([\s\S]*?)<!-- qr:end -->/)[1];
  assert.match(qr, /^<svg viewBox="-3 -3 37 37" role="img" aria-label="[^"]+" shape-rendering="crispEdges"><path fill="#0d111c" d="(M\d+ \d+h\d+v1h-\d+z)+"\/><\/svg>$/);
});

test('the aesthetics on the page are the app’s ten', () => {
  const list = read('index.html').match(/<ul class="aesthetics"[^>]*>([\s\S]*?)<\/ul>/)[1];
  const names = [...list.matchAll(/<li>([^<]+)<\/li>/g)].map(m => m[1]);
  assert.deepEqual(names.sort(), [
    'Brutalist', 'Cottagecore', 'Golden Hour', 'High Fashion', 'Industrial',
    'Natural Landscape', 'Neon Noir', 'Romantic', 'Street Style', 'Urban Minimalist'
  ]);
});

test('the store buttons are the official, unmodified badges', () => {
  const html = read('index.html');
  assert.equal([...html.matchAll(/<img src="\/assets\/badges\/app-store-[0-9a-f]{8}\.svg"[^>]*alt="Download on the App Store"/g)].length, 2);
  assert.equal([...html.matchAll(/<img src="\/assets\/badges\/google-play-[0-9a-f]{8}\.png"[^>]*alt="Get it on Google Play"/g)].length, 2);
});

test('the phone sticky bar never shows without its script', () => {
  const html = read('index.html');
  assert.match(html, /<div class="sticky-cta" data-sticky hidden>/);
  assert.match(html, /bar\.inert = !shown/);
});

// Width and height from a WebP or AVIF header, without dependencies.
function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b.toString('ascii', 0, 4) === 'RIFF') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
    }
    return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  // Large AVIFs are stored as a grid of tiles, each with its own 'ispe' box;
  // the image itself is the largest one.
  let size = [0, 0];
  for (let at = b.indexOf('ispe'); at !== -1; at = b.indexOf('ispe', at + 4)) {
    const width = b.readUInt32BE(at + 8);
    if (width > size[0]) size = [width, b.readUInt32BE(at + 12)];
  }
  return size;
}

const SLOTS = () => [...read('index.html').matchAll(/<!-- screen:(\w+):start -->([\s\S]*?)<!-- screen:\1:end -->/g)];

test('every screenshot slot has a capture', { todo: SLOTS().some(([, , body]) => body.includes('shot empty')) && 'captures pending (owner signs in the demo account)' }, () => {
  for (const [, name, body] of SLOTS()) assert.doesNotMatch(body, /shot empty/, name);
});

test('captured screenshots ship AVIF and WebP at the declared sizes', () => {
  const { RAW_WIDTH, RAW_HEIGHT, SCREENS } = require('../scripts/build-screens.js');
  for (const [, name, body] of SLOTS()) {
    if (body.includes('shot empty')) continue;
    assert.match(body, /type="image\/avif"/, name);
    assert.match(body, /type="image\/webp"/, name);
    const height = SCREENS[name].crop ? Math.round(RAW_HEIGHT * SCREENS[name].crop) : RAW_HEIGHT;
    assert.match(body, new RegExp(`width="${RAW_WIDTH}" height="${height}" alt="[^"]{20,}"`), name);
    for (const [, set] of body.matchAll(/srcset="([^"]+)"/g)) {
      for (const part of set.split(',')) {
        const [url, w] = part.trim().split(/\s+/);
        assert.match(url, /^\/assets\/app\/[a-z-]+-\d+-[0-9a-f]{8}\.(avif|webp)$/, url);
        const [width] = imageSize(path.join(ROOT, url));
        assert.equal(width + 'w', w, url);
      }
    }
  }
  const preload = read('index.html').match(/<!-- preload:start -->([\s\S]*?)<!-- preload:end -->/)[1];
  if (preload) assert.match(preload, /type="image\/avif" media="\(min-width: 760px\)"/);
});

test('no large raster ships outside the raw captures', () => {
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(d =>
    d.isDirectory() ? (d.name === 'raw' ? [] : walk(path.join(dir, d.name))) : [path.join(dir, d.name)]);
  for (const file of walk(path.join(ROOT, 'assets'))) {
    if (!/\.(png|jpe?g)$/.test(file)) continue;
    assert.ok(fs.statSync(file).size < 400_000, path.relative(ROOT, file));
  }
});

test('generated and deploy-only files stay out of the deployment', () => {
  const ignored = read('.vercelignore').split('\n').filter(Boolean);
  for (const entry of ['tests', 'docs', 'scripts', '.github', 'assets/app/raw', 'store-exports']) assert.ok(ignored.includes(entry), entry);
  assert.ok(!ignored.includes('api'), 'api/_lib must deploy with the function');
});

test('every link-preview image exists and is the current version', () => {
  const sources = [...PAGES.map(read), read('api/_lib/planView.js')].join('\n');
  const images = [...sources.matchAll(/\/assets\/share-[a-z-]+-v\d+\.jpg/g)].map(m => m[0]);
  assert.ok(images.length >= 3);
  for (const image of new Set(images)) {
    assert.ok(fs.existsSync(path.join(ROOT, image)), image);
    assert.match(image, /share-shoot-day-v2\.jpg$/, 'old preview image still referenced: ' + image);
  }
});
