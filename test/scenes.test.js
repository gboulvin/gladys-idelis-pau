import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { SCENE_TRIGGER_KEYS, createPoller } from '../src/devices/index.js';
import { deviceExternalId, TRIGGERS } from '../src/devices/station.js';
import { normalizeConfig } from '../src/config.js';
import { GARE, makeFeed, mockFeed } from './helpers/feed.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

test('station_empty data only carries keys the trigger declares', async (t) => {
  const feed = mockFeed(t, [GARE]);
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const gladys = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: deviceExternalId(gladys, GARE.id) };
  const config = normalizeConfig();
  await pollDevice(gladys, device, config);
  feed.current = makeFeed([{ ...GARE, bikes: 0, docks: 20 }]);
  t.mock.timers.tick(config.poll_frequency * 1000);
  await pollDevice(gladys, device, config);

  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, TRIGGERS.EMPTY);
  const trigger = manifest.scene_triggers.find((entry) => entry.key === key);
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [name, value] of Object.entries(data)) {
    assert.ok(declared.includes(name), `data.${name} is not declared, the core would drop it`);
    assert.notEqual(typeof value, 'object');
  }
});

test('every trigger key is declared in the manifest', () => {
  assert.deepEqual(keysOf(manifest.scene_triggers).sort(), [...SCENE_TRIGGER_KEYS].sort());
});

test('get_station_availability returns the declared outputs and fires nothing', async (t) => {
  mockFeed(t, [GARE]);
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.get_station_availability(gladys, {
    fields: { device: deviceExternalId(gladys, GARE.id) },
    config: normalizeConfig(),
  });
  assert.deepEqual(outputs, { bikes: 5, docks: 15, renting: true });
  const declared = keysOf(
    manifest.scene_actions.find((a) => a.key === 'get_station_availability').outputs,
  );
  assert.deepEqual(Object.keys(outputs).sort(), declared.sort());
  assert.equal(gladys.fake.sceneEvents.length, 0);
  assert.equal(gladys.fake.states.length, 0);
});

test('get_station_availability fails on an unknown station', async (t) => {
  mockFeed(t, [GARE]);
  const gladys = createFakeGladys();
  await assert.rejects(
    SCENE_ACTIONS.get_station_availability(gladys, {
      fields: { device: deviceExternalId(gladys, 'gone') },
      config: normalizeConfig(),
    }),
    /Unknown station/,
  );
});
