# Sony Projector

Sony-Projektoren: ein-, ausschalten und Status im lokalen Netzwerk abfragen

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Sony Projector** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Aktivieren Sie im Projektormenü die Netzwerksteuerung (PJ Talk / SDCP) und vergeben Sie eine feste IP-Adresse. Öffnen Sie dann den Tab **Konfiguration** der Integration:

- **Adresse des Projektors**: IP-Adresse oder Hostname des Projektors (erforderlich).
- **SDCP-Port**: standardmäßig 53484.
- **Aktualisierungsintervall**: wie oft der Status gelesen wird, mindestens 60 Sekunden.

Mit **Verbindung testen** prüfen Sie, ob der Projektor antwortet. Alles bleibt in Ihrem lokalen Netzwerk: keine Cloud, kein Konto.

## Verwendung

Starten Sie in Gladys eine Suche und fügen Sie das Gerät **Sony Projector** hinzu: Sein Schalter **Power** schaltet den Projektor ein oder aus und folgt seinem tatsächlichen Zustand (Aufwärmen zählt als eingeschaltet).

## Szenen und Dashboards

- Auslöser: **Projektor-Stromstatus geändert** (Filter auf den neuen Zustand; Variablen `state` und `status`: standby, warming_up, on, cooling_down) und **Projektor nicht erreichbar**.
- Aktionen: **Projektor einschalten**, **Projektor ausschalten** und **Projektorstatus lesen**, die `state` und `status` zurückgeben.
- Widget **Projektor**: die aktuelle Phase mit Schaltflächen zum Ein- und Ausschalten.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Forum der Gladys-Community](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-sony-projector/issues).
