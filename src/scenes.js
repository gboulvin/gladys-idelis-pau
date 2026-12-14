// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene, handled here by
// their manifest `scene_actions` key. Scene TRIGGERS are fired by the stations
// (src/devices/station.js).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { fetchStations } from './gbfs.js';
import { findStation } from './devices/station.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read a station LIVE (the short cache is bypassed) and hand its availability
  // to the following actions. It publishes nothing and fires no scene event:
  // a scene bound to a trigger would loop through this action.
  async get_station_availability(gladys, { fields }) {
    logger.info(`Scene action get_station_availability <- ${fields.device}`);
    const station = findStation(gladys, await fetchStations({ fresh: true }), fields.device);
    if (!station) {
      throw new Error(`Unknown station: ${fields.device}`);
    }
    return { bikes: station.bikes, docks: station.docks, renting: station.renting };
  },
};
