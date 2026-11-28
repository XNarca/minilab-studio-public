# Status – Web Prototype V1

Stand: 2026-11-28 (Build in dieser Umgebung, keine Zielgerät-Tests)

| Bereich | Funktion | Status | Nachweis |
|---|---|---:|---|
| UI | 4 Bereiche SAMPLES/SEQUENCER/STUDIO/CONTROLLER | IMPLEMENTED – NOT VERIFIED | Code vorhanden, kein A56-Test |
| UI | Mobile-first dunkler Studio-Look, Transportleiste visuell | IMPLEMENTED – NOT VERIFIED | CSS/HTML vorhanden |
| Samples | WAV importieren, Name/Dauer anzeigen | IMPLEMENTED – NOT VERIFIED | File API + decodeAudioData |
| Samples | Aktives Sample setzen, Root Note | IMPLEMENTED – NOT VERIFIED | State/UI |
| Audio | AudioContext nach User-Geste | IMPLEMENTED – NOT VERIFIED | `ensureAudio()` |
| Audio | Chromatisches Spielen, Note On/Off | IMPLEMENTED – NOT VERIFIED | Playback-Rate aus MIDI-Note/Root |
| Audio | Max 8 gleichzeitige Stimmen | IMPLEMENTED – NOT VERIFIED | Voice-Manager Limit |
| MIDI | WebMIDI Zugriff, Geräte, Connect/Disconnect | IMPLEMENTED – NOT VERIFIED | `navigator.requestMIDIAccess` |
| MIDI | Note/CC/Pitch Bend Debug mit Timestamp/Rohdaten | IMPLEMENTED – NOT VERIFIED | Debug-Panel |
| Sequencer | Platzhalter, klar nicht implementiert | IMPLEMENTED – NOT VERIFIED | UI-Hinweis |
| Studio | Platzhalter, klar nicht implementiert | IMPLEMENTED – NOT VERIFIED | UI-Hinweis |
| PWA | Manifest/Icon/minimaler SW | IMPLEMENTED – NOT VERIFIED | Dateien vorhanden, kein Install-Test |
| Tests | Ecosia/Chrome auf A56 | BLOCKED | Kein Zugriff auf Zielgerät |

## Nicht verifiziert / Risiken
- Ecosia Android WebMIDI-Unterstützung: **UNKNOWN**.
- Latenz/Glitches/Polyphonie auf A56: **UNKNOWN**.
- MiniLab 3 Mapping in realem Modus: **UNKNOWN**.
- WAV-Codec-Kompatibilität im mobilen Browser: **UNKNOWN**.