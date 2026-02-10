/**
 * @file utils.js - Unified utility functions (deduplicated)
 * Single authoritative implementations of clamp, lerp, safeGet, etc.
 * Replaces 3-5 duplicated versions across the original codebase.
 */

// ═══════════════════════════════════════════════════════════════
//                      Math Utilities
// ═══════════════════════════════════════════════════════════════

/**
 * Clamp a number between min and max.
 * @param {number} val
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(val, min, max) {
    if (typeof val !== 'number' || isNaN(val)) return min;
    return val < min ? min : val > max ? max : val;
}

/**
 * Clamp an integer value.
 * @param {number} val
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clampInt(val, min, max) {
    if (!Number.isInteger(val)) return min;
    return val < min ? min : val > max ? max : val;
}

/**
 * Linear interpolation between a and b by t.
 * @param {number} a
 * @param {number} b
 * @param {number} t - 0..1
 * @returns {number}
 */
export function lerp(a, b, t) {
    return a + (b - a) * t;
}

/**
 * Floor division, safe for 0 divisor.
 * @param {number} n
 * @param {number} d
 * @returns {number}
 */
export function divFloor(n, d) {
    return d === 0 ? 0 : Math.floor(n / d);
}

/**
 * Convert 2D (x, y) to flat index.
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @returns {number}
 */
export function toIndex(x, y, width) {
    return y * width + x;
}

/**
 * Convert to chunk coordinate.
 * @param {number} coord
 * @param {number} chunkSize
 * @returns {number}
 */
export function toChunkCoord(coord, chunkSize) {
    return coord < 0 ? Math.floor(coord / chunkSize) : (coord / chunkSize) | 0;
}

/**
 * Safe integer conversion.
 * @param {*} val
 * @returns {number}
 */
export function toInt32(val) {
    const n = Number(val);
    return Number.isFinite(n) ? n | 0 : 0;
}

// ═══════════════════════════════════════════════════════════════
//                     Safe Access Utilities
// ═══════════════════════════════════════════════════════════════

/**
 * Safe array access with bounds check.
 * @param {Array} arr
 * @param {number} index
 * @param {*} defaultValue
 * @returns {*}
 */
export function safeGet(arr, index, defaultValue) {
    if (!arr || !Array.isArray(arr)) return defaultValue;
    if (!Number.isInteger(index) || index < 0 || index >= arr.length) return defaultValue;
    return arr[index];
}

/**
 * Safe 2D array access.
 * @param {Array<Array>} arr
 * @param {number} x
 * @param {number} y
 * @param {*} defaultValue
 * @returns {*}
 */
export function safeGet2D(arr, x, y, defaultValue) {
    if (!arr || !Array.isArray(arr)) return defaultValue;
    const col = arr[x];
    if (!col || !Array.isArray(col)) return defaultValue;
    if (!Number.isInteger(y) || y < 0 || y >= col.length) return defaultValue;
    return col[y];
}

/**
 * Safe property access.
 * @param {Object} obj
 * @param {string} prop
 * @param {*} defaultValue
 * @returns {*}
 */
export function safeGetProp(obj, prop, defaultValue) {
    if (!obj || typeof obj !== 'object') return defaultValue;
    return obj[prop] !== undefined ? obj[prop] : defaultValue;
}

/**
 * Safe JSON parse.
 * @param {string} str
 * @param {*} defaultValue
 * @returns {*}
 */
export function safeJSONParse(str, defaultValue) {
    try {
        return JSON.parse(str);
    } catch (e) {
        return defaultValue;
    }
}

// ═══════════════════════════════════════════════════════════════
//                     Input / String Utilities
// ═══════════════════════════════════════════════════════════════

/**
 * Sanitize string for HTML display.
 * @param {string} str
 * @returns {string}
 */
export function sanitizeString(str) {
    if (typeof str !== 'string' || str.length > 10000) return '';
    return str.replace(/[<>&"']/g, c => ({
        '<': '&lt;', '>': '&gt;', '&': '&amp;',
        '"': '&quot;', "'": '&#39;'
    })[c]);
}

/**
 * Sanitize a number with default fallback.
 * @param {*} num
 * @param {number} defaultVal
 * @returns {number}
 */
export function sanitizeNumber(num, defaultVal = 0) {
    if (typeof num !== 'number' || !isFinite(num)) return defaultVal;
    return num;
}

// ═══════════════════════════════════════════════════════════════
//                     DOM Utilities
// ═══════════════════════════════════════════════════════════════

/** @type {Map<string, HTMLElement>} */
const _domCache = new Map();

/**
 * Get DOM element by ID with cache.
 * @param {string} id
 * @returns {HTMLElement|null}
 */
export function byId(id) {
    let el = _domCache.get(id);
    if (el && el.isConnected) return el;
    el = document.getElementById(id);
    if (el) _domCache.set(id, el);
    return el;
}

/**
 * Reset all game input state (on overlay open etc).
 * @param {Object} game
 */
export function resetGameInput(game) {
    if (!game) return;
    const inp = game.services && game.services.input;
    if (inp && typeof inp.reset === 'function') {
        inp.reset();
    }
    // Also clear legacy direct input
    if (game.input) {
        game.input.left = false;
        game.input.right = false;
        game.input.jump = false;
        game.input.sprint = false;
    }
}

// ═══════════════════════════════════════════════════════════════
//                     Type Guards
// ═══════════════════════════════════════════════════════════════
export const TypeGuards = {
    isValidNumber(val) { return typeof val === 'number' && !isNaN(val) && isFinite(val); },
    isValidInteger(val) { return Number.isInteger(val); },
    isValidPositiveInteger(val) { return Number.isInteger(val) && val >= 0; },
    isValidString(val, maxLength = 10000) { return typeof val === 'string' && val.length <= maxLength; },
    isValidArray(val) { return Array.isArray(val); },
    isValidNonEmptyArray(val) { return Array.isArray(val) && val.length > 0; },
    isValidFunction(val) { return typeof val === 'function'; },
    isValidObject(val) { return val !== null && typeof val === 'object' && !Array.isArray(val); },
    isValidCanvas(canvas) { return canvas && typeof canvas.getContext === 'function'; },
    isValidContext(ctx) { return ctx && typeof ctx.drawImage === 'function'; },
    isValidCoordinate(x, y, w, h) {
        return Number.isInteger(x) && Number.isInteger(y) &&
               Number.isInteger(w) && Number.isInteger(h) &&
               x >= 0 && x < w && y >= 0 && y < h;
    },
    isGameInstance(g) {
        return g && typeof g === 'object' && typeof g.loop === 'function';
    }
};

// ═══════════════════════════════════════════════════════════════
//                  Unified Utils namespace (legacy compat)
// ═══════════════════════════════════════════════════════════════
export const Utils = {
    clamp,
    clampInt,
    lerp,
    divFloor,
    toIndex,
    toChunkCoord,
    toInt32,
    safeGet,
    safeGet2D,
    safeGetProp,
    safeJSONParse,
    sanitizeString,
    sanitizeNumber,
    byId,
    resetGameInput,
    TypeGuards
};
