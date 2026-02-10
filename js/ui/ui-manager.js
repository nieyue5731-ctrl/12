/**
 * @file ui-manager.js - HUD/hotbar rendering
 */

import { BLOCK } from '../core/constants.js';

// UI element IDs
const UI_IDS = {
    healthFill: 'health-fill',
    healthValue: 'health-value',
    manaFill: 'mana-fill',
    manaValue: 'mana-value',
    hotbar: 'hotbar',
    fps: 'fps',
    loadProgress: 'load-progress',
    loadStatus: 'load-status'
};

export class UIManager {
    constructor(player, textures, uiFlush) {
        this.player = player;
        this.textures = textures;
        this.uiFlush = uiFlush;

        this._healthFill = document.getElementById(UI_IDS.healthFill);
        this._healthValue = document.getElementById(UI_IDS.healthValue);
        this._manaFill = document.getElementById(UI_IDS.manaFill);
        this._manaValue = document.getElementById(UI_IDS.manaValue);
        this._hotbar = document.getElementById(UI_IDS.hotbar);
    }

    updateStats() {
        const p = this.player;
        if (!p) return;

        const hpPct = Math.max(0, Math.min(100, (p.health / p.maxHealth) * 100));
        const manaPct = Math.max(0, Math.min(100, (p.mana / p.maxMana) * 100));

        if (this.uiFlush) {
            this.uiFlush.enqueue('hp', () => {
                if (this._healthFill) this._healthFill.style.width = hpPct + '%';
                if (this._healthValue) this._healthValue.textContent = `${Math.round(p.health)}/${p.maxHealth}`;
            });
            this.uiFlush.enqueue('mana', () => {
                if (this._manaFill) this._manaFill.style.width = manaPct + '%';
                if (this._manaValue) this._manaValue.textContent = `${Math.round(p.mana)}/${p.maxMana}`;
            });
        } else {
            if (this._healthFill) this._healthFill.style.width = hpPct + '%';
            if (this._healthValue) this._healthValue.textContent = `${Math.round(p.health)}/${p.maxHealth}`;
            if (this._manaFill) this._manaFill.style.width = manaPct + '%';
            if (this._manaValue) this._manaValue.textContent = `${Math.round(p.mana)}/${p.maxMana}`;
        }
    }

    buildHotbar() {
        if (!this._hotbar || !this.player) return;
        const inv = this.player.inventory;
        this._hotbar.innerHTML = '';

        for (let i = 0; i < 9; i++) {
            const slot = document.createElement('div');
            const item = inv[i];
            const isEmpty = !item || item.count <= 0 || item.id === '__empty__';

            slot.className = 'slot' + (i === this.player.selectedSlot ? ' active' : '') + (isEmpty ? ' empty' : '');

            // Key number
            const keyEl = document.createElement('span');
            keyEl.className = 'key';
            keyEl.textContent = String(i + 1);
            slot.appendChild(keyEl);

            if (!isEmpty) {
                // Try texture first, then emoji fallback
                const tex = this.textures.get(item.id);
                if (tex) {
                    const c = document.createElement('canvas');
                    c.width = 32;
                    c.height = 32;
                    const ctx = c.getContext('2d', { willReadFrequently: true });
                    ctx.imageSmoothingEnabled = false;
                    ctx.drawImage(tex, 0, 0, 32, 32);
                    slot.appendChild(c);
                }

                if (item.count > 1) {
                    const countEl = document.createElement('span');
                    countEl.className = 'count';
                    countEl.textContent = item.count;
                    slot.appendChild(countEl);
                }
            }

            slot.addEventListener('click', () => {
                this.player.selectedSlot = i;
                this.buildHotbar();
            });

            this._hotbar.appendChild(slot);
        }

        // Dispatch event for other systems to react
        document.dispatchEvent(new CustomEvent('tu:inventoryChanged'));
    }
}

export { UI_IDS };
