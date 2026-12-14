// -----------------------------------------------------------------------------
// IDEcycle (the Idelis bike-share of Pau) real-time data.
//
// The operator publishes an open GBFS 2.2 feed (https://gbfs.partners.fifteen.eu
// /gbfs/pau/gbfs, listed on transport.data.gouv.fr): no account, no API key.
// Two files are read: `station_information` (name, position, capacity) and
// `station_status` (bikes and free docks right now).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'gbfs' });

export const GBFS_BASE_URL = 'https://gbfs.partners.fifteen.eu/gbfs/2.2/pau/en';

// The feed itself refreshes every minute (`ttl: 60`): one fetch serves the
// polls of all the stations that arrive together.
const CACHE_MS = 30_000;
const REQUEST_TIMEOUT_MS = 10_000;

let cache = { at: 0, stations: null };

async function getJson(name) {
  const response = await fetch(`${GBFS_BASE_URL}/${name}.json`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: { accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`IDEcycle feed ${name}: HTTP ${response.status}`);
  }
  return response.json();
}

/**
 * Merge the two GBFS payloads into one entry per station.
 * @returns {Map<string, object>} station_id -> station
 */
export function mergeStations(information, status) {
  const statuses = new Map((status?.data?.stations ?? []).map((s) => [s.station_id, s]));
  const stations = new Map();
  for (const info of information?.data?.stations ?? []) {
    const current = statuses.get(info.station_id);
    stations.set(info.station_id, {
      id: info.station_id,
      name: String(info.name ?? info.station_id).trim(),
      capacity: Number(info.capacity) || 0,
      lat: info.lat,
      lon: info.lon,
      bikes: Number(current?.num_bikes_available) || 0,
      docks: Number(current?.num_docks_available) || 0,
      // A station that is not installed or not renting gives no bike.
      renting: Boolean(current && current.is_installed !== false && current.is_renting !== false),
      returning: Boolean(
        current && current.is_installed !== false && current.is_returning !== false,
      ),
      reported_at: current?.last_reported ? new Date(current.last_reported * 1000) : null,
    });
  }
  return stations;
}

/**
 * Fetch every station of the network.
 * @param {{ fresh?: boolean }} [options] `fresh` bypasses the short cache
 * @returns {Promise<Map<string, object>>}
 */
export async function fetchStations({ fresh = false } = {}) {
  if (!fresh && cache.stations && Date.now() - cache.at < CACHE_MS) {
    return cache.stations;
  }
  const [information, status] = await Promise.all([
    getJson('station_information'),
    getJson('station_status'),
  ]);
  const stations = mergeStations(information, status);
  logger.debug(`Fetched ${stations.size} stations`);
  cache = { at: Date.now(), stations };
  return stations;
}

/** Forget the cached feed (tests). */
export function clearStationsCache() {
  cache = { at: 0, stations: null };
}
