import { hexBytes, nowTime } from '../utils/logger.js';

export class MidiAccess {
  constructor(logger, handlers) {
    this.logger = logger;
    this.handlers = handlers; // { onStateChange, onNoteOn, onNoteOff, onCC, onPitchBend }
    this.access = null;
  }

  supported() {
    return !!navigator.requestMIDIAccess;
  }

  async request() {
    if (!this.supported()) throw new Error('Web MIDI API wird in diesem Browser nicht unterstützt.');
    this.access = await navigator.requestMIDIAccess({ sysex: false });
    this.access.onstatechange = (e) => this._handleState(e.port);
    for (const input of this.access.inputs.values()) this._bindInput(input);
    this.handlers.onStateChange?.(this.getDevices());
    this.logger.push({ t: nowTime(), m: 'MIDI-Zugriff gewährt', r: `Inputs: ${this.access.inputs.size}, Outputs: ${this.access.outputs.size}` });
    return this.getDevices();
  }

  getDevices() {
    if (!this.access) return [];
    const devs = [];
    for (const input of this.access.inputs.values()) {
      devs.push({ id: input.id, name: input.name || 'Unbekanntes Gerät', manufacturer: input.manufacturer || '', state: input.state, connection: input.connection, type: 'input' });
    }
    for (const output of this.access.outputs.values()) {
      devs.push({ id: output.id, name: output.name || 'Unbekanntes Gerät', manufacturer: output.manufacturer || '', state: output.state, connection: output.connection, type: 'output' });
    }
    return devs;
  }

  _handleState(port) {
    if (port.type === 'input' && port.state === 'connected') this._bindInput(port);
    this.handlers.onStateChange?.(this.getDevices());
    this.logger.push({
      t: nowTime(),
      m: `MIDI ${port.type} ${port.state}`,
      r: `${port.name || 'Unbekannt'} | ${port.manufacturer || ''} | connection=${port.connection}`
    });
  }

  _bindInput(input) {
    if (input._boundByMiniLabProto) return;
    input._boundByMiniLabProto = true;
    input.onmidimessage = (msg) => this._onMessage(msg, input);
  }

  _onMessage(msg, input) {
    const data = Array.from(msg.data || []);
    if (data.length === 0) return;
    const status = data[0] & 0xf0;
    const ch = (data[0] & 0x0f) + 1;
    const d1 = data[1] ?? 0;
    const d2 = data[2] ?? 0;
    const raw = hexBytes(data);
    const src = `${input.name || 'MIDI'} ch${ch}`;

    if (status === 0x90 && d2 > 0) {
      this.logger.push({ t: nowTime(), m: `Note On ${d1} vel ${d2}`, r: `${src} | raw ${raw}` });
      this.handlers.onNoteOn?.(d1, d2, ch, input);
    } else if (status === 0x80 || (status === 0x90 && d2 === 0)) {
      this.logger.push({ t: nowTime(), m: `Note Off ${d1}`, r: `${src} | raw ${raw}` });
      this.handlers.onNoteOff?.(d1, d2, ch, input);
    } else if (status === 0xB0) {
      this.logger.push({ t: nowTime(), m: `CC ${d1} = ${d2}`, r: `${src} | raw ${raw}` });
      this.handlers.onCC?.(d1, d2, ch, input);
    } else if (status === 0xE0) {
      const value = (d2 << 7) | d1; // 0..16383, center 8192
      this.logger.push({ t: nowTime(), m: `Pitch Bend ${value}`, r: `${src} | raw ${raw}` });
      this.handlers.onPitchBend?.(value, ch, input);
    } else {
      this.logger.push({ t: nowTime(), m: `MIDI 0x${(data[0]).toString(16)}`, r: `${src} | raw ${raw}` });
    }
  }
}