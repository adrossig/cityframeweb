<!-- /autoplan restore point: /Users/adrienrossignol/.gstack/projects/cityframeweb/claude-compact-mode-488717-autoplan-restore-20261129-191146.md -->
# CityFrame website remake

_Written 2026-11-29. **Status: APPROVED by the owner 2026-11-29.**_

Approval answers: build on a local branch; the join button opens the store first; headline "Your shoot day, in one link."; the plan page hides database spot photos (also in link previews); the support address stays `adrien@aequinovare.com` and the owner sets up its mail before launch. Nothing is committed, pushed or deployed without the owner's approval.

## Build status (2026-11-29)

Built on the local branch `claude/compact-mode-488717` of the web repo. Not committed, pushed or deployed.

- Done: home page, plan page renderer and states, link page, legal pages restyled, `/get` redirects, security headers, share image, icons, `robots.txt`, `sitemap.xml`, CI workflow, README. 39 tests pass (`node --test tests/*.test.js`).
- Checked in a local preview at 1440px, 1280px and 375px; screenshot in `docs/plans/screens/home-desktop.png`.
- Not checked: `/get` header rules and real link previews (need a Vercel preview deployment), iOS Safari and in-app browsers on a device, the launch gate in 7.1.

## 0. Premises confirmed by the owner (2026-11-29)

1. The site leads with the crew plan link. Spots come second. The conversion goal is installs.
2. Domain: on hold until the name is checked (trademark search). The site is built with a placeholder; no purchase yet.
3. Photography: the owner's own photos. Until they arrive, the page uses code-drawn placeholders.
4. Version 1 limits accepted: only claim features that exist, no prices, no analytics or cookies, English only, plain HTML with no framework, nothing reaches production without the owner's approval.

These override anything below that conflicts with them.

## 1. Goal

Replace the current landing page with one that is attractive, matches what the app is for, and turns visitors into installs. Pick and recommend a domain that can be bought.

## 2. Research

### 2.1 Competitor landing pages (viewed 2026-11-29)

| Site | Leads with | Visual pattern | Sells crew planning |
| --- | --- | --- | --- |
| Locationscout | "The best places for photography and travel" | Full-bleed landscape, search box in hero, large counters (285.785 entries) | No |
| Explorest | Discover and photograph the world's greatest places | Full-bleed aerial photo, camera EXIF chips, region ticker, contributor faces | No |
| PhotoHound | "Discover the world's best photo spots" | Landscape photo, centred logo, store badges | No |
| Fotogoals | Best photo spots for trips and shoots (German) | Drone photo, rounded panels, counters | No |
| PhotoPills | "Shoot legendary photos" | Dated layout, sale pop-up over the hero | No |
| Super Scout Pro | "Your private locations database, supercharged" | Dark plum and orange, product screenshot, testimonials | No (location library for film offices) |

Every photo-spot site sells discovery with a landscape photo. None of them sells "the shoot plan your crew opens from a link".

### 2.2 Design references and current trends

- Flighty: one plain headline, a phone, and floating notification cards. The product proves itself through real events.
- Partiful: a share-a-link product. Loud condensed type and candid photography.
- Lux (Halide): dark, cinematic, product-led.
- Trend articles (mostly vendor blogs, treat as opinion): bento grids, scroll-driven animation (native CSS is widely supported), kinetic type in the hero only and played once, real product screens over illustrations, dark-first, WCAG 2.2.
- To avoid: heavy continuous motion, three identical feature cards, purple gradients, default font stacks.

