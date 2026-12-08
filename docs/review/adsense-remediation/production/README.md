# Production website QA

The 8 December 2026 Hosting release uses website commit 0a1be476fec4ecb67acc76f57669ec13a7eb39cc. The release records show the current and previous Hosting versions.

All 19 sitemap pages matched the approved source. The HTTP checks include canonicals, assets, public links, crawler user agents, ads.txt, robots.txt, the sitemap, and real 404 responses. Chrome covered 19 pages on each of three viewport sizes, 21 quiz walkthroughs and six restarts. The accompanying screenshots show each viewport and page.

Neither public origin presented the European consent dialog in the forced preview, although the CMP loaded and reported that GDPR applied. The US preview loaded its markup on the website, but the opt-out control could not be exercised there. The game opt-out changed the GPP values immediately. Those values reverted after reloading the forced-preview URL, so normal returning-user persistence remains unverified.
