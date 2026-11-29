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
  for (const page of PAGES) {
    const html = read(page);
    for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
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

test('every page uses the shared stylesheet and the new type', () => {
  for (const page of PAGES) {
    const html = read(page);
    assert.match(html, /<link rel="stylesheet" href="\/site\.css" \/>/, page);
    assert.match(html, /Bricolage\+Grotesque/, page);
    assert.doesNotMatch(html, /family=Inter/, page);
  }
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
    'cityframe.io'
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
  assert.match(robots, /Sitemap: https:\/\/cityframe-eight\.vercel\.app\/sitemap\.xml/);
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

test('the dot map and the QR code are only numbers and paths', () => {
  const html = read('index.html');
  const dots = html.match(/<!-- dots:start -->([\s\S]*?)<!-- dots:end -->/)[1];
  assert.match(dots, /^<svg viewBox="0 0 1000 657" role="img" aria-label="[^"]+"><path d="(M\d+ \d+h0)+"\/><\/svg>$/);
  const qr = html.match(/<!-- qr:start -->([\s\S]*?)<!-- qr:end -->/)[1];
  assert.match(qr, /^<svg viewBox="-3 -3 37 37" role="img" aria-label="[^"]+" shape-rendering="crispEdges"><path fill="#0b0b0c" d="(M\d+ \d+h\d+v1h-\d+z)+"\/><\/svg>$/);
});

test('generated and deploy-only files stay out of the deployment', () => {
  const ignored = read('.vercelignore').split('\n').filter(Boolean);
  for (const entry of ['tests', 'docs', 'scripts', '.github']) assert.ok(ignored.includes(entry), entry);
  assert.ok(!ignored.includes('api'), 'api/_lib must deploy with the function');
});