Sources: [Locationscout](https://www.locationscout.net/), [Explorest](https://www.explorest.com/), [PhotoHound](https://www.photohound.co/), [Fotogoals](https://fotogoals.com/), [PhotoPills](https://www.photopills.com/), [Super Scout Pro](https://www.superscoutpro.com/), [Flighty](https://flighty.com/), [Partiful](https://partiful.com/), [Lux](https://www.lux.camera/), [Envato trends](https://elements.envato.com/learn/web-design-trends), [Netguru trends](https://www.netguru.com/blog/modern-web-design-trends), [web.dev, scroll-driven animations](https://web.dev/blog/web-platform-10-2026).

### 2.3 What the current site gets wrong

- The headline sells scouting, not the crew plan that the approved growth plan (2026-11-24) puts first.
- It claims production details (power, permits, access) that the data does not carry: of 1,828 published spots, 36 have parking data, there is no power field, and the lighting and logistics filters are placeholders.
- It shows no real product screen and no shared plan.
- Its mark (viewfinder brackets, amber) does not match the app icon (folded map, black and white).
- The hero photo is La Muralla Roja, a private residential building. A rental listing there states commercial photography is not permitted. It is a poor flagship image for a location app.

## 3. Domain

Registry and price checks run on 2026-11-29 (Vercel registrar and whois). Prices can change.

| Domain | State | First year | Renewal |
| --- | --- | --- | --- |
| **cityframeapp.com** (recommended) | available | $6.99 | $12.03 |
| getcityframe.com | available | $6.99 | $12.03 |
| cityframe.photo | available | $39.99 | $39.99 |
| cityframe.film | available | $75 | $75 |
| cityframe.studio | available | $4.99 | $45 |
| cityframe.fr | available (whois) | not quoted | not quoted |

Taken: `cityframe.com` (unrelated framing business, since 1999), `cityframe.app` (wallpaper generator), `cityframe.co`.

**Name collision:** `cityframe.io` was registered on 2026-11-26 and now serves "CityFrame — Book billboards across Cyprus". It is a second product with the same name.

**Trademark search (TMview, 2026-11-29, "cityframe" and "city frame", not legal clearance):** no exact software mark found in the EU, US or France. Found: `CITYFRAME`, Switzerland, class 9, registered (BURRI public elements AG); `City Frame`, EU application 019360541, class 25 clothing (dieseo GmbH); `City Frames`, Sweden, class 35, registered (City Screen AB). Until the owner decides on the name, the brand stays easy to swap: text wordmark, no custom lettering.

## 4. Claims the new site may make

Allowed (verified in the app or database):

- Build a shoot plan with stops and times.
- Invite the crew with one link. Without the app, the link opens a web page with the plan title, date, stops, notes and the golden hour for the plan date. Joining needs the app.
- Anyone who has the link can see the plan for 30 days. Crew names are never shown on the web page.
- Spots: 203 in Singapore, 1,828 published in 105 cities and 31 countries. Counts are a snapshot.
- Golden hour per spot. Map, aesthetic filters, save, add your own spot.
- Free: 1 shoot plan with up to 2 crew. Pro: unlimited plans and unlimited crew.
- iOS and Android, account required.

Not allowed (not built or not backed by data): collections (no screen can add a spot to one); blue hour; sun direction or sun arc; statuses or transit on the web plan view; filtering by light, power or parking; power or parking data as a general feature; permit guidance; call sheet or PDF export; offline packs; weather; availability or booking; prices; ratings or testimonials that do not exist.

## 5. Design direction: "one shoot day"

The page follows one day of a shoot. Light is the design system. The enemy it names is the messy group thread: pins, screenshots and "what time again?".

### 5.1 Tokens

- **Mark:** the app icon (folded map), plus the text wordmark "CityFrame".
- **Colour:** near-black `#0B0B0C`, paper `#F4F1EA`, golden hour `#F2A33C`. Dark sections: hero, plan page, the day. Paper sections: how it works, questions. On paper, `#F2A33C` is decorative fill only; amber text uses `#8A5300`.
- **Type:** Bricolage Grotesque for display, Instrument Sans for text. H1 52px/0.95 on phones, `clamp(64px, 7.5vw, 112px)`/0.92 on desktop. H2 `clamp(36px, 5vw, 64px)`. Body 17px (18px desktop). Captions at least 14px. Times 20px with tabular figures.
- **Layout:** cardless by default, asymmetric, left-aligned. Cards only where the card is the object (the plan, a message).

### 5.2 Signature visual: the light bar

One horizontal bar from one hour before sunrise to one hour after sunset. Both golden windows are amber. Numbered ticks mark the stops at their times. It appears in the hero plan, in the day section, in the share image, and is server-rendered on the plan page from the four light fields the backend already sends. Cases: no light data (no bar), stop without a time (no tick), stop outside the range (tick pinned to the end).

### 5.3 Home page

```
PHONE                                   DESKTOP (12 columns)
nav 56px: mark · Get the app            copy 1-6            plan (360px) 7-12
H1 "Your shoot day,                     H1, sentence        faded thread fragments
    in one link."                       stores · QR         behind the plan
one 17px sentence
one store button (this platform)
"Free: 1 plan, up to 2 crew. Account required."
plan, no device bezel, top visible by about 420px
```

```
NAV            mark + wordmark · How it works · Spots · Questions · Get the app
HERO           "Your shoot day, in one link." (replaces the earlier line)
               thread fragments resolve into one link, then into the plan
HOW IT WORKS   three app screens: add stops and times · send the link · crew joins
THE DAY        light bar large, stops in time order: sunrise, golden hour, sunset
THE SPOTS      dot map of the Singapore spots drawn from their coordinates (no names,
               no photos), "203" large, other dense cities with counts, aesthetic names
QUESTIONS      does my crew need the app? who can see my plan? is it free? which cities?
CLOSE          store buttons, the same free-plan line
FOOTER         support · privacy · terms
```

Order of attention: brand and headline, then the plan, then the store button.

**Motion (two, both off under `prefers-reduced-motion`):** the hero entrance plays once and never animates the H1; the light bar fills with scroll (CSS scroll-driven animation). The HTML ships the final state, so nothing is hidden without script, support or motion.

**Desktop visitors:** store badges plus a QR code "Scan to install" pointing to `/get`, which redirects iOS and Android to their store and everyone else to the home page.

### 5.4 Plan page (the surface invited people see)

A full redesign, not a reskin. The home page demo looks exactly like it and shows only what it renders.

- Order: title, date, owner and crew count, status banner, light bar with the times, notes, stops, one sticky button.
- Stops are photo-less: number, time, name, place, Directions. Database spot photos are not shown, on the page or in link previews.
- Join: the primary button is a real link to the store for this platform. On click it copies the plan link (`writeText` called synchronously, default navigation not prevented). The server picks the platform from the user agent; a script corrects iPadOS, which reports itself as a Mac. A second link, "Already have the app? Open", uses the app scheme. Copy: "After installing, tap this link in your chat again. Joining needs an account." Desktop: "Copy link" with a success or failure message, the link shown as text, and both stores.
- Only the button is sticky. Store links and the line for organisers sit below the stops.
- Precedence: cancelled or completed (no join, today they still show it), then invite used up (`can_join` false), then joinable. There is no "crew full" page state: the backend does not report it. A full crew means the organiser gets a request.
- States: joinable, cancelled, completed, invite used up, expired, revoked, not found, backend timeout, no date, no stops, no photos, long title, many stops, desktop width.
- Light bar data: drawn only when sunrise and sunset exist; either golden window may be missing (high latitudes); ticks only for stops on the light date, other days are date-labelled; positions computed from timestamps; tick numbers match the list; times stay as text.

### 5.5 Other pages

`privacy.html`, `terms.html`, `support.html` and `link.html` get the same tokens, mark and type. Legal text does not change.

## 6. Imagery

- Product screens: built in HTML and CSS to match the real plan page and app, with an invented sample plan. No personal data.
- No grey placeholder boxes. The page is complete with type, the light bar and the dot map. The owner's own photos can be added later.
- Share image: new file, dark, short headline and the light bar, everything important inside the central 630px square. It is also the plan page default instead of `assets/cityframe-hero.jpg` (La Muralla Roja).
- Spot photos in the database were bulk imported with no recorded licence (growth plan S5). The marketing pages do not use them.

## 7. Technical approach

```
                      vercel.json
        /  ----------> index.html ----+
        /s/:id ------> link.html -----+--> /site.css  (root, revalidated)
        /support etc -> *.html -------+
        /j/:token ---> api/plan.js ---+        api/_lib/planView.js  (render)
                           |                        ^
                           v                        |
                plan-invite-preview (Supabase)      scripts/build-demo.js writes
                                                    the demo into index.html
        /get --------> redirect by user agent (App Store, Play, else /)
        /.well-known/* untouched
```

- Static HTML, CSS and a small script. No framework and no build step at deploy time. Vercel keeps serving the repository as it is.
- One stylesheet, `/site.css`, shared by every page including the plan view. Root paths only, because `link.html` is served under `/s/`.
- The plan view renderer moves to `api/_lib/` (underscore folders do not become functions). The home page demo is generated from it by a committed script; a test fails if the two drift.
- `SHARE_ORIGIN` (frozen: `cityframe-eight.vercel.app`, used for invite links) is separated from `SITE_ORIGIN` (canonical and share images, overridable by environment for previews). Neither ever points at a domain that is not owned.
- `/get`: three redirects with `permanent: false`, Android first, then iPhone and iPad, then `/`. The Play link carries a referrer and never a token. iPad reporting as Mac lands on the home page, which shows both stores. Verified on a preview deployment.
- Static pages ship both store buttons; script highlights the visitor's platform.
- Headers: `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'`, and on `/j/*` an `img-src` limited to this site, the Bunny CDN, Supabase storage and Google avatars.
- Unchanged: `.well-known/*`, the `/s` and `/j` routes, the plan view data contract.
- `/assets/*` is cached for one year as immutable, so changed images need new file names.
- All content is visible without JavaScript.
- Budget: first load under 600 KB, script under 15 KB, largest contentful paint under 2.0 s on a mid phone. Fonts from Google Fonts, as today.
- SEO: title, description, canonical, Open Graph image (1200 x 630), `MobileApplication` structured data without ratings, `sitemap.xml`, `robots.txt` (which must not disallow `/j` or `/s`, so chat previews keep working), iOS smart app banner.
- Install source: Google Play links carry a `referrer` tag, with separate values for home, plan page and QR. App Store campaign links are added if the owner provides the provider token.
- Dot map: exported once from published Singapore spots only, as rounded projected points with no names.
- No analytics scripts and no cookies are added.
- Tests run in a GitHub Action, because a push to `develop` deploys production.
- Work happens on a branch. Nothing is pushed to `develop` without the owner's approval.

## 7.1 Launch gate (before production)

1. The 1.0.9 store build is live. On 2026-11-29 the public App Store lookup still shows 1.0.1 (2026-09-20), so free invites may open a paywall for store users.
2. One plan is shared from a store install and opened on a second phone without the app.
3. The link preview is checked in WhatsApp and iMessage.
4. The support address receives mail. `aequinovare.com` has no MX record today.

Testing before production uses an unprotected preview deployment, a hand-edited invite link and an account excluded from the day-45 scoreboard (preview renders write real view rows).

## 8. Domain move

1. Owner buys the domain and adds it to the Vercel project.
2. `SITE_ORIGIN` (canonical and Open Graph URLs) moves to the new domain. `SHARE_ORIGIN` does not move.
3. `cityframe-eight.vercel.app` keeps serving `/.well-known/*`, `/s/*` and `/j/*` with no redirect, because shipped builds have that host baked in.
4. A later app build adds the new domain to associated domains and intent filters, then `SHARE_LINK_DOMAIN` can change.
5. A mail address on the new domain can later replace the contact address. A working address is required before launch (section 7.1) and does not wait for the domain.

## 9. Not in scope

- Spot and city pages for search engines (growth plan 6.2): blocked on photo rights.
- French version of the site.
- Blog, press kit, web sign-up, web app.
- App changes.

---

# Review record (/autoplan, 2026-11-29)

Codex was not available (authentication missing), so every outside voice below is a single Claude subagent. Mode: SELECTIVE EXPANSION.

## CEO review

### Premises

| Premise | Verdict |
| --- | --- |
| A better landing page turns visitors into installs | Weak. The homepage has no planned traffic source, and installs were not measurable. Fixed in part by store referrer tags. |
| The crew plan is the wedge | Assumed (growth plan says so). The day-45 gate on 2027-01-08 may change it, so hero copy stays easy to swap. |
| The plan link is free for store users | Not yet true on the store build. Added to the launch gate. |
| The four premises in section 0 | Confirmed by the owner. |

### What already exists

| Need | Existing code | Reuse |
| --- | --- | --- |
| Shared plan page | `api/plan.js` (server rendered, 18 tests) | Keep data contract and escaping; redesign markup and style |
| Open-in-app and store redirect | `link.html` | Keep script; restyle |
| Legal and support copy | `privacy.html`, `terms.html`, `support.html`, `legal.css` | Keep text; restyle |
| Store URLs | `link.html`, `api/plan.js`, `index.html` | Same URLs, plus referrer tag on Play |
| Golden hour data | `plan-invite-preview` edge function (`light`) | Sample plan uses real computed values |

### Dream state

```
CURRENT                       THIS PLAN                       12 MONTHS
one dark landing,             honest page about the crew      city and spot pages rank,
claims beyond the data,  -->  plan, one visual system     --> plan page is the main way in,
mark differs from app,        across all pages, plan page     own domain with app links,
plan page is plain            built to convert                French version
```

### Alternatives

| Approach | Effort (CC) | Risk | Verdict |
| --- | --- | --- | --- |
| Rewrite in static HTML and CSS | about 2 h | Low | Chosen |
| Astro static site | about 4 h | Changes deploy and how `.well-known` is served | Rejected for now; revisit with city pages |
| Site builder (Framer or similar) | about 2 h | Splits hosting from `/s`, `/j` and app link files | Rejected |

### Error and rescue registry

| Codepath | What can fail | Rescue | Visitor sees |
| --- | --- | --- | --- |
| Web fonts | Not loaded | System fallback stack, `font-display: swap` | Readable page |
| Photos | Missing or slow | Fixed aspect boxes with a gradient behind | Finished layout |
| Script | Blocked or errors | Content does not depend on it | Full page |
| Scroll animation | Browser lacks support | `@supports` guard | Static light band |
| `api/plan.js` preview | Timeout or non-200 | Existing fallback screen | "Open in CityFrame" |
| `link.html` clipboard | Denied | Existing timeout then store redirect | Store page |
| Store button | Unknown platform or desktop | Show both stores | Two buttons |

### Failure modes

| Mode | Severity | Covered by |
| --- | --- | --- |
| Association files changed or redirected, app links stop opening | Critical | Files not touched; test asserts content |
| Restyle drops HTML escaping in the plan page | Critical | Existing escaping tests stay; add one for new fields |
| Old cached CSS or image served for a year | High | CSS outside `/assets`; new file names |
| Site claims a feature that does not exist | High | Claims list; test for forbidden phrases |
| Production deploy before 1.0.9 | High | Launch gate |

### Sections 1 to 10

1. **Architecture:** static pages plus one function. One shared stylesheet outside `/assets`. No new service.
2. **Errors:** see registry. No silent failure left.
3. **Security:** no new input. Plan page keeps escaping, `noindex`, `no-store`. Third-party fonts are the only external request (decided in the eng review).
4. **Interaction edges:** desktop visitor, iPad, in-app browsers (Instagram) and no-script are listed as states for the design review.
5. **Code quality:** design tokens are repeated in `api/plan.js` because it renders without a build step. Accepted, with a comment pointing to the source file.
6. **Tests:** add static checks for links, store URLs, association files and forbidden claims.
7. **Performance:** budgets in section 7.
8. **Observability:** Vercel logs and store-side install sources only.
9. **Deployment:** branch preview first. Rollback is a revert pushed to `develop`, about 10 seconds to deploy.
10. **Trajectory:** fully reversible. City pages can later be added as functions beside `api/plan.js`.

### Outside voice (Claude subagent)

8 findings: 2 critical, 5 high, 1 medium. Verified here: store version 1.0.1, no invite revoke screen, no way to add a spot to a collection, plan page shows database photos and the old hero image, no MX record.

```
CEO CONSENSUS (single model)
Dimension                        Claude   Codex   Consensus
1. Premises valid?               partly   n/a     n/a
2. Right problem?                partly   n/a     n/a
3. Scope calibrated?             no       n/a     n/a (plan page raised)
4. Alternatives explored?        partly   n/a     n/a
5. Competitive risk covered?     partly   n/a     n/a
6. Six-month trajectory sound?   at risk  n/a     n/a
```

### Completion summary

Scope: plan page promoted to main surface; collections, blue hour and sun arc claims removed; Free & Pro section folded into Questions; launch gate added; store referrer tags and smart app banner added. Deferred: QR code on desktop, city pages, French. Open for the owner: H1 wording, imported photos on the plan page, support address.

## Design review

No `DESIGN.md` exists; the tokens above become the design system. No mockup tool was available, so no image mockups were generated. Page type: marketing landing page plus one task page (the plan view).

| Pass | Before | After | Change |
| --- | --- | --- | --- |
| 1 Information hierarchy | 5 | 9 | Phone and desktop order specified; plan visible in first screen |
| 2 Interaction states | 3 | 9 | Plan page state list; no-script, reduced motion, desktop |
| 3 Journey | 5 | 8 | Join flow store-first; free limit and account stated early |
| 4 Generic-design risk | 6 | 9 | Light bar and dot map are specific to this product |
| 5 Design system | 3 | 7 | Tokens defined; a `DESIGN.md` can follow |
| 6 Responsive and accessibility | 5 | 9 | Type scale, contrast rule for amber, 44px targets, skip link, focus states |
| 7 Open decisions | 4 | 9 | Remaining ones are listed at the approval gate |

### Interaction states

| Surface | Loading | Empty | Error | Success | Partial |
| --- | --- | --- | --- | --- | --- |
| Home | Text first, fonts swap | n/a | Works with no script | Store opens | Unknown platform: both stores |
| Plan page | Server rendered | "No stops yet" | Timeout: "Open in CityFrame" | Store or app opens | No date, no light, no photos |
| `link.html` | Spinner with text | n/a | Store button after timeout | App opens | No clipboard |
| `/get` | Redirect | n/a | Falls back to home | Store | Desktop: home |

### Journey

| Who | Step | Feels | Design answer |
| --- | --- | --- | --- |
| Invited person | Taps link in chat | "What is this?" | Title, owner and date first; no install needed to read |
| Invited person | Wants to join | Wary of installing | Plain button to the right store; "tap the link again" |
| Organiser | Lands on home | "Is this for me?" | Thread mess resolves into one link |
| Organiser | Considers install | "What is the catch?" | Free limit and account stated under the button |
| Desktop visitor | Cannot install | Dead end | QR code |

### Litmus checks (single model; Codex unavailable)

Brand clear in first screen: yes. One visual anchor: yes (the plan). Scannable by headlines: yes. One job per section: yes. Cards needed: only plan and messages. Motion serves hierarchy: yes. Premium without shadows: yes.

### Outside voice (Claude subagent)

10 findings: 2 critical, 7 high, 1 medium. All adopted. Verified here: the full-crew button points to the App Store for everyone, and Join without script reloads the page.

## Engineering review

### Scope challenge

The work touches more than 8 files, which is expected: five pages share one visual system. No new service, database change or backend change. Two new helpers: `api/_lib/planView.js` and `scripts/build-demo.js`. Scope kept. Mode: big change.

### What already exists

`api/plan.js` (rendering, escaping, formatting, 18 passing tests), `link.html` (platform detection and store redirect), `legal.css`, `vercel.json` rewrites and headers.

### Findings by area

| Area | Finding | Decision |
| --- | --- | --- |
| Architecture | Demo and plan page would drift | Generate demo from the renderer; equality test |
| Architecture | Shared CSS under `/assets` would be cached a year | Root `/site.css` |
| Architecture | One constant drives invite links and images | Split `SHARE_ORIGIN` and `SITE_ORIGIN` |
| Quality | Restyle in three places | One stylesheet, renderer in `api/_lib/` |
| Quality | Cancelled plans show Join | Status precedence |
| Security | No CSP, any `avatar_url` loads | `img-src` on `/j/*`, `nosniff`, `frame-ancestors` |
| Security | SVG and style values from data | Only finite numbers; names escaped; no user data inside scripts |
| Performance | One more request on the plan page for CSS | Accepted; small file, revalidated |

### Test diagram

| New path | Test |
| --- | --- |
| Light bar: full data, no golden window, no light, stop off-date, overlapping ticks | Unit, `node --test` |
| Join area: iOS, Android, desktop, unknown, crossed with joinable, used up, cancelled, completed | Unit |
| Escaping of title, notes, stop name, owner, in HTML and SVG | Unit (extend existing) |
| No join script when there is no join | Unit |
| Demo in `index.html` equals renderer output | Unit |
| `vercel.json`: `/s`, `/j`, `.well-known` never redirected; `/get` rules temporary | Contract |
| `.well-known` files unchanged | Contract (hash) |
| Every local `href` and `src` exists; images have `alt` and size | Static |
| Forbidden claims absent | Static |
| Store URLs correct; no token in referrer | Static and unit |
| `link.html` keeps clipboard and fallback behaviour | Static |
| `robots.txt` does not disallow `/j` or `/s` | Static |
| `/get` behaviour, link previews, app links | Manual on a preview deployment |
| Phone 375px, desktop 1440px, reduced motion, no script | Manual in the browser |

### Failure modes

| Path | Realistic failure | Test | Handling | Visible |
| --- | --- | --- | --- | --- |
| `/get` | Permanent redirect cached by browsers | Contract | `permanent: false` | Correct store |
| Light bar | Missing golden times | Unit | Bar without window | Yes |
| Join | Clipboard rejected in an in-app browser | Manual | Hint to tap the link again | Yes |
| Plan page | Backend timeout | Existing unit | Fallback page with correct platform | Yes |
| Preview deploy | New share image 404 | Manual | `SITE_ORIGIN` override | Yes |
| CSP | Legitimate avatar host blocked | Manual | Letter avatar fallback is not automatic | Broken image, low risk |

No critical gap: no path is silent, untested and unhandled at once.

### Outside voice (Claude subagent)

10 findings: 5 high, 4 medium, 1 low-medium. All adopted. Verified here: `can_join` depends only on invite use count, the crew cap returns `pending` at join time, and the app creates invites with no use limit.

```
ENG CONSENSUS (single model)
Dimension                        Claude   Codex   Consensus
1. Architecture sound?           yes after changes   n/a   n/a
2. Tests sufficient?             no, extended        n/a   n/a
3. Performance addressed?        yes                 n/a   n/a
4. Security covered?             partly, extended    n/a   n/a
5. Error paths handled?          partly, extended    n/a   n/a
6. Deployment risk manageable?   yes with gate       n/a   n/a
```

### Completion summary

Scope challenge: big change. Architecture 3, quality 2, security 2, performance 1. Test diagram written. Critical gaps 0. Not in scope and what exists written. Follow-ups in `docs/TODOS.md`. Test plan saved under `~/.gstack/projects/cityframeweb/`. Review dashboard logs were not written: the gstack log tool is not installed.

## Developer experience review

Skipped: no developer-facing scope. The audience is photographers, video crews and invited people.

## Cross-phase themes

- **The plan page matters more than the home page** (CEO, design, engineering).
- **The site must not promise what the product does not do** (CEO, design, engineering): claims list, free limit stated early, no crew-full state.
- **Production readiness depends on things outside the site** (CEO, engineering): 1.0.9 in stores, a working support address, a preview test.

## Implementation tasks

| # | Priority | Task | Files |
| --- | --- | --- | --- |
| 1 | P1 | Tokens and shared stylesheet | `site.css` |
| 2 | P1 | Renderer, light bar, states, join flow, tests | `api/_lib/planView.js`, `api/plan.js`, `tests/` |
| 3 | P1 | Home page with generated demo | `index.html`, `scripts/build-demo.js` |
| 4 | P1 | Restyle link, support, privacy, terms | `*.html`, `legal.css` |
| 5 | P1 | Redirects and headers | `vercel.json` |
| 6 | P2 | Dot map, QR code, share image | `assets/` |
| 7 | P2 | SEO files, CI, ignore list, README | `sitemap.xml`, `robots.txt`, `.github/`, `.vercelignore`, `README.md` |

## Decision audit trail

<!-- AUTONOMOUS DECISION LOG -->

| # | Phase | Decision | Class | Principle | Rationale | Rejected |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | CEO | Selective expansion mode | Mechanical | P6 | Autoplan default | Other modes |
| 2 | CEO | Static HTML, no framework | Mechanical | P5 | Owner premise 4 | Astro, site builder |
| 3 | CEO | Launch gate on 1.0.9, second phone, previews, mail | Mechanical | P1 | Headline loop must work | Ship on design alone |
| 4 | CEO | Remove collections, blue hour, sun arc claims | Mechanical | P1 | Not built | Keep |
| 5 | CEO | Plan page becomes a main surface | Taste | P2 | Invited people see it | Reskin only |
| 6 | CEO | Keep the scroll-linked motion, CSS only | Taste | P6 | Owner asked for current trends | Cut it |
| 7 | CEO | Free and Pro section folded into Questions | Taste | P5 | Less to read | Two columns |
| 8 | CEO | Store referrer tags, smart app banner | Mechanical | P2 | Measures installs without cookies | Analytics |
| 9 | CEO | Defer city pages and French | Mechanical | P3 | Blocked or excluded | Build now |
| 10 | Design | Join opens the store first; "Open" second | Taste | P5 | Avoids iOS "address is invalid" | Scheme first |
| 11 | Design | Light bar as signature visual, also on plan page | Mechanical | P1 | Specific to the product | Sun arc |
| 12 | Design | "How it works" with three app screens | Mechanical | P1 | The app was never shown | Repeat the plan |
| 13 | Design | Dot map instead of photos | Taste | P3 | No rights risk, distinct | Placeholders |
| 14 | Design | QR code and `/get` | Mechanical | P2 | Desktop dead end | Defer |
| 15 | Design | Dark and paper sections, two motions, no hover reveal | Mechanical | P5 | Contrast and touch | Open choice |
| 16 | Design | Free limit and account stated under the button | Mechanical | P1 | Honest | Questions only |
| 17 | Eng | No crew-full state; status precedence | Mechanical | P5 | Backend cannot report it | New backend field |
| 18 | Eng | Light bar edge rules | Mechanical | P1 | High latitude, multi-day | Happy path |
| 19 | Eng | Split share and site origin | Mechanical | P5 | Domain move would break joins | One constant |
| 20 | Eng | Generated demo with equality test | Mechanical | P4 | No drift | Hand copy |
| 21 | Eng | Root stylesheet shared everywhere | Mechanical | P4 | One source | Inline copies |
| 22 | Eng | Security headers and CI | Mechanical | P1 | Push deploys production | None |
| 23 | Eng | Keep Google Fonts | Taste | P3 | Same as today, no download | Self-host |
