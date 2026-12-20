import { readFileSync, writeFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

const root = new URL('../', import.meta.url);
const encoded = readFileSync(new URL('../index.html.br.b64', import.meta.url), 'utf8').trim();
const compressed = Buffer.from(encoded, 'base64');
const html = brotliDecompressSync(compressed).toString('utf8')
  .replaceAll('./icons/icon-192.png', './icons/icon.svg');
writeFileSync(new URL('../index.html', import.meta.url), html, 'utf8');
console.log(`Restored GAL RUSH index.html (${Buffer.byteLength(html)} bytes)`);
