# GAL RUSH 3.2.0

## Release 3.2.0 — competition hub and secure purchase backend

- Added a daily tactical multiple-choice puzzle with explanations and a once-per-day XP reward.
- Added daily missions for matches, wins, barrier use and puzzle completion, plus a weekly local challenge.
- Added local rank progression, player statistics, streaks and achievement markers.
- Added match action logs with step-by-step move review. These are move records, not rendered video replays.
- Added selectable AI styles: balanced, aggressive, defensive and tactical. Style preference only breaks close evaluations; the bounded tactical search remains active.
- Added a competition center and same-device friend-duel shortcut.
- Created a Supabase EU project, applied the protected profile / entitlement / replay / room / tournament schema, and deployed the authenticated `galrush-checkout` and signed `stripe-webhook` functions.
- Added account-linked entitlements for permanent ad removal and the Season 1 Premium Pass. A paid entitlement is granted only after Stripe signature and Price ID verification.
- **Payments are not live yet.** The owner must create Stripe products and add API keys, Price IDs, webhook signing secret and the production app URL to Supabase Secrets. See [IN_APP_PURCHASES_SETUP_RU.md](docs/IN_APP_PURCHASES_SETUP_RU.md).
- Global leaderboard, authoritative online matches, real-time friend rooms and live tournaments are not enabled. Their tables are groundwork only; the current ranks, weekly event and replay history are device-local.
- Stripe checkout is limited to the standalone `gal-rush.pages.dev` web app. Embedded GameMonetize pages and native Android builds cannot launch this checkout.
- Android in-app purchases are not connected; a Google Play distribution needs a separate Google Play Billing integration.

## Release 3.1.0 — Seasonal progression and premium-track preview
## Release 3.1.0 — Seasonal progression and premium-track preview
- Added a 30-level season pass with free and premium reward tracks.
- Completed matches against the AI award season XP according to the existing match XP reward and difficulty. Same-device and endless practice do not advance the pass.
- Free-track milestones grant GAL COINS or three-match XP boosters. A booster adds 50% season XP for each of the next three eligible AI matches.
- Added a mobile-friendly pass screen with claimable free rewards, premium reward preview and an explicit unavailable-purchases state.
- The Premium Pass and permanent ad removal are catalogue previews only. Checkout is not connected and no payment is requested or charged.
- Pass progress is stored locally in the game profile and included in the normal profile backup. Cloud sync is not enabled.
- GameMonetize ad behavior is unchanged. An ad-free entitlement requires an approved platform setup and server-verified payment confirmation.

## Release 3.0.1 — GameMonetize cache and version hotfix
- Bumped the visible in-game build label to 3.0.1.
- Renamed the main menu module to `gal-rush-home-3.0.js` so an older 2.9 service-worker cache cannot return the previous menu file.
- Bumped the service-worker cache key and updated the release checks to verify the new menu module.

## Release 3.0.0 — Advertising reliability and release checks
- Moved GameMonetize setup into a dedicated adapter using the documented `SDK_OPTIONS` and `sdk.showBanner()` interface.
- A single ad request after an eligible completed match waits for `SDK_READY`; nothing is requested on initial load.
- Added duplicate-request protection, SDK readiness/load timeouts, an in-flight timeout, and pause/resume plus audio-mute handling.
- Added automated ad lifecycle checks to the build. Browser rewarded-coin ads remain off; coins are not granted for an unverified ad view.
- Real ad delivery still requires GameMonetize verification, game activation and available inventory. Self-hosted Cloudflare distribution must be cleared with GameMonetize support.


## Release 2.9.0 — Organized mobile navigation
- Rebuilt the launch screen around match selection only: quick AI match, same-device two-player mode, practice and rules.
- Reduced the fixed bottom navigation to Home, Rating and Profile.
- Moved quests, achievements, inventory and settings into Profile; the store is opened from the profile wallet and only contains purchase/catalog content.
- Removed duplicate home shortcuts and in-match controls from the out-of-match settings modal.
- Added the light blue mobile interface, streak and language controls, FAQ and share shortcuts.
- Public matchmaking and online rooms remain clearly marked as not yet available; no player count is fabricated.

## Release 2.8.0 — Progression, balance and match tools
## Release 2.8.0 — Progression, balance and match tools
- Added four cosmetic presentation themes and fourteen cosmetic items across pieces, barriers, avatars and emote packs.
- Expanded daily and weekly quests and added achievement milestones.
- Added a daily match-reward guard: up to five eligible AI matches and 300 GAL COINS per day. Local and endless practice matches do not pay match coins.
- Added a match action history and a shortest-path tactical hint in the pause interface.
- Added local save export/import with size and field validation.
- Rebalanced AI search profiles: Easy samples from a small set, Normal searches one reply, Hard searches two replies, Expert adds a counter-response. The game adapter now normalizes CPU/player identifiers for the search module.
- Improved touch handling for mobile board interaction and added a versioned cache to prevent stale V2 modules from being reused.

