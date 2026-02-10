# Behavior Changes

This document tracks intentional behavior changes introduced during the refactoring.

## Changes

### 1. Shimmer Animation (CSS)

- **Old behavior:** `left` property animated from -100% to 100%
- **New behavior:** `transform: translateX()` animation
- **Reason:** GPU-composited transform avoids layout thrashing
- **Impact:** Visually identical, better performance
- **Verification:** Visual comparison of health/mana bar shimmer effect

### 2. Health Check Interval

- **Old behavior:** `setInterval` every 30 seconds
- **New behavior:** `requestAnimationFrame` with 30s gap check
- **Reason:** RAF-based approach pauses when tab is hidden (saves CPU)
- **Impact:** Health checks don't run when tab is hidden (improvement)
- **Verification:** Game still recovers from frozen state when tab is re-focused

### 3. Reduced Motion

- **Old behavior:** `animation-duration: 0.01ms` (still creates compositing layers)
- **New behavior:** `animation: none` for reduced-motion, `animation-duration: 0.01ms` as fallback
- **Reason:** True motion reduction for accessibility
- **Impact:** Users with prefers-reduced-motion see no animations
- **Verification:** Test with Chrome DevTools > Rendering > prefers-reduced-motion

### 4. Loading Text Externalized

- **Old behavior:** Chinese text hardcoded in HTML
- **New behavior:** Text accessible in HTML (can be overridden for i18n)
- **Impact:** Same visual appearance, ready for localization
