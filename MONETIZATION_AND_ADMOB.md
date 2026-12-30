# GAL RUSH — monetization and AdMob

## Current state
The game has an in-browser coin economy and 45 cosmetic items. Browser currency is local and can be modified. A Capacitor rewarded-ad bridge uses Google's official test IDs by default. There is no live AdMob account, production ad unit, store listing, SSV endpoint or server wallet configured.

## Match rewards
Easy: win 20 GC / 35 XP; loss 8 GC / 15 XP.
Normal: win 35 GC / 55 XP; loss 14 GC / 25 XP.
Hard: win 55 GC / 85 XP; loss 22 GC / 40 XP.
Pro: win 85 GC / 125 XP; loss 32 GC / 60 XP.
Difficulty must be captured at match start. Local pass-and-play matches should not grant currency. Cosmetic purchases must not affect game rules or competitive advantage.

## Rewarded ads
- Player opts in before every rewarded ad.
- State the reward before playback.
- Grant only after the native SDK confirms reward earned.
- Do not use fake buttons or browser-only reward simulation.
- Use Google's test IDs until store listing, AdMob review, consent and production config are complete.
- Set a daily cap and use server-side verification (SSV) before granting production wallet currency.
- Never click your own live ads or encourage invalid traffic.

## GitHub Actions Variables
Set ADMOB_APP_ID and ADMOB_REWARDED_ID only after creating the corresponding app and ad unit in AdMob. The Android workflow uses test IDs when these variables are empty.

## Zero budget
No paid build service or paid SDK subscription is required in this repository. Store account fees, identity checks, required payment profile details or optional backend usage may still apply depending on distribution route. Do not spend money until free web and APK tests are complete.

## Production blockers
A public app listing in a supported store, AdMob readiness review, verified account, valid privacy policy and consent configuration are prerequisites for full production ad serving. The Supabase migration is not deployed; production currency must not rely on localStorage.

## Yandex Games build

A separate Yandex Games package is built by `.github/workflows/yandex-games-build.yml`. It uses the official Yandex SDK for full-screen and rewarded ads and supports two permanent in-app products: `no_ads` and `season_pass`. The package removes the GameMonetize adapter and PWA service worker; default web and Android builds remain separate. See [docs/YANDEX_GAMES_SETUP_RU.md](docs/YANDEX_GAMES_SETUP_RU.md) for console setup, legal eligibility, testing and known client-side payment limitations.
