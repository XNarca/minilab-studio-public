# Test Checklist – Samsung Galaxy A56

Zielgeräte: **Ecosia (bevorzugt)** und **Chrome (Vergleich)**.  
Status vor Test: alle Punkte **NOT VERIFIED / UNKNOWN**.

## Setup
- [ ] App-URL geöffnet (HTTPS oder lokaler Server erreichbar).
- [ ] MiniLab 3 per USB-C verbunden.
- [ ] Audio-Ausgabe notiert: Lautsprecher / Kabel / Bluetooth.
- [ ] Browser + Version notiert.

## Grundfunktion
- [ ] App lädt ohne sichtbaren Fehler.
- [ ] 4 Tabs sichtbar: SAMPLES, SEQUENCER, STUDIO, CONTROLLER.
- [ ] Transportleiste sichtbar.
- [ ] SEQUENCER/STUDIO zeigen klar „nicht implementiert“.

## Audio
- [ ] „Audio starten“ funktioniert nach Tap.
- [ ] WAV-Datei kann importiert werden.
- [ ] Dateiname und Dauer werden angezeigt.
- [ ] Root Note änderbar.
- [ ] MIDI Note On spielt Sample.
- [ ] Chromatische Tonhöhenänderung hörbar.
- [ ] Note Off stoppt Stimme.
- [ ] Mehrere Tasten gleichzeitig (2/4/8) – keine hängenden Töne?
- [ ] >8 Tasten: Voice-Stealing verständlich/stabil?

## MIDI
- [ ] „MIDI-Zugriff anfordern“ zeigt Permission.
- [ ] MiniLab 3 erscheint als Gerät.
- [ ] Connect/Disconnect Status aktualisiert.
- [ ] Note On/Off im Debug sichtbar.
- [ ] CC im Debug sichtbar.
- [ ] Pitch Bend im Debug sichtbar.
- [ ] Rohdaten/Hex + Zeitstempel sichtbar.

## Vergleich
- [ ] Ecosia Ergebnis notiert.
- [ ] Chrome Ergebnis notiert.
- [ ] Unterschiede/Latenzgefühl notiert.

## Evidenz
- [ ] Screenshot je Tab.
- [ ] Kurzes Video von MIDI-Play + Debug.
- [ ] Fehlertexte/Console-Screenshots bei Problemen.