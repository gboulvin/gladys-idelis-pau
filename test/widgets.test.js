import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { discoverDevices } from '../src/devices/index.js';
import { deviceExternalId } from '../src/devices/station.js';
import { STATION_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { GARE, PLACE, mockFeed } from './helpers/feed.js';

const config = normalizeConfig();
const getContent = (gladys, station) =>
  WIDGETS[STATION_WIDGET].get(gladys, {
    settings: { station },
    language: 'en',
    units: 'metric',
    config,
  });

test('the station content is rendered exactly as sent', async (t) => {
  mockFeed(t, [GARE, PLACE]);
  const gladys = createFakeGladys();
  const content = await getContent(gladys, deviceExternalId(gladys, GARE.id));
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].text, 'Gare');
});

test('the live tiles reference features the integration publishes', async (t) => {
  mockFeed(t, [GARE]);
  const gladys = createFakeGladys();
  const featureIds = new Set(
    (await discoverDevices(gladys)).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const content = await getContent(gladys, deviceExternalId(gladys, GARE.id));
  const tiles = content.components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 2);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature), `unknown feature ${tile.device_feature}`);
  }
});

test('a closed station shows a danger status', async (t) => {
  mockFeed(t, [{ ...GARE, renting: false }]);
  const gladys = createFakeGladys();
  const content = await getContent(gladys, deviceExternalId(gladys, GARE.id));
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items[0].color, 'danger');
});

test('an unknown station gives a valid explanatory content', async (t) => {
  mockFeed(t, [GARE]);
  const gladys = createFakeGladys();
  const content = await getContent(gladys, deviceExternalId(gladys, 'gone'));
  assert.deepEqual(validateWidgetContent(content), []);
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes.length, Object.keys(WIDGETS).length);
});
