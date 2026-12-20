# GAL RUSH — monetization and AdMob

## Current state
The game has an in-browser coin economy and 45 cosmetic items. Browser rewards are local and not secure. A native Capacitor rewarded-ad bridge is included and uses Google's official test IDs by default. No live ad unit IDs, AdMob account, store approval, server SSV endpoint or production wallet are configured.

## Match rewards
Easy: win 20 GC / 35 XP; loss 8 GC / 15 XP.
Normal: win 35 GC / 55 XP; loss 14 GC / 25 XP.
Hard: win 55 GC / 85 XP; loss 22 GC / 40 XP.
Pro: win 85 GC / 125 XP; loss 32 GC / 60 XP.
The difficulty must be captured at match start. Local two-player games should not grant currency. Cosmetic purchases must not affect game rules or competitive advantage.

## Rewarded ads
- The player must opt in before each rewarded ad.
- State the reward before playback.
- Grant only after the native SDK confirms reward earned.
- Do not use fake buttons or browser-only reward simulation.
- Use test IDs until store listing, AdMob review, consent and production config are complete.
- Set a daily cap and use server-side verification (SSV) before granting production wallet currency.
- Never click your own live ads or encourage invalid traffic.

## GitHub Actions Variables
Set `ADMOB_APP_ID` and `ADMOB_REWARDED_ID` only after creating the corresponding app and ad unit in AdMob. The current workflow defaults to Google test IDs; production ads are not configured.

## Zero budget
No paid build service or paid SDK subscription is required in this repository. Store account fees, tax verification, identity requirements or optional TURN/back-end costs may still apply depending on the distribution route. Do not spend money until the free web and APK tests are complete.
