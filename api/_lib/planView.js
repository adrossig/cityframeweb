// Markup for the shared plan page (`api/plan.js`) and for the demo plan on the
// home page (`scripts/build-demo.js`), so the two cannot look different.
//
// The folder starts with an underscore so Vercel does not turn it into a
// function. CommonJS and no dependencies, like the rest of this repo.
//
//   plan data --> planContent() --+--> renderPlan()   (/j/:token)
//        |             |          +--> build-demo.js  (index.html)
//        |             +--> lightBar()
//        +--> joinArea()  platform x state, plan page only

// Frozen. Shipped app builds have this host baked in as SHARE_LINK_DOMAIN, so
// invite links must keep using it even when the website moves to a new domain.
const SHARE_ORIGIN = 'https://cityframe-eight.vercel.app';

// Canonical URLs and share images: the site's own domain, bought 2026-12-02.
// The static pages, sitemap.xml and robots.txt spell it out too.
const SITE_ORIGIN =
  process.env.SITE_ORIGIN ||
  (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL
    ? 'https://' + process.env.VERCEL_URL
    : 'https://www.cityframeapp.com');

const APP_SCHEME = 'com.aequinovare.cityframe';
const IOS_STORE_URL = 'https://apps.apple.com/app/id6792087013';
const ANDROID_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.aequinovare.cityframe';
const SHARE_IMAGE = SITE_ORIGIN + '/assets/share-shoot-day-v2.jpg';
// Inter, self-hosted from the app's own font files; base.css declares all weights.
const FONT_FILE = '/assets/fonts/inter-600-cdff2493.woff2';
const STYLESHEET = '/base.css';

/** Google Play link that records where the install came from. Never a token. */
function playStoreUrl(medium) {
  return (
    ANDROID_STORE_URL +
    '&referrer=' +
    encodeURIComponent('utm_source=cityframe_web&utm_medium=' + medium)
  );
}

/** iPadOS reports itself as a Mac; the page script corrects for that. */
function platformOf(userAgent) {
  const ua = String(userAgent || '');
  if (/Android/.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
  return 'desktop';
}

function shareUrl(token) {
  return SHARE_ORIGIN + '/j/' + encodeURIComponent(token);
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, c => ESCAPES[c]);
}

function validZone(timeZone) {
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone });
    return timeZone;
  } catch (error) {
    return 'UTC';
  }
}

function formatDate(iso, timeZone, now = new Date()) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const zone = validZone(timeZone);
  // Built from parts: ICU versions disagree on the comma after the weekday.
  const parts = d =>
    Object.fromEntries(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: zone,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
        .formatToParts(d)
        .map(p => [p.type, p.value])
    );
  const p = parts(date);
  const label = p.weekday + ' ' + p.day + ' ' + p.month;
  return p.year === parts(now).year ? label : label + ' ' + p.year;
}

function formatTime(iso, timeZone) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: validZone(timeZone),
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).format(date);
}

function epoch(iso) {
  const ms = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(ms) ? ms : null;
}

/** Calendar day of an instant in a zone, as YYYY-MM-DD. */
function localDay(ms, timeZone) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: validZone(timeZone),
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(ms));
}

function plural(count, one, many) {
  return count + ' ' + (count === 1 ? one : many);
}

function possessive(name) {
  return /s$/i.test(name) ? name + '’' : name + '’s';
}

function mapsUrl(stop) {
  if (typeof stop.latitude !== 'number' || typeof stop.longitude !== 'number') return null;
  return (
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(stop.latitude + ',' + stop.longitude)
  );
}

/**
 * The first two useful parts of a spot address. Stored addresses are often
 * full map-data strings ("Ru Yum T'a, Jurong Lake Gardens, Lakeside (leisure),
 * Yuhua, ..., Singapore, 609959, Singapore"): the city is already shown next to
 * the address, and postcodes and regions add length without helping anyone
 * find the stop. A bare house number is joined to the street after it.
 */