**Limitations:** player progress and the wallet are still stored locally in the browser and are not cheat-proof or synced between devices. Global online matches, cloud accounts, live rewarded-ad payouts, real-money purchases and an ad-free entitlement require a connected backend and approved provider/store credentials. These are not advertised as active features.

# GAL RUSH 2.5.3

## Hotfix 2.5.3 — Reliable match start
- Replaced the menu's simulated chain of button clicks with a direct, validated startMatch bridge into the game runtime.
- CPU difficulty is applied before the board reset; local play and Endless Barriers initialise directly.
- The online option opens the existing room-creation/join panel; it is not an instant-start CPU/local match.
- Removed the delayed HUD switch that could hide the board even when a start action failed.
- Added regression checks for the match-start bridge and HUD behavior.

## GAL RUSH 2.5.2

## Hotfix 2.5.2 — Critical menu freeze
- Removed the document-wide MutationObserver from the streak/navigation module. It was retriggering itself whenever it rewrote the streak label, creating an endless mutation loop that blocked all taps and menu actions.
- Navigation now initializes once after the main menu is available; streak text and title are only written when their values change.
- Added a regression test to prevent the global observer from returning.

## GAL RUSH 2.5.1

## Hotfix 2.5.1 — Mobile performance
- Removed the document-wide UI MutationObserver so the presentation layer no longer re-initialises on unrelated game DOM updates.
- Reduced AI search branching on mobile and restored a lower-cost position evaluation to avoid repeated route and mobility scans for every candidate barrier.
- Preserved the four difficulty levels and the Expert counter-response, with a tighter fixed search budget.

# GAL RUSH 2.5.0

## Release 2.5.0 — WallRush-inspired visual system
- Added a shared light design-token layer with pale geometric grid, white rounded cards, blue primary actions and red/blue player semantics.
- Reworked the home screen into a progress card, quick-match action, CPU/local mode tiles, help/store rows and a compact local profile summary.
- Restyled the top bar, streak and language controls, fixed three-tab navigation, match HUD, board frame, wall controls, existing Club surfaces and dialogs.
- Added streak and language dialogs plus a clearer post-match action stack while preserving the original gameplay and AI modules.
- Online matchmaking, global player counts, public rooms, push reminders, 3D board tilt and Premium billing are not represented as active services.

# GAL RUSH 2.4.0

## Release 2.4.0 — Tactical AI
- Replaced the one-score-heavy CPU choice with a bounded search module, shared by all Android difficulty levels.
- Easy samples from a wider set of good moves; Normal evaluates one opponent reply; Hard evaluates two; Expert also checks a CPU counter-response after the opponent's strongest replies.
- Improved position evaluation with route length, immediate finish threats, legal mobility, remaining barriers and route shape.
- Corrected pawn movement to include Quoridor-style jumps and diagonal escapes when the straight jump is blocked.
- Added a tactical hint inside the in-match settings gear. It recommends a move or wall without adding permanent HUD buttons.
- Added automated AI search tests for greedy traps, deeper counterplay, difficulty profiles and empty action sets.
- Search breadth is deliberately bounded for mobile CPU performance; online matchmaking and global ranking remain separate backend work.

# GAL RUSH 2.1.0

## Release 2.1.0
- Added persistent bottom navigation with three primary tabs: Home, Rating and Profile.
- Added a local play-streak counter that advances only when a match is started or resumed; milestone notices appear at 3, 7, 14, 30, 50, 100, 200 and 365 days.
- Added a rating overview that clearly labels the current score as device-local and does not fabricate a global leaderboard or online-player count.
- Kept the existing local profile and match flow; the Profile tab opens the existing profile screen.
- Global PvP ranking, verified player counts, push reminders, paid subscriptions and server-synced streak recovery remain future backend work.

# GAL RUSH 1.3.1

## Release 1.3.1
- White is now the default palette for new installs.
- Existing profiles that were still on the legacy classic palette migrate to the new White theme; Black and Blue remain available at no cost.


## Release 1.3.0
- Added a minimal match HUD: one gear control remains above the board; profile, wallet, mode switching, help, music shortcut, move history and restart controls are hidden during play.
- The gear opens an in-match settings panel with sound and three free coordinated palettes: White, Black and Blue. Settings pause the CPU timer and restore the pending turn when closed.
- Added a dedicated Endless Barriers mode against the computer. Both sides can place barriers without depleting stock; the path-to-finish rule is still enforced.
- Added a victory/finish presentation with a medal animation, falling confetti, replay and return-to-menu actions.
- Kept the match-end GameMonetize request after the victory sequence; the provider still controls when a video becomes available and plays.


## Release 1.2.0
- Reordered the main menu into a clear sequence: play, rewards and quests, shops, profile and statistics, settings and guide.
- Added one-tap access to the existing daily reward and quest screens.
- Club navigation now follows the same order: overview, quests, store, statistics and settings.
- Opening the main menu pauses a pending CPU move; returning to the match resumes it.
- Rewrote touch instructions to explain direct cell movement, piece selection and barrier placement.
- Added a conditional GameMonetize HTML5 SDK adapter. It remains disabled until a real Game ID is entered in public/gal-rush-ads-config.js.


