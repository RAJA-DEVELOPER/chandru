class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.filter = null;
    this.voices = [];
    this.enabled = true;
    this.ready = false;
    this.mood = 0;
  }

  init() {
    if (this.ctx || typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(ctx.destination);

      this.filter = ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 720;
      this.filter.Q.value = 1.4;
      this.filter.connect(this.master);

      this.voices = [];

      this.ready = true;
      this.setMood(0);
      this.setEnabled(this.enabled);
    } catch (err) {
      this.ctx = null;
      this.ready = false;
    }
  }

  start() {
    this.init();
    this.setEnabled(true);
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    if (this.ctx.state === 'suspended' && this.enabled) this.ctx.resume().catch(() => {});
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(this.enabled ? 0.09 : 0, now + 0.7);
  }

  setMood(index) {
    if (!this.ready) return;
    const scales = [
      [110, 164.81, 220, 277.18],
      [98, 146.83, 196, 246.94],
      [123.47, 185, 246.94, 311.13],
      [87.31, 130.81, 174.61, 220],
      [110, 138.59, 164.81, 220],
    ];
    const set = scales[index % scales.length];
    const now = this.ctx.currentTime;
    this.voices.forEach((v, i) => {
      v.osc.frequency.cancelScheduledValues(now);
      v.osc.frequency.setValueAtTime(v.osc.frequency.value, now);
      v.osc.frequency.linearRampToValueAtTime(set[i], now + 2.2);
    });
    this.filter.frequency.cancelScheduledValues(now);
    this.filter.frequency.setValueAtTime(this.filter.frequency.value, now);
    this.filter.frequency.linearRampToValueAtTime(index === 4 ? 1400 : 720, now + 2);
  }

  tone(freq, duration = 0.18, type = 'sine', volume = 0.16, delay = 0) {
    if (!this.ready || !this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(this.master);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  blip(kind = 'tap') {
    const map = {
      tap: [660, 0.09, 'sine', 0.07],
      key: [440, 0.08, 'triangle', 0.08],
      error: [128, 0.28, 'sawtooth', 0.07],
      unlock: [523.25, 0.5, 'sine', 0.13],
      echo: [880, 0.9, 'sine', 0.1],
      launch: [196, 0.7, 'triangle', 0.12],
    };
    const [f, d, type, v] = map[kind] || map.tap;
    this.tone(f, d, type, v);
    if (kind === 'unlock' || kind === 'echo') {
      this.tone(f * 1.5, d * 1.4, 'sine', v * 0.6, 0.08);
      this.tone(f * 2, d * 1.8, 'sine', v * 0.4, 0.16);
    }
    if (kind === 'launch') {
      this.tone(392, 0.5, 'sine', 0.08, 0.06);
      this.tone(784, 0.9, 'sine', 0.06, 0.12);
    }
  }

  chime() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.8, 'sine', 0.06, i * 0.09));
  }
}

export const sound = new SoundEngine();
