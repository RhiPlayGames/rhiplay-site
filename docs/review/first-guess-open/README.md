# First Guess re-engagement link

## URLs

The existing /first-guess/play route, client assets and rules are byte-for-byte unchanged. The proposed public address is https://rhiplaygames.com/first-guess/open. Use ?feature= followed by one of these values:

- home, daily-flash-5, case-files, leaderboard, my-leagues, game-modes
- classic, first-date, first-match, first-order, first-pick, first-word

Omitted, invalid or repeated features use Home. Game Modes scrolls to the existing mode list. My Leagues opens the existing Leaderboard tab. Standard entry points handle the six modes. The browser fallback uses the fixed store listing for detected mobile platforms and the Web game's root with an allowlisted feature query for desktop. All three fallback buttons work without JavaScript. The Android manifest and Dart parser accept only the exact marketing /open path.

The four single-value campaign slugs retain the /play validation rules. URLs outside the first-party Web destination receive no UTM or feature data. The app parses campaign values without creating a new analytics event, SDK or persistent store. This setup can be reused by another title with its own data-features list, destinations, scoped paths, association identifiers and internal route mapping. No Critter Tumble registration is included.

## Local QA

Preview at http://127.0.0.1:5004/first-guess/open, or run firebase emulators:start --only hosting --project demo-rhiplay-open-final --config firebase.hosting.json and use the displayed Hosting port. Use a blocked outbound navigation, an unknown device or JavaScript disabled to review the chooser.

The emulator returned HTTP 200 and application/json for both Apple association URLs and Android Digital Asset Links. All 35 published page bodies, crawler files, consent script, /play and its client assets matched the production baseline. Scoped header rules for /open match /play. Confirm actual HTTP header delivery after the separately approved production release, because the local emulator does not consistently apply Hosting headers.

Chrome passed 23 browser cases for /open and Edge passed one. A separate Chrome run passed all 23 acquisition-link cases. Scenarios covered simulated iOS/iPadOS/Android and social in-app browsers, store fallback and no UTM leakage, Web feature and UTM filtering, JavaScript-disabled options, Back, and blocked and unknown-device chooser behaviour. The existing site browser check passed 105 page visits and 39 quiz walkthroughs without observed ad auctions. The browser artefacts in this directory were produced against the local review candidate.

Native (f1015ed) passed 57 Flutter tests and archived Web (d098cea) passed 68. Targeted Flutter analysis passed in both checkouts. The local Web bundle compiled successfully from the archived source using the existing approved asset set. No bundle was deployed. The tests cover all 12 mapped names, path rejection, UTM validation and initial/warm route dispatch. Both smoke tests use the previously verified startup fixture that checks pending guest startup and real Home rendering.

## Signing and release gates

- The Google Play-installed Android Build 102 was inspected on the connected tablet. Its APK signer SHA-256 matched the certificate fingerprint in the published Digital Asset Links file and this candidate.
- Apple CDN and origin agree on 5PWCWTACRW.com.rhiplaygames.firstguess, and the public App Store listing confirms the bundle identifier. A signed candidate iOS IPA or provisioning profile was not available on this Windows host. Verify the application-identifier and Associated Domains entitlement in the signed archive before upload or a native-link rollout.
- The Android manifest matches only /first-guess/open across supported OS versions. The Android 15+ Digital Asset Links rules add the same allowlist. Apple association config matches only /first-guess/open. The app's Firebase Auth domain stays on first-guess-a18b1.firebaseapp.com. The separate game Hosting configuration is unchanged.
- After approval, record the website and Web Hosting rollback versions. Publish the marketing association files and chooser, and verify HTTP 200 application/json, the exact path allowlist, Apple CDN and Android verification. Publish the separately approved Web build before feature-specific desktop campaigns. Verify signed iPhone, iPad and Android builds with cold and warm starts, existing guest and signed-in sessions, installed and uninstalled states, Google and Apple sign-in, recovery, consent/ATT and real Facebook and Instagram taps. Check /play cannot open either native build. Release native updates only after those checks, then enable campaign traffic.
- Use previous Hosting versions for rollback and pause new campaign traffic if a native regression is found. Already-installed builds may retain cached OS association rules during propagation. Keep invitation codes and future invitation routes separate.
