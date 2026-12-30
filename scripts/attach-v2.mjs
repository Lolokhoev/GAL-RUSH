import { readFileSync, writeFileSync } from 'node:fs';

const htmlPath = new URL('../index.html', import.meta.url);
let html = readFileSync(htmlPath, 'utf8');
const offlineBuild = process.env.GALRUSH_OFFLINE_BUILD === 'true';
const yandexBuild = process.env.GALRUSH_YANDEX_BUILD === 'true';
if (offlineBuild && yandexBuild) throw new Error('Choose either the offline Android build or the Yandex Games build.');

if (offlineBuild) {
  // Hide the original game UI before the first WebView paint. The offline
  // launcher reveals it only after the menu controller has attached.
  const bootGuard = '<style id="gal-rush-offline-boot-guard">html,body{background-color:#071A31!important}#grV2{visibility:hidden!important}</style>';
  if (!html.includes('id="gal-rush-offline-boot-guard"')) {
    const headEnd = html.toLowerCase().lastIndexOf('</head>');
    if (headEnd < 0) throw new Error('Offline startup guard could not be inserted: </head> is missing.');
    html = html.slice(0, headEnd) + '\n' + bootGuard + '\n' + html.slice(headEnd);
  }
}

if (yandexBuild) {
  // Yandex Games requires its own platform SDK and does not permit third-party
  // ad SDKs in the uploaded game package.
  html = html.replace(/<script\\b[^>]*src=["'][^"']*gal-rush-ads-config\\.js["'][^>]*>\\s*<\\/script>/gi, '');
  html = html.replace(/<script\\b[^>]*src=["'][^"']*gal-rush-ads\\.js["'][^>]*>\\s*<\\/script>/gi, '');
  html = html.replace(/<script\\b[^>]*>[\\s\\S]*?<\\/script>/gi, tag => {
    const body = tag.replace(/^<script\\b[^>]*>/i, '').replace(/<\\/script>$/i, '');
    return body.includes('navigator.serviceWorker.register') ? '' : tag;
  });
  html = html.replace(/<link\\b[^>]*rel=["']?manifest["']?[^>]*>/gi, '');
  const headEnd = html.toLowerCase().lastIndexOf('</head>');
  if (headEnd < 0) throw new Error('Yandex SDK insertion point is missing: </head> not found.');
  const sdkTag = '<script src="/sdk.js" defer></script>';
  if (!html.includes(sdkTag)) html = html.slice(0, headEnd) + '\\n' + sdkTag + '\\n' + html.slice(headEnd);
}

const viewportMeta = html.match(/<meta\b(?=[^>]*name=["']viewport["'])[^>]*>/i)?.[0];
if (!viewportMeta) throw new Error('GAL RUSH viewport meta tag is missing.');
if (!/viewport-fit=cover/i.test(viewportMeta)) {
  const fittedViewport = viewportMeta.replace(/content=(["'])(.*?)\1/i, (_, quote, value) =>
    'content=' + quote + value + ', viewport-fit=cover' + quote
  );
  if (fittedViewport === viewportMeta) throw new Error('GAL RUSH viewport content attribute is missing.');
  html = html.replace(viewportMeta, fittedViewport);
}


const obsolete = [
  '<script src="./gal-rush-home-2.9.js" defer></script>',
  '<script src="./gal-rush-home-3.0.js" defer></script>',
  '<script src="./gal-rush-main-menu.js" defer></script>'
];
for (const tag of obsolete) html = html.replaceAll(tag, '');

if (offlineBuild) {
  // Keep the native Quoridor engine. Strip the old dashboard, online,
  // economy, store, competition, animation and ad layers from this APK.
  const excluded = [
    'gal-rush-expansion.js',
    'gal-rush-stage2.js',
    'gal-rush-next-stage.js',
    'gal-rush-2.1-navigation.js',
    'gal-rush-mobile-2.3.js',
    'gal-rush-ai-2.4.js',
    'gal-rush-wallrush-ui-2.5.js',
    'gal-rush-home-3.0.2.js',
    'gal-rush-season-pass-3.1.0.js',
    'gal-rush-backend-config.js',
    'gal-rush-social-3.3.0.js',
    'gal-rush-competitive-3.2.0.js',
    'gal-rush-overlays-3.4.0.js',
    'gal-rush-ui-3.5.0.js',
    'gal-rush-global-3.6.0.js',
    'gal-rush-offline-3.7.0.js',
    'gal-rush-ads-config.js',
    'gal-rush-ads.js'
  ];
  html = html.replace(/<script\b[^>]*src=[^>]*><\/script>/gi, tag =>
    excluded.some(name => tag.includes(name)) || tag.includes('gamemonetize.com/sdk.js') ? '' : tag
  );
  html = html.replaceAll("window.GALRUSH_COMPETITIVE?.recordResult?.({winner:who,mode:gameMode,difficulty:roundDifficulty,endless:infiniteWallsMode});", '');
  html = html.replaceAll("window.GALRUSH_SOCIAL?.finishMatch?.(who);", '');
  html = html.replaceAll("window.GALRUSH_UI?.showVictory?.(who);", '');
  html = html.replaceAll("window.GALRUSH_SOCIAL?.fixResultLayer?.();", '');
  html = html.replaceAll("if(gameMode!=='local')setTimeout(()=>window.GALRUSH_ADS?.showAdBreak?.(),1700);", '');
  html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, tag => {
    const body = tag.replace(/^<script\b[^>]*>/i, '').replace(/<\/script>$/i, '');
    if (body.includes('window.SDK_OPTIONS') || body.includes('gamemonetize-sdk') || body.includes('navigator.serviceWorker.register')) return '';
    return tag;
  });
  html = html.replace(/<link[^>]+(?:manifest|apple-touch-icon)[^>]*>/gi, '');
  // The RuStore APK is completely offline; remove remote resources as well.
  html = html.replace(/<script\b[^>]*src=["']https?:\/\/[^"']+["'][^>]*><\/script>/gi, '');
  html = html.replace(/<link\b[^>]*href=["']https?:\/\/[^"']+["'][^>]*>/gi, '');
  html = html.replace(/@import\s+(?:url\()?["']?https?:\/\/[^;)]*["']?\)?\s*;/gi, '');
  html = html.replace(/url\(\s*["']?https?:\/\/[^)]+\)/gi, 'none');
  html = html.replace(/<meta[^>]+http-equiv=["']?refresh[^>]*>/gi, '');
  const allowedOfflineScripts = new Set([
    'gal-rush-quoridor-core.js','gal-rush-2.js','gal-rush-art-patch.js',
    'gal-rush-ai-2.4.js','gal-rush-offline-menu-3.8.0.js','gal-rush-offline-progress-3.9.0.js','gal-rush-duel-layout.js'
  ]);
  html = html.replace(/<script\b[^>]*src=["']([^"']+)["'][^>]*><\/script>/gi, (tag, src) => {
    const file = String(src).split('/').pop().split('?')[0];
    return allowedOfflineScripts.has(file) ? tag : '';
  });
  // Keep the entire main game-runtime inline script intact.
  html = html.replace(/<title>[^<]*<\/title>/i, '<title>GAL RUSH 3.9.0</title>');
  html = html.replace(/<span id="buildText">[^<]*<\/span>/, '<span id="buildText">3.9.0</span>');

}

const offlineTags = [
  '<script src="./gal-rush-quoridor-core.js" defer></script>',
  '<script src="./gal-rush-2.js" defer></script>',
  '<script src="./gal-rush-art-patch.js" defer></script>',
  '<script src="./gal-rush-ai-2.4.js" defer></script>',
  '<script>window.GALRUSH_OFFLINE_BUILD=true;</script>',
  '<script src="./gal-rush-offline-progress-3.9.0.js" defer></script>',
  '<script src="./gal-rush-offline-menu-3.8.0.js" defer></script>',
  '<script src="./gal-rush-duel-layout.js" defer></script>'
];
const webTags = [
  '<script src="./gal-rush-quoridor-core.js" defer></script>',
  '<script src="./gal-rush-2.js" defer></script>',
  '<script src="./gal-rush-art-patch.js" defer></script>',
  '<script src="./gal-rush-home-3.0.2.js" defer></script>',
  '<script src="./gal-rush-season-pass-3.1.0.js" defer></script>',
  '<script src="./gal-rush-backend-config.js" defer></script>',
  '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1" defer></script>',
  '<script src="./gal-rush-competitive-3.2.0.js" defer></script>',
  ...(yandexBuild ? ['<script src="./gal-rush-yandex-sdk.js" defer></script>'] : []),
  '<script src="./gal-rush-social-3.3.0.js" defer></script>',
  '<script src="./gal-rush-overlays-3.4.0.js" defer></script>',
  '<script src="./gal-rush-ui-3.5.0.js" defer></script>',
  '<script src="./gal-rush-global-3.6.0.js" defer></script>',
  '<script src="./gal-rush-duel-layout.js" defer></script>',
  '<script src="./gal-rush-web-experience.js" defer></script>'
];
const tags = offlineBuild ? offlineTags : webTags;

const missing = tags.filter(tag => !html.includes(tag));
if (missing.length) {
  const closingBody = html.lastIndexOf('</body>');
  if (closingBody < 0) throw new Error('GAL RUSH runtime insertion point is missing: closing body tag not found.');
  html = html.slice(0, closingBody) + '\n' + missing.join('\n') + '\n' + html.slice(closingBody);
}
if (!tags.every(tag => html.includes(tag))) {
  throw new Error('GAL RUSH runtime scripts could not be attached.');
}
if (yandexBuild) {
  for (const forbidden of ['gal-rush-ads.js','gal-rush-ads-config.js','gamemonetize.com/sdk.js','navigator.serviceWorker.register','window.SDK_OPTIONS']) {
    if (html.includes(forbidden)) throw new Error('Yandex Games HTML still contains a third-party ad or service-worker reference: ' + forbidden);
  }
  if (!html.includes('<script src="/sdk.js" defer></script>')) throw new Error('Yandex Games SDK is not included from /sdk.js.');
  if (!html.includes('gal-rush-yandex-sdk.js')) throw new Error('Yandex Games monetization adapter is missing.');
}
if (offlineBuild) {
  for (const forbidden of ['gal-rush-social-3.3.0.js','gal-rush-backend-config.js','supabase-js','gal-rush-expansion.js','gal-rush-global-3.6.0.js','gal-rush-season-pass-3.1.0.js','GALRUSH_ADS','SDK_OPTIONS','gamemonetize.com/sdk.js','navigator.serviceWorker.register']) {
    if (html.includes(forbidden)) throw new Error('Offline RuStore HTML still includes an unwanted feature: ' + forbidden);
  }
  if (!html.includes('gal-rush-offline-menu-3.8.0.js')) throw new Error('Minimal offline menu is missing.');
  if (!html.includes('gal-rush-offline-progress-3.9.0.js')) throw new Error('Offline progress and achievements are missing.');
}
writeFileSync(htmlPath, html, 'utf8');
console.log('Attached GAL RUSH ' + (offlineBuild ? 'Russia offline 3.9.0' : yandexBuild ? 'Yandex Games 3.9.0' : 'full web') + ' runtime.');
