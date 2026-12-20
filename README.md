# GAL RUSH 0.8

GAL RUSH is a mobile-first, turn-based tactical board game. You move your character manually or place limited barriers. First player to reach the finish wins.

## Release 0.8
- Difficulty-scaled match rewards and XP, locked at match start.
- Easy: win 20 GC / 35 XP; loss 8 GC / 15 XP.
- Normal: win 35 GC / 55 XP; loss 14 GC / 25 XP.
- Hard: win 55 GC / 85 XP; loss 22 GC / 40 XP.
- Pro: win 85 GC / 125 XP; loss 32 GC / 60 XP.
- Five rewarded match results per day; 500 GC daily match-earning cap.
- Cosmetics expanded to 45 items: boards, character skins, barrier styles and victory effects.
- Browser wallet is local and can be modified; a trusted server wallet is not yet deployed.
- Rewarded ads are only a native AdMob integration scaffold. Live ads need a registered app, real ad unit IDs, consent, store approval and policy review.
- No credentials or production ad IDs are included.

## Source archive
The complete project is available as `GAL_RUSH_v0_8.zip` in the repository.

## Zero-budget route
See `ZERO_BUDGET_GUIDE_RU.md` inside the archive. Static web hosting and GitHub Actions have free tiers. Do not expect actual ad income until the native Android build is registered, reviewed and showing production ads.

## Local development
Requires Node.js 24 for the included Capacitor 9 setup:
```bash
npm install
npm run validate
npm run build
```

Android debug build instructions are in `ANDROID_BUILD.md`. A debug APK is for testing, not a Play Store release.

## Privacy and monetization
Before publication, fill in the developer contact in `public/privacy-policy.html`, configure consent, and verify age/content settings. Do not distribute or cash out GC. Never award real ad rewards from a client-side fake button.