function shortAddress(address, city) {
  if (!address) return null;
  const cityKey = (city || '').trim().toLowerCase();
  const parts = [];
  let number = null;
  for (const raw of String(address).split(',')) {
    const part = raw.trim();
    if (!part) continue;
    // A house number comes first, before any street; keep it for the next part.
    if (parts.length === 0 && number === null && /^\d+[a-z]?$/i.test(part)) {
      number = part;
      continue;
    }
    // A postcode alone, or the city with its postcode ("Singapore 018956").
    const words = part.replace(/\d/g, '').trim().toLowerCase();
    if (!words || words === cityKey) continue;
    parts.push(number !== null && parts.length === 0 ? number + ' ' + part : part);
    if (parts.length === 2) break;
  }
  return parts.length ? parts.join(', ') : null;
}

/** "Golden hour 18:32–19:01" style lines for the plan header. */
function lightLines(light) {
  if (!light) return [];
  const zone = light.timezone;
  const lines = [];
  const eveningStart = formatTime(light.golden_evening_start, zone);
  const sunset = formatTime(light.sunset, zone);
  const sunrise = formatTime(light.sunrise, zone);
  const morningEnd = formatTime(light.golden_morning_end, zone);
  if (eveningStart && sunset) lines.push({ label: 'Evening golden hour', value: eveningStart + '–' + sunset });
  if (sunrise && morningEnd) lines.push({ label: 'Morning golden hour', value: sunrise + '–' + morningEnd });
  return lines;
}

// ---------------------------------------------------------------------------
// Light bar
// ---------------------------------------------------------------------------

const HOUR = 60 * 60 * 1000;
// Two markers closer than this (percent of the bar) are drawn as one.
const TICK_MERGE_PERCENT = 7;

/**
 * One bar from an hour before sunrise to an hour after sunset, with the golden
 * windows and a numbered marker for each stop on that day.
 *
 * Needs sunrise and sunset. Either golden window may be missing (far north or
 * south the sun can stay too low to end one). Stops on another day get no
 * marker; stops outside the range sit at the end of the bar. Everything written
 * into a style attribute is a number computed here.
 */
function lightBar(light, stops = [], { mergePercent = TICK_MERGE_PERCENT } = {}) {
  if (!light) return '';
  const sunrise = epoch(light.sunrise);
  const sunset = epoch(light.sunset);
  if (sunrise === null || sunset === null || sunset <= sunrise) return '';

  const zone = light.timezone;
  const start = sunrise - HOUR;
  const span = sunset + HOUR - start;
  const pos = ms => Math.round(Math.min(1, Math.max(0, (ms - start) / span)) * 1000) / 10;
  const segment = (cls, from, to) =>
    from !== null && to !== null && to > from
      ? `<span class="${cls}" style="left:${pos(from)}%;width:${Math.round((pos(to) - pos(from)) * 10) / 10}%"></span>`
      : '';
  // Translating by the same percentage keeps a marker inside the bar at 0 and 100.
  const at = p => `left:${p}%;transform:translateX(-${p}%)`;

  const marks = stops
    .map((stop, index) => ({ number: index + 1, ms: epoch(stop.scheduled_at) }))
    .filter(m => m.ms !== null && (!light.date || localDay(m.ms, zone) === light.date))
    .sort((a, b) => a.ms - b.ms);

  const ticks = [];
  for (const mark of marks) {
    const p = pos(mark.ms);
    const previous = ticks[ticks.length - 1];
    if (previous && p - previous.p < mergePercent) previous.numbers.push(mark.number);
    else ticks.push({ p, numbers: [mark.number] });
  }

  const words = lightLines(light)
    .map(l => l.label + ' ' + l.value)
    .concat(marks.map(m => 'Stop ' + m.number + ' at ' + formatTime(new Date(m.ms).toISOString(), zone)));
  const label = ['Sunrise ' + formatTime(light.sunrise, zone), 'sunset ' + formatTime(light.sunset, zone)]
    .concat(words)
    .join(', ');

  return `<div class="lightbar" role="img" aria-label="${esc(label)}">
        <div class="track">${segment('day', sunrise, sunset)}${segment('gold', sunrise, epoch(light.golden_morning_end))}${segment('gold', epoch(light.golden_evening_start), sunset)}${ticks
          .map(t => `<span class="tick" style="${at(t.p)}">${t.numbers.join('·')}</span>`)
          .join('')}</div>
        <div class="ends"><span style="${at(pos(sunrise))}">${esc(formatTime(light.sunrise, zone))}</span><span style="${at(pos(sunset))}">${esc(formatTime(light.sunset, zone))}</span></div>
      </div>`;
}

