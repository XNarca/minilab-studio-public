export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.activeVoices = new Map(); // note -> [voices]
    this.maxVoices = 8;
    this.onVoiceChange = null;
  }

  async ensureStarted() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw new Error('Web Audio API wird von diesem Browser nicht unterstützt.');
    if (!this.ctx) {
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state !== 'running') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  get state() { return this.ctx ? this.ctx.state : 'locked'; }

  setMasterGain(v) {
    if (this.master) this.master.gain.value = v;
  }

  getVoiceCount() {
    let n = 0;
    for (const arr of this.activeVoices.values()) n += arr.length;
    return n;
  }

  _emitVoices() { this.onVoiceChange?.(this.getVoiceCount()); }

  _stealVoice() {
    // Steal oldest voice globally.
    let oldest = null;
    let oldestNote = null;
    let oldestIdx = -1;
    for (const [note, arr] of this.activeVoices.entries()) {
      for (let i = 0; i < arr.length; i++) {
        const v = arr[i];
        if (!oldest || v.startedAt < oldest.startedAt) { oldest = v; oldestNote = note; oldestIdx = i; }
      }
    }
    if (oldest) this._stopVoice(oldestNote, oldestIdx, true);
  }

  noteOn(note, velocity, sample, rootNote) {
    if (!this.ctx || !this.master || !sample?.audioBuffer) return false;
    if (this.getVoiceCount() >= this.maxVoices) this._stealVoice();

    const src = this.ctx.createBufferSource();
    src.buffer = sample.audioBuffer;
    const gain = this.ctx.createGain();
    const vel = Math.max(0.01, Math.min(1, velocity / 127));
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vel, now + 0.01);
    src.playbackRate.value = Math.pow(2, (note - rootNote) / 12);
    src.connect(gain).connect(this.master);

    const voice = { src, gain, startedAt: now, note };
    src.onended = () => {
      const arr = this.activeVoices.get(note);
      if (!arr) return;
      const idx = arr.indexOf(voice);
      if (idx >= 0) arr.splice(idx, 1);
      if (arr.length === 0) this.activeVoices.delete(note);
      this._emitVoices();
    };
    src.start(now);

    const arr = this.activeVoices.get(note) || [];
    arr.push(voice);
    this.activeVoices.set(note, arr);
    this._emitVoices();
    return true;
  }

  _stopVoice(note, idx, immediate = false) {
    const arr = this.activeVoices.get(note);
    if (!arr || !arr[idx]) return;
    const v = arr[idx];
    arr.splice(idx, 1);
    if (arr.length === 0) this.activeVoices.delete(note);
    try {
      const now = this.ctx.currentTime;
      v.gain.gain.cancelScheduledValues(now);
      v.gain.gain.setValueAtTime(Math.max(0.0001, v.gain.gain.value), now);
      v.gain.gain.exponentialRampToValueAtTime(0.0001, now + (immediate ? 0.02 : 0.05));
      v.src.stop(now + (immediate ? 0.03 : 0.06));
    } catch {}
    this._emitVoices();
  }

  noteOff(note) {
    const arr = this.activeVoices.get(note);
    if (!arr || arr.length === 0) return;
    // release all voices for this note (safe for retrigger)
    for (let i = arr.length - 1; i >= 0; i--) this._stopVoice(note, i, false);
  }

  allNotesOff() {
    for (const note of Array.from(this.activeVoices.keys())) this.noteOff(note);
  }
}