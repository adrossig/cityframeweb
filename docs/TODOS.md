# Website follow-ups

- **City and spot pages for search engines.** Growth plan 6.2. Blocked until photo rights are confirmed (S5).
- **French version.** Excluded from version 1.
- **`DESIGN.md`.** Record the tokens once the new pages are approved.
- **Self-hosted fonts.** Removes the request to Google. Needs font files downloaded.
- ~~**App gap: no screen revokes an invite link.**~~ Done in app PR 24 (2026-12-01).
- **App gap: the plan preview reports neither plan status nor a full crew in `can_join`.**
- **App gap: no screen adds a spot to a collection.**

## From the landing v2 review (2026-12-01)

- **Per-city landing pages with owned photos.** Start with Mexico, where the owner's 39 photographed spots are.
- **Short flow video** (find a spot, add to plan, send link). Deferred: page weight and LCP.
- **Regenerate screenshots per release with Maestro.** `mobile_app/.maestro` already drives login; add a capture flow.
- **Store listings.** Upload the 6.9-inch App Store and Play phone exports made from the v2 captures; align the Play title with the App Store ("CityFrame: Photo Spots").
- **App: plan entry on Home.** The pitch is planning, but a plan can only start from a spot. A "Start a shoot plan" card on Home would match the site (raised by both CEO voices).
- **App: hide ratings when there are none.** Every card reads "0.0" today.
- **App: auth home uses indigo `#4338CA`;** the rest of the app uses `#367BE2`.
- **App: `themeTokens.colors` describes an unused dark theme** (white text).
- **App legal: 1,855 importer photos of unknown origin** are public in the app and will appear in store screenshots. Confirm the source and licence, or replace them.
- **Cookieless measurement** if the owner lifts the no-analytics rule (see the v2 gate).
