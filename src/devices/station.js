// -----------------------------------------------------------------------------
// Device type: IDEcycle STATION.
//
// One device per bike-share station of Pau. The platform id is the GBFS
// `station_id` (stable), never the name, which the operator may rewrite.
// Each station publishes the bikes available and the free docks, and fires
// scene triggers when it runs empty, gets bikes again or becomes full.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'station' });

export const DEVICE_TYPE = 'bike-station';

// Feature keys, kept in one place: discovery, polling and the widget agree.
export const FEATURE = { BIKES: 'bikes', DOCKS: 'docks' };

// Scene trigger keys, as declared in the manifest. Forever: scenes store them.
export const TRIGGERS = {
  EMPTY: 'station_empty',
  FULL: 'station_full',
  BIKES_AVAILABLE: 'station_bikes_available',
};

export const SCENE_TRIGGER_KEYS = Object.values(TRIGGERS);

export function deviceExternalId(gladys, stationId) {
  return gladys.externalIds(DEVICE_TYPE, stationId).device;
}

/** Discovery payload of one station. */
export function buildDevice(gladys, station) {
  const ids = gladys.externalIds(DEVICE_TYPE, station.id);
  const max = Math.max(station.capacity, station.bikes, station.docks, 1);
  const counter = (key, name) => ({
    name,
    external_id: ids.feature(key),
    category: DEVICE_FEATURE_CATEGORIES.COUNTER_SENSOR,
    type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
    min: 0,
    max,
    read_only: true,
    has_feedback: false,
    keep_history: true,
  });
  return {
    name: station.name,
    external_id: ids.device,
    // Polled once a minute at most; the user's interval is applied by the poll
    // dispatcher (createPoller), so it can change without re-creating devices.
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [counter(FEATURE.BIKES, 'Bikes available'), counter(FEATURE.DOCKS, 'Free docks')],
  };
}

export function buildDiscoveredDevices(gladys, stations) {
  return [...stations.values()].map((station) => buildDevice(gladys, station));
}

/** Find the station of a device published by this integration. */
export function findStation(gladys, stations, externalId) {
  for (const station of stations.values()) {
    if (deviceExternalId(gladys, station.id) === externalId) {
      return station;
    }
  }
  return undefined;
}

/**
 * Which scene triggers does a change of availability fire? Only on the
 * transition (never one event per poll: the core admits 300 events/minute).
 * `previous` is the last known station, `undefined` the first time we see it:
 * no event then, we do not know what happened before.
 */
export function detectTriggers(previous, station) {
  if (!previous) {
    return [];
  }
  const fired = [];
  if (previous.bikes > 0 && station.bikes === 0) fired.push(TRIGGERS.EMPTY);
  if (previous.bikes === 0 && station.bikes > 0) fired.push(TRIGGERS.BIKES_AVAILABLE);
  if (previous.docks > 0 && station.docks === 0) fired.push(TRIGGERS.FULL);
  return fired;
}

// Last availability seen per device external_id, to detect the transitions.
const lastSeen = new Map();

/** Forget the transitions memory (tests). */
export function resetLastSeen() {
  lastSeen.clear();
}

/**
 * Publish the states of one station and fire its scene triggers.
 */
export async function publishStation(gladys, station) {
  const ids = gladys.externalIds(DEVICE_TYPE, station.id);
  await gladys.publishStates([
    { device_feature_external_id: ids.feature(FEATURE.BIKES), state: station.bikes },
    { device_feature_external_id: ids.feature(FEATURE.DOCKS), state: station.docks },
  ]);
  const previous = lastSeen.get(ids.device);
  lastSeen.set(ids.device, station);
  for (const key of detectTriggers(previous, station)) {
    logger.info(`Trigger ${key} <- ${station.name}`);
    // `data` is flat; only the keys declared in the trigger `fields` and
    // `variables` are kept by the core.
    await gladys.publishSceneEvent(key, {
      device: ids.device,
      station: station.name,
      bikes: station.bikes,
      docks: station.docks,
    });
  }
}
