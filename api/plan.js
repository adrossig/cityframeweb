// GET /j/:token, rewritten here by vercel.json (/api/plan?token=:token).
//
// The web plan view: a shared shoot-plan invite rendered as a page, so the
// crew can read the plan without installing the app. People who have the app
// never reach this page; Universal Links and App Links open /j/* in the app.
//
// The page is server-rendered so chat apps (WhatsApp, iMessage, Slack) show
// the plan's title, date and golden hour in the link preview. Markup lives in
// `_lib/planView.js`. Plan data comes from the Supabase edge function
// `plan-invite-preview`, which returns a fixed, minimal set of fields: plan,
// stops, notes, the owner's name and a crew count. Crew names never leave the
// app.
//
// The page is noindex and never cached: it names the plan owner, and the plan
// can change or the invite can be revoked at any time.
//
// CommonJS on purpose: this project has no package.json or build step, and
// Vercel runs a CommonJS function in /api without configuration.

const {
  buildPage,
  renderUnavailable,
  platformOf,
  esc,
  formatDate,
  formatTime,
  shortAddress
} = require('./_lib/planView.js');

const PREVIEW_ENDPOINT =
  process.env.PLAN_PREVIEW_URL ||
  'https://ujshsywocmfjapphhdzt.supabase.co/functions/v1/plan-invite-preview';
const PREVIEW_TIMEOUT_MS = 3500;

// The only images on this page are this site's own and the owner's avatar.
const CONTENT_SECURITY_POLICY =
  "img-src 'self' data: https://ujshsywocmfjapphhdzt.supabase.co https://lh3.googleusercontent.com; " +
  "frame-ancestors 'none'; base-uri 'self'; object-src 'none'";

// Matches generate_invite_token(): base64url of 16 random bytes.
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

// Chat apps and crawlers fetching a link preview. iMessage identifies as
// facebookexternalhit + Twitterbot. Counted apart from people opening the page.
const PREVIEW_AGENT =
  /facebookexternalhit|facebot|whatsapp|slackbot|twitterbot|telegrambot|discordbot|linkedinbot|skypeuripreview|applebot|googlebot|bingbot|redditbot|embedly|pinterest|vkshare|bot\b|crawler|spider/i;

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

/**
 * Asks the edge function for the plan. Resolves { ok: true, data } or
 * { ok: false } on a network error, timeout or non-200; the page then falls
 * back to a plain "open in CityFrame" screen instead of failing.
 */
async function fetchPreview(token, source, fetchImpl = fetch) {
  const url =
    PREVIEW_ENDPOINT +
    '?token=' +
    encodeURIComponent(token) +
    '&source=' +
    encodeURIComponent(source);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PREVIEW_TIMEOUT_MS);
  try {
    const response = await fetchImpl(url, { signal: controller.signal });
    if (!response.ok) return { ok: false };
    const data = await response.json();
    if (!data || typeof data.status !== 'string') return { ok: false };
    return { ok: true, data };
  } catch (error) {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

async function handler(req, res) {
  const raw = req.query && req.query.token;
  const token = Array.isArray(raw) ? raw[0] : String(raw || '');

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);

  // A HEAD probe (some chat apps send one before the GET) gets headers only,
  // and does not count as a view.
  if (req.method === 'HEAD') {
    res.statusCode = TOKEN_PATTERN.test(token) ? 200 : 404;
    return res.end();
  }
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    return res.end();
  }

  if (!TOKEN_PATTERN.test(token)) {
    const page = renderUnavailable('not_found');
    res.statusCode = page.status;
    return res.end(page.html);
  }

  const agent = String(req.headers['user-agent'] || '');
  const source = PREVIEW_AGENT.test(agent) ? 'link_preview' : 'web';
  const page = buildPage(
    token,
    await fetchPreview(token, source),
    new Date(),
    platformOf(agent)
  );
  res.statusCode = page.status;
  return res.end(page.html);
}

module.exports = handler;
module.exports.buildPage = buildPage;
module.exports.fetchPreview = fetchPreview;
module.exports.formatDate = formatDate;
module.exports.formatTime = formatTime;
module.exports.shortAddress = shortAddress;
module.exports.esc = esc;
module.exports.PREVIEW_AGENT = PREVIEW_AGENT;
