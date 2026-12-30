// node --test scripts/deploy.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { differing } from './same.mjs';

const read = (files) => (name) => {
  if (!(name in files)) throw new Error('404');
  return Buffer.from(files[name]);
};
const built = { 'index.html': '<p>', 'assets/a.js': '1', 'assets/b.woff2': Uint8Array.of(0, 255, 254) };
const names = Object.keys(built);

test('the same build differs in nothing, whatever older files lie beside it', () => {
  assert.deepEqual(differing(names, read(built), read({ ...built, 'assets/old.js': 'x' })), []);
});
test('a changed file and a missing one are named', () => {
  const { 'assets/a.js': _gone, ...rest } = built;
  assert.deepEqual(differing(names, read(built), read({ ...rest, 'index.html': '<p> ' })), ['index.html', 'assets/a.js']);
  assert.deepEqual(differing(names, read(built), read({ ...built, 'assets/b.woff2': Uint8Array.of(0, 255, 253) })), ['assets/b.woff2']);
});
