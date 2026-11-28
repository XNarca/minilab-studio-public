import { AudioEngine } from './audio/audio-engine.js';
import { MidiAccess } from './midi/midi-access.js';
import { createLogger, nowTime } from './utils/logger.js';
import { importWavFile } from './storage/sample-import.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const logger = createLogger(250);
const audio = new AudioEngine();
const state = {
  activeSample: null,
  rootNote: 60,
  masterGain: 0.9,
  midiDevices: [],
  audioStarted: false,
};

const el = {
  btnAudio: $('#btn-audio'),
  btnMidi: $('#btn-midi'),
  btnClearLog: $('#btn-clear-log'),
  fileInput: $('#file-input'),
  rootNote: $('#root-note'),
  rootNoteLabel: $('#root-note-label'),
  masterGain: $('#master-gain'),
  masterGainLabel: $('#master-gain-label'),
  sampleName: $('#sample-name'),
  sampleDuration: $('#sample-duration'),
  sampleStatus: $('#sample-status'),
  audioStatus: $('#audio-status'),
  midiStatus: $('#midi-status'),
  midiDetail: $('#midi-detail'),
  midiDevices: $('#midi-devices'),
  midiLog: $('#midi-log'),
  statusLine: $('#status-line'),
  voiceCount: $('#voice-count'),
  voiceMeter: $('#voice-meter'),
};

const midi = new MidiAccess(logger, {
  onStateChange: (devices) => {
    state.midiDevices = devices;
    renderMidiDevices();
  },
  onNoteOn: async (note, vel) => {
    try {
      await ensureAudio();
      if (!state.activeSample) { setStatus('Kein Sample geladen. Bitte erst WAV importieren.', true); return; }
      audio.noteOn(note, vel, state.activeSample, state.rootNote);
    } catch (e) { setStatus(e.message || String(e), true); }
  },
  onNoteOff: (note) => { audio.noteOff(note); },
  onCC: () => {}, // V1: debug only
  onPitchBend: () => {}, // V1: debug only
});

audio.onVoiceChange = (count) => {
  el.voiceCount.textContent = String(count);
  el.voiceMeter.style.width = `${Math.min(100, (count / 8) * 100)}%`;
};

function noteName(n) {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const octave = Math.floor(n / 12) - 1;
  return `${names[n % 12]}${octave} (${n})`;
}

function setStatus(msg, isError = false) {
  el.statusLine.textContent = msg;
  el.statusLine.style.color = isError ? '#ff9d9d' : '';
}

function renderMidiDevices() {
  const inputs = state.midiDevices.filter((d) => d.type === 'input');
  const connected = inputs.filter((d) => d.state === 'connected');
  el.midiDevices.textContent = inputs.length ? inputs.map((d) => `${d.name} [${d.state}]`).join(', ') : 'Keine';
  el.midiStatus.textContent = connected.length ? 'verbunden' : (inputs.length ? 'erkannt' : 'inaktiv');
  el.midiDetail.textContent = connected.length ? `${connected.length} Input(s) verbunden` : (inputs.length ? 'Gerät(e) erkannt, nicht verbunden' : 'Keine MIDI-Inputs erkannt');
}

function renderLog() {
  el.midiLog.innerHTML = logger.entries.map((e) => `
    <div class="log-row">
      <div class="t">${escapeHtml(e.t)}</div>
      <div class="m">${escapeHtml(e.m)}</div>
      <div class="r">${escapeHtml(e.r || '')}</div>
    </div>`).join('');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function ensureAudio() {
  await audio.ensureStarted();
  state.audioStarted = true;
  el.audioStatus.textContent = audio.state;
  el.btnAudio.textContent = audio.state === 'running' ? 'Audio aktiv' : 'Audio starten';
  return audio.ctx;
}

function bindTabs() {
  $$('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.tab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      $$('.view').forEach((v) => v.classList.remove('active'));
      $(`#view-${tab}`)?.classList.add('active');
    });
  });
}

function bindControls() {
  el.btnAudio.addEventListener('click', async () => {
    try { await ensureAudio(); setStatus('AudioContext aktiv.'); }
    catch (e) { setStatus(e.message || String(e), true); }
  });

  el.btnMidi.addEventListener('click', async () => {
    try {
      await ensureAudio(); // gesture also helps on some browsers
      const devices = await midi.request();
      state.midiDevices = devices;
      renderMidiDevices();
      setStatus('MIDI-Zugriff angefordert. Bitte Gerät prüfen.');
    } catch (e) {
      el.midiDetail.textContent = 'MIDI nicht verfügbar';
      setStatus(e.message || String(e), true);
      logger.push({ t: nowTime(), m: 'MIDI Fehler', r: e.message || String(e) });
      renderLog();
    }
  });

  el.btnClearLog.addEventListener('click', () => { logger.clear(); renderLog(); });

  el.fileInput.addEventListener('change', async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      await ensureAudio();
      el.sampleStatus.textContent = 'Dekodiere...';
      const sample = await importWavFile(file, audio.ctx);
      state.activeSample = sample;
      el.sampleName.textContent = sample.name;
      el.sampleDuration.textContent = `${sample.duration.toFixed(2)} s`;
      el.sampleStatus.textContent = 'Aktives Sample bereit';
      setStatus(`Sample geladen: ${sample.name}`);
    } catch (e) {
      el.sampleStatus.textContent = 'Import fehlgeschlagen';
      setStatus(e.message || String(e), true);
    } finally {
      ev.target.value = '';
    }
  });

  el.rootNote.addEventListener('input', () => {
    state.rootNote = Number(el.rootNote.value);
    el.rootNoteLabel.textContent = noteName(state.rootNote);
  });

  el.masterGain.addEventListener('input', () => {
    state.masterGain = Number(el.masterGain.value);
    el.masterGainLabel.textContent = state.masterGain.toFixed(2);
    audio.setMasterGain(state.masterGain);
  });

  logger.on(() => renderLog());
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  // Minimal SW; do not block app on failure.
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
}

function init() {
  bindTabs();
  bindControls();
  renderLog();
  renderMidiDevices();
  registerServiceWorker();
  el.rootNoteLabel.textContent = noteName(state.rootNote);
  setStatus('Bereit. Erst „Audio starten“, dann MIDI und WAV testen.');
  logger.push({ t: nowTime(), m: 'App gestartet', r: 'V1 – keine Zielgerät-Verifikation durchgeführt' });
  renderLog();
}

init();