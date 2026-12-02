// Run with: node --test tests/*.test.js
// No dependencies: node:test and node:assert only, like the rest of this repo.

const test = require('node:test');
const assert = require('node:assert/strict');

const handler = require('../api/plan.js');
const { buildPage, fetchPreview, formatDate, formatTime, shortAddress, PREVIEW_AGENT } = handler;
const { lightBar, SHARE_IMAGE, IOS_STORE_URL } = require('../api/_lib/planView.js');

const TOKEN = 'abcdefghijklmnopqrstuv__';
const NOW = new Date('2026-11-26T12:00:00Z');

const okPreview = (overrides = {}) => ({
  status: 'ok',
  can_join: true,
  plan: {
    title: 'Marina sunset',
    status: 'scheduled',
    scheduled_for: '2026-12-05T16:00:00Z',
    notes: 'Meet at exit B'
  },
  owner: { display_name: 'Lena', avatar_url: null },
  crew_count: 3,
  timezone: 'Asia/Singapore',
  light: {
    date: '2026-12-06',
    timezone: 'Asia/Singapore',
    sunrise: '2026-12-05T22:57:00Z',
    golden_morning_end: '2026-12-05T23:24:00Z',
    golden_evening_start: '2026-12-06T10:35:00Z',
    sunset: '2026-12-06T11:03:00Z'
  },
  stops: [
    {
      name: 'Helix Bridge',
      address: null,
      city: 'Singapore',
      country_code: 'SG',
      timezone: 'Asia/Singapore',
      latitude: 1.2876,
      longitude: 103.8607,
      scheduled_at: '2026-12-06T10:40:00Z',
      notes: 'Sunflare at 18:40',
      photo_url: 'https://cdn.example/h_640.webp?v=2'
    },
    {
      name: 'Rooftop draft',
      address: null,
      city: 'Singapore',
      country_code: 'SG',
      timezone: 'Asia/Singapore',
      latitude: 1.29,
      longitude: 103.85,
      scheduled_at: null,
      notes: null,
      photo_url: null
    }
  ],
  ...overrides
});

const render = (data, platform = 'ios') => buildPage(TOKEN, { ok: true, data }, NOW, platform);
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';

test('a live plan renders title, date, light, stops and notes', () => {
  const { status, html } = render(okPreview());
  assert.equal(status, 200);
  assert.match(html, /<h1 class="plan-title">Marina sunset<\/h1>/);
  // Stored as local midnight: 16:00 UTC on the 5th is Sunday 6 December in Singapore.
  assert.match(html, /Sunday 6 December/);
  assert.match(html, /Evening golden hour<\/dt><dd>18:35–19:03/);
  assert.match(html, /Morning golden hour<\/dt><dd>06:57–07:24/);
  assert.match(html, /Meet at exit B/);
  assert.match(html, /Sunflare at 18:40/);
  assert.match(html, /<time datetime="2026-12-06T10:40:00Z">18:40<\/time>/);
  assert.ok(html.indexOf('Helix Bridge') < html.indexOf('Rooftop draft'), 'stops keep their order');
  assert.match(html, /Planned by Lena · 3 people going/);
});

test('the page is noindex and carries a link preview', () => {
  const { html } = render(okPreview());
  assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/);
  assert.match(html, /<meta property="og:title" content="Marina sunset" \/>/);
  assert.match(html, /og:description" content="Sunday 6 December · 2 stops · 3 people going · Evening golden hour 18:35–19:03"/);
  assert.match(html, new RegExp('og:url" content="https://cityframe-eight.vercel.app/j/' + TOKEN));
});

test('spot photos are never shown, on the page or in the link preview', () => {
  const { html } = render(okPreview());
  assert.ok(!html.includes('cdn.example'), 'no stop photo');
  assert.ok(html.includes('<meta property="og:image" content="' + SHARE_IMAGE + '" />'));
  assert.doesNotMatch(SHARE_IMAGE, /cityframe-hero/);
  // The image comes from the site domain; the invite link itself keeps the frozen host.
  assert.equal(SHARE_IMAGE, 'https://www.cityframeapp.com/assets/share-shoot-day-v2.jpg');
});

