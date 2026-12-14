// -----------------------------------------------------------------------------
// Device registry: dispatch helpers between Gladys and the station devices.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { fetchStations } from '../gbfs.js';
import { buildDiscoveredDevices, findStation, publishStation } from './station.js';

export { SCENE_TRIGGER_KEYS } from './station.js';

/** Discovery payload: every station of the network. */
export async function discoverDevices(gladys) {
  return buildDiscoveredDevices(gladys, await fetchStations({ fresh: true }));
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 120 s interval does not slip to 180 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: read the station at the interval the user
 * chose (`poll_frequency`, seconds). Gladys polls once a minute at most, so
 * slower intervals are applied by skipping the polls in between.
 *
 * Resolves `true` when the station was read, `false` when skipped. A read that
 * throws is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    const station = findStation(gladys, await fetchStations(), device.external_id);
    if (!station) {
      throw new Error(`Station not found in the IDEcycle feed: ${device.external_id}`);
    }
    await publishStation(gladys, station);
    lastReads.set(device.external_id, now);
    return true;
  };
}
