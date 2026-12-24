# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-14

### Added

- First version of the Idelis Pau integration, created from the Gladys JavaScript template.
- IDEcycle (Pau bike share) stations from the operator's open GBFS feed: one device per station with the bikes available and the free docks, polled at a configurable interval.
- Scene triggers `station_empty`, `station_bikes_available` and `station_full`, fired on each change.
- Scene action `get_station_availability` (bikes, free docks, open), and the `station_availability` dashboard widget.
- `Test the IDEcycle feed` button in the Configuration screen; descriptions and texts in English, French, German and Spanish; the integration is declared cloud-only and for France (`countries: ["FR"]`, Gladys 5.3.0 or later).
- Cover image drawn for the integration.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1, unchanged).

### Removed

- The template's demo devices (weather station, plug, light, switch, motion sensor, camera), Open-Meteo example driver, and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-idelis-pau/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-idelis-pau/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-idelis-pau/releases/tag/v1.1.0
