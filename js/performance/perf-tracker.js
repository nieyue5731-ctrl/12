/**
 * @file perf-tracker.js - Unified performance monitoring
 * Phase 1 fix: Avoids Math.max(...array) stack overflow for large frame arrays.
 * Consolidates PERF_MONITOR, PerfMonitor, and Game/QualityManager metrics.
 */

/**
 * Performance tracker with safe max computation.
 */
export class PerfTracker {
    constructor(windowSize = 120) {
        this._windowSize = windowSize;
        this._frameTimes = new Float64Array(windowSize);
        this._head = 0;
        this._count = 0;
        this._lastFrameTime = 0;
    }

    /**
     * Record a frame timestamp.
     * @param {number} now - performance.now() value
     */
    frame(now) {
        if (this._lastFrameTime > 0) {
            const dt = now - this._lastFrameTime;
            this._frameTimes[this._head] = dt;
            this._head = (this._head + 1) % this._windowSize;
            if (this._count < this._windowSize) this._count++;
        }
        this._lastFrameTime = now;
    }

    /**
     * Get average FPS over the window.
     * @returns {number}
     */
    getAverageFPS() {
        if (this._count === 0) return 60;
        let sum = 0;
        for (let i = 0; i < this._count; i++) {
            sum += this._frameTimes[i];
        }
        const avgMs = sum / this._count;
        return avgMs > 0 ? Math.round(1000 / avgMs) : 60;
    }

    /**
     * Get max frame time (safe, no stack overflow).
     * Phase 1 fix: iterative loop instead of Math.max(...array).
     * @returns {number}
     */
    getMaxFrameTime() {
        if (this._count === 0) return 16.67;
        let max = 0;
        for (let i = 0; i < this._count; i++) {
            if (this._frameTimes[i] > max) max = this._frameTimes[i];
        }
        return max;
    }

    /**
     * Get min frame time (safe).
     * @returns {number}
     */
    getMinFrameTime() {
        if (this._count === 0) return 16.67;
        let min = Infinity;
        for (let i = 0; i < this._count; i++) {
            if (this._frameTimes[i] < min) min = this._frameTimes[i];
        }
        return min;
    }

    /**
     * Get average frame time in ms.
     * @returns {number}
     */
    getAverageFrameTime() {
        if (this._count === 0) return 16.67;
        let sum = 0;
        for (let i = 0; i < this._count; i++) {
            sum += this._frameTimes[i];
        }
        return sum / this._count;
    }

    /**
     * Get performance level based on current FPS.
     * @returns {'high'|'medium'|'low'}
     */
    getLevel() {
        const fps = this.getAverageFPS();
        if (fps >= 50) return 'high';
        if (fps >= 30) return 'medium';
        return 'low';
    }

    reset() {
        this._head = 0;
        this._count = 0;
        this._lastFrameTime = 0;
    }
}

/** Singleton perf tracker. */
export const perfTracker = new PerfTracker();
