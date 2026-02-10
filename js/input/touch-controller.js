/**
 * @file touch-controller.js - Mobile touch input (final merged version)
 * Phase 3: Merged all monkey-patches into single canonical implementation.
 */

import { CONFIG } from '../core/constants.js';

export class TouchController {
    constructor(game) {
        this.game = game;
        this.active = false;
        this._joyId = null;
        this._joyOrigin = { x: 0, y: 0 };
        this._joyVec = { x: 0, y: 0 };
        this._btnStates = { jump: false, mine: false, place: false };

        // Cached DOM elements
        this._thumb = document.getElementById('joystick-thumb');
        this._crosshair = document.getElementById('crosshair');

        // Touch state (zero-alloc reuse)
        this._input = {
            left: false, right: false, jump: false, sprint: false,
            mouse: { x: 0, y: 0, down: false, button: 0 }
        };
        this._aimX = 0;
        this._aimY = 0;

        this._bindEvents();
    }

    _bindEvents() {
        const joystick = document.getElementById('joystick');
        if (joystick) {
            joystick.addEventListener('touchstart', (e) => this._joyStart(e), { passive: false });
            joystick.addEventListener('touchmove', (e) => this._joyMove(e), { passive: false });
            joystick.addEventListener('touchend', (e) => this._joyEnd(e), { passive: true });
            joystick.addEventListener('touchcancel', (e) => this._joyEnd(e), { passive: true });
        }

        const btnJump = document.getElementById('btn-jump');
        const btnMine = document.getElementById('btn-mine');
        const btnPlace = document.getElementById('btn-place');

        if (btnJump) this._bindBtn(btnJump, 'jump');
        if (btnMine) this._bindBtn(btnMine, 'mine');
        if (btnPlace) this._bindBtn(btnPlace, 'place');

        // Aim tap on canvas
        const canvas = document.getElementById('game');
        if (canvas) {
            canvas.addEventListener('touchstart', (e) => this._aimStart(e), { passive: false });
            canvas.addEventListener('touchmove', (e) => this._aimMove(e), { passive: true });
            canvas.addEventListener('touchend', () => this._aimEnd(), { passive: true });
        }
    }

    _bindBtn(el, name) {
        el.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this._btnStates[name] = true;
        }, { passive: false });
        el.addEventListener('touchend', () => { this._btnStates[name] = false; }, { passive: true });
        el.addEventListener('touchcancel', () => { this._btnStates[name] = false; }, { passive: true });
    }

    _joyStart(e) {
        e.preventDefault();
        const touch = e.changedTouches[0];
        if (!touch) return;
        this._joyId = touch.identifier;
        const rect = e.currentTarget.getBoundingClientRect();
        this._joyOrigin.x = rect.left + rect.width / 2;
        this._joyOrigin.y = rect.top + rect.height / 2;
        this.active = true;
    }

    _joyMove(e) {
        e.preventDefault();
        for (const touch of e.changedTouches) {
            if (touch.identifier === this._joyId) {
                const dx = touch.clientX - this._joyOrigin.x;
                const dy = touch.clientY - this._joyOrigin.y;
                const settings = this.game.settings || {};
                const size = (settings.joystickSize || 140) / 2;
                const deadzone = settings.joystickDeadzone || 0.12;
                const curve = settings.joystickCurve || 1.6;

                const dist = Math.sqrt(dx * dx + dy * dy);
                const maxDist = size * 0.85;
                const norm = Math.min(1, dist / maxDist);

                if (norm < deadzone) {
                    this._joyVec.x = 0;
                    this._joyVec.y = 0;
                } else {
                    const mapped = Math.pow((norm - deadzone) / (1 - deadzone), curve);
                    this._joyVec.x = (dx / dist) * mapped;
                    this._joyVec.y = (dy / dist) * mapped;
                }

                // Visual thumb position
                if (this._thumb) {
                    const clampDist = Math.min(dist, maxDist);
                    const tx = (dx / (dist || 1)) * clampDist;
                    const ty = (dy / (dist || 1)) * clampDist;
                    this._thumb.style.transform = `translate(${tx}px, ${ty}px)`;
                }
                break;
            }
        }
    }

    _joyEnd(e) {
        for (const touch of e.changedTouches) {
            if (touch.identifier === this._joyId) {
                this._joyId = null;
                this._joyVec.x = 0;
                this._joyVec.y = 0;
                if (this._thumb) this._thumb.style.transform = '';
                break;
            }
        }
    }

    _aimStart(e) {
        const touch = e.touches[0];
        if (touch) {
            this._aimX = touch.clientX;
            this._aimY = touch.clientY;
            this._input.mouse.down = true;
            this._input.mouse.button = 0;
        }
    }

    _aimMove(e) {
        const touch = e.touches[0];
        if (touch) {
            this._aimX = touch.clientX;
            this._aimY = touch.clientY;
        }
    }

    _aimEnd() {
        this._input.mouse.down = false;
    }

    /**
     * Get current input state (zero-alloc reuse).
     * @returns {Object}
     */
    getInput() {
        const sprintThreshold = 0.75;
        const jx = this._joyVec.x;

        this._input.left = jx < -0.15;
        this._input.right = jx > 0.15;
        this._input.jump = this._btnStates.jump || this._joyVec.y < -0.5;
        this._input.sprint = Math.abs(jx) > sprintThreshold;

        // Mining/placing from buttons
        if (this._btnStates.mine) {
            this._input.mouse.down = true;
            this._input.mouse.button = 0;
        } else if (this._btnStates.place) {
            this._input.mouse.down = true;
            this._input.mouse.button = 2;
        }

        this._input.mouse.x = this._aimX;
        this._input.mouse.y = this._aimY;

        // Update crosshair
        if (this._crosshair) {
            this._crosshair.style.left = this._aimX + 'px';
            this._crosshair.style.top = this._aimY + 'px';
        }

        return this._input;
    }
}
