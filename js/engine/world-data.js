/**
 * @file world-data.js - World data structure
 * Phase 4: Provides get/set API for tile access.
 * Maintains Array-of-Arrays format for backward compatibility with
 * world generator and save system, but provides flat-index helpers.
 */

import { BLOCK_SOLID, BLOCK_LIGHT } from './block-data.js';

/**
 * World data container.
 * tiles[x][y], light[x][y], walls[x][y] format (Array of Arrays).
 */
export class WorldData {
    /**
     * @param {number} w - World width in tiles
     * @param {number} h - World height in tiles
     */
    constructor(w, h) {
        this.w = w;
        this.h = h;
        this.tiles = new Array(w);
        this.light = new Array(w);
        this.walls = new Array(w);

        for (let x = 0; x < w; x++) {
            this.tiles[x] = new Uint8Array(h);
            this.light[x] = new Uint8Array(h);
            this.walls[x] = new Uint8Array(h);
        }
    }

    /**
     * Safe tile getter with bounds check.
     * @param {number} x
     * @param {number} y
     * @returns {number} tile ID, 0 for out of bounds
     */
    getTile(x, y) {
        x = x | 0;
        y = y | 0;
        if (x < 0 || x >= this.w || y < 0 || y >= this.h) return 0;
        return this.tiles[x][y];
    }

    /**
     * Safe tile setter.
     * @param {number} x
     * @param {number} y
     * @param {number} id
     */
    setTile(x, y, id) {
        x = x | 0;
        y = y | 0;
        if (x < 0 || x >= this.w || y < 0 || y >= this.h) return;
        this.tiles[x][y] = id;
    }

    /**
     * Safe light getter.
     * @param {number} x
     * @param {number} y
     * @returns {number} light level, 0 for out of bounds
     */
    getLight(x, y) {
        x = x | 0;
        y = y | 0;
        if (x < 0 || x >= this.w || y < 0 || y >= this.h) return 0;
        return this.light[x][y];
    }

    /**
     * Safe light setter.
     * @param {number} x
     * @param {number} y
     * @param {number} level
     */
    setLight(x, y, level) {
        x = x | 0;
        y = y | 0;
        if (x < 0 || x >= this.w || y < 0 || y >= this.h) return;
        this.light[x][y] = level;
    }

    /**
     * Check if a tile is solid.
     * @param {number} x
     * @param {number} y
     * @returns {boolean}
     */
    isSolid(x, y) {
        const id = this.getTile(x, y);
        return BLOCK_SOLID[id] === 1;
    }

    /**
     * Get wall value.
     * @param {number} x
     * @param {number} y
     * @returns {number}
     */
    getWall(x, y) {
        x = x | 0;
        y = y | 0;
        if (x < 0 || x >= this.w || y < 0 || y >= this.h) return 0;
        return this.walls[x][y];
    }

    /**
     * Convert to flat Uint8Array (for worker transfer).
     * @param {'tiles'|'light'|'walls'} which
     * @returns {Uint8Array}
     */
    toFlat(which) {
        const src = this[which];
        const flat = new Uint8Array(this.w * this.h);
        for (let x = 0; x < this.w; x++) {
            flat.set(src[x], x * this.h);
        }
        return flat;
    }

    /**
     * Import from flat Uint8Array.
     * @param {'tiles'|'light'|'walls'} which
     * @param {Uint8Array} flat
     */
    fromFlat(which, flat) {
        const dst = this[which];
        for (let x = 0; x < this.w; x++) {
            dst[x].set(flat.subarray(x * this.h, (x + 1) * this.h));
        }
    }
}
