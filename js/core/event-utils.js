/**
 * @file event-utils.js - Unified event management with lifecycle cleanup
 * Replaces EventManager class and provides EventBus for cross-system communication.
 */

// ═══════════════════════════════════════════════════════════════
//                   EventManager (DOM lifecycle)
// ═══════════════════════════════════════════════════════════════

/**
 * Tracks DOM event listeners for clean teardown.
 */
export class EventManager {
    constructor() {
        /** @type {Array<{target: EventTarget, event: string, handler: Function, options: any}>} */
        this.listeners = [];
        this._destroyed = false;
    }

    /**
     * Add a tracked event listener.
     * @param {EventTarget} target
     * @param {string} event
     * @param {Function} handler
     * @param {*} [options]
     */
    add(target, event, handler, options) {
        if (this._destroyed) return;
        target.addEventListener(event, handler, options);
        this.listeners.push({ target, event, handler, options });
    }

    /** Remove all tracked listeners. */
    removeAll() {
        for (const { target, event, handler } of this.listeners) {
            try { target.removeEventListener(event, handler); } catch (e) { /* ignore */ }
        }
        this.listeners = [];
    }

    /** Destroy this manager. */
    destroy() {
        this.removeAll();
        this._destroyed = true;
    }
}

// ═══════════════════════════════════════════════════════════════
//                   EventBus (cross-system)
// ═══════════════════════════════════════════════════════════════

/** Centralized event names (avoid string typos). */
export const GameEvents = Object.freeze({
    TILE_CHANGED: 'tile:changed',
    LIGHT_UPDATED: 'light:updated',
    PLAYER_MOVED: 'player:moved',
    WEATHER_CHANGED: 'weather:changed',
    WORLD_LOADED: 'world:loaded',
    WORKER_ERROR: 'worker:error',
    RENDER_FRAME: 'render:frame',
    INVENTORY_CHANGED: 'inventory:changed',
    GAME_PAUSED: 'game:paused',
    GAME_RESUMED: 'game:resumed',
    SAVE_COMPLETE: 'save:complete',
    QUALITY_CHANGED: 'quality:changed'
});

/**
 * Simple pub/sub event bus.
 */
export class EventBus {
    constructor() {
        /** @type {Map<string, Set<Function>>} */
        this._handlers = new Map();
    }

    /**
     * Subscribe to an event.
     * @param {string} event
     * @param {Function} handler
     * @returns {Function} unsubscribe function
     */
    on(event, handler) {
        if (!this._handlers.has(event)) {
            this._handlers.set(event, new Set());
        }
        this._handlers.get(event).add(handler);
        return () => this.off(event, handler);
    }

    /**
     * Unsubscribe from an event.
     * @param {string} event
     * @param {Function} handler
     */
    off(event, handler) {
        const set = this._handlers.get(event);
        if (set) set.delete(handler);
    }

    /**
     * Emit an event.
     * @param {string} event
     * @param {*} [data]
     */
    emit(event, data) {
        const set = this._handlers.get(event);
        if (!set) return;
        for (const handler of set) {
            try {
                handler(data);
            } catch (e) {
                console.error(`[EventBus] Error in handler for "${event}":`, e);
            }
        }
    }

    /** Remove all handlers. */
    clear() {
        this._handlers.clear();
    }
}

/** Singleton event bus for the game. */
export const gameEventBus = new EventBus();
