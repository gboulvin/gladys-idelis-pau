import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchStations, clearStationsCache } from '../src/gbfs.js';
import { GARE, mockFeed } from './helpers/feed.js';

test('the feed is cached briefly, and `fresh` bypasses the cache', async (t) => {
  const feed = mockFeed(t, [GARE]);
  await fetchStations();
  await fetchStations();
  assert.equal(feed.calls, 2, 'two files, one fetch');
  await fetchStations({ fresh: true });
  assert.equal(feed.calls, 4);
});

test('an HTTP error is reported', async (t) => {
  clearStationsCache();
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
  await assert.rejects(fetchStations(), /HTTP 503/);
});
