import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHmac, webcrypto } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const functionSource = readFileSync(
  new URL('../supabase/functions/galrush-yandex-purchase/index.ts', import.meta.url),
  'utf8'
);
const helperStart = functionSource.indexOf('function decodeBase64(');
const handlerStart = functionSource.indexOf('async function authenticateUser(');
assert.ok(helperStart >= 0 && handlerStart > helperStart, 'Yandex signature helpers must exist');
const helperSource = functionSource
  .slice(helperStart, handlerStart)
  .replace('function decodeBase64(value: string): Uint8Array', 'function decodeBase64(value)')
  .replace('async function verifyYandexSignature(signature: string, secret: string)', 'async function verifyYandexSignature(signature, secret)')
  .replace('function extractPurchases(data: unknown): Array<Record<string, unknown>>', 'function extractPurchases(data)')
  .replace(/\(item\): item is Record<string, unknown> =>/g, '(item) =>')
  .replace(/\(value\): value is Record<string, unknown> =>/g, '(value) =>')
  .replace('const item = data as Record<string, unknown>;', 'const item = data;')
  .replace('function productDetails(item: Record<string, unknown>)', 'function productDetails(item)')
  .replace('item.product as Record<string, unknown>', 'item.product')
  + '\nglobalThis.__yandexTest = { verifyYandexSignature, extractPurchases, productDetails };';

const sandbox = {
  crypto: webcrypto,
  atob,
  TextDecoder,
  TextEncoder,
  Uint8Array,
  JSON,
  Error,
  String,
  Number,
  Set,
  console
};
runInNewContext(helperSource, sandbox);

function createSignature(data, secret) {
  const payload = JSON.stringify({
    algorithm: 'HMAC-SHA256',
    issuedAt: 1798636800,
    requestPayload: 'gal-rush-test',
    data
  });
  const hmac = createHmac('sha256', secret).update(payload).digest('base64');
  return hmac + '.' + Buffer.from(payload, 'utf8').toString('base64');
}

test('Yandex purchase signature HMAC-SHA256 is verified and decoded', async () => {
  const secret = 'local-test-secret-only';
  const purchase = {
    token: 'token-no-ads-123456',
    status: 'waiting',
    errorCode: '',
    errorDescription: '',
    product: { id: 'no_ads', title: 'Без рекламы' },
    developerPayload: JSON.stringify({ game: 'gal-rush', product_key: 'no_ads' })
  };
  const signature = createSignature(purchase, secret);
  const decoded = await sandbox.__yandexTest.verifyYandexSignature(signature, secret);
  assert.equal(decoded.algorithm, 'HMAC-SHA256');
  const purchases = sandbox.__yandexTest.extractPurchases(decoded.data);
  assert.equal(purchases.length, 1);
  const details = sandbox.__yandexTest.productDetails(purchases[0]);
  assert.equal(details.productKey, 'no_ads');
  assert.equal(details.purchaseToken, 'token-no-ads-123456');
  assert.equal(details.developerPayload, purchase.developerPayload);
});

test('Yandex purchase signature rejects tampering and wrong secrets', async () => {
  const signature = createSignature({
    token: 'token-season-123456',
    status: 'waiting',
    errorCode: '',
    product: { id: 'season_pass' }
  }, 'right-secret');
  await assert.rejects(
    sandbox.__yandexTest.verifyYandexSignature(signature, 'wrong-secret'),
    /signature_verification_failed/
  );
  const [mac, payload] = signature.split('.');
  const damagedMac = (mac[0] === 'A' ? 'B' : 'A') + mac.slice(1);
  await assert.rejects(
    sandbox.__yandexTest.verifyYandexSignature(damagedMac + '.' + payload, 'right-secret'),
    /signature_verification_failed/
  );
});

test('Yandex signed getPurchases payload supports multiple permanent products', async () => {
  const payload = [
    { token: 'token-one-123456', product: { id: 'no_ads' }, status: 'waiting', errorCode: '' },
    { token: 'token-two-123456', product: { id: 'season_pass' }, status: 'waiting', errorCode: '' }
  ];
  const signature = createSignature(payload, 'multi-secret');
  const decoded = await sandbox.__yandexTest.verifyYandexSignature(signature, 'multi-secret');
  const purchases = sandbox.__yandexTest.extractPurchases(decoded.data);
  assert.equal(purchases.length, 2);
  assert.deepEqual(
    Array.from(purchases, item => sandbox.__yandexTest.productDetails(item).productKey),
    ['no_ads', 'season_pass']
  );
});
