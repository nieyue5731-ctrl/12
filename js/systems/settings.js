/**
 * @file settings.js - Game settings with localStorage persistence
 */

export class GameSettings {
    static KEY = 'tu_settings_v3';

    static defaults() {
        return {
            dprCap: 2,
            postFxMode: 1,
            joystickSize: 140,
            joystickDeadzone: 0.12,
            joystickCurve: 1.6,
            buttonSize: 70,
            sfxVolume: 0.45,
            autosaveMs: 30000,
            cameraSmooth: 0.09,
            lookAhead: 0.7,
            placeIntervalMs: 80,
            aimAssist: true,
            vibration: true,
            showFps: false,
            autoQuality: true,
            particles: true,
            ambient: true,
            bgMountains: true,
            minimap: true,
            reducedMotion: false
        };
    }

    static sanitize(s) {
        const d = GameSettings.defaults();
        if (!s || typeof s !== 'object') return d;

        const num = (v, min, max, fallback) => {
            const n = Number(v);
            if (Number.isNaN(n) || !Number.isFinite(n)) return fallback;
            return Math.max(min, Math.min(max, n));
        };

        s.dprCap = num(s.dprCap, 1, 2, d.dprCap);
        s.postFxMode = num(s.postFxMode, 0, 2, d.postFxMode);
        s.joystickSize = num(s.joystickSize, 110, 200, d.joystickSize);
        s.joystickDeadzone = num(s.joystickDeadzone, 0, 0.35, d.joystickDeadzone);
        s.joystickCurve = num(s.joystickCurve, 1, 4, d.joystickCurve);
        s.buttonSize = num(s.buttonSize, 52, 100, d.buttonSize);
        s.sfxVolume = num(s.sfxVolume, 0, 1, d.sfxVolume);
        s.autosaveMs = num(s.autosaveMs, 10000, 120000, d.autosaveMs);
        s.cameraSmooth = num(s.cameraSmooth, 0.03, 0.18, d.cameraSmooth);
        s.lookAhead = num(s.lookAhead, 0, 1.5, d.lookAhead);
        s.placeIntervalMs = num(s.placeIntervalMs, 40, 200, d.placeIntervalMs);

        s.aimAssist = !!s.aimAssist;
        s.vibration = !!s.vibration;
        s.showFps = !!s.showFps;
        s.autoQuality = (s.autoQuality === undefined) ? d.autoQuality : !!s.autoQuality;
        s.particles = !!s.particles;
        s.ambient = !!s.ambient;
        s.bgMountains = (s.bgMountains === undefined) ? d.bgMountains : !!s.bgMountains;
        s.minimap = !!s.minimap;
        s.reducedMotion = !!s.reducedMotion;
        return s;
    }

    static load() {
        try {
            const raw = localStorage.getItem(GameSettings.KEY);
            if (!raw) return GameSettings.defaults();
            if (raw.length > 100 * 1024) return GameSettings.defaults();
            const parsed = JSON.parse(raw);
            return GameSettings.sanitize(parsed);
        } catch (e) {
            console.error('[GameSettings] Load error:', e);
            return GameSettings.defaults();
        }
    }

    static save(settings) {
        try {
            const sanitized = GameSettings.sanitize(settings);
            const serialized = JSON.stringify(sanitized);
            if (serialized.length > 100 * 1024) return false;
            localStorage.setItem(GameSettings.KEY, serialized);
            return true;
        } catch (e) {
            console.error('[GameSettings] Save error:', e);
            return false;
        }
    }

    static applyToDocument(settings) {
        const s = GameSettings.sanitize(settings);
        const root = document.documentElement;

        const safeCSS = (value, unit = 'px') => {
            const num = Number(value);
            if (Number.isNaN(num) || !Number.isFinite(num)) return null;
            const clamped = Math.max(0, Math.min(10000, num));
            return `${clamped}${unit}`;
        };

        const joySize = safeCSS(s.joystickSize);
        if (joySize) root.style.setProperty('--joy-size', joySize);

        const btnSize = safeCSS(s.buttonSize);
        if (btnSize) root.style.setProperty('--btn-size', btnSize);

        root.classList.toggle('reduced-motion', !!s.reducedMotion);

        const minimap = document.getElementById('minimap');
        if (minimap) minimap.style.display = s.minimap ? '' : 'none';

        const ambient = document.getElementById('ambient-particles');
        if (ambient) ambient.style.display = s.ambient ? '' : 'none';

        const fpsEl = document.getElementById('fps');
        if (fpsEl) fpsEl.style.display = s.showFps ? '' : 'none';

        window.GAME_SETTINGS = s;
        return s;
    }
}
