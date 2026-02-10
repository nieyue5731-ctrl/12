# Risk Register

## Active Risks

### R1: Script Loading Order
- **Severity:** HIGH
- **Description:** The game relies heavily on global scope and specific script execution order. Moving to external JS files changes timing.
- **Mitigation:** `js/main.js` preserves exact original execution order from extracted script blocks. All globals are set before dependent code runs.
- **Status:** MITIGATED

### R2: CSS Specificity Changes  
- **Severity:** MEDIUM
- **Description:** Moving styles from inline `<style>` to external files may change cascade order.
- **Mitigation:** CSS files are loaded in the same order as original style blocks. No `@import` chains. Variables consolidated into single `:root`.
- **Status:** MITIGATED

### R3: Worker Inline String Dependency
- **Severity:** MEDIUM
- **Description:** Workers are created from inline strings (Blob URLs). The worker source code is embedded in the JS as template strings.
- **Mitigation:** Worker source strings preserved as-is in main.js. Future migration to actual worker files would require build tool support.
- **Status:** ACCEPTED (no change from original)

### R4: Save Format Compatibility
- **Severity:** HIGH
- **Description:** Existing player saves use specific localStorage keys and data formats.
- **Mitigation:** Save key `tu_save_v3` and IDB database name `TerrariaUltra` preserved. Data format unchanged.
- **Status:** MITIGATED

### R5: Mobile Touch Controller Regression
- **Severity:** HIGH
- **Description:** Touch input is critical for mobile users and has complex interaction with game state.
- **Mitigation:** TouchController final patched version preserved in main.js. Modular version mirrors exact same logic.
- **Status:** MITIGATED

### R6: Monkey-Patch Chain Breakage
- **Severity:** CRITICAL
- **Description:** Multiple prototype patches override core methods. Missing any link breaks the chain.
- **Mitigation:** All patches preserved in main.js in original order. Patch chain analysis documented in RefactorJournal.md.
- **Status:** MITIGATED

## Closed Risks

### R7: Dead Code Removal (CLOSED)
- Evidence-based removal only. Each deletion backed by grep search showing 0 references.
