// node --test infra/edge
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answer } from './serve.mjs';

const from = (url, host = 'test.worldinflashcards.com') => answer(url, host);

test('every address of the app gets its page', () => {
  for (const url of ['/', '/region/BMU.2_1', '/region/SE-AB?x=1', '/currency/EUR', '/index.html', '/%E0%A4%A', '/datasets/x', '/region/data/']) {
    assert.match(from(url).file ?? '', /dist[\\/]index\.html$/, url);
  }
});
test('the data comes from the release, its pointer under the test site\'s own name', () => {
  assert.match(from('/data/current.json').file, /local-release[\\/]current\.json$/);
  assert.equal(from('/data/media/none.svg').status, 403);
});
test('nothing else of the bucket is reachable', () => {
  for (const url of ['/data/', '/data/datasets/x.zip', '/data/media/../datasets/x', '/data/site/test/index.html', '/data/current-test.json', '/data/media/%2e%2e/x']) {
    const { status, file } = from(url);
    assert.equal(status, 404, url);
    assert.equal(file, undefined, url);
  }
});
test('www goes to the address without it', () => {
  const { status, headers } = from('/region/FIN', 'www.worldinflashcards.com');
  assert.deepEqual([status, headers.location.value], [301, 'https://worldinflashcards.com/region/FIN']);
});
test('the test site asks not to be listed by search engines', () => {
  assert.equal(from('/').headers['x-robots-tag'].value, 'noindex');
});
