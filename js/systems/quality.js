/**
 * @file quality.js - Adaptive quality manager
 * Adjusts DPR, particle limits, lighting frequency based on FPS.
 */

import { perfTracker } from '../performance/perf-tracker.js';

export class QualityManager {
    constructor(game) {
        this.game = game;
        this._lastCheck = 0;
        this._checkIntervalMs = 3000;
        this._level = 'high';
        this._consecutiveLow = 0;
        this._consecutiveHigh = 0;
    }

    get level() { return this._level; }

    onSettingsChanged() {
        // Re-evaluate quality when settings change
        this._lastCheck = 0;
    }

    onVisibilityChange(hidden) {
        if (!hidden) {
            this._lastCheck = 0;
        }
    }

    /**
     * Tick quality check - called each frame.
     * @param {number} now - performance.now()
     */
    tick(now) {
        if (!this.game.settings || !this.game.settings.autoQuality) return;
        if (now - this._lastCheck < this._checkIntervalMs) return;
        this._lastCheck = now;

        const fps = perfTracker.getAverageFPS();
        const level = fps >= 50 ? 'high' : fps >= 30 ? 'medium' : 'low';

        if (level === 'low') {
            this._consecutiveLow++;
            this._consecutiveHigh = 0;
        } else if (level === 'high') {
            this._consecutiveHigh++;
            this._consecutiveLow = 0;
        } else {
            this._consecutiveLow = 0;
            this._consecutiveHigh = 0;
        }

        // Only downgrade after consecutive low readings (avoid flicker)
        if (this._consecutiveLow >= 2 && this._level !== 'low') {
            this._level = 'low';
            this._applyLevel();
        } else if (this._consecutiveHigh >= 3 && this._level !== 'high') {
            this._level = 'high';
            this._applyLevel();
        }
    }

    _applyLevel() {
        const game = this.game;
        const settings = game.settings || {};

        if (this._level === 'low') {
            // Reduce quality
            if (game.renderer) {
                game.renderer.lowPower = true;
                game.renderer.setResolutionScale(0.75);
            }
            settings.__dprCapEffective = 1;
            settings.__bgMountainsEffective = false;
            game._lightIntervalMs = 100;
            document.documentElement.classList.add('low-perf');
        } else if (this._level === 'medium') {
            if (game.renderer) {
                game.renderer.lowPower = false;
                game.renderer.setResolutionScale(0.85);
            }
            settings.__dprCapEffective = settings.dprCap || 2;
            settings.__bgMountainsEffective = settings.bgMountains;
            game._lightIntervalMs = 50;
            document.documentElement.classList.remove('low-perf');
        } else {
            if (game.renderer) {
                game.renderer.lowPower = false;
                game.renderer.setResolutionScale(1);
            }
            settings.__dprCapEffective = settings.dprCap || 2;
            settings.__bgMountainsEffective = settings.bgMountains;
            game._lightIntervalMs = 0;
            document.documentElement.classList.remove('low-perf');
        }
    }
}
