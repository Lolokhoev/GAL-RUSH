import { readFileSync, writeFileSync } from 'node:fs';

const htmlPath = new URL('../index.html', import.meta.url);
let html = readFileSync(htmlPath, 'utf8');
const tags = [
  '<script src="./gal-rush-quoridor-core.js" defer></script>',
  '<script src="./gal-rush-2.js" defer></script>',
  '<script src="./gal-rush-art-patch.js" defer></script>',
  '<script src="./gal-rush-home-2.9.js" defer></script>'
];
const missing = tags.filter(tag => !html.includes(tag));
if (missing.length) {
  const closingBody = html.lastIndexOf('</body>');
  if (closingBody < 0) throw new Error('GAL RUSH 2.0 insertion point is missing: closing body tag not found.');
  html = html.slice(0, closingBody) + '\n' + missing.join('\n') + '\n' + html.slice(closingBody);
}
if (!tags.every(tag => html.includes(tag))) {
  throw new Error('GAL RUSH 2.0 runtime or art scripts were not attached to the restored HTML.');
}
writeFileSync(htmlPath, html, 'utf8');
console.log('Attached GAL RUSH 2.0 rules, game runtime and original board artwork.');