// ---------------------------------------------------------------------------
// Plan content
// ---------------------------------------------------------------------------

/**
 * A stop is complete without a photo. Spot photos are deliberately not shown:
 * most were bulk imported with no recorded licence.
 */
function stopItem(stop, index, { planZone, light, now, demo }) {
  const zone = stop.timezone || planZone;
  const time = formatTime(stop.scheduled_at, zone);
  const ms = epoch(stop.scheduled_at);
  const otherDay =
    ms !== null && light && light.date && localDay(ms, light.timezone) !== light.date
      ? formatDate(stop.scheduled_at, zone, now)
      : null;
  const place = [stop.city, shortAddress(stop.address, stop.city)]
    .filter(Boolean)
    .join(' · ');
  const maps = demo ? null : mapsUrl(stop);
  const nameTag = demo ? 'p' : 'h3';
  return `<li class="stop">
          <span class="num" aria-hidden="true">${index + 1}</span>
          <div class="stop-body">
            <${nameTag} class="stop-name">${esc(stop.name)}</${nameTag}>
            ${place ? `<p class="muted">${esc(place)}</p>` : ''}
            ${otherDay ? `<p class="muted">${esc(otherDay)}</p>` : ''}
            ${stop.notes ? `<p class="note">${esc(stop.notes)}</p>` : ''}
            ${maps ? `<a class="maps" href="${esc(maps)}" rel="noreferrer">Directions</a>` : ''}
          </div>
          ${time ? `<time datetime="${esc(stop.scheduled_at)}">${esc(time)}</time>` : ''}
        </li>`;
}

/** Header facts shared by the page body and its link preview. */
function planFacts(data, now) {
  const plan = data.plan || {};
  const stops = Array.isArray(data.stops) ? data.stops : [];
  const zone = data.timezone || 'UTC';
  const ownerName = (data.owner && data.owner.display_name) || 'A photographer';
  return {
    plan,
    stops,
    zone,
    ownerName,
    title: plan.title || possessive(ownerName) + ' shoot plan',
    date: formatDate(plan.scheduled_for, zone, now),
    going: plural(data.crew_count || 1, 'person', 'people') + ' going'
  };
}

/**
 * Title, date, owner, status, light, notes and stops. `demo` drops headings and
 * links so the home page keeps its own heading outline and tab order.
 */
function planContent(data, now = new Date(), { demo = false } = {}) {
  const { plan, stops, zone, ownerName, title, date, going } = planFacts(data, now);
  const light = data.light || null;
  const lines = lightLines(light);
  const titleTag = demo ? 'p' : 'h1';
  const headTag = demo ? 'p' : 'h2';

  const banner =
    plan.status === 'cancelled'
      ? 'This shoot was cancelled.'
      : plan.status === 'completed'
        ? 'This shoot has already happened.'
        : null;

  const avatarUrl = data.owner && data.owner.avatar_url;
  const avatar = /^https:\/\//.test(avatarUrl || '')
    ? `<img class="avatar" src="${esc(avatarUrl)}" alt="" width="32" height="32" />`
    : `<span class="avatar" aria-hidden="true">${esc(ownerName.trim().charAt(0).toUpperCase() || '?')}</span>`;

  return `<${titleTag} class="plan-title">${esc(title)}</${titleTag}>
      <p class="date">${esc(date || 'Date to be set')}</p>
      <p class="owner">${avatar}<span>Planned by ${esc(ownerName)} · ${esc(going)}</span></p>
      ${banner ? `<p class="banner">${esc(banner)}</p>` : ''}
      ${lightBar(light, stops)}
      ${
        lines.length
          ? `<dl class="light">${lines
              .map(l => `<div><dt>${esc(l.label)}</dt><dd>${esc(l.value)}</dd></div>`)
              .join('')}</dl>`
          : ''
      }
      ${plan.notes ? `<p class="notes">${esc(plan.notes)}</p>` : ''}
      <${headTag} class="stops-head">${esc(plural(stops.length, 'stop', 'stops'))}</${headTag}>
      ${
        stops.length
          ? `<ol class="stops">${stops
              .map((s, i) => stopItem(s, i, { planZone: zone, light, now, demo }))
              .join('')}</ol>`
          : '<p class="empty">No stops yet.</p>'
      }`;
}

