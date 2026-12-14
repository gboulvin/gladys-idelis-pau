import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createPoller, discoverDevices } from '../src/devices/index.js';
import { FEATURE, TRIGGERS, deviceExternalId, detectTriggers } from '../src/devices/station.js';
import { mergeStations } from '../src/gbfs.js';
import { normalizeConfig } from '../src/config.js';
import { GARE, PLACE, makeFeed, mockFeed } from './helpers/feed.js';

const config = normalizeConfig({ poll_frequency: 60 });

test('every station is discovered, and Gladys accepts the payload', async (t) => {
  mockFeed(t, [GARE, PLACE]);
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(await discoverDevices(gladys));
  assert.equal(gladys.fake.discoveredDevices.length, 2);
  const [gare] = gladys.fake.discoveredDevices;
  assert.equal(gare.name, 'Gare');
  assert.equal(gare.external_id, deviceExternalId(gladys, GARE.id));
});

test('every feature carries the columns Gladys needs to create it', async (t) => {
  mockFeed(t, [GARE, PLACE]);
  const gladys = createFakeGladys();
  for (const device of await discoverDevices(gladys)) {
    for (const feature of device.features) {
      assert.ok(feature.name, 'name');
      assert.equal(typeof feature.read_only, 'boolean');
      assert.equal(typeof feature.has_feedback, 'boolean');
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
      assert.ok(feature.min <= feature.max);
    }
  }
});

test('polling a station publishes its bikes and free docks', async (t) => {
  mockFeed(t, [GARE, PLACE]);
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(await discoverDevices(gladys));
  const pollDevice = createPoller();
  const device = gladys.fake.discoveredDevices[0];
  assert.equal(await pollDevice(gladys, device, config), true);
  const ids = gladys.externalIds('bike-station', GARE.id);
  assert.equal(gladys.fake.lastState(ids.feature(FEATURE.BIKES)), 5);
  assert.equal(gladys.fake.lastState(ids.feature(FEATURE.DOCKS)), 15);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'no event on the first read');
});

test('the poll is skipped until the configured interval has passed', async (t) => {
  mockFeed(t, [GARE]);
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: deviceExternalId(gladys, GARE.id) };
  const slow = normalizeConfig({ poll_frequency: 300 });
  assert.equal(await pollDevice(gladys, device, slow), true);
  t.mock.timers.tick(120_000);
  assert.equal(await pollDevice(gladys, device, slow), false);
  t.mock.timers.tick(200_000);
  assert.equal(await pollDevice(gladys, device, slow), true);
});

test('a device missing from the feed fails the poll', async (t) => {
  mockFeed(t, [GARE]);
  const gladys = createFakeGladys();
  await assert.rejects(
    createPoller()(gladys, { external_id: deviceExternalId(gladys, 'gone') }, config),
    /not found/,
  );
});

test('detectTriggers only fires on a transition', () => {
  const s = (bikes, docks) => ({ bikes, docks });
  assert.deepEqual(detectTriggers(undefined, s(0, 10)), []);
  assert.deepEqual(detectTriggers(s(3, 7), s(0, 10)), [TRIGGERS.EMPTY]);
  assert.deepEqual(detectTriggers(s(0, 10), s(2, 8)), [TRIGGERS.BIKES_AVAILABLE]);
  assert.deepEqual(detectTriggers(s(9, 1), s(10, 0)), [TRIGGERS.FULL]);
  assert.deepEqual(detectTriggers(s(0, 10), s(0, 10)), []);
});

test('a station running empty fires station_empty once', async (t) => {
  const feed = mockFeed(t, [GARE]);
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: deviceExternalId(gladys, GARE.id) };
  await pollDevice(gladys, device, config);
  feed.current = makeFeed([{ ...GARE, bikes: 0, docks: 20 }]);
  t.mock.timers.tick(60_000);
  await pollDevice(gladys, device, config);
  t.mock.timers.tick(60_000);
  await pollDevice(gladys, device, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, TRIGGERS.EMPTY);
  assert.deepEqual(gladys.fake.sceneEvents[0].data, {
    device: device.external_id,
    station: 'Gare',
    bikes: 0,
    docks: 20,
  });
});

test('mergeStations marks a closed station as not renting', () => {
  const feed = makeFeed([{ ...GARE, renting: false }]);
  const [station] = [...mergeStations(feed.information, feed.status).values()];
  assert.equal(station.renting, false);
  assert.equal(station.name, 'Gare');
});
