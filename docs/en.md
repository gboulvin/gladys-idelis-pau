# Idelis Pau

Brings the Pau urban network (Idelis) into Gladys. This first version follows the **IDEcycle** bike-share stations of Pau in real time, from the operator's open data (GBFS feed). No account and no API key are needed; the integration uses the cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Idelis Pau** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab. The only setting is the **refresh interval** (60 seconds minimum, 120 by default). The **Test the IDEcycle feed** button checks that the open data is reachable and shows the number of stations and bikes.

## Usage

Run a scan from the **Discovery** tab: every station of the network is offered. Add the ones you want. Each station is a device with two sensors: **Bikes available** and **Free docks**, with history.

## Scenes and dashboards

- **Triggers**: _Station empty_, _Bikes available again_ and _Station full_. They fire once per change (not on every read) and can be filtered by station. Variables: `station`, `bikes`, `docks`.
- **Action**: _Get station availability_ reads a station live and returns `bikes`, `docks` and `renting` (station open) to the following actions of the scene.
- **Widget**: _Bike station_ shows the bikes and the free docks of the station you choose, and whether it is open.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-idelis-pau/issues). Service limited to France (Pau).
