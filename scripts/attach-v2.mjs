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
if (offlineBuild) {
  // The RuStore edition contains only the game engine, its rules helper,
  // bounded AI and one small game-mode screen. No accounts, store or club.
  const optionalScripts = [
    'gal-rush-expansion.js','gal-rush-stage2.js','gal-rush-next-stage.js',
    'gal-rush-2.1-navigation.js','gal-rush-mobile-2.3.js','gal-rush-ai-2.4.js',
    'gal-rush-wallrush-ui-2.5.js','gal-rush-home-3.0.2.js','gal-rush-season-pass-3.1.0.js',
    'gal-rush-backend-config.js','gal-rush-social-3.3.0.js','gal-rush-competitive-3.2.0.js',
    'gal-rush-overlays-3.4.0.js','gal-rush-ui-3.5.0.js','gal-rush-global-3.6.0.js',
    'gal-rush-offline-3.7.0.js','gal-rush-ads-config.js','gal-rush-ads.js'
  ];
  for (const name of optionalScripts) {
    html = html.replace(new RegExp('<script\\\\b[^>]*src=["\\\\']\\\\./' + name.replace(/[.*+?^${}()|[\\\\]\\\\]/g, '\\\\$&') + '["\\\\'][^>]*><\\\\/script>', 'g'), '');
  }
  html = html.replace(/<script\\\\b[^>]*>[\\\\s\\\\S]*?(?:window\\\\.SDK_OPTIONS|gamemonetize-sdk|window\\\\.GALRUSH_ADS)[\\\\s\\\\S]*?<\\\\/script>/gi, '');
  html = html.replace(/if\\\\s*\\\\(\\\\s*['"]serviceWorker['"]\\\\s+in navigator[^}]*navigator\\\\.serviceWorker\\\\.register[^}]*\\\\}\\\\s*;?/g, '');
  html = html.replace(/<link[^>]+(?:manifest|apple-touch-icon)[^>]*>/gi, '');
}
const tags = offlineBuild ? [
  '<script src="./gal-rush-quoridor-core.js" defer></script>',
  '<script src="./gal-rush-2.js" defer></script>',
  '<script src="./gal-rush-art-patch.js" defer></script>',
  '<script src="./gal-rush-ai-2.4.js" defer></script>',
  '<script>window.GALRUSH_OFFLINE_BUILD=true;</script>',
  '<script src="./gal-rush-offline-menu-3.8.0.js" defer></script>'
] : [
  '<script src="./gal-rush-quoridor-core.js" defer></script>',
  '<script src="./gal-rush-2.js" defer></script>',
  '<script src="./gal-rush-art-patch.js" defer></script>',
  '<script src="./gal-rush-home-3.0.2.js" defer></script>',
  '<script src="./gal-rush-season-pass-3.1.0.js" defer></script>',
  '<script src="./gal-rush-backend-config.js" defer></script>',
  '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1" defer></script>',
  '<script src="./gal-rush-competitive-3.2.0.js" defer></script>',
  '<script src="./gal-rush-social-3.3.0.js" defer></script>',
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
console.log('Attached GAL RUSH runtime modules for ' + (offlineBuild ? 'minimal Russia offline 3.8.0' : 'full web') + '.');');
