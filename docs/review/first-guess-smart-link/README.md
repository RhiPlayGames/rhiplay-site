# First Guess smart link review

Public address after approval is `https://rhiplaygames.com/first-guess/play`. The branch is based on website commit `39c3c9141d1b91a8f48638787efe02a5f9179d6b`. It targets only the existing `first-guess-main-rhiplay` Hosting site.

## Local preview

From the review checkout, run:

```powershell
firebase emulators:start --only hosting --project demo-rhiplay-smart-link --config firebase.hosting.json
```

Open `/first-guess/play` at the Hosting emulator URL printed by the CLI. The QA run used `http://127.0.0.1:5002/first-guess/play`. An ordinary desktop visit attempts to open the Web game. To inspect all three choices without leaving the preview, disable JavaScript in your browser and reload. The screenshots also show the fallback after a simulated blocked attempt.

- [Mobile fallback](iphone-safari.png) · [Tablet fallback](ipad-desktop.png) · [Desktop fallback](windows-chrome.png) · [JavaScript disabled](no-js-apple.png)

## Routing and campaign handling

| Recognised device | Destination |
|---|---|
| iPhone and iPad | [International Apple App Store entry](https://apps.apple.com/app/id6820224210) |
| Android phones and tablets | [Google Play listing](https://play.google.com/store/apps/details?id=com.rhiplaygames.firstguess) |
| Recognised desktop browsers | [First Guess Web](https://play.rhiplaygames.com/) |
| Unknown device or unavailable script | Three direct, usable links on the page |

The Apple entry URL keeps the storefront decision with Apple. In the QA environment Apple chose its US listing. No region is hard-coded. An iPad-style desktop UA and multiple touch points route to Apple. Facebook and Instagram in-app UAs use their operating-system signals and the same HTTPS links. A failed or suppressed navigation leaves the three options visible. Browser Back returns to the fallback without attempting a second jump. The only state used is the browser's current history entry.

Use campaign slugs in `utm_source`, `utm_medium`, `utm_campaign` and `utm_content`, for example `/first-guess/play?utm_source=instagram&utm_medium=paid_social&utm_campaign=first_guess`. Each accepted value is a single, non-empty slug of at most 64 letters, numbers, hyphens or underscores. Only these slugs can follow the user to the first-party Web game. Apple and Google receive their fixed store URLs. Duplicate or malformed values, destination overrides, click IDs and unrelated parameters are discarded. There are no new requests to tracking services, scripts for ads or consent, cookies, or browser storage. The page suppresses the Referer header.

## What was checked

- Chrome on Windows executed 21 browser cases, including timing and destination interception for simulated iPhone Safari, iPad Safari, desktop-mode iPad, Android phone and tablet Chrome, Meta in-app UA variants on both platforms, macOS Safari, Linux Chrome, unknown devices, social crawler, return via browser Back, the three JavaScript-disabled links and invalid campaign parameters. Windows Chrome and Edge used their installed browsers with unmodified Windows UAs. No physical iOS or Android devices, actual Safari engine, or Facebook/Instagram apps were used. In-app store hand-off can depend on the app's navigation policy and remains a physical-device check.
- Outbound attempts were intercepted at the browser to check the exact URL, absent referrer and fallback behaviour. Separate HTTPS requests returned HTTP 200 from all three real destinations. [Destination evidence](destinations.json)
- All 35 existing pages and eight shared files matched the approved base in the emulator and on production, allowing line endings. Existing-browser QA covered the same 35 pages at three viewport sizes and 39 quiz walkthroughs. The homepage AdSense tag remains scoped to its existing page and sets the existing pause flag first. Sitemap, robots.txt, ads.txt, app-ads.txt and consent code match the approved source.
- The local rewrite responds at `/first-guess/play` and `/first-guess/play/`. Deeper paths and the former root-level `/play` return 404. The utility is absent from the sitemap and has noindex, no-referrer and a restrictive CSP in the HTML. The route also has scoped Hosting headers for those controls, no-store and frame denial. The local emulator did not emit the custom response headers in this run, so their production response values require verification after authorised publication.
- The social image is the approved 1024 × 500 First Guess store feature artwork. It was copied without editing. Fonts are the Oswald and Inter files used by the app, served locally with their OFL notices. The official store badge images and game wordmark are reused from the approved website.

[Browser matrix](chrome-browser.json) · [Edge](edge-browser.json) · [HTTP and baseline checks](http-qa.json) · [Existing-site browser regression](website-regression.json)

## Reuse for another game

Add a separate title page and exact Hosting routes and headers. Reuse the shared `/assets/smart-link/play.js` and `play.css`. Put `data-smart-link` on the title page container, `data-smart-link-status` on its status message and `data-platform="apple"`, `"android"` or `"web"` on each trusted, absolute HTTPS destination link. Load the shared script synchronously in the head after the CSP and before stylesheets. Declare the same destinations on its script tag as data-apple, data-android and data-web. Keep those values identical to the fallback links. The head declarations allow device detection to run before the chooser is parsed. Each title supplies its own canonical URL, metadata, artwork and destinations. A platform without a link stays on the chooser.

The shared script passed a separate reuse test with another title?s links, a missing platform and a rejected HTTP destination. [Reuse test](test-reuse.cjs)

This change publishes no Critter Tumble route. The existing Critter Tumble page remains unchanged.

## Publication and rollback

After approval, record the current live release ID and version for `first-guess-main-rhiplay`. Publish the reviewed website commit and target only Hosting on that site. Confirm production serves the scoped headers at `/first-guess/play`, then test iPhone, iPad desktop mode and Android from real social app taps before using the URL in paid ads. [Firebase Hosting configuration](https://firebase.google.com/docs/hosting/full-config)

If there is a regression, roll back that site to the recorded prior release in its Firebase Hosting release history. Revert the smart-link change on `main` before the next Hosting publication to prevent its return. The previous release contains the existing 35 pages and crawler files. The separate First Guess Web Hosting site and app builds are outside this rollback. [Firebase Hosting release management](https://firebase.google.com/docs/hosting/manage-hosting-resources)
