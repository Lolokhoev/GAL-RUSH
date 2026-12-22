# GAL RUSH 3.4.0 — Modal, profile and release readiness

## Fixes
- A shared modal stack manager promotes game settings, shop/club, competition centre and social/account dialogs above the board/canvas.
- Modal host stacking is raised only while a modal is open and released when dialogs close.
- The local Profile screen now always exposes an Account / Username / Friends shortcut, even when the optional “Other sections” grid is missing.
- The online home tile is labelled as a friend-only beta room, not random matchmaking.
- Non-implemented matchmaking, global rating, seasons, tournaments and real-money products are grouped in the bottom “Coming soon” section.

## Accounts
- The social account panel shows connection/loading errors and a Retry action instead of silently showing a non-functional form.
- Supabase browser SDK loading has a documented CDN fallback.
- The chosen username is preserved on-device while email confirmation is pending, then applied to the player profile after the user signs in.

## Store and monetization
- Cosmetic items continue to use local GAL COINS.
- Real-money products remain disabled until a Russian merchant/provider account and verified server-side payment flow exist. There is no live checkout or real charge.
- The web GameMonetize adapter is separate from native Android ads.
- The current Android debug pipeline falls back to Google's AdMob test App ID unless production AdMob variables are configured. This debug APK is not a monetized Play Store release.

## Validation scope
- Run browser E2E for expert match launch, 13 reactions, modal stack elevation/release, result-panel board hiding/restoration, Friends navigation, profile account shortcut, season pass, competitive centre and GameMonetize package validation.
- Friends and online rooms still need a manual two-device session test. The mode is a casual beta; public matchmaking, rank and tournament play remain disabled.
