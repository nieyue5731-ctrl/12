/**
 * @file input-manager.js - Keyboard and mouse input handling
 */

export class InputManager {
    constructor(game) {
        this.game = game;
        this.keys = {};
        this.mouse = { x: 0, y: 0, down: false, button: 0 };

        this._sprintHoldTimer = 0;
        this._lastLeftAt = 0;
        this._lastRightAt = 0;

        this._bound = false;
    }

    bind() {
        if (this._bound) return;
        this._bound = true;

        window.addEventListener('keydown', (e) => this._onKeyDown(e), { passive: false });
        window.addEventListener('keyup', (e) => this._onKeyUp(e), { passive: true });
        window.addEventListener('mousemove', (e) => this._onMouseMove(e), { passive: true });
        window.addEventListener('mousedown', (e) => this._onMouseDown(e), { passive: false });
        window.addEventListener('mouseup', (e) => this._onMouseUp(e), { passive: true });
        window.addEventListener('contextmenu', (e) => e.preventDefault(), { passive: false });
    }

    reset() {
        this.keys = {};
        this.mouse.down = false;
    }

    _onKeyDown(e) {
        this.keys[e.code] = true;

        // Track sprint hold timing
        const now = performance.now();
        if (e.code === 'KeyA' || e.code === 'ArrowLeft') this._lastLeftAt = now;
        if (e.code === 'KeyD' || e.code === 'ArrowRight') this._lastRightAt = now;
    }

    _onKeyUp(e) {
        this.keys[e.code] = false;
        if (e.code === 'KeyA' || e.code === 'ArrowLeft') this._lastLeftAt = 0;
        if (e.code === 'KeyD' || e.code === 'ArrowRight') this._lastRightAt = 0;
    }

    _onMouseMove(e) {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
    }

    _onMouseDown(e) {
        this.mouse.down = true;
        this.mouse.button = e.button;
    }

    _onMouseUp(e) {
        this.mouse.down = false;
    }

    /**
     * Get current input state for game update.
     * @returns {Object}
     */
    getInput() {
        const k = this.keys;
        const now = performance.now();
        const holdMs = this.game.settings ? (this.game.settings.sprintHoldMs || 180) : 180;

        const left = !!(k['KeyA'] || k['ArrowLeft']);
        const right = !!(k['KeyD'] || k['ArrowRight']);
        const jump = !!(k['KeyW'] || k['ArrowUp'] || k['Space']);

        // Sprint detection: hold direction key for holdMs, or press Shift
        let sprint = !!(k['ShiftLeft'] || k['ShiftRight']);
        if (!sprint && left && this._lastLeftAt > 0 && (now - this._lastLeftAt > holdMs)) sprint = true;
        if (!sprint && right && this._lastRightAt > 0 && (now - this._lastRightAt > holdMs)) sprint = true;

        return { left, right, jump, sprint, mouse: this.mouse };
    }
}
