/**
 * @file memory-manager.js - Memory cleanup on high watermark / visibility change
 * Phase 6 improvement: triggers on visibilitychange instead of fixed 30s interval.
 */

import { ObjectPool, VecPool, ArrayPool } from './object-pool.js';

export const MemoryManager = {
    _lastCleanup: 0,
    _cleanupInterval: 30000,
    _cleanupCount: 0,
    _maxCleanups: 10000,

    /**
     * Called each frame. Performs cleanup if interval elapsed.
     * @param {number} now - performance.now()
     */
    tick(now) {
        if (!Number.isFinite(now)) return;
        if (this._cleanupCount >= this._maxCleanups) return;

        if (now - this._lastCleanup > this._cleanupInterval) {
            this._lastCleanup = now;
            this._cleanupCount++;
            this.cleanup();
        }
    },

    /**
     * Perform a cleanup pass, trimming pools above high watermark.
     */
    cleanup() {
        try {
            // Trim ObjectPool entries above 100
            if (ObjectPool._pools) {
                ObjectPool._pools.forEach((pool, type) => {
                    if (Array.isArray(pool) && pool.length > 100) {
                        pool.length = 100;
                    }
                });
            }

            // Trim VecPool
            if (VecPool._pool && VecPool._pool.length > 100) {
                VecPool._pool.length = 100;
            }

            // Trim ArrayPool
            if (ArrayPool._pools) {
                ArrayPool._pools.forEach((pool) => {
                    if (Array.isArray(pool) && pool.length > 25) {
                        pool.length = 25;
                    }
                });
            }
        } catch (e) {
            // Non-critical: cleanup failure shouldn't crash the game
        }
    },

    /**
     * Handle visibility change - aggressive cleanup when hidden.
     * @param {boolean} hidden
     */
    onVisibilityChange(hidden) {
        if (hidden) {
            this.cleanup();
        }
    }
};
