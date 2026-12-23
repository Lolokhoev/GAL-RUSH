# GAL RUSH — Release Notes

## 3.9.0 — Offline progress and achievements
- Added a local progress screen with completed matches, AI wins, win rate, best streak, local duels and practice sessions.
- Added five achievements with unlock conditions based on completed matches, AI victories and a five-win streak.
- Progress is stored on the device only; no account, internet connection or analytics service is required.
- Added access to progress from the launch screen and the game-mode menu.
- Android Russia offline release identity: versionName 3.9.0, versionCode 390.

## 3.8.4 — Offline match reset
- Returning to the in-game home action now reloads the WebView to clear stale match state.
- Added browser regression coverage for restart requests after an early match exit.
- Android Russia offline release identity: versionName 3.8.4, versionCode 384.

## 3.0.1 — GameMonetize cache and version hotfix
- Bumped the visible in-game version to 3.0.1.
- Renamed the home-menu script and bumped the service-worker cache to prevent older cached files from being reused.
- Added regression checks for the new file path and cache version.

## 3.0.0 — Advertising reliability and release checks
- Moved the GameMonetize SDK setup into the dedicated adapter while retaining the official SDK contract.
- Queue a single post-match ad request until `SDK_READY`; no ads are requested on initial page load.
- Prevent duplicate requests, time out stalled SDK loads/requests, and preserve pause/resume and audio-mute events.
- Added adapter lifecycle regression tests to the build validation pipeline.
- Browser rewarded ads remain unavailable; the game does not award coins for an unverified ad view.
- Live ad delivery remains subject to GameMonetize SDK verification, game activation, distribution permission and available ad inventory.

## 2.5.6 — Reliable start CTA and mobile setup navigation
- The match-start button now has its own guarded click handler and cannot be processed twice by the menu's delegated handler.
- The bottom navigation is hidden while choosing the mode and difficulty so it cannot cover or intercept the start action on mobile.
- On a confirmed start, all menu and legacy modal layers are hard-hidden and the active match screen is exposed.
- The browser E2E test now follows the exact user sequence: Play → CPU → Expert difficulty → Start, then verifies the live runtime and closed menu after 850 ms.
- The runtime reports the applied difficulty to the test harness; the offline cache key is bumped.


## 2.5.5 — Match start fallback and runtime verification
- Added a fallback launch path through the original in-game mode controls if the menu-to-runtime bridge does not confirm the start.
- Added a runtime state check before hiding the menu.
- Displays a visible error instead of silently remaining on the setup screen.
- Extended the browser smoke test to use the home-screen quick-mode tile and validate the actual runtime state.
- Bumped the offline cache key to force the new scripts to load.


## 2.5.3 — Reliable match start
- Added a direct game-runtime bridge for CPU, local two-player and Endless Barriers matches.
- Applies difficulty before resetting the board and confirms the match has entered the playing state.
- Removed the old menu-to-mode-modal click simulation and unconditional delayed HUD hide.
- Kept online play in its explicit room creation/join flow.


## 2.5.2 — Critical menu freeze hotfix
- Removed the document-wide MutationObserver in the streak/navigation module. Its callback rewrote the streak label, retriggering itself indefinitely and blocking all interface interaction.
- Navigation initializes once after the main menu is available; streak DOM values are only updated when they actually change.
- Added a regression test for the menu observer loop.

## 2.5.1 — Mobile performance hotfix
- Removed the full-document MutationObserver from the visual layer; the menu retains only its local observer.
- Reduced multi-ply AI branching and restored a cheaper position evaluator to reduce synchronous work during CPU turns.
- Kept Easy, Normal, Hard and Expert profiles, including Expert's bounded counter-response.

## 2.5.0 — WallRush-inspired visual system
- Added shared design tokens for the light canvas, subtle geometric grid, blue primary actions, semantic player colours, rounded surfaces and soft elevations.
- Rebuilt the home presentation as a progress card, quick-match CTA, CPU/local mode cards, store/help rows and local profile summary.
- Unified top bar, streak and language controls, fixed bottom navigation, match HUD, board frame, wall controls, Club surfaces and modal styling.
- Added streak/language information dialogs and expanded the victory action stack without replacing gameplay logic.
- Clearly labels local-only progress and leaves multiplayer, live online counts, push reminders, 3D tilt and Premium payments inactive until their supporting services exist.

