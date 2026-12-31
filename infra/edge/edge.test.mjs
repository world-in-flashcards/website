// npm run build && node --test infra/edge/edge.test.mjs
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

process.env.WIF_RELEASE = mkdtempSync(join(tmpdir(), 'release-'));
writeFileSync(join(process.env.WIF_RELEASE, 'current.json'), '{}');
const { answer } = await import('./serve.mjs');

const from = (url, host = 'test.worldinflashcards.com') => answer(url, host);

test('every address of the app gets its page', () => {
  for (const url of ['/', '/region/BMU.2_1', '/region/SE-AB?x=1', '/currency/EUR', '/waters?country=SWE', '/water/P000001', '/index.html', '/%E0%A4%A', '/datasets/x', '/region/data/']) {
    assert.match(from(url).file ?? '', /dist[\\/]index\.html$/, url);
  }
});
test('the data comes from the release, its pointer under the test site\'s own name', () => {
  assert.match(from('/data/current.json').file, /release-\w+[\\/]current\.json$/);
  assert.equal(from('/data/releases/2026-12-28-7342f22c/entities/P000001.json').status, 403);
  assert.equal(from(`/data/media/${'0'.repeat(64)}.svg`).status, 403);
});
test('nothing else of the bucket is reachable', () => {
  for (const url of ['/data/', '/data/datasets/x.zip', '/data/media/../datasets/x', '/data/site/test/index.html', '/data/current-test.json', '/data/media/%2e%2e/x',
    '/data/media/none.svg', `/data/media/${'0'.repeat(64)}.html`, '/data/releases/2026-12-28-7342f22c/', '/data/releases/2026-12-28-7342f22c/entities/x/y.json']) {
    const { status, file, headers } = from(url);
    assert.equal(status, 404, url);
    assert.equal(file, undefined, url);
    assert.ok(headers['strict-transport-security'], url);
  }
});
test('www goes to the address without it', () => {
  const { status, headers } = from('/region/FIN', 'www.worldinflashcards.com');
  assert.deepEqual([status, headers.location.value], [301, 'https://worldinflashcards.com/region/FIN']);
});
test('the test site asks not to be listed by search engines', () => {
  assert.equal(from('/').headers['x-robots-tag'].value, 'noindex');
});