test('on an iPhone, Join is a link to the App Store and the app opens second', () => {
  const { html } = render(okPreview(), 'ios');
  assert.match(html, new RegExp('<a class="button" id="join" href="' + IOS_STORE_URL + '" rel="noreferrer">Join Lena’s crew</a>'));
  assert.ok(html.includes('href="com.aequinovare.cityframe://j/' + TOKEN + '"'), 'scheme link with this token');
  assert.match(html, /Already have the app\? Open/);
  assert.match(html, /Joining needs an account/);
  // The script copies the invite link on the way to the store and never blocks the link.
  assert.ok(html.includes(JSON.stringify('https://cityframe-eight.vercel.app/j/' + TOKEN)));
  assert.doesNotMatch(html, /preventDefault\(\)/);
});

test('on Android, Join goes to Google Play with a referrer and no token', () => {
  const { html } = render(okPreview(), 'android');
  const href = html.match(/id="join" href="([^"]+)"/)[1].replace(/&amp;/g, '&');
  assert.ok(href.startsWith('https://play.google.com/store/apps/details?id=com.aequinovare.cityframe&referrer='));
  const referrer = decodeURIComponent(new URL(href).searchParams.get('referrer'));
  assert.equal(referrer, 'utm_source=cityframe_web&utm_medium=plan');
  assert.ok(!href.includes(TOKEN));
});

test('on a desktop, the visitor copies the link instead', () => {
  const { html } = render(okPreview(), 'desktop');
  assert.match(html, /<button class="button" id="copy" type="button" hidden>Copy link for your phone<\/button>/);
  assert.match(html, /id="join" href="[^"]+" rel="noreferrer" hidden>/, 'store link kept for iPadOS, hidden');
  assert.match(html, /<p class="linktext">https:\/\/cityframe-eight.vercel.app\/j\/abcdefghijklmnopqrstuv__<\/p>/);
});

test('a used-up invite renders without the join button, with this platform’s store', () => {
  const { status, html } = render(okPreview({ can_join: false }), 'android');
  assert.equal(status, 200);
  assert.doesNotMatch(html, /id="join"/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /no places left\. Ask Lena for a new link/);
  assert.match(html, /<a class="button" href="https:\/\/play\.google\.com\/[^"]+" rel="noreferrer">Get CityFrame<\/a>/);
});

test('user content is escaped', () => {
  const data = okPreview();
  data.plan.title = '<script>alert(1)</script>';
  data.plan.notes = '"quoted" & <b>bold</b>';
  data.owner.display_name = '<img src=x onerror=alert(1)>';
  data.stops[0].name = '"><svg onload=alert(1)>';
  const { html } = render(data);
  assert.doesNotMatch(html, /<script>alert/);
  assert.doesNotMatch(html, /<img src=x/);
  assert.doesNotMatch(html, /<svg onload/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /&quot;quoted&quot; &amp; &lt;b&gt;bold&lt;\/b&gt;/);
});

test('cancelled and completed plans say so and offer no join', () => {
  for (const [status, text] of [
    ['cancelled', /This shoot was cancelled\./],
    ['completed', /This shoot has already happened\./]
  ]) {
    const data = okPreview();
    data.plan.status = status;
    const { html } = render(data);
    assert.match(html, text);
    assert.doesNotMatch(html, /id="join"/, status);
    assert.doesNotMatch(html, /<script>/, status);
  }
});

test('an owner avatar is only loaded from an https URL', () => {
  const data = okPreview();
  data.owner.avatar_url = 'javascript:alert(1)';
  const { html } = render(data);
  assert.doesNotMatch(html, /javascript:alert/);
  assert.match(html, /<span class="avatar" aria-hidden="true">L<\/span>/);
});

