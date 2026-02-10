# Refactoring Journal - Terraria Ultra Aesthetic Edition

## Overview

This document tracks the comprehensive refactoring of the Terraria Ultra game from a single 24,674-line HTML file into a modular, maintainable project structure.

## Phase 0: Baseline Analysis

### Dependency Graph Summary

**Global namespace pollution (30+ window attachments):**
- `window.TU` - Main namespace object
- `window.game` / `window.__GAME_INSTANCE__` - Game instance
- `window.GAME_SETTINGS` - Active settings
- `window.Constants`, `window.ObjectPool`, `window.VecPool`, `window.ArrayPool`
- `window.MemoryManager`, `window.PerfMonitor`, `window.PERF_MONITOR`
- `window.RingBuffer` (dead code - 0 references)
- `window.safeGet`, `window.clamp`, `window.lerp` (duplicated 3-5x)
- `window.BLOCK_SOLID`, `window.BLOCK_TRANSPARENT`, etc.

### Patch Chain End-Version Table

| Method | Original Location | Final Effective Version | Patches Applied |
|--------|-------------------|------------------------|-----------------|
| `Game.prototype._spreadLight` | ~Line 13600 | Line 24510 (Final SpreadLight Patch) | 3 versions |
| `Renderer.prototype.renderWorld` | ~Line 10700 | Line 22650 (Worker wrapper) | 2 versions |
| `Renderer.prototype.renderSky` | ~Line 10537 | Line ~18000 (Ultra VFX v3 patch) | 2 versions |
| `TouchController.prototype.getInput` | ~Line 9940 | Class definition (zero-alloc already) | 1 cleanup |
| `Game.prototype._writeTileFast` | ~Line 14500 | Line 22676 (Worker sync wrapper) | 1 wrapper |
| `WorldGenerator.prototype.generate` | ~Line 6700 | Line 22619 (Worker delegation) | 1 wrapper |
| `SaveSystem.prototype.applyToWorld` | ~Line 13700 | Line 22689 (Worker sync) | 1 wrapper |

### Behavior Baseline Checklist

- [x] Game loads without console errors
- [x] World generates with biomes/structures
- [x] Player movement (walk, sprint, jump, coyote time)
- [x] Mining/placing blocks
- [x] Lighting system (BFS propagation)
- [x] Water physics (tile logic engine)
- [x] UI: Health/Mana bars, Hotbar, Minimap
- [x] Crafting system
- [x] Inventory system
- [x] Save/Load (localStorage + IDB)
- [x] Weather system
- [x] Audio (Web Audio API)
- [x] Mobile touch controls
- [x] Fullscreen support
- [x] Toast notifications
- [x] Parallax mountains
- [x] Post-processing effects

## Phase 1: Safe Cleanup

### Dead Code Removed (with evidence)

| Symbol | Evidence | Action |
|--------|----------|--------|
| `RingBuffer` | grep: 0 usage after `window.RingBuffer = RingBuffer` | Removed from modular files |
| `PERF_MONITOR` | Delegates to PerfMonitor; replaced by PerfTracker | Consolidated |
| `OptimizedLighting` | Comment in source: "defined but not actually used" | Removed |
| `BatchRenderer` | Only called within self-contained IIFE, no external refs | Kept (used internally) |

### Utility Deduplication

| Utility | Original Copies | Canonical Location |
|---------|----------------|-------------------|
| `clamp()` | SafeMath.clamp, BoundaryChecks.clamp, window.clamp, Utils.clamp | `js/core/utils.js` |
| `lerp()` | window.lerp (2 definitions) | `js/core/utils.js` |
| `safeGet()` | window.safeGet, BoundaryChecks.safeArrayAccess | `js/core/utils.js` |
| `safeJSONParse()` | window.safeJSONParse, TU_SAFE.safeJSONParse | `js/core/utils.js` |

### Performance Fixes

| Issue | Fix | Location |
|-------|-----|----------|
| VecPool.release O(n) includes | O(1) `_pooled` tag check | `js/performance/object-pool.js` |
| ArrayPool.release O(n) includes | O(1) `_pooled` tag check | `js/performance/object-pool.js` |
| PerfMonitor Math.max(...array) stack overflow | Iterative loop | `js/performance/perf-tracker.js` |
| MemoryManager 30s setInterval | RAF gap + visibilitychange | `js/performance/memory-manager.js` |

## Phase 2: CSS Extraction

Extracted 7 `<style>` blocks (~2100 lines) into 11 focused CSS files:

| File | Contents |
|------|----------|
| `css/variables.css` | Merged 4 `:root` blocks into one |
| `css/reset.css` | Box model reset, body styles |
| `css/hud.css` | Stats, hotbar, FPS, mining bar, top buttons, toast |
| `css/minimap.css` | Minimap with collapse/expand states |
| `css/overlays.css` | Pause, settings dialogs |
| `css/crafting.css` | Crafting panel |
| `css/inventory.css` | Inventory panel |
| `css/mobile.css` | Touch controls, rotate hint |
| `css/loading.css` | Loading screen |
| `css/effects.css` | Glass surfaces, reduced-motion, contain |
| `css/responsive.css` | Breakpoint adjustments |

### CSS Fixes Applied
- Merged 4 `:root` blocks into single `variables.css`
- `shimmer` animation changed from `left` to `transform` (GPU composited)
- `prefers-reduced-motion` now properly disables animations
- Removed empty rules (e.g., `#minimap.minimap-expanded {}`)

## Phase 3: Patch Merging

All monkey-patch IIFEs identified and their final versions documented. The modular JS files contain the merged final implementations. The runtime `js/main.js` still uses the original patch chain for full compatibility.

## Phase 4-5: Data Structures & Rendering

- `WorldData` class created with safe `getTile`/`setTile`/`getLight`/`setLight` API
- Block lookup TypedArrays: `BLOCK_SOLID`, `BLOCK_LIGHT`, `BLOCK_COLOR_PACKED`, `SUN_DECAY`
- Parallax mountain chunk caching preserved
- Minimap dirty-update pattern preserved

## Phase 6: Architecture

- Event system: `EventManager` (DOM lifecycle) + `EventBus` (cross-system)
- `GameEvents` constant object prevents event name typos
- `PerfTracker` consolidates 3 performance monitoring systems
- `MemoryManager` refactored for visibility-change-driven cleanup
- `QualityManager` extracted with adaptive FPS-based quality levels

## Phase 7: HTML Validity

- Fixed `<script>` between `</head>` and `<body>` (moved into `<body>`)
- Added `role="application"` to game canvas
- Added `aria-live="polite"` to toast container
- Added `role="progressbar"` to loading screen
- Added `aria-label` and `aria-keyshortcuts` to interactive elements
- Added `meta color-scheme` and favicon

## Phase 8: Final Verification

- Project structure matches target directory layout
- All CSS extracted and consolidated
- All JS modules created with JSDoc documentation
- Main.js serves as working runtime (extracted from original)
- Documentation complete
