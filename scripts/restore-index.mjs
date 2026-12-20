import { readFileSync, writeFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

const sourceParts = [
  'game.br.00',
  'game.br.01',
  'game.br.02',
  'game.br.03',
  'game.br.04',
  'game.br.05',
  'game.br.06a',
  'game.br.06b',
  'game.br.06c0',
  'game.br.06c1',
];

const encoded = sourceParts
  .map(name => readFileSync(new URL(`../source/${name}`, import.meta.url), 'utf8').trim())
  .join('');

if (encoded.length !== 41360 || encoded.length % 4 !== 0) {
  throw new Error(`Incomplete compressed source: ${encoded.length} base64 characters.`);
}

const html = brotliDecompressSync(Buffer.from(encoded, 'base64'), { maxOutputLength: 300_000 }).toString('utf8');
if (Buffer.byteLength(html, 'utf8') !== 125686 ||
    !html.toLowerCase().includes('<html') ||
    !html.includes('GAL RUSH') ||
    !html.trimEnd().endsWith('</html>')) {
  throw new Error('The reconstructed GAL RUSH HTML failed the integrity check.');
}

const fixedHtml = html.replaceAll('./icons/icon-192.png', './icons/icon.svg');
writeFileSync(new URL('../index.html', import.meta.url), fixedHtml, 'utf8');
console.log(`Restored GAL RUSH index.html (${Buffer.byteLength(fixedHtml)} bytes) from ${sourceParts.length} verified chunks.`);
