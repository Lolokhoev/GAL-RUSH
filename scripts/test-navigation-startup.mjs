import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../public/gal-rush-2.1-navigation.js', import.meta.url), 'utf8');

test('navigation does not install a document-wide MutationObserver', () => {
  assert.doesNotMatch(source, /new\\s+MutationObserver/);
  assert.doesNotMatch(source, /observe\\(document\\.documentElement/);
});

test('streak updates avoid redundant DOM writes', () => {
  assert.match(source, /if\\(streak\\.textContent!==label\\)streak\\.textContent=label/);
  assert.match(source, /if\\(streak\\.title!==title\\)streak\\.title=title/);
});

test('navigation initializes once after the menu module has loaded', () => {
  assert.match(source, /if\\(document\\.readyState===\x27loading\x27\)document\\.addEventListener\(\x27DOMContentLoaded\x27,boot,\{once:true\}\)/);
  assert.match(source, /else boot\(\);/);
});