// ---------------------------------------------------------------------------
// Join
// ---------------------------------------------------------------------------

function storeFor(platform) {
  return platform === 'android' ? playStoreUrl('plan') : IOS_STORE_URL;
}

function storeLinks() {
  return `<p class="stores">
        <a href="${IOS_STORE_URL}" rel="noreferrer">App Store</a>
        <a href="${esc(playStoreUrl('plan'))}" rel="noreferrer">Google Play</a>
      </p>`;
}

const AFTER_INSTALL =
  'The plan opens when you first open the app. If it does not, tap this link in your chat again. Joining needs an account.';

/**
 * Join controls. On a phone the main button is a plain link to the store, so it
 * works without script; the script only copies the invite on the way out (the
 * app reads it on first launch). Opening the app by its scheme is the second
 * link, because on iOS a scheme without the app installed shows an error.
 */
function joinArea(token, platform, label) {
  const link = shareUrl(token);
  const openApp = `${APP_SCHEME}://j/${encodeURIComponent(token)}`;
  const button = (hidden, store) =>
    `<a class="button" id="join" href="${esc(store)}" rel="noreferrer"${hidden ? ' hidden' : ''}>${esc(label)}</a>`;
  const opener = hidden =>
    `<p class="open" id="open"${hidden ? ' hidden' : ''}><a href="${esc(openApp)}">Already have the app? Open</a></p>`;

  if (platform === 'desktop') {
    return `<div class="cta">
        <button class="button" id="copy" type="button" hidden>Copy link for your phone</button>
        ${button(true, IOS_STORE_URL)}
      </div>
      ${opener(true)}
      <p class="hint" id="hint" aria-live="polite">Open this link on your phone to join. Joining needs an account.</p>
      <p class="linktext">${esc(link)}</p>`;
  }

  return `<div class="cta">
        ${button(false, storeFor(platform))}
      </div>
      ${opener(false)}
      <p class="hint" id="hint">${AFTER_INSTALL}</p>`;
}

function joinScript(token) {
  // The token matched TOKEN_PATTERN before it got here; no user text is placed
  // inside this script.
  return `<script>
      (function () {
        var link = ${JSON.stringify(shareUrl(token))};
        var join = document.getElementById('join');
        var copy = document.getElementById('copy');
        var open = document.getElementById('open');
        var hint = document.getElementById('hint');

        function copyLink() {
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              return navigator.clipboard.writeText(link);
            }
          } catch (error) { /* best effort */ }
          return Promise.reject(new Error('no clipboard'));
        }

        // No preventDefault: the link itself takes the visitor to the store.
        if (join) join.addEventListener('click', function () { copyLink().catch(function () {}); });

        if (!copy) return;
        if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) {
          join.hidden = false;
          open.hidden = false;
          hint.textContent = ${JSON.stringify(AFTER_INSTALL)};
          return;
        }
        copy.hidden = false;
        copy.addEventListener('click', function () {
          copyLink().then(
            function () { hint.textContent = 'Link copied. Send it to your phone, then open it there.'; },
            function () { hint.textContent = 'Copying did not work. Select the link below instead.'; }
          );
        });
      })();
    </script>`;
}

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