## 2.4.0 — Tactical AI
- Bounded multi-ply CPU search with Easy, Normal, Hard and Expert profiles.
- More complete positional evaluation: race distance, immediate finish threats, mobility, wall reserve and route bends.
- Quoridor-style pawn jumps and diagonal escapes when the straight jump is blocked.
- Optional in-match tactical hint, accessed from the settings gear.
- AI search regression tests for greedy traps and deeper counterplay.

## 2.3.0 — Mobile touch controls
- Finger-drag wall placement with live preview and placement on release.
- Pointer capture/cancel handling for steadier touch gestures.
- Optional haptic feedback for successful moves and wall placements, respecting the existing vibration preference.
- Mobile canvas touch behavior, overscroll and Android safe-area spacing improvements.
- Android activity configured for portrait orientation.
- Existing match HUD remains minimal.

## 1.3.1
- Set White as the default palette and migrated old Classic selections to White.
- Black and Blue remain free selectable themes.


## 1.3.0

- Minimal gameplay screen with a single settings gear and no profile, wallet, mode, help or music shortcuts during a match.
- Added pause-aware match settings with sound toggle and White, Black and Blue themes.
- Added Endless Barriers mode against CPU; both players get unlimited barrier placements while valid finish paths remain mandatory.
- Added a full-screen victory/replay panel with floating medal and falling confetti.
- GameMonetize ad request remains tied to match completion, after the victory presentation begins.


## 1.2.0

- Reordered the main menu into a predictable player flow and reordered GAL RUSH Club tabs.
- Added one-tap access to daily rewards, quests, both stores, profile, statistics and settings.
- Fixed match pause behavior: a pending CPU move is held while the main menu or a native modal is open and resumed when the player returns.
- Clarified tap controls for moving and selecting a pawn; clarified barrier placement and route validation.
- Added a GameMonetize HTML5 adapter with pause/mute/resume callbacks and a disabled-by-default Game ID configuration.
- Added a conditional post-match ad placement; it is a no-op until a valid Game ID is configured and the SDK is available.


- Difficulty-based reward and XP schedule, fixed for the duration of a match.
- Daily match earning cap and no currency rewards for local pass-and-play matches.
- Cosmetic catalogue increased to 45 items across four categories.
- Existing profile, progression, achievements, quests and local career are retained.
- Android Capacitor/AdMob test integration and GitHub Actions workflows prepared.
- Added privacy policy template and zero-budget launch guide.
- Browser currency remains local; global accounts and production server wallet are not live yet.

## 0.9.0 — GAL RUSH Club
- Added a compact in-game hub with overview, store, statistics, quests and settings.
- Added 11 cosmetic items which use the existing GAL COINS wallet.
- Added persistent sound, vibration, reduced-motion, high-contrast and large-control preferences.
- Added profile backup shortcuts and cosmetic reset that leaves the primary wallet and profile intact.
- Added offline caching and extended project validation for the new module.
- Cloud sync and server-verified rewards remain future work; all new extension purchases are local to the device.

## 1.1.0 — Brighter game UI and focused matches
- Replaced the overly dark interface with a bright, restrained light theme and teal primary actions.
- Added a pre-match rules guide covering the clear starting board, limited barriers and first-to-finish objective.
- Persisted the selected match mode and CPU difficulty locally.
- Simplified the live match screen by hiding nonessential mode, sound, wallet, profile and help controls; the pause/menu shortcut remains.
- Updated board, player cards, turn state, modals, shop and club surfaces for improved contrast and mobile readability.
- Preserved the existing move, obstacle placement and win-condition logic.

## 1.0.0 — New game flow and visual redesign
- The first screen is now the main menu, with clear entry points for play, shop, profile, quests and settings.
- Added an explicit match setup flow: mode first, then difficulty, then start.
- Preserved the existing CPU, local two-player and online room entry points.
- Added a home-menu button while a match is active and a way to return to the current session.
- Reworked the interface with a restrained dark graphite palette and muted sage accent, reducing saturated colours and background gradients.
- Updated offline asset caching and build validation for the new menu module.

## 1.0.1 — Cache refresh
- Bumped the PWA cache key so existing installed web apps download the latest main menu and visual theme.
