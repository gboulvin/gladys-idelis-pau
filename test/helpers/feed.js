// Fake IDEcycle (GBFS) feed: tests never touch the network.

import { clearStationsCache } from '../../src/gbfs.js';
import { resetLastSeen } from '../../src/devices/station.js';

export const makeFeed = (stations) => ({
  information: {
    data: {
      stations: stations.map((s) => ({
        station_id: s.id,
        name: s.name,
        capacity: s.capacity ?? 10,
        lat: 43.29,
        lon: -0.37,
      })),
    },
  },
  status: {
    data: {
      stations: stations.map((s) => ({
        station_id: s.id,
        num_bikes_available: s.bikes,
        num_docks_available: s.docks,
        is_installed: true,
        is_renting: s.renting ?? true,
        is_returning: true,
        last_reported: 1797267155,
      })),
    },
  },
});

/**
 * Serve `feed` instead of the network. Change `feed.current` between polls.
 * Resets the caches of the code under test.
 */
export function mockFeed(t, stations) {
  const feed = { current: makeFeed(stations), calls: 0 };
  clearStationsCache();
  resetLastSeen();
  t.mock.method(globalThis, 'fetch', async (url) => {
    feed.calls += 1;
    const name = String(url).includes('station_information') ? 'information' : 'status';
    return { ok: true, status: 200, json: async () => feed.current[name] };
  });
  return feed;
}

export const GARE = { id: 'st_gare', name: 'Gare', capacity: 20, bikes: 5, docks: 15 };
export const PLACE = {
  id: 'st_place',
  name: 'Place Clemenceau',
  capacity: 10,
  bikes: 0,
  docks: 10,
};