test('a plan without a date or stops still renders', () => {
  const data = okPreview({ light: null, stops: [], timezone: 'UTC' });
  data.plan.scheduled_for = null;
  const { status, html } = render(data);
  assert.equal(status, 200);
  assert.match(html, /Date to be set/);
  assert.match(html, /No stops yet\./);
  assert.doesNotMatch(html, /class="light"/);
  assert.doesNotMatch(html, /class="lightbar"/);
});

test('dead links reveal nothing and use 404 / 410', () => {
  for (const [reason, code, title] of [
    ['expired', 410, 'This invite has expired'],
    ['revoked', 410, 'This invite was turned off'],
    ['not_found', 404, 'This invite link doesn’t work']
  ]) {
    const { status, html } = buildPage(TOKEN, { ok: true, data: { status: reason } }, NOW);
    assert.equal(status, code, reason);
    assert.match(html, new RegExp(title));
    assert.match(html, /noindex/);
    assert.doesNotMatch(html, /id="join"/);
  }
});

test('an unreachable backend says so, offers a retry and the app, and never offers to join', () => {
  const { status, html } = buildPage(TOKEN, { ok: false }, NOW, 'ios');
  assert.equal(status, 200);
  assert.match(html, /We couldn’t load this plan right now/);
  assert.match(html, /<a class="retry" href="https:\/\/[^"]+\/j\/abcdefghijklmnopqrstuv__">Try again<\/a>/);
  // The store link keeps its clipboard hand-off hook, but its label opens the app.
  assert.match(html, /id="join" href="https:\/\/apps\.apple\.com\/app\/id6792087013"[^>]*>Open in CityFrame</);
  const title = html.match(/<h1[^>]*>([^<]+)<\/h1>/)[1];
  assert.doesNotMatch(title, /join/i);
  assert.doesNotMatch(html, />Join [^<]*crew</);
});

test('every page state uses the light theme, self-hosted Inter and no Google Fonts', () => {
  const pages = [
    render(okPreview()),
    render(okPreview({ can_join: false })),
    buildPage(TOKEN, { ok: true, data: { status: 'expired' } }, NOW),
    buildPage(TOKEN, { ok: false }, NOW, 'desktop')
  ];
  for (const { html } of pages) {
    assert.match(html, /<meta name="theme-color" content="#f5f6fc" \/>/);
    assert.match(html, /<link rel="stylesheet" href="\/base\.css" \/>/);
    assert.match(html, /\/assets\/fonts\/inter-600-[0-9a-f]{8}\.woff2/);
    assert.doesNotMatch(html, /fonts\.googleapis|Bricolage|Instrument|site\.css|insights/);
  }
});

test('every class the plan page renders has a style in base.css', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'base.css'), 'utf8');
  const states = [
    render(okPreview(), 'ios'),
    render(okPreview(), 'android'),
    render(okPreview(), 'desktop'),
    render(okPreview({ can_join: false })),
    render(okPreview({ plan: { ...okPreview().plan, status: 'cancelled' } })),
    render(okPreview({ plan: { ...okPreview().plan, scheduled_for: null }, stops: [], light: null })),
    buildPage(TOKEN, { ok: true, data: { status: 'revoked' } }, NOW),
    buildPage(TOKEN, { ok: false }, NOW, 'desktop')
  ];
  const classes = new Set();
  for (const { html } of states) {
    for (const [, list] of html.matchAll(/class="([^"]+)"/g)) list.split(/\s+/).forEach(c => classes.add(c));
  }
  // Structural hooks styled through a parent, never on their own.
  const structural = new Set(['stop-body', 'center']);
  for (const name of classes) {
    if (structural.has(name)) continue;
    assert.match(css, new RegExp('\\.' + name.replace(/[-]/g, '\\-') + '\\b'), 'no style for .' + name);
  }
});

// ---------------------------------------------------------------------------
// Light bar
// ---------------------------------------------------------------------------

