# CityFrame web host

Everything CityFrame needs from the web: the public landing page plus the
shared-link fallback that opens spots and shoot plan invites in the app.
Deployed on Vercel. The site's own address is `https://www.cityframeapp.com`
(canonical, Open Graph, sitemap); Vercel redirects `cityframeapp.com` to it, so
keep the two in step if that setting changes. `cityframe-eight.vercel.app` keeps serving the same
deployment because it is the `SHARE_LINK_DOMAIN` and `AUTH_REDIRECT_DOMAIN`
baked into every shipped build: invite links (`/j`, `/s`) and the association
files stay on it, with no redirect. Moving invite links to `cityframeapp.com`
needs a store build that lists the new domain in its associated domains and
intent filters, and the old host has to keep serving for installed builds.

| Path                                     | Purpose                                                                                                                                                        |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                             | Public landing page served at `/`. The sample plan and the day section inside it are generated: run `node scripts/build-demo.js` after changing the plan page renderer. |
| `base.css`, `home.css`                   | `base.css`: the app's tokens, Inter, buttons, badges, light bar, plan page and link page (every page loads it; legal pages add `legal.css`). `home.css`: the home page sections. Both live at the root, not in `assets/`, so they are revalidated on each visit. |
| `assets/*`                               | Icons and the share image. Cached for a year as immutable: give a changed file a new name.                                                                      |
| `api/_lib/planView.js`                   | Markup for the plan page and the home page demo. The underscore folder is not deployed as a function.                                                            |
| `scripts/build-demo.js`                  | Writes the sample plan into `index.html`. `--check` fails if it is out of date. Not deployed.                                                                   |
| `scripts/build-screens.js`               | Turns the simulator captures in `assets/app/raw/` into hashed AVIF/WebP files in `assets/app/`, fills the screenshot slots in `index.html` and writes store-listing exports to `store-exports/`. Needs macOS `sips` and `cwebp`. Not deployed. |
| `/get`                                   | Redirect in `vercel.json` for the QR code: Android to Google Play, iPhone and iPad to the App Store, everyone else to `/`. Temporary redirects only.             |
| `robots.txt`, `sitemap.xml`              | Search engine files. `/s/*` and `/j/*` are noindex by header, never disallowed, so chat previews still work.                                                      |
| `.well-known/apple-app-site-association` | Lets iOS open `/s/*` and `/j/*` in the app (Universal Links). Must be served over HTTPS, as `application/json`, with **no redirect** and no `.json` extension. |
| `.well-known/assetlinks.json`            | Same for Android (App Links), verified against the app's signing certificate.                                                                                  |
| `link.html`                              | What a browser gets for a spot link (`/s/*`) when the app is not installed: tries the custom scheme, copies the link to the clipboard, then sends the visitor to the store. |
| `api/plan.js`                            | The web plan view: server-renders a plan invite link (`/j/*`) as a page, with a link preview for chat apps. See "Web plan view" below.                          |
| `tests/`                                 | `node --test tests/*.test.js` — plan page tests and static checks of every page and `vercel.json`, no dependencies. Run by GitHub Actions on every push. Not deployed (`.vercelignore`). |
| `vercel.json`                            | Rewrites `/s/:id` onto `link.html` and `/j/:token` onto `api/plan.js`, and pins the content types. Translate to your host's equivalent if you are not on Vercel. |

## Vercel setup

Preferred setup: create the Vercel project with this `web` folder as the root
directory. There is no build command and no output directory; Vercel can serve
the files as a static site.

If the Vercel project is pointed at the repository root instead, the root
`.vercelignore` and `vercel.json` deploy only this `web` folder and route `/`,
`/assets/*`, `/s/*`, `/j/*`, and `.well-known/*` to the right files.

## Link shapes

- `https://cityframe-eight.vercel.app/s/<spotId>` — a spot
- `https://cityframe-eight.vercel.app/j/<token>` — a shoot plan invite

Both are also reachable as `com.aequinovare.cityframe://s/<spotId>` and
`com.aequinovare.cityframe://j/<token>`, which is what `link.html` and the plan
page's join button fall back to, and what the deferred-install hand-off uses.

## Web plan view

People with the app never see this page: Universal Links and App Links open
`/j/*` in the app. Everyone else gets the plan as a page, so a crew member can
read it before (or without) installing.

- **Rendering.** `api/plan.js` is a Vercel Node function (CommonJS, no build
  step). It renders on the server so WhatsApp, iMessage and Slack show the plan
  title, date and first stop photo in the link preview.
