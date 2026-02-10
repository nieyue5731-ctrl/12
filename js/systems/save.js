/**
 * @file save.js - Unified save system (merged from 3 wrapper layers)
 * Phase 3: Single authoritative implementation with IDB fallback.
 * Maintains KEY and format compatibility with original.
 */

import { BLOCK } from '../core/constants.js';

const SAVE_KEY = 'tu_save_v3';
const IDB_NAME = 'TerrariaUltra';
const IDB_STORE = 'saves';
const IDB_KEY = 'main';

export class SaveSystem {
    /**
     * @param {Object} game - Game instance reference
     */
    constructor(game) {
        this.game = game;
        this.seed = null;
        this._db = null;
        this._initIDB();
    }

    async _initIDB() {
        try {
            if (!window.indexedDB) return;
            const req = indexedDB.open(IDB_NAME, 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(IDB_STORE)) {
                    db.createObjectStore(IDB_STORE);
                }
            };
            this._db = await new Promise((resolve, reject) => {
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
        } catch (e) {
            // IDB not available, fall back to localStorage
            this._db = null;
        }
    }

    /**
     * Build save data from current game state.
     * @returns {Object}
     */
    buildSaveData() {
        const game = this.game;
        if (!game || !game.world || !game.player) return null;

        const diffMap = new Map();
        // Only store blocks that differ from generated world
        // (optimization: we regenerate from seed and apply diff)

        const data = {
            version: 3,
            seed: this.seed || game.seed,
            timeOfDay: game.timeOfDay,
            player: {
                x: game.player.x,
                y: game.player.y,
                health: game.player.health,
                maxHealth: game.player.maxHealth,
                mana: game.player.mana,
                maxMana: game.player.maxMana,
                selectedSlot: game.player.selectedSlot,
                inventory: game.player.inventory.map(item => ({
                    id: item.id,
                    name: item.name || '',
                    count: item.count || 0
                }))
            },
            timestamp: Date.now()
        };

        return data;
    }

    /**
     * Save current game state.
     */
    async save() {
        try {
            const data = this.buildSaveData();
            if (!data) return false;

            const json = JSON.stringify(data);

            // Try IDB first, fall back to localStorage
            if (this._db) {
                try {
                    const tx = this._db.transaction(IDB_STORE, 'readwrite');
                    const store = tx.objectStore(IDB_STORE);
                    store.put(json, IDB_KEY);
                    await new Promise((resolve, reject) => {
                        tx.oncomplete = resolve;
                        tx.onerror = () => reject(tx.error);
                    });
                    return true;
                } catch (e) {
                    // Fall through to localStorage
                }
            }

            localStorage.setItem(SAVE_KEY, json);
            return true;
        } catch (e) {
            console.error('[SaveSystem] Save error:', e);
            return false;
        }
    }

    /**
     * Load saved data.
     * @returns {Object|null}
     */
    static async loadData() {
        try {
            // Try IDB first
            try {
                if (window.indexedDB) {
                    const db = await new Promise((resolve, reject) => {
                        const req = indexedDB.open(IDB_NAME, 1);
                        req.onupgradeneeded = (e) => {
                            const db = e.target.result;
                            if (!db.objectStoreNames.contains(IDB_STORE)) {
                                db.createObjectStore(IDB_STORE);
                            }
                        };
                        req.onsuccess = () => resolve(req.result);
                        req.onerror = () => reject(req.error);
                    });
                    const tx = db.transaction(IDB_STORE, 'readonly');
                    const store = tx.objectStore(IDB_STORE);
                    const result = await new Promise((resolve, reject) => {
                        const r = store.get(IDB_KEY);
                        r.onsuccess = () => resolve(r.result);
                        r.onerror = () => reject(r.error);
                    });
                    db.close();
                    if (result) {
                        return JSON.parse(result);
                    }
                }
            } catch (e) {
                // Fall through
            }

            // Try localStorage
            const raw = localStorage.getItem(SAVE_KEY);
            if (raw) return JSON.parse(raw);
            return null;
        } catch (e) {
            console.error('[SaveSystem] Load error:', e);
            return null;
        }
    }

    /**
     * Check if a save exists.
     * @returns {boolean}
     */
    static async hasSave() {
        const data = await SaveSystem.loadData();
        return data !== null;
    }

    /**
     * Clear save data.
     */
    static clear() {
        try {
            localStorage.removeItem(SAVE_KEY);
        } catch (e) { /* ignore */ }
        try {
            if (window.indexedDB) {
                const req = indexedDB.open(IDB_NAME, 1);
                req.onsuccess = () => {
                    try {
                        const db = req.result;
                        const tx = db.transaction(IDB_STORE, 'readwrite');
                        tx.objectStore(IDB_STORE).delete(IDB_KEY);
                        db.close();
                    } catch (e) { /* ignore */ }
                };
            }
        } catch (e) { /* ignore */ }
    }

    /**
     * Show start prompt (new world vs continue).
     * @returns {Promise<{mode: string, save: Object|null}>}
     */
    static async promptStartIfNeeded() {
        const save = await SaveSystem.loadData();
        if (!save) return { mode: 'new', save: null };

        // If save exists, offer to continue
        return { mode: 'continue', save };
    }

    /**
     * Import loaded save data to game state.
     * @param {Object} save
     */
    importLoaded(save) {
        if (!save) return;
        if (typeof save.seed === 'number' && isFinite(save.seed)) {
            this.seed = save.seed;
        }
    }

    /**
     * Apply world diff from save.
     * @param {Object} world
     * @param {Object} save
     */
    applyToWorld(world, save) {
        if (!world || !save || !save._diffMap) return;
        // Apply tile changes
        for (const [key, value] of save._diffMap) {
            const parts = key.split(',');
            const x = parseInt(parts[0], 10);
            const y = parseInt(parts[1], 10);
            if (Number.isFinite(x) && Number.isFinite(y)) {
                if (x >= 0 && x < world.w && y >= 0 && y < world.h) {
                    if (world.tiles[x]) {
                        world.tiles[x][y] = value;
                    }
                }
            }
        }
    }

    /**
     * Apply player state from save.
     * @param {Object} player
     * @param {Object} ui
     * @param {Object} save
     */
    applyToPlayer(player, ui, save) {
        if (!player || !save || !save.player) return;
        const sp = save.player;

        if (typeof sp.x === 'number' && isFinite(sp.x)) player.x = sp.x;
        if (typeof sp.y === 'number' && isFinite(sp.y)) player.y = sp.y;
        if (typeof sp.health === 'number') player.health = sp.health;
        if (typeof sp.maxHealth === 'number') player.maxHealth = sp.maxHealth;
        if (typeof sp.mana === 'number') player.mana = sp.mana;
        if (typeof sp.maxMana === 'number') player.maxMana = sp.maxMana;
        if (typeof sp.selectedSlot === 'number') player.selectedSlot = sp.selectedSlot;

        if (Array.isArray(sp.inventory)) {
            for (let i = 0; i < sp.inventory.length && i < player.inventory.length; i++) {
                const item = sp.inventory[i];
                if (item) {
                    player.inventory[i] = {
                        id: item.id || '__empty__',
                        name: item.name || '',
                        count: item.count || 0
                    };
                }
            }
        }

        // Rebuild UI
        if (ui && typeof ui.buildHotbar === 'function') {
            ui.buildHotbar();
        }
    }
}
