# First Guess smart-link timing review

## Preview

Run `firebase emulators:start --only hosting --project demo-rhiplay-smart-link --config firebase.hosting.json` and open `http://127.0.0.1:5002/first-guess/play` (adjust the port to match Firebase's output). Disable JavaScript or use an unknown device profile to inspect the chooser without leaving the page.

## Timing

Five fresh Chrome contexts per version. Timing starts at the chooser document request and ends at the outbound navigation request. The destination was intercepted and held for 400 ms, then answered with HTTP 204 to simulate a blocked hand-off. The baseline was the live HTTPS site and the candidate was local, so the total figures include different delivery latencies. The interval from redirect-script response completion gives a closer comparison of the change itself.

| Measurement | Live median | Local candidate median |
| --- | ---: | ---: |
| Document request to outbound request | 583 ms | 47 ms |
| Redirect-script response end to outbound request | 398 ms | 16 ms |

The live chooser painted before the outbound request in all trials. The candidate did not paint content during the held requests and displayed the chooser after the fallback deadline. A candidate trial with images and fonts blocked still initiated the outbound request in 37 ms. The 1.4-second timeout controls only fallback visibility. A destination still pending at the deadline may show the chooser before the destination opens.

## Regression

- Chrome passed 23 routing and chooser cases. Edge passed its Windows routing case. Coverage includes iPad desktop mode, simulated Facebook and Instagram browsers, filtered campaign values, JavaScript-disabled links, blocked navigation and Back without another automatic attempt. The legacy branch was exercised in Chrome with the Navigation API disabled. Native Meta app hand-off and physical iOS/Android browsers were outside this run.
- Browser QA passed 105 visits across all 35 existing pages and 39 quiz walkthroughs. The 35 pages and eight shared files also matched the approved production baseline over HTTP. Site configuration, sitemap, crawler files, consent and advertising safeguards are outside the implementation diff.
- Automatic and manual destination declarations were checked for exact parity. The routing script continues to use HTTPS destinations declared by the title page. It does not accept destination overrides or send campaign values to store listings.

Run the routing matrix with the repository's `docs/review/first-guess-smart-link/test-browser.cjs`, optionally setting `SMART_LINK_QA_OUTPUT` to a separate directory. Run `node docs/review/first-guess-smart-link-speed/test-timing.cjs http://127.0.0.1:5002` to repeat the timing trial. Production remains on `026d2f7`.
