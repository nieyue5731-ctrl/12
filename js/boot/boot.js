/**
 * @file boot.js - Application bootstrap
 * Initializes the game after window load.
 */

export function boot() {
    // The Game class and all dependencies must be available on window.TU
    // or imported as modules before boot runs.
    const TU = window.TU || {};
    const SAFE = window.TU_SAFE || {};

    const report = (err, ctx) => {
        try {
            if (SAFE && typeof SAFE.reportError === 'function') SAFE.reportError(err, ctx);
            else console.error(err);
        } catch (e) {
            try { console.error(err); } catch { /* last resort */ }
        }
    };

    try {
        const Game = TU.Game || window.Game;
        if (!Game) {
            console.error('[Boot] Game class not found');
            return;
        }

        const game = new Game();
        window.__GAME_INSTANCE__ = game;
        window.game = game;

        const p = game.init();
        if (p && typeof p.catch === 'function') {
            p.catch((e) => report(e, { phase: 'init' }));
        }
    } catch (e) {
        report(e, { phase: 'boot' });
    }
}

/**
 * Register cleanup handlers.
 */
export function registerCleanup() {
    window.addEventListener('beforeunload', () => {
        // Clean up workers
        const TU = window.TU || {};
        if (TU._worldWorkerClient && TU._worldWorkerClient.worker) {
            try { TU._worldWorkerClient.worker.terminate(); } catch (e) { /* ignore */ }
        }
        if (TU._worldWorkerClient && TU._worldWorkerClient._lastBitmap) {
            try { TU._worldWorkerClient._lastBitmap.close(); } catch (e) { /* ignore */ }
        }
    });
}

/**
 * Health check - validates game state periodically.
 * Phase 6: Changed from 30s setInterval to RAF gap detection.
 */
export function startHealthCheck() {
    let lastCheckTime = performance.now();

    const check = () => {
        const now = performance.now();
        // Only check every ~30s
        if (now - lastCheckTime < 30000) {
            requestAnimationFrame(check);
            return;
        }
        lastCheckTime = now;

        const game = window.__GAME_INSTANCE__ || window.game;
        if (game) {
            // Validate player position
            if (game.player && game.world) {
                const px = game.player.x;
                const py = game.player.y;
                if (typeof px !== 'number' || typeof py !== 'number' ||
                    isNaN(px) || isNaN(py) || !isFinite(px) || !isFinite(py)) {
                    console.error('[HealthCheck] Invalid player position, resetting');
                    game.player.x = game.world.w * 16 / 2;
                    game.player.y = game.world.h * 16 / 2;
                }
            }

            // Check worker health
            const TU = window.TU || {};
            if (TU._worldWorkerClient) {
                const client = TU._worldWorkerClient;
                if (client._frameTimeouts > 10) {
                    console.error('[HealthCheck] Too many frame timeouts, resetting worker');
                    try {
                        if (client.worker) client.worker.terminate();
                        client.worker = null;
                        client._initSent = false;
                        client._frameTimeouts = 0;
                        client._frameInFlight = false;
                    } catch (e) { /* ignore */ }
                }
            }
        }

        requestAnimationFrame(check);
    };

    requestAnimationFrame(check);
}
