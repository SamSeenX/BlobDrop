import { storage } from '../core/storage.js';
import { hapticManager } from './haptics.js';

class AudioManager {
  constructor() {
    this.soundEnabled = storage.getSoundEnabled();
    this.audioCtx = null;
    this.lastBounceTime = 0;
  }

  initAudio() {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass({ latencyHint: 'interactive' });
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    storage.setSoundEnabled(this.soundEnabled);
    return this.soundEnabled;
  }

  play(type, arg) {
    if (type !== 'bounce') hapticManager.trigger(type);
    if (!this.soundEnabled) return;
    this.initAudio();
    if (!this.audioCtx) return;

    const now = this.audioCtx.currentTime;

    if (type === 'bounce') {
      const closingSpeed = typeof arg === 'object' ? (arg.speed || 2) : (typeof arg === 'number' ? arg : 2);
      const tierSum = typeof arg === 'object' ? (arg.tierSum || 0) : 0;
      if (now - this.lastBounceTime < 0.045) return;
      this.lastBounceTime = now;

      const f0 = Math.max(90, Math.round(520 - tierSum * 21.5));
      const f1 = f0 * 2.15;
      const massBoost = 1 + (tierSum / 24) * 0.35;
      const vol = Math.min(0.26, Math.max(0.045, closingSpeed * 0.018 * massBoost));
      const dur = Math.min(0.048, Math.max(0.022, 0.022 + tierSum * 0.0011));

      // Primary wood/ceramic body resonance
      const osc1 = this.audioCtx.createOscillator();
      const gain1 = this.audioCtx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(f0, now);
      osc1.connect(gain1);
      gain1.connect(this.audioCtx.destination);
      gain1.gain.setValueAtTime(vol * 0.75, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc1.start(now);
      osc1.stop(now + dur);

      // Inharmonic ceramic surface snap (fast 11ms decay)
      const osc2 = this.audioCtx.createOscillator();
      const gain2 = this.audioCtx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(f1, now);
      osc2.connect(gain2);
      gain2.connect(this.audioCtx.destination);
      gain2.gain.setValueAtTime(vol * 0.35, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.011);
      osc2.start(now);
      osc2.stop(now + 0.011);
      return;
    }

    if (type === 'milestone' || type === 'victory') {
      const notes = type === 'victory'
        ? [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]
        : [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, idx) => {
        const o = this.audioCtx.createOscillator();
        const g = this.audioCtx.createGain();
        o.type = type === 'victory' ? 'sine' : 'triangle';
        o.connect(g);
        g.connect(this.audioCtx.destination);

        const start = now + idx * 0.085;
        const dur = idx === notes.length - 1 ? 0.95 : 0.22;
        o.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.24, start);
        g.gain.exponentialRampToValueAtTime(0.001, start + dur);
        o.start(start);
        o.stop(start + dur);
      });
      return;
    }

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    if (type === 'drop') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'merge') {
      const elapsed = now - (this.lastMergeAt || 0);
      this.comboStep = elapsed < 0.75 ? Math.min(8, (this.comboStep || 1) + 1) : 1;
      this.lastMergeAt = now;
      const pitch = Math.pow(1.09, this.comboStep - 1);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(1350 * pitch, now + 0.025);
      osc.frequency.exponentialRampToValueAtTime(380 * pitch, now + 0.075);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.start(now);
      osc.stop(now + 0.075);
    } else if (type === 'shake') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.24);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (type === 'gameover') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(50, now + 0.7);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.linearRampToValueAtTime(0.01, now + 0.7);
      osc.start(now);
      osc.stop(now + 0.7);
    }
  }
}

export const audioManager = new AudioManager();
