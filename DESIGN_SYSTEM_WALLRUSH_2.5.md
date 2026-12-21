# GAL RUSH — WallRush-inspired design system (2.5.0)

This document records the visual system adopted for GAL RUSH. It is an adaptation of the principles and screen structure described in the project brief, not a copy of WallRush assets or brand identity.

## Design tokens

| Token | Value | Use |
|---|---|---|
| Canvas background | `#F5F8FD` | Main screen and menu background |
| Background grid | `rgba(65,120,190,.06)` | Low-contrast notebook grid |
| Surface | `#FFFFFF` | Cards, sheets and modal panels |
| Soft blue | `#EAF2FF` | Selected state and secondary cards |
| Soft lilac | `#F2EEFF` | Secondary mode card |
| Primary | `#246BDF` | Primary actions and active navigation |
| Primary pressed | `#1958C5` | Pressed button state |
| Text | `#17263D` | Primary text |
| Muted | `#74839A` | Descriptions and metadata |
| Border | `#E2EAF5` | Quiet card boundaries |
| Player 1 | `#E95762` | Red pawn/player surface |
| Player 2 | `#347CE5` | Blue pawn/player surface |
| Success | `#24A56A` | Completed status |
| Reward | `#E7A63A` | Streak and trophy accents |
| Radius | 12 / 18 / 24 / 999 px | Controls / cards / panels / pills |
| Shadows | `0 8px 26px rgba(34,72,125,.075)` | Cards |
| Floating shadow | `0 18px 48px rgba(24,56,102,.14)` | Dialogs and overlays |

Typography uses a system sans-serif stack with bold compact headings, uppercase tracked micro-labels and tabular numerals for counters.

## Screen layout

- **Home:** streak chip at upper left, centered GAL RUSH wordmark and slogan, language control and local coin balance at upper right. Scroll body: 3-win progress card, wide blue Quick Match action, two mode cards (CPU and local pass-and-play), shop/help rows and local profile summary. Fixed bottom navigation: Home / Rating / Profile.
- **Match:** minimal game surface. Player cards flank the board and use red/blue semantic accents. The 9×9 board is the visual focus. Wall controls remain grouped in one tactile panel; the settings gear stays the only persistent auxiliary control. The turn indicator is a dark-blue pill with high contrast.
- **Profile / settings:** existing profile, statistics, Club store and settings surfaces are restyled by shared tokens. Existing sound, vibration, reduced-motion and board palette controls remain connected to their current local preferences.
- **Rating:** local rating and local match totals only; no fabricated global leaderboard.
- **Streak dialog:** current streak, milestone colour bands and a clear statement that restore and push-reminder services are not yet connected.
- **Language dialog:** Russian is selectable; other languages are shown as planned until full translations are added.
- **Victory:** existing replay and return actions are retained; Revenge, Repeat and Invite Friend entry points are presented. Invite Friend explains that online rooms are not yet connected and directs users to local pass-and-play.

## Functional boundary

The design layer changes CSS, menu presentation and presentation-only dialogs. It does not replace movement, barrier validation, AI, reward accounting, local profile storage or the existing match setup flow.

Online matchmaking, public rooms, room codes, global ranking, live online counts, push notifications, server recovery of streaks, reaction messaging, 3D board tilt and Premium billing require separate verified services or renderer work. They must not be presented as active until those systems exist.
