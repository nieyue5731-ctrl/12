/**
 * @file fullscreen.js - Fullscreen management
 */

export class FullscreenManager {
    static supported() {
        const de = document.documentElement;
        return !!(de && de.requestFullscreen && document.exitFullscreen);
    }

    static async request() {
        if (!document.documentElement || !document.documentElement.requestFullscreen) return false;
        await document.documentElement.requestFullscreen();
        try {
            if (screen.orientation && screen.orientation.lock) {
                await screen.orientation.lock('landscape');
            }
        } catch { /* orientation lock optional */ }
        return true;
    }

    static async exit() {
        if (!document.exitFullscreen) return false;
        await document.exitFullscreen();
        return true;
    }

    static _toast(msg, ms = 1000) {
        try {
            if (window.TU && window.TU.Toast && typeof window.TU.Toast.show === 'function') {
                window.TU.Toast.show(msg, ms);
                return;
            }
        } catch { /* fallback */ }
        console.log(msg);
    }

    static async toggle() {
        try {
            if (!FullscreenManager.supported()) {
                FullscreenManager._toast('Device does not support fullscreen', 1200);
                return;
            }
            if (document.fullscreenElement) {
                await FullscreenManager.exit();
                FullscreenManager._toast('Exited fullscreen', 900);
            } else {
                await FullscreenManager.request();
                FullscreenManager._toast('Entered fullscreen', 900);
            }
        } catch {
            FullscreenManager._toast('Fullscreen request failed', 1200);
        }
    }
}
