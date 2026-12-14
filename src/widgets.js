// -----------------------------------------------------------------------------
// Dashboard widgets: declarative contents the Gladys core renders itself.
// Each entry is keyed by the manifest widget `key`; index.js registers it with
// `gladys.onWidgetGet`.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { fetchStations } from './gbfs.js';
import { FEATURE, findStation } from './devices/station.js';

const logger = createLogger({ name: 'widgets' });

export const STATION_WIDGET = 'station_availability';

const STATE_TEXTS = {
  open: {
    value: { en: 'Open', fr: 'Ouverte', de: 'Offen', es: 'Abierta' },
    color: WIDGET_COLORS.SUCCESS,
  },
  closed: {
    value: { en: 'Closed', fr: 'Fermée', de: 'Geschlossen', es: 'Cerrada' },
    color: WIDGET_COLORS.DANGER,
  },
};

export const WIDGETS = {
  [STATION_WIDGET]: {
    // `settings.station` is the external_id of the station chosen on the card.
    async get(gladys, { settings }) {
      logger.debug(`onWidgetGet <- ${STATION_WIDGET}`);
      const station = findStation(gladys, await fetchStations(), settings.station);
      if (!station) {
        return {
          ttl_seconds: 60,
          components: [
            {
              type: 'text',
              text: {
                en: 'Station not found in the IDEcycle feed.',
                fr: 'Station introuvable dans le flux IDEcycle.',
                de: 'Station im IDEcycle-Feed nicht gefunden.',
                es: 'Estación no encontrada en el feed de IDEcycle.',
              },
            },
          ],
        };
      }
      const ids = gladys.externalIds('bike-station', station.id);
      const state = station.renting ? STATE_TEXTS.open : STATE_TEXTS.closed;
      return {
        ttl_seconds: 60,
        components: [
          { type: 'text', text: station.name, variant: 'heading' },
          // Live tiles: they follow the published states by themselves.
          {
            type: 'value',
            label: { en: 'Bikes', fr: 'Vélos', de: 'Fahrräder', es: 'Bicis' },
            icon: 'disc',
            device_feature: ids.feature(FEATURE.BIKES),
          },
          {
            type: 'value',
            label: {
              en: 'Free docks',
              fr: 'Places libres',
              de: 'Freie Plätze',
              es: 'Plazas libres',
            },
            icon: 'log-in',
            device_feature: ids.feature(FEATURE.DOCKS),
          },
          {
            type: 'status',
            items: [
              {
                label: { en: 'Station', fr: 'Station', de: 'Station', es: 'Estación' },
                icon: 'map-pin',
                value: state.value,
                color: state.color,
              },
            ],
          },
        ],
      };
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for its TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