GAL RUSH is a mobile-first, turn-based tactical board game. You manually move your character or place one of your limited barriers. The first player to reach the finish wins.

## Release 1.1
- Replaced the previous dark graphite look with a brighter, restrained light game interface using white surfaces and a single teal action colour.
- Added a dedicated rules and strategy screen before a match, explaining the clear starting board, limited barrier supply and first-to-finish win condition.
- Match mode and CPU difficulty are saved on the device, so the setup remains selected between visits.
- Added a focused match presentation: legacy mode, sound, wallet, profile and help shortcuts are hidden during the match; the pause/menu control remains available.
- Improved board, player-card, turn-indicator and modal contrast for mobile screens without changing core movement or barrier rules.

## Release 1.0
- Reworked first launch into a conventional game flow: main menu, mode selection, difficulty selection, then match start.
- Added a persistent home-menu shortcut during gameplay and a return-to-current-match action.
- Main menu routes to the existing 45-item store, the 11-item extra cosmetic collection, profile, quests, statistics and settings.
- Replaced saturated multicolour interface surfaces with a restrained charcoal/graphite palette and a muted sage accent.
- Desaturated the existing board presentation slightly while preserving board drawing and the underlying move/barrier rules.
- Added a mobile-first menu layout with responsive sizing and safe-area support.

## Release 0.9
- GAL RUSH Club companion hub: overview, store, statistics, quests and settings in a single no-scroll screen overlay.
- 11 additional cosmetic purchases: four interface themes, three profile frames, two board overlays and two finish effects.
- Additional purchases deduct GAL COINS from the existing primary game wallet through a narrow in-page bridge.
- Persistent preferences: sound toggle, vibration feedback, reduced motion, high contrast and larger controls.
- PWA service worker caches the expansion module for offline use.
- These new cosmetics and settings are stored locally on the device; cloud sync and server-authoritative currency are not yet enabled.

## Release 0.8
- Difficulty-scaled match rewards and XP locked at match start.
- Easy: win 20 GC / 35 XP; loss 8 GC / 15 XP.
- Normal: win 35 GC / 55 XP; loss 14 GC / 25 XP.
- Hard: win 55 GC / 85 XP; loss 22 GC / 40 XP.
- Pro: win 85 GC / 125 XP; loss 32 GC / 60 XP.
- Five rewarded match results per day; 500 GC daily match-earning cap.
- Cosmetics: 45 items across boards, character skins, barrier skins and victory effects.
- Browser wallet is local and can be modified. The trusted cloud wallet is not live.
- Rewarded ads are only a native AdMob integration scaffold; live ads need a registered app, real ad IDs, consent, store publication and policy review.

## Repository layout
- source/: Brotli-compressed HTML source split into small text chunks for reliable GitHub API upload.
- scripts/restore-index.mjs: reconstructs and integrity-checks the original HTML.
- src/native.js: Capacitor/AdMob rewarded-ad bridge (Google test IDs by default).
- public/: PWA assets and privacy policy template.
- supabase/migrations/: starter schema for profiles, match history, leaderboard, wallet and ledger.
- .github/workflows/: free-tier CI for static web build artifact and Android debug APK.

## Build locally
Requires Node.js 24 and Java 21 for Android:
    npm install
    npm run restore
    npm run validate
    npm run build

## Web publishing
Use Cloudflare Pages for public hosting. Connect this repository, select Vite, use "npm run build" as the build command and "dist" as the output directory. Set NODE_VERSION=24. See DEPLOY_CLOUDFLARE_PAGES.md. A GitHub Actions workflow also builds a gal-rush-web-dist artifact for verification.

## Android
Open the Actions tab and run "Build GAL RUSH Android APK". Download gal-rush-android-debug after the job succeeds. This is a debug APK for testing, not a production signed release.

## Monetization status

- Stripe Checkout and its signed webhook are deployed to Supabase, but no real payments can be accepted until the account owner adds Stripe secrets, Price IDs and the production app URL. Follow [the Russian setup guide](docs/IN_APP_PURCHASES_SETUP_RU.md).
- The public Supabase publishable key is in the frontend; database access is limited by row-level security. Service-role and Stripe secret keys are not in the repository.
- The GameMonetize adapter is separate from Stripe. A No Ads entitlement disables GAL RUSH's own ad adapter in the standalone web app; it cannot remove ad units injected by an external host.
- Android Google Play billing and live global multiplayer are not enabled.
- Test ad IDs are used until production values are configured.
- The AdMob bridge requests consent before initializing the SDK.
- Real production ads require the app to be publicly listed in an AdMob-supported store and pass app readiness review.
- Do not click your own live ads.
- The browser wallet is local and not tamper-proof. Before live rewarded coins, multiplayer payouts or a global leaderboard, deploy the server-authoritative backend and verify ad rewards server-side.

No passwords, service-role keys, signing keys or production advertising IDs are stored in this repository.