const LIGHT = okPreview().light;
const stopAt = iso => ({ name: 'x', scheduled_at: iso });

test('the light bar shows both golden windows and a marker per stop of the day', () => {
  const html = lightBar(LIGHT, [stopAt('2026-12-06T10:40:00Z'), stopAt(null), stopAt('2026-12-05T23:00:00Z')]);
  assert.equal((html.match(/class="gold"/g) || []).length, 2);
  const ticks = [...html.matchAll(/class="tick" style="left:([\d.]+)%;transform:translateX\(-([\d.]+)%\)">([^<]+)</g)];
  assert.deepEqual(ticks.map(t => t[3]), ['3', '1'], 'time order, list numbers, untimed stop skipped');
  for (const t of ticks) assert.equal(t[1], t[2]);
  assert.match(html, /aria-label="Sunrise 06:57, sunset 19:03, Evening golden hour 18:35–19:03, Morning golden hour 06:57–07:24, Stop 3 at 07:00, Stop 1 at 18:40"/);
});

test('the light bar needs sunrise and sunset, and copes with a missing golden window', () => {
  assert.equal(lightBar(null, []), '');
  assert.equal(lightBar({ ...LIGHT, sunrise: null }, []), '');
  assert.equal(lightBar({ ...LIGHT, sunset: 'not a date' }, []), '');
  const north = lightBar({ ...LIGHT, golden_morning_end: null, golden_evening_start: null }, []);
  assert.match(north, /class="lightbar"/);
  assert.doesNotMatch(north, /class="gold"/);
});

test('the light bar skips stops on another day, pins outliers and merges close markers', () => {
  const offDay = lightBar(LIGHT, [stopAt('2026-12-07T10:40:00Z')]);
  assert.doesNotMatch(offDay, /class="tick"/);
  const early = lightBar(LIGHT, [stopAt('2026-12-05T17:00:00Z')]);
  assert.match(early, /class="tick" style="left:0%;transform:translateX\(-0%\)">1</);
  const close = lightBar(LIGHT, [stopAt('2026-12-06T10:40:00Z'), stopAt('2026-12-06T10:50:00Z')]);
  assert.match(close, />1·2</);
});

test('a stop on another day than the light is labelled with its date', () => {
  const data = okPreview();
  data.stops[1].scheduled_at = '2026-12-07T01:00:00Z';
  const { html } = render(data);
  assert.match(html, /<p class="muted">Monday 7 December<\/p>/);
});

test('dates and times read in the given zone', () => {
  assert.equal(formatTime('2026-12-06T10:40:00Z', 'Asia/Singapore'), '18:40');
  assert.equal(formatTime('2026-07-01T17:00:00Z', 'Europe/London'), '18:00');
  assert.equal(formatTime(null, 'UTC'), null);
  assert.equal(formatTime('2026-12-06T10:40:00Z', 'Not/AZone'), '10:40');
  assert.equal(formatDate('2027-01-02T10:00:00Z', 'UTC', NOW), 'Saturday 2 January 2027');
});

test('long map-data addresses are cut to their first two useful parts', () => {
  assert.equal(
    shortAddress("Ru Yum T'a, Jurong Lake Gardens, Lakeside (leisure), Yuhua, Jurong East, West Region, Singapore, 609959, Singapore", 'Singapore'),
    "Ru Yum T'a, Jurong Lake Gardens"
  );
  // A bare house number joins the street after it.
  assert.equal(
    shortAddress('652, Geylang Road, Aljunied, Geylang, Central Region, Singapore, 398052, Singapore', 'Singapore'),
    '652 Geylang Road, Aljunied'
  );
  // The city with its postcode is dropped; a short address stays whole.
  assert.equal(shortAddress('10 Bayfront Ave, Singapore 018956', 'Singapore'), '10 Bayfront Ave');
  assert.equal(shortAddress('Singapore', 'Singapore'), null);
  assert.equal(shortAddress(null, 'Singapore'), null);
  assert.equal(shortAddress('Pont des Arts', null), 'Pont des Arts');
});

