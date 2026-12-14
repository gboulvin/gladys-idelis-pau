# Idelis Pau

Bringt das Stadtnetz von Pau (Idelis) in Gladys. Diese erste Version zeigt die **IDEcycle**-Bikesharing-Stationen von Pau in Echtzeit an, auf Basis der offenen Daten des Betreibers (GBFS-Feed). Weder Konto noch API-Schlüssel nötig; die Integration nutzt die Cloud.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Idelis Pau** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration**. Die einzige Einstellung ist das **Aktualisierungsintervall** (mindestens 60 Sekunden, Standard 120). Die Schaltfläche **IDEcycle-Feed testen** prüft, ob die offenen Daten erreichbar sind, und zeigt die Anzahl der Stationen und Fahrräder.

## Verwendung

Starten Sie im Tab **Entdeckung** eine Suche: Alle Stationen des Netzes werden angeboten. Fügen Sie die gewünschten hinzu. Jede Station ist ein Gerät mit zwei Sensoren: **Verfügbare Fahrräder** und **Freie Plätze**, mit Verlauf.

## Szenen und Dashboards

- **Auslöser**: _Station leer_, _Fahrräder wieder verfügbar_ und _Station voll_. Sie lösen einmal pro Änderung aus (nicht bei jedem Lesen) und lassen sich nach Station filtern. Variablen: `station`, `bikes`, `docks`.
- **Aktion**: _Stationsverfügbarkeit lesen_ liest eine Station live und gibt `bikes`, `docks` und `renting` (Station offen) an die folgenden Aktionen der Szene zurück.
- **Widget**: _Fahrradstation_ zeigt Fahrräder und freie Plätze der gewählten Station und ob sie offen ist.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-idelis-pau/issues). Dienst nur in Frankreich (Pau) verfügbar.
