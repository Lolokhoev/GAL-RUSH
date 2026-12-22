import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Script } from 'node:vm';

const htmlPath = new URL('../index.html', import.meta.url);
const expansionPath = new URL('../public/gal-rush-expansion.js', import.meta.url);
const menuPath = new URL('../public/gal-rush-home-3.0.2.js', import.meta.url);
const socialPath = new URL('../public/gal-rush-social-3.3.0.js', import.meta.url);
const overlayPath = new URL('../public/gal-rush-overlays-3.4.0.js', import.meta.url);
const uiPath = new URL('../public/gal-rush-ui-3.5.0.js', import.meta.url);
const stage2Path = new URL('../public/gal-rush-stage2.js', import.meta.url);
const restorePath = new URL('./restore-index.mjs', import.meta.url);
const adsConfigPath = new URL('../public/gal-rush-ads-config.js', import.meta.url);
const adsAdapterPath = new URL('../public/gal-rush-ads.js', import.meta.url);
const nextStagePath = new URL('../public/gal-rush-next-stage.js', import.meta.url);
const navigation21Path = new URL('../public/gal-rush-2.1-navigation.js', import.meta.url);
const mobile23Path = new URL('../public/gal-rush-mobile-2.3.js', import.meta.url);
const aiSearchPath = new URL('../public/gal-rush-ai-2.4.js', import.meta.url);
const wallrushUiPath = new URL('../public/gal-rush-wallrush-ui-2.5.js', import.meta.url);

if (!existsSync(htmlPath)) throw new Error('index.html is missing; run npm run restore first.');
if (!existsSync(expansionPath)) throw new Error('GAL RUSH Club expansion script is missing.');
if (!existsSync(menuPath)) throw new Error('GAL RUSH light home menu script is missing.');
if (!existsSync(socialPath)) throw new Error('GAL RUSH social/online module is missing.');
if (!existsSync(overlayPath)) throw new Error('GAL RUSH modal overlay manager is missing.');
if (!existsSync(uiPath)) throw new Error('GAL RUSH 3.5.0 unified UI module is missing.');
if (!existsSync(stage2Path)) throw new Error('GAL RUSH stage 2 UI script is missing.');
if (!existsSync(adsConfigPath)) throw new Error('GameMonetize configuration file is missing.');
if (!existsSync(adsAdapterPath)) throw new Error('GameMonetize adapter script is missing.');
if (!existsSync(nextStagePath)) throw new Error('GAL RUSH next-stage script is missing.');
if (!existsSync(navigation21Path)) throw new Error('GAL RUSH 2.1 navigation script is missing.');
if (!existsSync(mobile23Path)) throw new Error('GAL RUSH mobile 2.3 script is missing.');
if (!existsSync(aiSearchPath)) throw new Error('GAL RUSH 2.4 AI search module is missing.');
if (!existsSync(wallrushUiPath)) throw new Error('GAL RUSH 2.5 WallRush-inspired UI layer is missing.');

const html = readFileSync(htmlPath, 'utf8');
const adsConfig = readFileSync(adsConfigPath, 'utf8');
const adsAdapter = readFileSync(adsAdapterPath, 'utf8');
for (const required of ['window.SDK_OPTIONS', 'SDK_READY', 'SDK_GAME_PAUSE', 'SDK_GAME_START', 'api.gamemonetize.com/sdk.js', 'showBanner']) {
  if (!adsAdapter.includes(required)) throw new Error('Missing GameMonetize adapter feature: ' + required);
}
if (!adsConfig.includes('b6yxm69vp3lwf4nqp81zoa7dhi0mtyyw')) throw new Error('GameMonetize Game ID is missing from configuration.');
const inlineScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
for (let index = 0; index < inlineScripts.length; index++) {
  const attributes = inlineScripts[index][1] || '';
  const source = (inlineScripts[index][2] || '').trim();
  const type = (attributes.match(/\btype=[\"']([^\"']+)[\"']/i)?.[1] || '').toLowerCase();
  if (!source || /\bsrc=/i.test(attributes) || type === 'module' || /json|importmap/.test(type)) continue;
  new Script(source, { filename: 'gal-rush-inline-' + index + '.js' });
}
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
if (duplicates.length) throw new Error('Duplicate HTML ids: ' + [...new Set(duplicates)].join(', '));

for (const required of ['GAL RUSH', 'GAL COINS', 'Профи', 'магазин', 'rewarded', 'gal-rush-expansion.js', 'gal-rush-home-3.0.2.js', 'gal-rush-social-3.3.0.js', 'gal-rush-overlays-3.4.0.js', 'gal-rush-ui-3.5.0.js', 'gal-rush-stage2.js', 'GALRUSH_EXTENSION_API', 'gal-rush-ads-config.js', 'gal-rush-ads.js', 'gal-rush-next-stage.js', 'gal-rush-2.1-navigation.js', 'gal-rush-ai-2.4.js', 'window.GALRUSH_AI_SEARCH', 'gal-rush-wallrush-ui-2.5.js', 'Коснись соседней клетки']) {
  if (!html.toLowerCase().includes(required.toLowerCase())) throw new Error('Missing expected game feature marker: ' + required);
}

execFileSync(process.execPath, ['--check', expansionPath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', menuPath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', socialPath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', overlayPath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', uiPath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', stage2Path.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', adsConfigPath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', adsAdapterPath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', nextStagePath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', navigation21Path.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', mobile23Path.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', aiSearchPath.pathname], { stdio: 'inherit' });
const wallrushSource = readFileSync(wallrushUiPath, 'utf8');
if (!wallrushSource.includes('window.GALRUSH_DESIGN_TOKENS') || !wallrushSource.includes('grw-play-hero')) {
  throw new Error('GAL RUSH 2.5 design tokens or home layout are missing.');
}
execFileSync(process.execPath, ['--check', wallrushUiPath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', restorePath.pathname], { stdio: 'inherit' });


console.log(`Validated GAL RUSH 3.5.0: ${ids.length} HTML ids, no duplicate ids, expansion and restore scripts parse successfully.`);
