# Website content expansion QA

Review baseline is website commit `0a1be47`. The review contains 35 public pages and was tested on a local HTTP server. Production deployment and Search Console changes await approval.

## Content

- Ten First Guess guides cover the active modes, Daily Flash 5, Case Files, scoring and private leagues. Each has instructions, mode-specific strategy, a worked example and links to related content. Three guides use genuine First Guess browser captures. The First Date capture shows a test-environment round, while the First Pick and Daily Flash images show game menus.
- Six quizzes add 72 original questions with three clues, a typed answer and an explanation. The complete bank now contains 144 category questions and 36 Daily Trivia questions. All 72 new answers are unique against the other new categories and the previous 108 questions. The new questions use the existing quiz engine with optional per-question answer variants.
- [Fact-check and source notes](fact-check.md) map all 72 answers to references and record the First Guess implementation consulted for each guide.

## Verification

| Check | Result |
|---|---|
| Desktop 1440 × 1000, tablet 800 × 1100 and phone 390 × 844 | 105 visits across 35 pages. No horizontal overflow, uncaught JavaScript exceptions or unresolved image loads in the final run. |
| Playable trivia | All six new and six existing category quizzes plus the current Daily Trivia selection at all three sizes. 39 walkthroughs, 447 question interactions and 39 restart checks. |
| Quiz behaviour | Clue visibility, 30/20/10-point awards, incorrect guesses, lives, give-up, answer explanations, reset and representative spelling variants. |
| SEO and navigation | 35 distinct canonicals and titles. All 16 new pages include descriptions and structured data. 785 internal link and asset references checked, including fragments. Both hubs link to their additions. |
| External links | The four external URLs found in the site HTML returned HTTP 200. The First Guess CTA initially hit connection resets and returned 200 on retry. |
| Advertising and crawler safeguards | Homepage, robots.txt, ads.txt, app-ads.txt, consent bridge, Daily Trivia bank and Hosting config match the approved baseline. Local Chrome captured no display ad auction requests. Live Google consent behaviour was outside this local review. |

## Visual approval

The evidence directory includes 105 viewport screenshots. Start with the [visual overview](visual-overview.png), [phone guide](phone-guide-first-date.png), [tablet Trivia hub](tablet-trivia.png) or [desktop Sports quiz](desktop-sports.png). Individual files are named by viewport and page.

Machine-readable results are in [browser results](website-browser.json), [static checks](website-static.json) and [external links](external-links.txt).
