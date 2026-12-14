// -----------------------------------------------------------------------------
// Entry point of the Gladys external integration "Idelis Pau".
//
// SDK wiring only: the handlers are registered BEFORE connect(); the work
// lives in src/. The environment variables provided by the Gladys supervisor
// (GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN, GLADYS_INTEGRATION_SELECTOR)
// are read by the SDK itself.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { fetchStations } from './src/gbfs.js';
import { createPoller, discoverDevices } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

// Discovery: every IDEcycle station is offered, the user adds the ones they want.
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the stations');
  await gladys.publishDiscoveredDevices(await discoverDevices(gladys));
});

// The stations are read-only sensors: there is no onSetValue to register.

const pollDevice = createPoller();
gladys.onPoll(async (device) => {
  if (!(await pollDevice(gladys, device, config))) {
    logger.debug(`onPoll skipped (not due) for ${device.external_id}`);
  }
});

// Manifest action: the button of the Configuration screen.
gladys.onAction('test_feed', async () => {
  const stations = [...(await fetchStations({ fresh: true })).values()];
  const bikes = stations.reduce((sum, station) => sum + station.bikes, 0);
  return {
    en: `IDEcycle feed OK: ${stations.length} stations, ${bikes} bikes available.`,
    fr: `Flux IDEcycle OK : ${stations.length} stations, ${bikes} vélos disponibles.`,
    de: `IDEcycle-Feed OK: ${stations.length} Stationen, ${bikes} Fahrräder verfügbar.`,
    es: `Feed de IDEcycle OK: ${stations.length} estaciones, ${bikes} bicis disponibles.`,
  };
});

// Scene actions (the triggers are fired by the stations when they are polled).
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

// Dashboard widgets.
for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await gladys.publishDiscoveredDevices(await discoverDevices(gladys));
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Cannot reach the IDEcycle feed, check the integration logs.',
        fr: "Impossible de joindre le flux IDEcycle, consultez les logs de l'intégration.",
        de: 'IDEcycle-Feed nicht erreichbar, siehe die Logs der Integration.',
        es: 'No se puede acceder al feed de IDEcycle, consulte los registros.',
      })
      .catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Idelis Pau integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
