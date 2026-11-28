# MiniLab Studio – Web Prototype (V1)

MiniLab Studio ist ein **experimenteller PWA-Prototyp** als mobile-first Browser-App für **Samsung Galaxy A56 + Arturia MiniLab 3**.  
Status dieses Builds: **IMPLEMENTED – NOT VERIFIED** (keine Tests auf Zielgerät in dieser Umgebung ausgeführt).

## Status-Legende

- **VERIFIED** – auf Zielgerät/Umgebung tatsächlich getestet.
- **IMPLEMENTED – NOT VERIFIED** – implementiert, aber nicht auf Zielgerät getestet.
- **PLAUSIBLE** – technisch plausibel, nicht bestätigt.
- **UNKNOWN** – unklar / nicht ausreichend geprüft.
- **BLOCKED** – kann derzeit nicht geprüft werden.

## Umfang V1

### Implementiert (NOT VERIFIED)
- Mobile-first dunkle Musikstudio-Oberfläche mit 4 Bereichen: **SAMPLES, SEQUENCER, STUDIO, CONTROLLER**.
- Transportleiste als visueller Bestandteil (Play/Status/Tempo-Anzeige visuell; keine DAW-Wiedergabe).
- WAV-Import (lokale Datei), Anzeige von Name/Dauer, als aktives Sample setzen.
- Einstellbare Root Note, chromatische Tonhöhenänderung über MIDI-Tastatur.
- Web Audio API: AudioContext startet erst nach Benutzerinteraktion, polyphones Spielen (max. **8** Stimmen), Note On/Off, einfaches Voice-Stealing.
- Web MIDI API: Zugriff anfordern, Geräte erkennen, Connect/Disconnect anzeigen, Note On/Off/CC/Pitch Bend im Debug-Fenster mit Zeitstempel und Rohdaten.
- SEQUENCER/STUDIO sichtbar, klar als „noch nicht implementiert“ markiert; keine funktionslosen Fake-Controls.
- PWA-Grundstruktur (Manifest, Icon, minimaler Service Worker ohne aggressive Caching-Strategie).

### Bewusst nicht in V1
- Keine Aufnahme, kein Arrangement, keine DAW-Funktionen.
- Keine Effekte, kein AudioWorklet/WASM.
- Keine SysEx-Befehle, keine MiniLab-LED- oder Display-Steuerung (undokumentiert/erfunden verboten).
- Kein aggressives Offline-Caching von User-Samples.

## Starten (lokal)

> Wichtig: Web MIDI benötigt einen **sicheren Kontext** (HTTPS oder `localhost`). `file://` funktioniert in der Regel nicht für MIDI.

### Option A – Python (einfach)
```bash
# im geklonten Repository-Ordner
python -m http.server 8080
```
Dann am PC öffnen: `http://localhost:8080`

### Option B – Node (falls installiert)
```bash
# im geklonten Repository-Ordner
npx serve .
```

## Auf Samsung Galaxy A56 testen

### Vorbereitung
1. Galaxy A56 und PC im selben WLAN (für lokalen Server) **oder** die Seite über HTTPS hosten.
2. MiniLab 3 per USB-C mit dem A56 verbinden. USB-Erkennung des Geräts wurde zuvor vom Nutzer berichtet (**CONFIRMED Nutzertest**), Browser-MIDI ist **NOT VERIFIED**.
3. **Ecosia (bevorzugt)** und **Chrome (Vergleich)** auf dem A56 installieren/aktualisieren.

### Öffnen auf dem Handy
- **Lokales WLAN:** PC-IP ermitteln (`ipconfig`) und am Handy `http://<PC-IP>:8080` öffnen.  
  Hinweis: Web MIDI kann auf nicht-lokalen HTTP-Origins blockiert sein (**UNKNOWN/Browserabhängig**). Falls MIDI nicht geht, HTTPS-Tunnel/Hosting verwenden.
- **Empfohlen für MIDI-Test:** HTTPS-Hosting (z.B. GitHub Pages/Netlify) oder `localhost` via USB-Port-Forwarding in Chrome DevTools.

### Testablauf
1. Seite öffnen → **„Audio starten“** tippen (AudioContext braucht User-Geste).
2. **CONTROLLER** → **„MIDI-Zugriff anfordern“**. Berechtigung erlauben.
3. Prüfen, ob MiniLab 3 in der Geräteliste erscheint. Status Connect/Disconnect beobachten.
4. **SAMPLES** → WAV-Datei importieren. Name/Dauer prüfen. Root Note bei Bedarf setzen.
5. MiniLab-Tasten spielen: Ton hörbar? Mehrere Tasten gleichzeitig (max 8 Stimmen)? Note Off stoppt Ton?
6. **CONTROLLER** → Debug-Fenster prüfen: Note On/Off, CC, Pitch Bend, Timestamp, Rohdaten.
7. In **Ecosia** und **Chrome** wiederholen und Unterschiede notieren.

## Bekannte Einschränkungen
- Ecosia-WebMIDI-Support auf Android ist **UNKNOWN**; Chrome ist Vergleich/Referenz.
- Latenz, Glitches, Voice-Stabilität auf A56 sind **UNKNOWN** bis Gerätetest.
- Nur gängige vom Browser dekodierbare Audioformate sinnvoll; V1 fokussiert WAV. Fehler werden angezeigt.
- MiniLab-Mapping (Pad-Bank/CC-Nummern/Encoder relativ-absolut) ist **UNKNOWN** bis Hardwaretest.
- Keine SysEx, keine LED/Display-Steuerung.

## Dateien
- `src/` – modularer JS/CSS-Code
- `docs/TEST_CHECKLIST.md` – Smartphone-Testcheckliste
- `docs/STATUS.md` – Funktionsstatus