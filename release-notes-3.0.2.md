# GAL RUSH 3.0.2

## Fixes
- Removed the obsolete dark `gal-rush-main-menu.js` overlay from the launch page. The light `#grV2` home screen is now the only active start menu.
- Renamed the active menu asset to `gal-rush-home-3.0.2.js` to avoid reusing a previously cached script URL.
- Bumped the Service Worker cache to `gal-rush-v3.0.2` for normal browser and Android builds.
- Added a separate GameMonetize package that unregisters previous GAL RUSH service workers and clears old GAL RUSH caches on launch. The GameMonetize artifact does not ship `sw.js`.
- Updated browser tests to verify the light home screen is the one shown and that Quick Game can start an expert CPU match.

## Package outputs
- `gal-rush-web-dist`: normal browser/PWA package.
- `gal-rush-gamemonetize`: portal upload package without a Service Worker cache.
