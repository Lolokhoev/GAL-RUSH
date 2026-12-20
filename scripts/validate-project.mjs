import { readFileSync, existsSync } from 'node:fs';
const htmlPath = new URL('../index.html', import.meta.url);
if (!existsSync(htmlPath)) throw new Error('index.html is missing; run npm run restore first.');
const html = readFileSync(htmlPath, 'utf8');
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
if (duplicates.length) throw new Error('Duplicate HTML ids: ' + [...new Set(duplicates)].join(', '));
for (const required of ['GAL RUSH', 'GAL COINS', 'Профи', 'магазин', 'rewarded']) {
  if (!html.toLowerCase().includes(required.toLowerCase())) throw new Error('Missing expected game feature marker: ' + required);
}
console.log(`Validated GAL RUSH: ${ids.length} HTML ids, no duplicate ids.`);
