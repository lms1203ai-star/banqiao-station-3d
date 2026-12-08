export class StationSoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.lastPlayedMap = new Map();
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
  }

  _ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _canPlay(key, cooldownMs = 18000) {
    const now = performance.now();
    const prev = this.lastPlayedMap.get(key) || 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayedMap.set(key, now);
    return true;
  }

  playTHSRChime(trainId) {
    if (!this._canPlay(`thsr-${trainId}`)) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const notes = [
      { freq: 659.25, start: 0.0, dur: 0.28 },
      { freq: 523.25, start: 0.24, dur: 0.45 }
    ];

    notes.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);

      gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.02);
    });
  }

  playTRAChime(trainId) {
    if (!this._canPlay(`tra-${trainId}`)) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const freqs = [587.33, 783.99, 987.77];
    freqs.forEach((freq, idx) => {
      const t0 = idx * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + t0);

      gain.gain.setValueAtTime(0.0001, ctx.currentTime + t0);
      gain.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + t0);
      osc.stop(ctx.currentTime + t0 + 0.24);
    });
  }

  updateFromTrains(trains) {
    if (!this.enabled) return;
    for (const t of trains) {
      if (t.state === 'APPROACHING' && t.trackProgress >= 0.35) {
        if (t.operator === 'THSR') {
          this.playTHSRChime(t.id);
        } else {
          this.playTRAChime(t.id);
        }
      }
    }
  }
}
