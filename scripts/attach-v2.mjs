import { readFileSync, writeFileSync } from 'node:fs';

const htmlPath = new URL('../index.html', import.meta.url);
let html = readFileSync(htmlPath, 'utf8');
const tags = [
  '<script src="./gal-rush-quoridor-core.js" defer></script>',
  '<script src="./gal-rush-2.js" defer></script>',
  '<script src="./gal-rush-art-patch.js" defer></script>',
  '<script src="./gal-rush-home-3.0.js" defer></script>'
];
const obsolete = '<script src="./gal-rush-home-2.9.js" defer></script>';
html = html.replace(obsolete, '');
const missing = tags.filter(tag => !html.includes(tag));
if (missing.length) {
  const closingBody = html.lastIndexOf('</body>');
  if (closingBody < 0) throw new Error('GAL RUSH runtime insertion point is missing: closing body tag not found.');
  html = html.slice(0, closingBody) + '\n' + missing.join('\n') + '\n' + html.slice(closingBody);
}
if (!tags.every(tag => html.includes(tag))) {
  throw new Error('GAL RUSH runtime or cache-busted 3.0 menu script was not attached to the build.');
}
writeFileSync(htmlPath, html, 'utf8');
console.log('Attached GAL RUSH gameplay modules and cache-busted GAL RUSH 3.0.1 menu.');