function head({ title, description, url }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="robots" content="noindex, nofollow" />
    <meta name="referrer" content="no-referrer" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="CityFrame" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${esc(SHARE_IMAGE)}" />
    ${url ? `<meta property="og:url" content="${esc(url)}" />` : ''}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#f5f6fc" />
    <link rel="icon" href="/assets/icon-cityframe-v2-64.png" />
    <link rel="preload" href="${FONT_FILE}" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${STYLESHEET}" />
  </head>`;
}

const BRAND = `<a class="brand" href="/"><span class="brand-mark" aria-hidden="true"></span>CityFrame</a>`;

function page({ title, description, url, body, script = '', centred = false }) {
  return `${head({ title, description, url })}
  <body class="plan-page">
    <main class="planview${centred ? ' center' : ''}">
      ${BRAND}
      ${body}
    </main>
    ${script}
  </body>
</html>`;
}

function renderPlan(token, data, now = new Date(), platform = 'desktop') {
  const { plan, stops, ownerName, title, date, going } = planFacts(data, now);
  const evening = lightLines(data.light)[0];
  const description = [
    date || 'Date to be set',
    plural(stops.length, 'stop', 'stops'),
    going,
    evening ? evening.label + ' ' + evening.value : null
  ]
    .filter(Boolean)
    .join(' · ');

  // A finished or cancelled shoot offers no join, whatever the invite allows.
  const over = plan.status === 'cancelled' || plan.status === 'completed';
  const joinable = !over && Boolean(data.can_join);

  let actions = '';
  if (joinable) {
    actions = joinArea(token, platform, 'Join ' + possessive(ownerName) + ' crew');
  } else if (!over) {
    actions = `<div class="cta">
        <a class="button" href="${esc(storeFor(platform))}" rel="noreferrer">Get CityFrame</a>
      </div>
      <p class="hint">This invite has no places left. Ask ${esc(ownerName)} for a new link.</p>`;
  }

  const html = page({
    title,
    description,
    url: shareUrl(token),
    body: `${planContent(data, now)}
      ${actions}
      ${storeLinks()}
      <p class="organiser">Planning your own shoot? <a href="/">See what CityFrame does</a></p>`,
    script: joinable ? joinScript(token) : ''
  });
  return { status: 200, html };
}

const UNAVAILABLE = {
  expired: { status: 410, title: 'This invite has expired' },
  revoked: { status: 410, title: 'This invite was turned off' },
  not_found: { status: 404, title: 'This invite link doesn’t work' }
};

function renderUnavailable(reason) {
  const info = UNAVAILABLE[reason] || UNAVAILABLE.not_found;
  const description = 'Ask whoever sent it for a new link.';
  const html = page({
    title: info.title,
    description,
    centred: true,
    body: `<h1 class="plan-title">${esc(info.title)}</h1>
      <p class="muted">${esc(description)} CityFrame is the shoot planner for photographers and their crews.</p>
      ${storeLinks()}`
  });
  return { status: info.status, html };
}

/** Plan data unavailable (network, timeout): still let the visitor join. */
function renderFallback(token, platform = 'desktop') {
  // The preview could not be loaded (timeout, network or server error). The
  // plan may be fine, so the page offers a retry and the app, which loads the
  // plan itself; it never claims the visitor can join from here.
  const title = 'We couldn’t load this plan right now';
  const description = 'Try again in a moment, or open it in the CityFrame app to see the stops, times and crew.';
  const html = page({
    title,
    description,
    url: shareUrl(token),
    centred: true,
    body: `<h1 class="plan-title">${esc(title)}</h1>
      <p class="muted">${esc(description)}</p>
      <p><a class="retry" href="${esc(shareUrl(token))}">Try again</a></p>
      ${joinArea(token, platform, 'Open in CityFrame')}
      ${storeLinks()}`,
    script: joinScript(token)
  });
  return { status: 200, html };
}

function buildPage(token, result, now = new Date(), platform = 'desktop') {
  if (!result.ok) return renderFallback(token, platform);
  if (result.data.status !== 'ok') return renderUnavailable(result.data.status);
  return renderPlan(token, result.data, now, platform);
}

module.exports = {
  SHARE_ORIGIN,
  SITE_ORIGIN,
  APP_SCHEME,
  IOS_STORE_URL,
  ANDROID_STORE_URL,
  SHARE_IMAGE,
  FONT_FILE,
  STYLESHEET,
  playStoreUrl,
  platformOf,
  shareUrl,
  esc,
  formatDate,
  formatTime,
  shortAddress,
  lightLines,
  lightBar,
  planContent,
  renderUnavailable,
  buildPage
};
