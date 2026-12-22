# GAL RUSH 3.3.0 — Social & Online Rooms

## Added
- Player usernames stored in Supabase profiles.
- Friend requests, incoming requests, accepted friends and in-app room invitations.
- Private friend rooms with six-character invite codes.
- Turn-based move synchronization through version-checked server RPCs and Supabase Realtime.
- In-game reaction tray with the requested 13 emoji reactions and floating animation.
- Additional cosmetic shop themes, frames, board appearances and finish effects.
- Real-money purchase UI now explicitly says “Скоро”; no checkout buttons are presented.
- Unfinished random matchmaking, global rating, seasons and tournaments are moved to the “Скоро” section.

## Fixed
- End-of-match screen now raises above the game layer and hides the board while the result panel is visible, preventing wall sprites from drawing over the result.

## Limitations
- Friend-room online is a first release and needs two-device verification.
- Online rating and tournaments are disabled until server-side game-rule validation and anti-cheat checks are completed.
- The wallet and cosmetic ownership remain device-local; online purchases for real money are disabled.
- A player account is required for usernames, friend lists and online rooms.
