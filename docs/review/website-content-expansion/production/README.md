# Production publication QA

The approved website commit `39c3c9141d1b91a8f48638787efe02a5f9179d6b` was fast-forwarded into `main` and deployed from its Git archive on 8 December 2026. The Hosting config has one target, `first-guess-main-rhiplay` in project `first-guess-a18b1`.

| Record | Hosting release ID | Hosting version |
|---|---|---|
| Live | `1796742013763000` | `fd26e94d5ddffcc7` |
| Previous, for rollback | `1796730534375000` | `2489990b37bca17d` |

The previous release remains the rollback reference in this site's Firebase Hosting release history. See [previous release](release-before.json) and [live release](release-after.json).

## Live checks

- All 35 canonical pages responded HTTP 200. Their HTML matched the approved archive after normalising line endings. The 64 HTTP checks cover sitemap, canonicals, parseable structured data, declared assets, links, Google crawler user-agent requests, robots.txt, ads.txt, app-ads.txt and two genuine 404 responses. The separate Play First Guess CTA check returned 200 after a connection reset.
- Chrome visited all 35 pages at each of three viewport sizes, checked images and layout, and exercised 12 category quizzes and the day's Daily Trivia set at each size. This produced 39 walkthroughs, 447 question interactions and 39 quiz restart checks. Each of the 144 category questions was exercised at all three sizes.
- The live Daily Trivia script matched the approved 36-question bank byte for byte. Eleven client-side simulated dates covered all 36 bank positions and exercised the score and explanation for each. The simulated dates affected only the QA browser.
- The homepage sets pauseAdRequests before it loads the global AdSense script. Chrome observed no display ad auctions. The approved homepage and consent bridge were preserved. No GDPR or US privacy settings were changed.
- Only the website Hosting site was deployed. First Guess Web Build 75, native apps, AdMob and Critter Tumble were outside the release. No AdSense resubmission was made.

[HTTP checks](website-http.json) · [Browser checks and daily rotation coverage](website-browser.json) · [CTA retry](play-cta-retry.txt)

Production screenshots in this directory cover both hubs, example guides and quizzes, and the current Daily Trivia layout at phone, tablet and desktop widths.
