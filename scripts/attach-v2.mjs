import { readFileSync, writeFileSync } from 'node:fs';

const htmlPath = new URL('../index.html', import.meta.url);
let html = readFileSync(htmlPath, 'utf8');

const obsolete = [
  '<script src="./gal-rush-home-2.9.js" defer></script>',
  '<script src="./gal-rush-home-3.0.js" defer></script>',
  '<script src="./gal-rush-main-menu.js" defer></script>'
];
for (const tag of obsolete) html = html.replaceAll(tag, '');

const offlineBuild = process.env.GALRUSH_OFFLINE_BUILD === 'true';
const tags = [
  '<script src="./gal-rush-quoridor-core.js" defer></script>',
  '<script src="./gal-rush-2.js" defer></script>',
  '<script src="./gal-rush-art-patch.js" defer></script>',
  '<script src="./gal-rush-home-3.0.2.js" defer></script>',
  '<script src="./gal-rush-season-pass-3.1.0.js" defer></script>',
  ...(!offlineBuild ? [
    '<script src="./gal-rush-backend-config.js" defer></script>',
    '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1" defer></script>',
    '<script src="./gal-rush-social-3.3.0.js" defer></script>'
  ] : [
    '<script>window.GALRUSH_OFFLINE_BUILD=true;</script>',
    '<script src="./gal-rush-offline-3.7.0.js" defer></script>'
  ]),
  '<script src="./gal-rush-competitive-3.2.0.js" defer></script>',
  '<script src="./gal-rush-overlays-3.4.0.js" defer></script>',
  '<script src="./gal-rush-ui-3.5.0.js" defer></script>',
  '<script src="./gal-rush-global-3.6.0.js" defer></script>'
];
const missing = tags.filter(tag => !html.includes(tag));
if (missing.length) {
  const closingBody = html.lastIndexOf('</body>');
  if (closingBody < 0) throw new Error('GAL RUSH runtime insertion point is missing: closing body tag not found.');
  html = html.slice(0, closingBody) + '\n' + missing.join('\n') + '\n' + html.slice(closingBody);
}
if (!tags.every(tag => html.includes(tag))) {
  throw new Error('GAL RUSH runtime, light home menu or season pass was not attached.');
}
if (html.includes('gal-rush-main-menu.js') || html.includes('gal-rush-home-3.0.js" defer')) {
  throw new Error('An obsolete GAL RUSH home-menu script remains in index.html.');
}
writeFileSync(htmlPath, html, 'utf8');
console.log('Attached GAL RUSH gameplay, compact UI and localization modules; offline RuStore mode or full web social mode.');
