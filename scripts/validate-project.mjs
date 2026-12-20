import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const htmlPath = new URL('../index.html', import.meta.url);
const expansionPath = new URL('../public/gal-rush-expansion.js', import.meta.url);
const menuPath = new URL('../public/gal-rush-main-menu.js', import.meta.url);
const restorePath = new URL('./restore-index.mjs', import.meta.url);

if (!existsSync(htmlPath)) throw new Error('index.html is missing; run npm run restore first.');
if (!existsSync(expansionPath)) throw new Error('GAL RUSH Club expansion script is missing.');
if (!existsSync(menuPath)) throw new Error('GAL RUSH main menu script is missing.');

const html = readFileSync(htmlPath, 'utf8');
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
if (duplicates.length) throw new Error('Duplicate HTML ids: ' + [...new Set(duplicates)].join(', '));

for (const required of ['GAL RUSH', 'GAL COINS', 'Профи', 'магазин', 'rewarded', 'gal-rush-expansion.js', 'gal-rush-main-menu.js', 'GALRUSH_EXTENSION_API']) {
  if (!html.toLowerCase().includes(required.toLowerCase())) throw new Error('Missing expected game feature marker: ' + required);
}

execFileSync(process.execPath, ['--check', expansionPath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', menuPath.pathname], { stdio: 'inherit' });
execFileSync(process.execPath, ['--check', restorePath.pathname], { stdio: 'inherit' });
console.log(`Validated GAL RUSH 1.0: ${ids.length} HTML ids, no duplicate ids, expansion and restore scripts parse successfully.`);