- **Data.** It calls the Supabase edge function `plan-invite-preview`
  (`PLAN_PREVIEW_URL` overrides the default URL), which returns a fixed set of
  fields: plan title, date, status and notes; each stop's name, place, time,
  notes and published photo; the owner's name and avatar; a crew count; and the
  golden hour for the plan date. Crew names are never sent.
- **Privacy.** The page is `noindex` and `no-store`, and sends no referrer.
  The invite token is the only credential, the same one the app uses to join.
  A revoked, expired or unknown token gets a 410 or 404 page with no plan data.
- **Join.** On a phone the button is a plain link to this platform's store
  (chosen from the user agent, so it works without script). On click it also
  copies the invite link (the deferred-install hand-off, same contract as
  `link.html`). "Already have the app? Open" uses the custom scheme. On a
  desktop the visitor copies the link instead; iPadOS, which reports itself as
  a Mac, is corrected by the page script. Cancelled and completed plans offer no
  join.
- **Photos.** Spot photos are not shown, on the page or in the link preview:
  most were bulk imported with no recorded licence. The preview image is
  `assets/share-shoot-day-v1.jpg`.
- **Origins.** `SHARE_ORIGIN` (invite links) stays `cityframe-eight.vercel.app`
  because shipped builds use it. `SITE_ORIGIN` (canonical and share images)
  is `https://www.cityframeapp.com`, and follows the deployment URL on previews.
- **Metrics.** Each render logs a row in `shoot_plan_link_views` with source
  `web` (a person) or `link_preview` (a chat app fetching the card; detected by
  user agent). A HEAD request logs nothing.
- **Fallback.** If the edge function is down or slow (3.5 s timeout), the page
  still renders a plain "Open in CityFrame" screen with the join button.

## Production setup status

1. **Android fingerprints.** `assetlinks.json` lists three SHA-256
   fingerprints, all from Play Console → _Test and release_ → _App integrity_
   → _App signing_ (added 2026-11-26):

   - `8A:1C:CA:…:F8:A2`: the original Play app-signing key, listed under
     _Previous app signing keys_ and used in Play's own Digital Asset Links
     snippet. It signs every Play install made before the key upgrade.
   - `58:05:20:…:42:45`: the upgraded Play app-signing key ("In use", the
     classical key of the quantum-ready pair). It signs Play installs made
     after the upgrade.
   - `64:84:B2:…:5D:6D`: the EAS upload key, which covers release builds
     installed outside Google Play.

   If Play's app-signing key is upgraded again, add the new classical SHA-256
   and keep the old ones while installs signed with them remain.

   Do **not** add the Android debug keystore fingerprint here. That key ships
   with the SDK and is identical on every machine, so listing it would let any
   app signed with it claim these links.

2. **Store URLs.** Done 2026-11-24. `link.html` and the landing page use
   `https://apps.apple.com/app/id6792087013` and the Google Play listing for
   `com.aequinovare.cityframe`. The app's `IOS_APP_URL` / `ANDROID_APP_URL`
   (EAS production and preview) and `app_config.store_url_*` in Supabase hold
   the same URLs.

3. **Verify.** After deploying:

   ```sh
   curl -sI https://cityframe-eight.vercel.app/.well-known/apple-app-site-association   # 200, application/json, no redirect
   curl -s  https://cityframe-eight.vercel.app/.well-known/assetlinks.json | jq .
   ```

   Android's verifier: `https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://cityframe-eight.vercel.app&relation=delegate_permission/common.handle_all_urls`

   iOS caches the association file at install time — reinstall the app after
   changing it, and note that Universal Links do not open the app when the URL
   is typed into Safari's address bar or opened from the same domain; test by
   tapping a link in Notes or Messages.

## Fonts and analytics

- **Inter** is self-hosted: `assets/fonts/inter-{400,500,600}-<hash>.woff2`, subset to Latin from the mobile app's own font files (SIL Open Font License 1.1). A size-adjusted Arial fallback keeps the text from moving when Inter loads.
- **Vercel Web Analytics** (no cookies, no personal data) runs on the home, support, privacy and terms pages only. The shared plan (`/j/:token`) and spot (`/s/:id`) pages never load it, because their paths carry tokens and ids. Store-button clicks are sent as `store_clicked` events. Turn Web Analytics on in the Vercel project settings for the script to report.
