# GAL RUSH 0.8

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