test('a stop shows the city and its short address', () => {
  const data = okPreview();
  data.stops[0].address = '652, Geylang Road, Aljunied, Geylang, Central Region, Singapore, 398052, Singapore';
  const { html } = render(data);
  assert.match(html, /<p class="muted">Singapore · 652 Geylang Road, Aljunied<\/p>/);
  assert.doesNotMatch(html, /Central Region/);
});

test('chat preview agents are told apart from people', () => {
  for (const ua of [
    'WhatsApp/2.23.20.0 A',
    'facebookexternalhit/1.1 Facebot Twitterbot/1.0',
    'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)',
    'TelegramBot (like TwitterBot)',
    'Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)'
  ]) {
    assert.ok(PREVIEW_AGENT.test(ua), ua);
  }
  for (const ua of [
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
  ]) {
    assert.ok(!PREVIEW_AGENT.test(ua), ua);
  }
});

// ---------------------------------------------------------------------------
// fetchPreview and the handler
// ---------------------------------------------------------------------------

const response = (status, body) => ({ ok: status === 200, status, json: async () => body });

test('fetchPreview passes the token and source, and survives failures', async () => {
  let seen;
  const ok = await fetchPreview(TOKEN, 'web', async url => {
    seen = url;
    return response(200, { status: 'expired' });
  });
  assert.deepEqual(ok, { ok: true, data: { status: 'expired' } });
  assert.match(seen, new RegExp('\\?token=' + TOKEN + '&source=web$'));

  assert.deepEqual(await fetchPreview(TOKEN, 'web', async () => response(500, {})), { ok: false });
  assert.deepEqual(await fetchPreview(TOKEN, 'web', async () => { throw new Error('down'); }), { ok: false });
  assert.deepEqual(await fetchPreview(TOKEN, 'web', async () => response(200, null)), { ok: false });
});

const fakeRes = () => {
  const res = { headers: {}, statusCode: 0, body: undefined };
  res.setHeader = (k, v) => { res.headers[k.toLowerCase()] = v; };
  res.end = body => { res.body = body; return res; };
  return res;
};

const withFetch = async (impl, run) => {
  const original = global.fetch;
  global.fetch = impl;
  try { return await run(); } finally { global.fetch = original; }
};

test('the handler rejects a malformed token without calling the backend', async () => {
  let called = false;
  const res = fakeRes();
  await withFetch(async () => { called = true; }, () =>
    handler({ method: 'GET', query: { token: 'bad token!' }, headers: {} }, res));
  assert.equal(called, false);
  assert.equal(res.statusCode, 404);
  assert.equal(res.headers['cache-control'], 'no-store');
  assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow');
  assert.match(res.headers['content-security-policy'], /img-src 'self'/);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
});

test('the handler counts a chat preview as link_preview and a person as web', async () => {
  const sources = [];
  const fetchImpl = async url => {
    sources.push(new URL(url).searchParams.get('source'));
    return response(200, okPreview());
  };
  await withFetch(fetchImpl, async () => {
    const bot = fakeRes();
    await handler({ method: 'GET', query: { token: TOKEN }, headers: { 'user-agent': 'WhatsApp/2.23' } }, bot);
    const person = fakeRes();
    await handler({ method: 'GET', query: { token: TOKEN }, headers: { 'user-agent': IPHONE } }, person);
    assert.equal(person.statusCode, 200);
    assert.match(person.body, /Marina sunset/);
    assert.match(person.body, /id="join" href="https:\/\/apps\.apple\.com\//, 'platform read from the user agent');
  });
  assert.deepEqual(sources, ['link_preview', 'web']);
});

test('a HEAD probe gets headers only and records no view', async () => {
  let called = false;
  const res = fakeRes();
  await withFetch(async () => { called = true; }, () =>
    handler({ method: 'HEAD', query: { token: TOKEN }, headers: {} }, res));
  assert.equal(called, false);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body, undefined);
});
