# Changelog

## [3.9.0] - 2026-12-23

### Added
- Added a fully offline player progress screen with completed-match statistics, AI win rate, best win streak, local duels and practice counts.
- Added five local achievements: first match, first AI win, expert victory, five consecutive AI wins and ten completed matches.
- Added progress entry points to the main landing screen and mode-selection screen.
- Finished match results are recorded locally on the device; no account, analytics, network request or advertising SDK is used by this feature.

### Compatibility
- Preserved the existing AI, same-device local duel, free-practice modes and the 3.8.4 return-to-menu WebView reset.
- Android Russia offline release identity: versionName 3.9.0, versionCode 390.

## [3.8.4] - 2026-12-23

### Fixed
- Returning to the in-game home action now triggers a clean WebView page restart, clearing stale match state before a new game is started.
- Added browser regression coverage for the early-exit return-to-home path and its restart request.

### Distribution
- Android Russia offline versionName 3.8.4, versionCode 384.

## [3.8.0] - 2026-12-22

### Russia offline edition
- Replaced the Russian Android start page with a single screen: four AI difficulties and three actual game modes.
- Removed social, account, friends, online rooms, store, season pass, club, ratings and online services from the offline build.
- The APK/AAB offline build omits the corresponding web modules and remote SDK resources.
- Removes Android INTERNET and ACCESS_NETWORK_STATE permissions in the manifest merger.
- Reworked the mobile menu with larger text, larger mode cards and responsive layout.

### Performance
- Replaced multi-ply synchronous AI simulation with one bounded evaluation of legal CPU actions per turn to avoid long UI stalls on slower devices.
- Added browser tests for AI, local two-player and practice modes, board size, and simplified navigation.

### Distribution
- Android Russia offline versionName 3.8.0, versionCode 380.
- Full Cloudflare/GameMonetize web edition remains separate.


All notable changes to GAL RUSH are documented here.

## [3.6.1] - 2026-12-22

### Fixed
- Fixed the critical quick-match regression: the compact mode picker now opens the real Quoridor V2 setup flow instead of the legacy hidden runtime.
- AI, same-device local duel and free practice now launch the visible 9×9 board through the V2 engine.
- The selected AI difficulty is applied to the visible V2 game.
- Tactical hints now use the visible V2 evaluator.
- Added a browser regression test that verifies the actual playing state, visible board, expert difficulty, hint feedback and reactions.

### Account and privacy
- Added authenticated account deletion through a server-side Supabase Edge Function.
- Added an in-app delete-account action and an external account-deletion page.
- Updated the privacy policy to describe email authentication, profiles, friends, online rooms, service providers, advertising and account deletion.
- Added the account-deletion page to the PWA precache and GameMonetize package verification.

### Release scope
- Real-money purchases remain disabled as planned.
- Public matchmaking and tournaments remain unavailable.
- The Android CI pipeline still creates a debug APK; a signed release AAB requires a developer-controlled upload keystore and release signing setup.
- GameMonetize monetization still requires upload, SDK verification and activation in its dashboard.

## [3.6.0] - 2026-12-22

### Added
- Added a compact mode picker for the available modes: AI match, local two-player and free practice.
- Added a direct home-screen entry to match replay history.
- Added an in-match tactical hint control that uses the existing legal-action evaluator.
- Added a language selector with 12 interface locales: Russian, English, Spanish, Italian, German, French, Simplified Chinese, Kazakh, Portuguese, Japanese, Korean and Indonesian.
- Added a browser regression test for mobile navigation layout, language selection, mode launching, replay access and tactical hints.

### Changed
- Reduced the height and typography of the home dashboard and cards for mobile screens.
- Forced the four bottom-navigation items into a single horizontal row with safe-area spacing.
- Removed the duplicate "ready to play" indicator from the home greeting while keeping the brand status.
- Moved replay access directly beneath the weekly progress panel.
- The mode picker clearly separates available modes from upcoming variants.

### Compatibility and scope
- AI match, local two-player and free practice use existing game-engine APIs.
- The reference game's Corner and Center modes are displayed as planned features only; their distinct victory conditions are not implemented in this release.
- Hint feedback points to a recommended legal action; it does not automatically move the player.
- The localization layer covers common navigation, home dashboard, Club settings, key social labels and the mode picker. Some long-form text and deep dialogs may remain in Russian until their translations are added.
- Friend-room networking remains beta; public matchmaking, ranked online play and tournaments are not enabled.
- Real-money in-app purchases remain disabled. Cosmetic items purchased with local GC are unchanged.

## [3.5.0] - 2026-12-22

### Added
- Reorganized the bottom navigation into four distinct sections: Home, Friends, Club and Profile.
- Added a Club dashboard with direct access to missions, cosmetics, statistics and settings.
- Added store filters for all cosmetics and the player's collection.
- Added working preferences for compact layout, board coordinates, exit confirmation and haptic strength.
- Added a shared light visual system with modern cards, badges, icons, transitions and dialog animations.

### Changed
- Removed duplicate AI launch and duplicate profile/Club shortcuts.
- Moved store, missions, inventory and settings into Club; the Profile page now focuses on player details and account access.
- Updated the home screen to separate quick play, local friend play, friend-room beta, training and rules.
- Updated the PWA description to reflect the friend-room beta and the disabled public matchmaking/tournament features.

### Fixed
- Friends and Club tabs now update the bottom-navigation active state consistently.
- Board coordinate labels refresh when a new match starts.
- Online-room exit can be confirmed using the new setting.
- Reduced-motion preference disables decorative interface and victory animations.
