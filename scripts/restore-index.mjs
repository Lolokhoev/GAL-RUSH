import { readFileSync, writeFileSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

const root = new URL('../', import.meta.url);
const chunkNames = Array.from({ length: 7 }, (_, i) => `../source/game.br.0${i}`);
const chunks = chunkNames.map(name => readFileSync(new URL(name, import.meta.url), 'utf8').trim());
let encoded = chunks.join('');

function decode(candidate) {
  const compressed = Buffer.from(candidate, 'base64');
  const html = brotliDecompressSync(compressed, { maxOutputLength: 300_000 }).toString('utf8');
  if (Buffer.byteLength(html, 'utf8') !== 125686) throw new Error('Unexpected game HTML size');
  if (!html.toLowerCase().includes('<html') || !html.includes('GAL RUSH') || !html.trimEnd().endsWith('</html>')) {
    throw new Error('Decoded content failed HTML integrity checks');
  }
  return html;
}

let html;
try {
  html = decode(encoded);
} catch (initialError) {
  // One character can be lost when a large text asset is transferred through a connector.
  // Search only the final chunk and accept a repair only when Brotli + HTML integrity checks pass.
  const prefix = chunks.slice(0, 6).join('');
  const tail = chunks[6];
  if (prefix.length !== 36000 || tail.length !== 5359) {
    throw new Error(`Game source chunks are incomplete (prefix=${prefix.length}, tail=${tail.length}). ${initialError.message}`);
  }
  const prefixBytes = Buffer.from(prefix, 'base64');
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let repaired = null;
  let attempts = 0;
  outer: for (let at = 0; at <= tail.length; at++) {
    for (const char of alphabet) {
      attempts++;
      const candidateTail = tail.slice(0, at) + char + tail.slice(at);
      try {
        const compressed = Buffer.concat([prefixBytes, Buffer.from(candidateTail, 'base64')]);
        const candidateHtml = brotliDecompressSync(compressed, { maxOutputLength: 300_000 }).toString('utf8');
        if (Buffer.byteLength(candidateHtml, 'utf8') === 125686 &&
            candidateHtml.toLowerCase().includes('<html') &&
            candidateHtml.includes('GAL RUSH') &&
            candidateHtml.trimEnd().endsWith('</html>')) {
          repaired = candidateHtml;
          console.log(`Recovered one missing base64 character at final chunk offset ${at} after ${attempts} checks.`);
          break outer;
        }
      } catch {
        // Invalid Brotli candidates are expected during the bounded repair search.
      }
    }
  }
  if (!repaired) throw new Error('Could not repair compressed game source. ' + initialError.message);
  html = repaired;
}

html = html.replaceAll('./icons/icon-192.png', './icons/icon.svg');
writeFileSync(new URL('../index.html', import.meta.url), html, 'utf8');
console.log(`Restored GAL RUSH index.html (${Buffer.byteLength(html)} bytes)`);
