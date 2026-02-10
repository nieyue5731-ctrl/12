/**
 * @file audio.js - Audio manager with Web Audio API
 */

export class AudioManager {
    constructor(settings) {
        this.settings = settings;
        this.ctx = null;
        this._noiseBuf = null;
        this._armed = false;
    }

    arm() {
        if (this._armed) return;
        this._armed = true;
        const armNow = () => {
            if (!this.ctx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return;
                this.ctx = new AC();
                this._noiseBuf = this._makeNoiseBuffer();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
        };
        window.addEventListener('pointerdown', armNow, { once: true, passive: true });
        window.addEventListener('touchstart', armNow, { once: true, passive: true });
        window.addEventListener('keydown', armNow, { once: true, passive: true });
    }

    setVolume(v01) {
        this.settings.sfxVolume = Math.max(0, Math.min(1, v01));
    }

    _makeNoiseBuffer() {
        if (!this.ctx) return null;
        const sr = this.ctx.sampleRate;
        const len = Math.floor(sr * 0.12);
        const b = this.ctx.createBuffer(1, len, sr);
        const d = b.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
        return b;
    }

    _gain(v) {
        if (!this.ctx) return null;
        const g = this.ctx.createGain();
        g.gain.value = v;
        return g;
    }

    beep(freq = 440, dur = 0.06, type = 'sine', vol = 1) {
        if (!this.ctx) return;
        const v = (this.settings.sfxVolume || 0) * vol;
        if (v <= 0.0001) return;

        const o = this.ctx.createOscillator();
        o.type = type;
        o.frequency.value = freq;

        const g = this._gain(0);
        const now = this.ctx.currentTime;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(v, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + dur + 0.02);
    }

    noise(dur = 0.08, vol = 1) {
        if (!this.ctx || !this._noiseBuf) return;
        const v = (this.settings.sfxVolume || 0) * vol;
        if (v <= 0.0001) return;

        const src = this.ctx.createBufferSource();
        src.buffer = this._noiseBuf;

        const g = this._gain(0);
        const now = this.ctx.currentTime;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(v, now + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        src.connect(g);
        g.connect(this.ctx.destination);
        src.start(now);
        src.stop(now + dur + 0.02);
    }

    play(kind) {
        try {
            switch (kind) {
                case 'mine':
                    this.noise(0.06, 0.5);
                    this.beep(180 + Math.random() * 60, 0.04, 'triangle', 0.25);
                    break;
                case 'place':
                    this.beep(600, 0.05, 'sine', 0.35);
                    break;
                case 'pickup':
                    this.beep(880, 0.05, 'sine', 0.2);
                    this.beep(1100, 0.04, 'sine', 0.15);
                    break;
                case 'ui':
                    this.beep(500, 0.03, 'sine', 0.15);
                    break;
                case 'error':
                    this.beep(200, 0.08, 'sawtooth', 0.2);
                    break;
                default:
                    break;
            }
        } catch (e) {
            // Audio errors should not crash the game
        }
    }
}
