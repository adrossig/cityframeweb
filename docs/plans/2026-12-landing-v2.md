<!-- /autoplan restore point: new file, no earlier state (2026-12-01) -->
# Landing page v2: the app's look, real screens, built to convert

Status: **APPROVED by the owner, 2026-12-01**, with the gate answers below. Branch `claude/compact-mode-488717` (PR #2, not merged).

This plan builds on `2026-11-website-redesign.md`. It replaces that plan's §5.1 tokens and §6 imagery. Its other rules still apply: claims are limited to what the app does, there are no prices, no analytics, no cookies, the site is English only and plain HTML, and nothing reaches production without the owner's approval.

## Gate answers (2026-12-01)

- **User Challenge 1:** build v2 now (the owner's direction stands). Store-listing exports come from the same captures.
- **User Challenge 2:** add cookieless measurement. Vercel Web Analytics (no cookies, no personal data); one line added to `privacy.html`. This replaces the 2026-11 "no analytics" rule for the website only. Store-button clicks are tracked as custom events if the Vercel plan allows them; otherwise page views only.
- **Store buttons:** official, unmodified Apple and Google badges, downloaded from their marketing pages.
- **Fonts:** self-host Inter, subset to woff2 from the app's own Inter files (`fonttools` installed for the conversion).
- **Not asked, auto-decided:** the plan page gets a restyle plus state checks, not a full redesign.

## 0. Premises (to confirm at the gate)

**Confirmed by the owner, 2026-12-01:**
- D1: screenshots use only spots whose photos the owner owns.
- D2: the crew plan leads, and discovery is shown as the path into it.
- D3: demo accounts in production, excluded from the day-45 gate.
- D4: v2 is built on the same branch, so PR 2 grows into the single website launch.

1. **The headline stays on the crew plan.** The approved growth plan (2026-11-24) sets crew planning as the only differentiator against about 10 photo-spot apps. Discovery is shown as the content inside plans, not as the pitch.
2. **The site takes the app's design system.** This means the light cool-grey ground, white cards, Inter, near-black ink, the app blue and the amber golden-hour band. The dark, paper and amber look with Bricolage goes away. The owner asked for this directly.
3. **Product images become real app screenshots**, captured from the iOS simulator. They replace the HTML imitations, which are drawn in the site's style rather than the app's.
4. **Screenshot content is staged**, using a demo account with an invented plan. No real user, crew name or private plan appears.
5. **Photos in screenshots follow the owner's answer at the gate.** The 2026-11 plan hid database spot photos because their licence is unknown. Real app screens show those photos on almost every screen, including the plan stops.

## 1. Goal and how success is read

- **Goal:** more visitors become installs. The page has one job: send the visitor to the right store with a clear idea of what they will get.
- **Measuring without analytics or cookies:**
  - Google Play already gets `referrer=utm_source=cityframe_web&utm_medium=home|plan|qr`, which Play Console reports.
  - App Store campaign links (`?pt=<provider token>&ct=web_home`) show page views and downloads by campaign in App Store Connect, with nothing stored in the browser. This needs the owner's provider token, which is found in App Store Connect under Analytics.
  - Read before and after launch: store page views from the web, the conversion rate, and installs per campaign.

## 2. What the site sells vs what the app does

Checked against the app at `2a8edeb` (develop, 1.0.9 plus PR 24) and the simulator on 2026-12-01.

| Site says or shows | App reality | Verdict |
|---|---|---|
| Hero: "Your shoot day, in one link." | Shoot plans exist. A plan starts from a spot, via "Add to a shoot plan", then "Create plan & add spot". After login the first screen is spot discovery (Home). | True, but the path is hidden. Show the real path: find a spot, add it to a plan, send the link. |
| "Pick spots from the map. Give each stop an arrival time and a note." | The Add to Planner sheet has ARRIVAL TIME and STOP NOTES. | True. Use the real sheet as a screenshot. |
| "Send one link... opens as a web page" | True: `/j/:token` plan page. | Keep. |
| "Two crew join free from the link." | True: the cap is enforced server-side in `accept_plan_invite`. | Keep. |
| "Plan with the light": sunrise, sunset, both golden hours for the plan date | True for plans. Home also shows today's golden hour for the city, and spot detail shows it per spot. | Keep. Add the Home band: it is the first thing a new user sees. |
| "1,828 spots in 105 cities", city counts | A snapshot from 2026-11-29. Spots change. | Re-query at build time. Keep the "counts are a snapshot" rule. |
| "Filter by look": 8 aesthetics | The app has 10 (it adds Cottagecore and Romantic). | Fix the list. |
| Product images: plan card, sheets, crew list drawn in the site's style | The real UI differs: light ground, Inter, blue, photos on stops. | Replace with real screenshots (§4). |
| Look: dark ink, paper, amber, Bricolage Grotesque | The app: `#F5F6FC` ground, white cards, Inter, `#0D111C` ink, blue `#367BE2`, amber band. | Replace (§3). |
| Not shown on the site | Home discovery rows and search, the Explore map, Saved lists, "+" to add your own spot, profiles, follows, collab requests, notifications, star ratings. | Show discovery, the map, saved spots and adding a spot. Leave out social features (not the differentiator, thin data). Never show ratings: they read "0.0" everywhere today. |

**Side findings for the app, not this site:**
- The auth home screen uses indigo `#4338CA`, while the rest of the app uses `#367BE2`.
- Ratings show "0.0" on every card.
- `themeTokens.colors` still describes a dark theme (white text) that the light screens no longer use.

All three go to `docs/TODOS.md`.

## 3. App design system, applied to the web

Source: `mobile_app/src/theme/palette.ts`, `onboardingTheme.ts`, `fonts.ts`, `borderRadii.ts`, `GoldenHourBand.tsx`, and the plan screen styles.

| Token | App source | Web value | Use |
|---|---|---|---|
| ground | `palette.gray50` (screen background) | `#F5F6FC` | page background |
| surface | white cards | `#FFFFFF` | cards, header pill, FAQ |
| line | `palette.gray150` | `#D2D9EE` | borders |
| ink | `palette.gray900` | `#0D111C` | headings, body, primary button |
| ink-2 | `palette.gray600` | `#404A67` | secondary text |
| ink-3 | `palette.gray500` (AA on white per `onboardingTheme`) | `#5D6785` | captions, at least 14px |
| accent | `palette.primary` | `#367BE2` | active states, icons, large text only (3.9:1 on white) |
| accent-text | `palette.blue500` | `#1267D6` | links and small blue text (AA) |
| accent-soft | `palette.blue50` | `#F3F5FE` | active pill behind icons, as in the tab bar |
| gold-bg | `palette.gold50` | `#FFF5E8` | golden-hour band |
| gold-text | `palette.gold500` | `#905C10` | text on the band |
| gold-icon | `palette.gold300` | `#DB900B` | sun icons, light bar fill |

- **Type:** Inter 400, 500 and 600, as in the app (`fonts.ts` ships no 700). The headline weight is 600, as in `headlineLarge`. The web scale is larger than the app's: H1 `clamp(44px, 6.2vw, 84px)`/1.0 with -0.035em tracking; H2 `clamp(32px, 4vw, 52px)`; body 17px (18px on desktop); captions at least 14px; times use tabular figures.
- **Shape:** radius 14 for tiles, 18 for cards, 999 for buttons and pills, 16 for controls. Shadows are soft and low, as on the app's floating tab bar.
- **Primary button:** an ink pill with white text, the same as the app's centre "+". The app blue is not used for the main button, because white on `#367BE2` fails AA at body size.
- **Motifs:**
  - The header is a floating white pill, like the app's bottom tab bar.
  - The golden-hour band is used exactly as in the app.
  - The light bar stays, recoloured to gold on a `#E8ECFB` track.

## 4. Real screenshots

**Capture.** Run the iPhone 16 Pro simulator (1206×2622), with the dev client and Metro from the app worktree, then:
- Override the status bar: `xcrun simctl status_bar override --time 9:41 --batteryState charged --batteryLevel 100 --cellularBars 4 --wifiBars 3`.
- Hide the Expo dev tools button. A floating gear shows in today's captures.
- Check every capture by eye, with no overlay, toast or keyboard on screen.
- Save the raw PNGs in the web repo under `assets/app/raw/` (git-tracked, not deployed). Export AVIF and WebP at 390 and 780 px wide, with names versioned as `-v1`, because `/assets` is cached as immutable.

**Data.** Use a demo account in production, because dev builds use the production Supabase. The demo plan has:
- An invented title, for example "Marina sunset".
- A date with golden-hour data.
- 3 San Miguel de Allende stops with arrival times and notes, for example: 17:30 Calle Aldama, 18:05 Calle de Jesús, 18:25 Jardín Principal (the evening golden window there is about 18:17 to 18:46).

Crew are demo accounts with invented names. Demo accounts must be excluded from the day-45 gate numbers (`private.gate_summary()` excludes only the owner today), or they count as an active plan.

**Screens, in page order:**
1. The plan screen: title, date, golden hour, stops and times.
2. The Add to Planner sheet, with ARRIVAL TIME and STOP NOTES filled in.
3. The invite or share step.
4. Home: city picker, golden-hour band, aesthetic rows (photos).
5. The Explore map with pins.
6. Spot detail with the golden hour (photo hero).
7. The crew screen.

The web plan page that invited people see stays a live HTML render (the existing demo). It is the real thing, not a screenshot.

**Photos (D1: the owner's own only).** Production holds 83 photos uploaded by the owner, on 39 spots, all in Mexico, and none in Singapore. The other 1,855 photos come from the "CityFrame Importer" account (bulk import, November 2025, source unknown) or from two other users.
- **Demo city: San Miguel de Allende.** It has 4 published spots, every one with only the owner's photos (31 photos), and golden-hour data on all 4.
- With the city picker set to San Miguel, Home shows only those spots.
- Mexico City is the fallback: 4 of its 7 spots carry the owner's photos, so its screens must avoid the other 3.
- The owner confirms at the gate that he took these uploads himself. Uploading a photo does not prove who took it.

**One sample plan everywhere.** The HTML demo on the page (today "Marina sunset", Singapore) switches to the same San Miguel plan as the screenshots. Its light values come from the backend preview of the demo plan, so the hero screenshot, the crew section and the light bar all agree. Singapore stays in the spots section (the 203 count and the dot map, no photos).

## 5. Page structure (built to convert)

```
HEADER   floating white pill: mark + CityFrame · How it works · Spots · Questions · [Get the app] (ink pill)
HERO     H1 "Your shoot day, in one link."
         one sentence: find the spots, set the times, send the crew one link.
         store button for this platform (both on desktop) + QR "Scan to install"
         "Free: 1 shoot plan, up to 2 crew. Account required."
         phone: plan screen screenshot; golden-hour band floats over its edge
HOW      lede keeps the pain: "No more pins, screenshots and 'what time again?'"
         1 Find a spot: Home, cropped to the band + one row (screen 4)
         2 Add it to a plan: the Add to Planner sheet (screen 2)
         3 Send one link: the live web plan render, captioned
           "The same plan, as your crew sees it in a browser."
LIGHT    golden-hour band + light bar + spot detail (screen 6): "Plan with the light"
SPOTS    Singapore Explore map, pins only, no card open (screen 5); city counts; the 10 aesthetics
         (screens 3 invite and 7 crew are cut: the web render already shows both)
FAQ      crew need the app? who can see my plan? is it free? which cities? (white cards)
CLOSE    "Send the next shoot as one link." + store buttons
FOOTER   support · privacy · terms
STICKY   phones only: a bottom bar "Get CityFrame, free" appears after the hero leaves view
```

**Conversion rules:**
- One action per screen: the store for this platform.
- The free line sits next to every button.
- Real screens appear above the fold.
- Every claim is a number or a screenshot.
- No testimonials until real ones exist.
- LCP image (hero screenshot) preloaded, sized, AVIF; target LCP under 2.0 s on 4G and CLS 0.

**Motion:** one entrance for the hero phone, and the light-bar fill on scroll. Both are off under `prefers-reduced-motion`.

## 6. Technical approach

- Same stack: static HTML, `site.css`, a Vercel function for `/j/:token`, and tests with node:test.
- Rewrite the tokens in `site.css`, and replace Bricolage and Instrument Sans with Inter from Google Fonts (`wght@400;500;600`, `display=swap`), in `index.html`, the legal pages, `link.html` and `FONTS_URL` in `planView.js`. `theme-color` changes from `#0b0b0c` to `#F5F6FC`.
- The plan page (`api/_lib/planView.js`) takes the new tokens through the same stylesheet: no markup change, light theme. The share image (`share-shoot-day-v1.jpg`) is redrawn as `-v2` in the new look.
- Add `<picture>` elements with AVIF and WebP, `width` and `height`, and `loading="lazy"` below the fold. Preload the hero image.
- Add `scripts/build-screens.js`, which turns raw PNGs into web sizes. If the conversion has to run locally (`sips`/`avifenc`), its output files are committed and the deploy does not need it.
- The sticky bar uses an IntersectionObserver on the hero. Without JS it is not shown.
- Update the tests:
  - The fonts test now expects Inter.
  - Every screenshot `img` has alt text, width and height, and a matching AVIF/WebP pair.
  - The aesthetics list matches the app's 10.
  - The forbidden-claims list adds "rating".
  - No raw PNG ships: `assets/app/raw` goes in `.vercelignore`.

## 7. Launch gate

Unchanged from the 2026-11 plan: 1.0.9 live in both stores, working MX for `aequinovare.com`, iPhone `/get`, WhatsApp and iMessage previews, and one real invite link. Added for v2:
- Screenshots match the build the stores serve. The owner checks them.
- Demo accounts are excluded from the gate numbers.
- The App Store provider token is in the links, or a note says it was skipped.

## 8. Not in scope

City and spot SEO pages; a French version; testimonials; pricing; site analytics or cookies; changes to the app itself (side findings go to TODOS); a dark mode for the site (the app's screens are light); video.

---

## CEO review (SELECTIVE EXPANSION, auto-decided)

### 0A. Premises

| Premise | Verdict | Evidence |
|---|---|---|
| The crew plan leads | Holds (owner, D2) | The 2026-11-24 growth plan names crew planning as the differentiator; the day-45 metric is weekly active plans with at least 2 participants. |
| Take the app's design system | Holds (owner's request) | The visitor installs an app that looks nothing like today's site; matching it removes a "is this the same product?" doubt at first launch. |
| Real screenshots | Holds, with one limit | Photo-safe inventory is 39 spots, all in Mexico (owner uploads). San Miguel de Allende is the only city whose every spot is owner-photographed. |
| Staged demo content | Holds (owner, D3) | Dev builds use the production Supabase (`.env.dev` and `.env.prod` point to the same project). |
| The page is a conversion problem | **Challenged by Codex**: with 8 ever-active users, activation (not store clicks) is the bottleneck | Accepted as context, not a change: the growth plan already runs validation through calls and concierge shoots, and the page is the link those people receive. The page must therefore make the product credible to a photographer who is told about it, not only convert cold traffic. |

### 0B. What already exists

| Need | Existing code or data |
|---|---|
| Plan render for the crew section | `api/_lib/planView.js` `planContent()` + `scripts/build-demo.js` (`SAMPLE_PLAN`, `--check`) |
| Light bar | `lightBar()` in `planView.js`, `.lightbar` in `site.css` |
| Store links, referrer, `/get` | `index.html`, `vercel.json` redirects, `playStoreUrl()` |
| Claims guard | `tests/site.test.js` forbidden-phrase list |
| Design tokens | `mobile_app/src/theme/palette.ts`, `onboardingTheme.ts`, `fonts.ts`, `GoldenHourBand.tsx` |
| Screenshot device | iPhone 16 Pro simulator, CityFrame dev client installed |
| Automation | `mobile_app/.maestro/` (login, accessibility flows) can drive repeatable captures later |
| Counts | Re-queried 2026-12-01: 1,828 published, 105 cities, 31 countries, 203 Singapore, golden hour on 1,821 |

### 0C. Dream state

```
CURRENT (PR 2, unmerged)            THIS PLAN                              12-MONTH IDEAL
dark/paper/amber, Bricolage   -->   app look (Inter, #F5F6FC, blue, amber)  site and app share one token source
HTML imitations of app UI     -->   real screenshots, San Miguel demo       screenshots regenerated per release (Maestro)
Singapore sample plan         -->   one San Miguel sample everywhere        per-city landing pages with owned photos
store referrer on Play only   -->   Play referrer + App Store ct= campaign  store funnel reviewed monthly vs active plans
```

### 0C-bis. Alternatives

| Approach | Effort (human / CC) | Risk | Verdict |
|---|---|---|---|
| A. Reskin PR 2 to app tokens + real screenshots (this plan) | 3 days / 3 h | Medium: screenshot staging | **Chosen** (completeness, reuses everything) |
| B. Keep HTML imitations, only retheme | 1 day / 1 h | Visitors still never see the real app | Rejected: misses the request |
| C. Device mockup video of the flow | 4 days / 4 h | Heavy page, motion and LCP cost | Deferred to TODOS |

### 0D. Scope decisions (selective expansion)

- **Accepted (in blast radius, under a day):** sticky phone CTA; proof strip from data; App Store campaign `ct` parameter; one sample plan everywhere; aesthetics list fixed to 10; "rating" added to forbidden claims.
- **Deferred:** per-city landing pages using owned photos; a short flow video; regenerating screenshots with Maestro on each release; a "Start a shoot plan" entry on the app's Home (app change; see cross-phase themes).
- **Rejected:** testimonials (none exist); on-site analytics (owner rule).

### 0E. Temporal interrogation

- **Hour 1:** owner creates the 3 demo accounts and signs in on the simulator (Claude cannot enter passwords for a build that talks to production). Claude stages the plan through the app UI and SQL for crew rows.
- **Hour 2-3:** captures, image export, token rewrite, page rebuild.
- **Hour 4:** tests, phone and desktop checks, preview deploy.
- **Hour 6+:** the slow part is outside code: owner confirms photo authorship, store submission, MX, provider token.

### Sections 1-10

1. **Problem fit:** examined the gap between pitch and first screen. The page now shows the real path (spot, plan, link), which is the honest bridge. The deeper fix (plan entry on Home) is an app change, deferred and flagged.
2. **Error and rescue:** see registry below.
3. **Scope:** 6 accepted expansions, all inside `index.html`, `site.css`, tests and assets.
4. **Competition:** about 10 photo-spot apps show feeds of photos. Leading with spot photos would look like them; leading with the plan and the crew web view is the one screen they lack. No change.
5. **Monetization:** no prices on the page (owner rule). The free line stays next to every button; the FAQ says Pro removes both limits. Codex's "who pays" challenge is a growth-plan question, not a page question; noted.
6. **Measurement:** Play referrer exists; App Store `ct` added. Codex flags that store handoff is all we will see. Accepted: the owner's no-analytics rule stands.
7. **Trust:** real screens and counts only. Correction: "golden hour for every spot" is false (1,821 of 1,828); the proof strip says "golden hour for 1,821 spots" or omits "every".
8. **Data quality exposure:** Codex warns the counts may oversell thin data. The counts are accurate; screenshots stay in San Miguel. No change beyond the snapshot rule.
9. **Brand:** the folded-map icon (PR 24) and the app tokens now match across store, app and site.
10. **Six-month regret:** a polished page in front of a product with weak activation. Mitigation is outside the page (the growth plan's validation), recorded as a cross-phase theme.

### Error and rescue registry

| Failure | Detection | Rescue |
|---|---|---|
| Owner cannot confirm his uploads are his own photos | Gate answer | Fall back to screens without photos (Add to Planner sheet, invite, map, crew) |
| Demo crew rows inflate the day-45 gate | `private.gate_summary()` after staging | Backend migration adds demo user ids to the exclusion list before staging |
| Expo dev tools button in captures | Visual check per capture | Hide via dev menu; recapture |
| Screenshot shows ratings "0.0" | Visual check | Choose screens without rating rows, or crop |
| Store page differs from screenshots (old build live) | Launch gate check | Hold the merge until 1.0.9 is live |

### Failure modes

| Mode | Severity | Covered by |
|---|---|---|
| Real names or private plans in an image | Critical | Demo accounts only; per-capture review |
| Unlicensed photo in an image | High | San Miguel only; owner confirmation |
| Blue CTA fails contrast | Medium | Ink primary button; blue only for large text and icons |
| Heavy images slow the hero | Medium | AVIF/WebP, sized, preload one image |
| Sample plan on page disagrees with screenshot | Low | One San Miguel sample; light values from the backend preview |

### Outside voices (CEO)

**Codex (strategy challenge), summary:**
- Conversion is not the bottleneck; with 8 ever-active users, activation and repeat use are.
- Crew planning is asserted, not shown to be a frequent, painful job; the baseline rival is WhatsApp plus shared maps plus a call sheet.
- The first run contradicts the pitch: users land in discovery and must find a spot before they can make a plan. Screenshots cannot hide that.
- "Golden hour for every spot" is commodity information, not a moat.
- Spot counts may invite comparison and expose thin, rights-uncertain data.
- Store handoff is all we will be able to measure.
- The scope is upside down: craft on the site while activation, data trust and monetization stay untested.

**Claude subagent (strategic independence), summary:**
- CRITICAL: no traffic source is named; installs are limited by traffic, not pixels.
- CRITICAL: the real landing page is `/j/:token`, which every shared plan puts in front of crews and clients. Guest-to-owner conversion there, and the store listings (where every install happens), deserve the effort first. Use the new screenshots on the store listings.
- CRITICAL: the 2027-01-08 gate may say reframe or shelve; v2 hard-codes the crew-plan story. Ship v1, revisit v2 after the gate.
- HIGH: "real screens convert better" is taste; a before/after rate on a few dozen store visits is noise.
- HIGH: the gate exclusion must ship before the first demo account exists, not at launch.
- HIGH: web-only plan creation (no install) and a validation CTA ("plan your next shoot with us") were not weighed.
- MEDIUM: cookieless analytics (Vercel Web Analytics) was dismissed by a blanket rule.
- MEDIUM: the demo city was picked by licence, not audience; keep the proof strip city-agnostic, or drop the counts.
- MEDIUM: the 1,855 importer photos are already public in the app and will show in store screenshots: a legal TODO for the app.

```
CEO DUAL VOICES — CONSENSUS TABLE:
═══════════════════════════════════════════════════════════════
  Dimension                           Claude  Codex  Consensus
  ──────────────────────────────────── ─────── ─────── ─────────
  1. Premises valid?                   partly  no     CONFIRMED concern (taste, not evidence)
  2. Right problem to solve?           no      no     CONFIRMED concern -> User Challenge 1
  3. Scope calibration correct?        no      no     CONFIRMED concern (too early / upside down)
  4. Alternatives sufficiently explored? no    no     CONFIRMED gap (store listings, plan page, web create)
  5. Competitive/market risks covered? no      no     CONFIRMED gap (WhatsApp + Maps baseline)
  6. 6-month trajectory sound?         no      no     CONFIRMED concern (polish before activation)
═══════════════════════════════════════════════════════════════
```

**Decisions taken from the voices (auto-decided, logged below):**
- Ship the day-45 gate exclusion before any demo account exists (sequence fix).
- Export store-listing sizes from the same captures (App Store 6.9-inch 1320×2868, Google Play phone 1080×2340 or the raw 1206×2622 scaled) for the owner to upload. Cheap, and it is where installs happen.
- Drop the hero proof strip; counts stay only in the spots section with the snapshot rule.
- Label the hero plan "Sample plan" so a 4-spot city does not read as the catalogue.
- Add to TODOS (app): plan entry on Home; ratings hidden when there are none; indigo auth colour; importer photo licence (legal).

**Raised to the owner (never auto-decided):** User Challenge 1 (build v2 now or after the gate) and User Challenge 2 (cookieless measurement). See the final gate.

### Completion summary (CEO)

| Item | Result |
|---|---|
| Mode | SELECTIVE EXPANSION |
| Premises | 4 hold, 1 challenged (conversion as the bottleneck) |
| Expansions accepted | 7 (sticky CTA, App Store `ct`, one sample plan, 10 aesthetics, "rating" forbidden, store-listing exports, gate exclusion first) |
| Deferred | per-city pages, flow video, Maestro capture, Home plan entry (app), photo licence (app legal) |
| Rejected | testimonials, hero proof strip |
| User challenges | 2 |
| Consensus | 6/6 confirmed concerns |

---

## Design review (auto-decided)

### Step 0. Scope

- Initial completeness: 5/10. Sections 3 to 5 named tokens and sections but left framing, states, breakpoints and accessibility open.
- `DESIGN.md`: none (listed in TODOS). The app's theme files act as the design system.
- Existing patterns reused: skip link, focus ring, 44px targets, reduced-motion handling, 760px/900px breakpoints, plan-page state list (2026-11 plan §5.4).

### Contrast, measured (WCAG 2.x)

| Pair | Ratio | Allowed use |
|---|---|---|
| ink `#0D111C` on ground `#F5F6FC` / white | 17.5 / 18.9 | all text |
| ink-2 `#404A67` on ground / white | 8.1 / 8.8 | all text |
| ink-3 `#5D6785` on ground / white | 5.2 / 5.6 | captions, at least 14px |
| gray450 `#6B7594` on ground | 4.2 | **not used** (fails AA) |
| accent `#367BE2` on white / ground | 4.1 / 3.8 | icons, 24px+ text, focus-free decoration; **never** body links (corrects §3, which said 3.9) |
| white on accent | 4.1 | **not used** for buttons |
| accent-text `#1267D6` on white / ground / blue50 | 5.3 / 4.9 / 4.9 | links, small blue text, focus ring |
| gold-text `#905C10` on gold-bg `#FFF5E8` | 5.2 | band text |
| gold-icon `#DB900B` on gold-bg / white | 2.4 / 2.6 | decorative only, always next to a text time |
| white on ink (primary button) | 18.9 | button label |

### Passes

| # | Dimension | Before | After | Fixes written into the plan |
|---|---|---|---|---|
| 1 | Hierarchy | 6 | 8 | Phone order fixed: H1, sentence, store button, free line, then the screenshot (top visible by about 560px on an 812px screen). Desktop: copy columns 1-6, phone 8-12. The hero screenshot is the owner's view; the crew section is the crew's view of the same plan, captioned "The same plan, as your crew sees it in a browser." |
| 2 | States | 3 | 8 | See "States" below. |
| 3 | Journey | 6 | 8 | Arc: recognition (the group thread), outcome (sample plan), how (3 real screens), reassurance (crew need no app), light, breadth (spots), questions, act. Chat fragments stay desktop-only, restyled as light grey message bubbles. |
| 4 | Specificity | 5 | 8 | See "Screenshot framing" and "Header and sticky bar" below. |
| 5 | Design system | 7 | 9 | Contrast table above; tokens renamed by role (ground, surface, ink...), not by colour. |
| 6 | Responsive and accessibility | 4 | 8 | See "Responsive and accessibility" below. |
| 7 | Unresolved decisions | 4 | 8 | "Join" wording fixed per surface; band overlap rule; what each screenshot proves. |

### States (landing page)

| State | Behaviour |
|---|---|
| No JS | Both store buttons show; sticky bar never appears; nothing hidden by default. |
| Unknown platform (desktop, tablet, other) | Both stores + QR "Scan to install" (`/get`). |
| iOS / Android | That store's button only; "Get the app" in the header points to it. |
| Image slow | Each screenshot sits in a box with `aspect-ratio: 1206 / 2622` and the surface colour, so nothing shifts; hero image preloaded. |
| Image fails | Same box, alt text visible, layout unchanged. |
| Reduced motion | No entrance, no light-bar fill; final state shown. |
| Sticky bar near the close section | Hidden while `#get` is in view, so two identical buttons never stack. |

**Plan page (`/j/:token`)** keeps every state of the 2026-11 plan §5.4 (joinable, cancelled, completed, invite used up, expired, revoked, not found, backend timeout, no date, no stops, long title, many stops, desktop). Each is re-checked visually in the new tokens. The timeout state keeps its message "We couldn't load this plan right now" with Retry and the store links, and never a Join button (Codex flagged join-on-failure as dangerous; the current code already shows no join on timeout, to be asserted in a test).

### Screenshot framing

- No device bezel. The capture already includes the status bar and the Dynamic Island; it is shown with a 44px corner radius (at 390px width), a 1px `#D2D9EE` edge and the app's soft tab-bar shadow.
- Full screens, never cropped, so nothing looks staged. Sheet screens show the sheet over its dimmed screen, as captured.
- Widths: hero 300px (phones) / 340px (desktop); how-it-works 240px each, three across from 1024px, a horizontal snap row below that.
- The golden-hour band is live HTML text ("Golden hour" + the sample date's two windows). On desktop it overlaps the hero phone's lower-left edge by 32px; on phones it sits under the phone with no overlap. It is real text, not `aria-hidden`.
- Every screenshot has alt text describing the workflow it proves, for example "Plan screen: Sample plan in San Miguel de Allende with 3 stops, their arrival times and the evening golden hour."

### Header and sticky bar

- Header: a floating white pill, 56px tall, 12px from the top, sticky, with the tab bar's shadow. Phones: mark and "Get the app" only. From 760px: mark, How it works, Spots, Questions, Get the app.
- Sticky bar (phones under 760px): white bar, 64px plus `env(safe-area-inset-bottom)`, ink pill "Get CityFrame, free". It appears when the hero button leaves view and hides while `#get` is in view. The page reserves the same bottom padding so the footer is never covered. It is a normal link in the tab order, after the main content.

### Responsive and accessibility

- Breakpoints: 760px (two-column hero, full nav) and 1024px (three screenshots in a row).
- Every control is at least 44×44px; focus ring 2px `#1267D6`, 2px offset; skip link kept.
- Wording: landing buttons say "Get CityFrame" or name the store; only the plan page says "Join", and it keeps the line "Joining needs an account."

### Outside voices (design)

**Codex (UX challenge), summary:** the hierarchy serves the launch artifact more than the journey; `/j/:token` is the real proof moment and deserves to be the primary design surface; the plan-page states (expired, revoked, not found, timeout, used up, completed, cancelled, no stops) are not restated in v2; responsive strategy and accessibility read as aspiration; the costliest ambiguities are what the hero proves versus the live sample, what "Join" means, the error-state hierarchy and the sticky-bar behaviour.

**Claude subagent (independent review), summary:** §4 said "3 Singapore stops" against a San Miguel decision (fixed); San Miguel's 4 spots make Home and the map look empty (crop Home, map in Singapore); the differentiator arrives fourth (moved into HOW step 3); "real screen above the fold" fails at 375×667 (crop the hero shot on phones); framing, band overlap, header and sticky bar undefined; store badge style undecided; light-bar gold fails 3:1 (use gold400); the band and white cards vanish on the ground (borders); the app ships no Inter 700; on phones the LCP is the H1, so the image preload must be desktop-only; `theme-color` is still dark; the page lost its opening pain line.

```
DESIGN LITMUS — CONSENSUS TABLE:
═══════════════════════════════════════════════════════════════
  Dimension                           Claude  Codex  Consensus
  ──────────────────────────────────── ─────── ─────── ─────────
  1. Hierarchy serves the visitor?     no      no     CONFIRMED (differentiator too late)
  2. States specified?                 no      no     CONFIRMED (fixed: states table)
  3. Journey has an arc?               no      —      Claude only (pain line restored)
  4. Specific, not generic?            no      no     CONFIRMED (fixed: framing, header, bar)
  5. Tokens and contrast correct?      no      partly CONFIRMED (fixed: measured table)
  6. Responsive and accessible?        no      no     CONFIRMED (fixed: breakpoints, targets)
  7. Ambiguities resolved?             no      no     CONFIRMED (fixed: Join wording, roles)
═══════════════════════════════════════════════════════════════
DISAGREE: Codex wants /j/:token redesigned as the primary surface; Claude asks for a restyle plus state checks. -> taste decision (see gate).
```

### Fixes from the voices (supersede anything above that conflicts)

- **Structure:** HOW step 3 is the live web render (the differentiator now comes second). Screens 3 (invite) and 7 (crew) are cut. Home is cropped to the band plus one row. The map is captured in Singapore, pins only, no spot card.
- **Hero on phones:** the screenshot is cropped to its top 55% (title, date, golden hour, first stop) and at least 120px of it shows in a 375×667 first view; H1 `clamp(38px, 10.5vw, 44px)` under 400px wide; the QR stays hidden under 900px.
- **Header:** phones show brand plus "Get the app" and the header scrolls away (the sticky bottom bar takes over); from 760px the pill is sticky.
- **Band on the web:** radius 12, `#FFF5E8` fill, 1px `#F8DEB6` border, soft shadow; label "Golden hour" 15px/600 in `#905C10`; times 15px tabular in `#404A67` (as the app's gray600); sun icons `#DB900B`/`#B17900`, decorative. Overlaps the desktop hero phone's lower-left by 24px; pulled inside the gutter under 480px, so no horizontal scroll.
- **Light bar:** track `#E8ECFB`, daylight segment white with a 1px `#D2D9EE` edge, golden windows `#B17900` (3.2:1 on the track), stop ticks ink with white numerals.
- **Cards:** white, 1px `#D2D9EE` border plus shadow (white on the ground alone is 1.08:1).
- **Performance:** hero image preload carries `media="(min-width: 760px)"`; Inter loads with `display=swap`; every image box has the surface colour as background.
- **Plan page:** every 2026-11 state re-checked in the light theme (`planView.js` banner and unavailable views); a test asserts no Join button on the timeout, expired, revoked and not-found pages.

### Completion summary (design)

| Pass | Score before / after |
|---|---|
| Hierarchy | 6 / 8 |
| States | 3 / 8 |
| Journey | 6 / 8 |
| Specificity | 5 / 9 |
| Design system | 7 / 9 |
| Responsive and accessibility | 4 / 8 |
| Unresolved decisions | 4 / 8 |
| Taste decisions | 2 (store badge style; plan-page redesign depth) |

---

## Engineering review (auto-decided)

### Step 0. Scope challenge (read against the code)

- `site.css` (1,249 lines, 89 `var()` uses) names tokens by colour in a dark theme: `--paper` is used as text colour, `--ink` as background. A token swap would invert meaning everywhere. **Decision:** rewrite `site.css` with role tokens (`--ground`, `--surface`, `--line`, `--ink`, `--ink-2`, `--ink-3`, `--accent`, `--accent-text`, `--gold-*`), keeping every class name that `planView.js`, `link.html` and the legal pages use, so markup changes stay small.
- `scripts/build-demo.js` hard-codes `SAMPLE_PLAN` (Marina sunset). **Decision:** replace it with a checked-in San Miguel fixture whose light values are copied once from the demo plan's real preview response; `--check` keeps the page and fixture in sync. No live fetch at build time.
- Image tools on this Mac: `sips` writes AVIF, `cwebp` writes WebP; no npm dependency needed. Outputs are committed; the deploy runs nothing.
- Gate exclusion already has a home: `private.gate_excluded_profiles` (backend migration `20261130000000_gate_scoreboard.sql`). **No migration:** one insert per demo profile, run right after each demo account is created and before any plan or join exists.
- Preview contract checked: `functions/plan-invite-preview/index.ts:22` answers 200 with `status` `ok | not_found | revoked | expired`. Non-200 and timeouts reach the fallback by design.
- **Correction to the design review:** the timeout fallback (`renderFallback`, `planView.js:532`) today renders an `id="join"` "Open in CityFrame" link, and a test asserts it. That link is the rescue path (the app loads the plan itself), so it stays, but it is renamed away from join: "We couldn't load this plan right now", Retry (same URL), "Open in CityFrame". The id becomes `open`, and the test changes with it.

### What already exists (eng)

| Piece | Reused as |
|---|---|
| `planContent()`, `lightBar()`, `buildPage()` | unchanged logic, new tokens via `site.css` |
| `build-demo.js --check` + CI step | keeps the San Miguel demo honest |
| `tests/site.test.js` claims guard, link checker, sha256 pin | extended (see test plan) |
| `vercel.json` immutable `/assets/*` | new screenshot files carry `-v1` names |
| `.vercelignore` | adds `assets/app/raw` |
| `private.gate_excluded_profiles` | demo exclusions |

### Architecture

```
mobile_app/src/theme/*  ──(copied by hand, cited in comments)──▶  site.css :root role tokens
                                                                      │
iOS simulator dev client ──xcrun simctl io screenshot──▶ assets/app/raw/*.png (git, not deployed)
   │ signs in as demo owner (owner types the password)                │ scripts/build-screens.js
   ▼                                                                  ▼  (sips → .avif, cwebp → .webp, 390w/780w)
production Supabase                                       assets/app/<screen>-v1-{390,780}.{avif,webp}
   ├─ demo accounts + private.gate_excluded_profiles                  │
   └─ plan-invite-preview ◀── api/plan.js ── planView.js ──┐          ▼
                                                           ├──▶ index.html <picture>, demo block
scripts/build-demo.js (San Miguel fixture) ────────────────┘    (shared site.css with /j, /s, legal)
```

Coupling to watch: one stylesheet serves the landing page, `/j/:token`, `/s/:id` and the legal pages. The rewrite is checked on all of them (test plan, manual section).

### Test diagram

| New or changed path | Test type | Exists? | Decision |
|---|---|---|---|
| Inter on every page, no old fonts | site.test static | partly (old fonts) | update |
| `theme-color` light | site.test static | no | add |
| `<picture>` pairs, sizes, versioned names | site.test static | no | add |
| Hero preload media query | site.test static | no | add |
| Raw PNGs never deployed | site.test `.vercelignore` | partly | extend |
| 10 aesthetics | site.test static | no | add |
| "rating", "every spot" forbidden | site.test claims | partly | extend |
| App Store `ct` param | site.test store links | no | add |
| San Miguel demo == renderer | site.test + `--check` | yes | fixture change |
| Sticky bar hidden without JS | site.test static | no | add |
| Unavailable states never show join | plan.test | partly | add for each state |
| Timeout: Retry + Open, no "Join" | plan.test | asserts old CTA | change |
| Preview contract (200 statuses vs non-200) | plan.test with fake fetch | yes (fetchPreview tests) | keep, add 410 case |
| Light theme on `/j`, `/s`, legal | manual (screens) | no | manual checklist |
| Screenshot content rules | manual per capture | no | manual checklist |

Test plan artifact: `~/.gstack/projects/cityframeweb/adrossig-claude-compact-mode-488717-test-plan-20261201.md`.

### Outside voices (eng)

**Codex (architecture challenge), summary:** the timeout fallback renders an `id="join"` CTA that a test asserts (fixed above: renamed to Open, test changes); non-200 answers fall to the fallback (contract verified: statuses come back as 200); the gate exclusion needs ids that exist only after account creation (handled: insert right after creation); "backend preview drives the sample" was fiction (fixed: checked-in fixture); the demo date decays (6 Dec 2026 is in five days); `.vercelignore` lacks `assets/app/raw`; the shared-CSS rewrite reaches `/j`, `/s` and legal pages.

**Claude subagent (independent review), summary:** HIGH: staging sends events to production Mixpanel (same token in `.env.dev` and `.env.prod`); exclude every demo uuid and diff `gate_summary()`/`gate_weekly()` before and after; the app only offers Apple and Google sign-in, so the demo owner needs its own Google account and crew must be created server-side; rewriting the shared `site.css` turns `/j` light in the same deploy with no CSS test. MEDIUM: hand-named `-v1` files on immutable `/assets` are fragile; simulator PNGs may be Display P3; the phone crop needs its own files and `<source media>`; `srcset` is never link-checked; AVIF preload without `type` downloads twice; Inter via Google with `swap` breaks CLS 0 and sends visitor IPs to Google; simulator 12h times would not match the web's 24h. LOW: turn off the demo invite link after capture; re-run the photo query before capture; keep the Apple Maps logo and Legal link; demo profiles public, so no avatar, bio or spots; "rating" was already forbidden.

```
ENG DUAL VOICES — CONSENSUS TABLE:
═══════════════════════════════════════════════════════════════
  Dimension                           Claude  Codex  Consensus
  ──────────────────────────────────── ─────── ─────── ─────────
  1. Architecture sound?               no      no     CONFIRMED (shared CSS, fixture)
  2. Test coverage sufficient?         no      no     CONFIRMED (picture, srcset, states)
  3. Performance risks addressed?      no      —      Claude only (preload, font CLS)
  4. Security/privacy covered?         no      partly CONFIRMED (Mixpanel, demo data)
  5. Error paths handled?              partly  no     CONFIRMED (timeout CTA)
  6. Deployment risk manageable?       no      no     CONFIRMED (immutable names, raw files, date decay)
═══════════════════════════════════════════════════════════════
```

### Fixes from the voices (eng; supersede anything above that conflicts)

- **Stylesheets:** split into `base.css` (role tokens, type, buttons, `.planview`, `.lightbar`, legal and link pages) and `home.css` (landing only). A test renders every `planView` state, collects its class names and fails if any has no selector in `base.css`. The fonts and `theme-color` tests also run on `buildPage()` output.
- **Images:** `scripts/build-screens.js` converts to sRGB (`sips --matchTo '/System/Library/ColorSync/Profiles/sRGB Profile.icc'`), writes AVIF with `sips` and WebP with `cwebp`, makes the separate phone hero crop, names files by content hash, and rewrites `<!-- screens:start/end -->` blocks like `build-demo`. CI fails if any existing file under `assets/` is modified, and a test reads each WebP/AVIF header and checks the `width`/`height` attributes. The link checker covers `srcset` and `imagesrcset`. A test fails on any PNG over 200 KB outside `assets/app/raw`.
- **Preload:** `<link rel="preload" as="image" type="image/avif" imagesrcset=... imagesizes=... media="(min-width: 760px)">`.
- **Fonts:** a metric-matched fallback (`@font-face` "Inter Fallback" on local Arial with `size-adjust`, `ascent-override`, `descent-override`) so the swap does not shift the H1. Where Inter comes from is a taste decision (gate).
- **Demo staging, in order:**
  1. Owner creates a dedicated Google account for the demo owner and 2 crew users in the Supabase dashboard (Auth, Add user). Claude never types a password.
  2. Claude inserts all 3 profile ids into `private.gate_excluded_profiles`, sets `analytics_opt_out_at` on each, and records `gate_summary()` and `gate_weekly()` output.
  3. Metro runs with `MIXPANEL_TOKEN=` empty.
  4. Owner signs in as the demo owner on the simulator; Claude builds the San Miguel plan through the app UI and adds the 2 crew rows with SQL. Profiles get no avatar, bio or spots.
  5. After capture: turn off the demo invite link (the new "Turn off" control), and re-run the gate queries; output must match step 2.
  The staging SQL is committed in the backend repo under `scripts/demo-staging.sql`, so a re-capture is repeatable.
- **Simulator setup script:** region `en_GB` (24-hour times, matching the web), light appearance, default text size, status bar override, Expo tools button hidden. The photo query (D1) is re-run just before capture.
- **Date decay:** the demo plan date is set 2 to 3 weeks after the expected launch; the fixture uses the same date; the PR checklist re-checks it before merge.
- **Counts:** stay a committed snapshot; a separate manual query refreshes them, never `build-demo`.

### Failure modes (eng)

| Mode | Severity | Guard |
|---|---|---|
| Demo events in production Mixpanel | High | empty token at capture; opt-out on demo profiles |
| Demo plan counted in the day-45 gate | High (critical gap if missed) | all 3 ids excluded first; before/after diff is a launch-gate item |
| `/j` loses a style in the light rewrite | High | class-coverage test; manual state checklist |
| Cached old screenshot for a year | Medium | content-hashed names; CI blocks modified assets |
| Colour mismatch (P3 vs sRGB) | Medium | sRGB conversion in the pipeline |
| Demo invite token in a screenshot lets strangers join | Medium | link turned off after capture |
| 12h times in screens vs 24h on the web | Low | `en_GB` simulator region |
| Raw PNGs deployed | Low | `.vercelignore` + size test |

No critical gap remains open if the staging order above is followed.

### Completion summary (eng)

| Item | Result |
|---|---|
| Scope | unchanged in intent; site.css split added; no backend migration needed |
| Architecture | diagram above; coupling through `base.css` covered by a test |
| Tests | 12 new or changed automated checks, 1 manual checklist; test plan written to disk |
| Performance | preload typed, font fallback metrics, image boxes reserved |
| Security and privacy | Mixpanel off during capture, demo profiles excluded and opted out, invite link turned off |
| Taste decisions | 1 (where Inter is served from) |

---

## Cross-phase themes

- **The shared plan page is the real landing page.** CEO subagent (critical), Codex design. Most new people meet CityFrame at `/j/:token`, sent by a friend. v2 restyles it and re-checks every state; a deeper redesign is a taste decision at the gate.
- **Activation, not polish, limits growth.** Codex CEO, CEO subagent, Codex design. Raised as User Challenge 1.
- **Demo data must not touch the numbers.** CEO subagent, eng subagent, Codex eng. Gate exclusion first, Mixpanel off, before/after diff.
- **A thin catalogue shows through.** Codex CEO, CEO subagent, design subagent. Hero proof strip dropped, "Sample plan" label, Home cropped, map captured in Singapore.

## Not in scope (final)

City and spot SEO pages; French; testimonials; prices; changes to the app (TODOs filed); a full `/j/:token` redesign (unless chosen at the gate); flow video; Maestro capture automation; a site dark mode.

## Implementation tasks

1. Backend: insert demo ids into `private.gate_excluded_profiles`, opt them out of analytics, record gate output (after the owner creates the accounts).
2. Simulator setup script; capture 5 screens (plan, Add to Planner sheet, Home crop, spot detail, Singapore map); turn off the demo invite; re-check the gate.
3. `scripts/build-screens.js` (sRGB, AVIF, WebP, phone crop, hashed names, marker blocks) and store-listing exports.
4. Split `site.css` into `base.css` and `home.css` with role tokens; Inter; `theme-color`.
5. Rebuild `index.html` sections (§5 + fixes); sticky bar; San Miguel fixture in `build-demo.js`.
6. Plan page: timeout copy (Open, Retry), light theme, state checks; legal and link pages.
7. Tests from the test plan; CI asset-immutability check.
8. Preview deploy, phone and desktop checks, update the PR body and launch gate.

## Decision audit trail

| # | Phase | Decision | Classification | Principle | Rationale | Rejected |
|---|---|---|---|---|---|---|
| 1 | Intake | Plan builds on PR 2 tokens and claims rules | Mechanical | P4 | reuse | new plan from scratch |
| 2 | CEO | Mode SELECTIVE EXPANSION | Mechanical | override | skill rule | — |
| 3 | CEO | Demo city San Miguel de Allende | Mechanical | P1 | only city with all-owner photos | Singapore (no owner photos) |
| 4 | CEO | One sample plan everywhere | Taste | P5 | screenshot, demo and bar agree | keep Marina sunset |
| 5 | CEO | Sticky phone CTA | Mechanical | P2 | in radius, <1 day | — |
| 6 | CEO | App Store campaign `ct` | Mechanical | P2 | measurement without cookies | — |
| 7 | CEO | Fix aesthetics to 10 | Mechanical | P1 | matches the app | — |
| 8 | CEO | Correct "golden hour for every spot" | Mechanical | P1 | 1,821 of 1,828 | — |
| 9 | CEO | Gate exclusion before demo accounts | Mechanical | P1 | metric integrity | at launch |
| 10 | CEO | Store-listing exports | Mechanical | P2 | where installs happen | — |
| 11 | CEO | Drop hero proof strip | Mechanical | P5 | both voices: counts invite comparison | keep strip |
| 12 | CEO | "Sample plan" label | Mechanical | P5 | 4-spot city must not read as catalogue | — |
| 13 | CEO | Testimonials rejected | Mechanical | rule | none exist | — |
| 14 | CEO | Build now vs after gate | User Challenge | — | both voices: activation first | — |
| 15 | CEO | Cookieless measurement | User Challenge | — | both voices: can't learn from handoff only | — |
| 16 | Design | Differentiator into HOW step 3 | Mechanical | P5 | both voices | separate CREW section |
| 17 | Design | Cut invite and crew screenshots | Mechanical | P4 | web render shows both | 7 screens |
| 18 | Design | Home cropped; map in Singapore | Mechanical | P1 | San Miguel too thin | full Home |
| 19 | Design | Phone hero crop, ≥120px visible | Mechanical | P1 | above-the-fold rule | full screen |
| 20 | Design | Light-bar gold `#B17900`, card borders, band border | Mechanical | P1 | contrast measured | `#DB900B` fill |
| 21 | Design | Inter 400/500/600 only | Mechanical | P4 | app has no 700 | 700 |
| 22 | Design | Header scrolls away on phones, sticky on desktop | Mechanical | P5 | 375px width | sticky everywhere |
| 23 | Design | Store badge style | Taste | P5 | official badges vs ink pills | — |
| 24 | Design | Plan page: restyle + state checks | Taste | P3 | Codex wants full redesign | full redesign |
| 25 | Eng | Rewrite CSS with role tokens; split base/home | Mechanical | P5 | colour-named tokens invert | token swap |
| 26 | Eng | Checked-in San Miguel fixture | Mechanical | P5 | no live fetch at build | live preview fetch |
| 27 | Eng | Timeout: Open + Retry, not Join | Mechanical | P1 | Codex found asserted join CTA | keep join id |
| 28 | Eng | Hashed asset names + CI immutability | Mechanical | P1 | cached a year | manual `-v1` |
| 29 | Eng | sRGB conversion | Mechanical | P1 | P3 colour drift | — |
| 30 | Eng | Mixpanel off at capture, demo opt-out | Mechanical | P1 | production analytics | — |
| 31 | Eng | Owner signs in (Google), crew created by owner, rows by SQL | Mechanical | rule | Claude never types passwords; app has only Apple/Google sign-in | Claude signs in |
| 32 | Eng | `en_GB` simulator | Mechanical | P1 | 24h times match web | — |
| 33 | Eng | Font source | Taste | P1 | self-host needs fonttools install | — |
| 34 | Eng | Counts stay a snapshot | Mechanical | P5 | CI stability | build-time query |

---

## Build status (2026-12-01)

Done locally (not committed):
- `site.css` replaced by `base.css` (tokens, plan page, link page) and `home.css` (landing). `legal.css` moved to the light tokens.
- Inter 400/500/600 self-hosted from the app's font files (`assets/fonts/inter-*-<hash>.woff2`, about 17 KB each) with a metric-matched Arial fallback; no Google Fonts anywhere.
- Official App Store and Google Play badges (`assets/badges/`), unmodified.
- `index.html` rebuilt: hero, How it works (step 3 is the live web plan), light, spots (10 aesthetics), questions, close, phone sticky bar, store-click events.
- Vercel Web Analytics on the marketing pages only (not `/s/` or `/j/`); `privacy.html` says so (last updated 1 December 2026).
- Plan page: light theme; timeout page reads "We couldn't load this plan right now" with Try again and Open in CityFrame. The link keeps `id="join"` because the clipboard hand-off script uses it; its label and the page title never say join.
- `scripts/build-demo.js` uses the San Miguel fixture (19 December 2026); `scripts/build-screens.js` is ready for the captures.
- Tests: 47 pass, 1 todo (screenshot slots wait for captures).

Waiting on the owner: photo confirmation, the demo accounts, Web Analytics switched on in Vercel, then the simulator sign-in for capture.
