# First Guess App Store badge review

Open http://127.0.0.1:5002/first-guess.html in the local Firebase Hosting emulator. The hero links appear in this order: Play First Guess, Download on the App Store, Get it on Google Play. The App Store URL uses the international Apple entry point. The badge uses the existing official black Apple artwork in apple.webp.

## Browser QA

Chrome viewport emulation passed at 320 × 760, 390 × 844, 800 × 1100 and 1440 × 1000. The badges were aligned on one row with equal image heights and a 12 px gap in all four layouts. The store links each had a hit area at least 44 px high. Chrome reported no horizontal overflow on the page. Screenshots and measurements are in this folder. Physical devices were outside this test run.

From the repository root, run:

```text
node docs/review/first-guess-smart-link/app-store-badge/test-badge.cjs http://127.0.0.1:5002
```

Both store URLs returned HTTP 200 after redirects. Apple selected its US storefront for the request made during QA. The link in the page uses the international path.

The existing site browser regression passed 105 page visits across three viewport sizes, 39 quiz walkthroughs, 447 question interactions and 39 quiz restarts. Its advertising request check passed. The only other HTML page with a Google Play download link was first-guess/play.html, which already displays both store badges.

The production-facing diff is limited to first-guess.html and the product page’s scoped phone badge sizing. Existing Play First Guess destinations, metadata, crawler files, smart-link routing, consent and ad safeguards are unchanged.
