/**
 * @file block-data.js - Block properties, colors, lookup tables
 * Phase 4: Pre-computed TypedArray lookup tables for hot path performance.
 */

import { BLOCK } from '../core/constants.js';

// ═══════════════════════════════════════════════════════════════
//                      Block Data Registry
// ═══════════════════════════════════════════════════════════════
export const BLOCK_DATA = {
    [BLOCK.AIR]: { name: 'Air', solid: false, transparent: true, light: 0, hardness: 0 },
    [BLOCK.DIRT]: { name: 'Dirt', solid: true, transparent: false, light: 0, hardness: 1, color: '#8B6914' },
    [BLOCK.GRASS]: { name: 'Grass', solid: true, transparent: false, light: 0, hardness: 1, color: '#4CAF50' },
    [BLOCK.STONE]: { name: 'Stone', solid: true, transparent: false, light: 0, hardness: 3, color: '#78909C' },
    [BLOCK.WOOD]: { name: 'Wood', solid: true, transparent: false, light: 0, hardness: 2, color: '#A1887F' },
    [BLOCK.LEAVES]: { name: 'Leaves', solid: false, transparent: true, light: 0, hardness: 0.5, color: '#66BB6A' },
    [BLOCK.SAND]: { name: 'Sand', solid: true, transparent: false, light: 0, hardness: 0.8, color: '#FFE082' },
    [BLOCK.SNOW]: { name: 'Snow', solid: true, transparent: false, light: 0, hardness: 0.5, color: '#ECEFF1' },
    [BLOCK.ICE]: { name: 'Ice', solid: true, transparent: true, light: 0, hardness: 1.5, color: '#81D4FA' },
    [BLOCK.MUD]: { name: 'Mud', solid: true, transparent: false, light: 0, hardness: 0.8, color: '#6D4C41' },
    [BLOCK.CLAY]: { name: 'Clay', solid: true, transparent: false, light: 0, hardness: 1.2, color: '#BCAAA4' },
    [BLOCK.LOG]: { name: 'Log', solid: true, transparent: false, light: 0, hardness: 2, color: '#5D4037' },
    [BLOCK.COPPER_ORE]: { name: 'Copper Ore', solid: true, transparent: false, light: 0, hardness: 4, color: '#FF7043' },
    [BLOCK.IRON_ORE]: { name: 'Iron Ore', solid: true, transparent: false, light: 0, hardness: 5, color: '#90A4AE' },
    [BLOCK.SILVER_ORE]: { name: 'Silver Ore', solid: true, transparent: false, light: 1, hardness: 5.5, color: '#CFD8DC' },
    [BLOCK.GOLD_ORE]: { name: 'Gold Ore', solid: true, transparent: false, light: 2, hardness: 6, color: '#FFD54F' },
    [BLOCK.DIAMOND_ORE]: { name: 'Diamond Ore', solid: true, transparent: false, light: 4, hardness: 8, color: '#4DD0E1' },
    [BLOCK.HELLSTONE]: { name: 'Hellstone', solid: true, transparent: false, light: 6, hardness: 10, color: '#FF5722' },
    [BLOCK.OBSIDIAN]: { name: 'Obsidian', solid: true, transparent: false, light: 0, hardness: 15, color: '#37474F' },
    [BLOCK.COBBLESTONE]: { name: 'Cobblestone', solid: true, transparent: false, light: 0, hardness: 3, color: '#78909C' },
    [BLOCK.MOSSY_STONE]: { name: 'Mossy Stone', solid: true, transparent: false, light: 0, hardness: 3, color: '#689F38' },
    [BLOCK.GRANITE]: { name: 'Granite', solid: true, transparent: false, light: 0, hardness: 4, color: '#A1887F' },
    [BLOCK.MARBLE]: { name: 'Marble', solid: true, transparent: false, light: 1, hardness: 4, color: '#FAFAFA' },
    [BLOCK.PLANKS]: { name: 'Planks', solid: true, transparent: false, light: 0, hardness: 2, color: '#BCAAA4' },
    [BLOCK.BRICK]: { name: 'Brick', solid: true, transparent: false, light: 0, hardness: 4, color: '#E57373' },
    [BLOCK.GLASS]: { name: 'Glass', solid: true, transparent: true, light: 0, hardness: 0.3, color: '#E1F5FE' },
    [BLOCK.TORCH]: { name: 'Torch', solid: false, transparent: true, light: 14, hardness: 0.1, color: '#FFEB3B' },
    [BLOCK.WATER]: { name: 'Water', solid: false, transparent: true, light: 0, hardness: 0, liquid: true, color: '#42A5F5' },
    [BLOCK.LAVA]: { name: 'Lava', solid: false, transparent: true, light: 15, hardness: 0, liquid: true, color: '#FF6D00' },
    [BLOCK.ASH]: { name: 'Ash', solid: true, transparent: false, light: 0, hardness: 0.8, color: '#455A64' },
    [BLOCK.BEDROCK]: { name: 'Bedrock', solid: true, transparent: false, light: 0, hardness: Infinity, color: '#263238' },
    [BLOCK.MUSHROOM]: { name: 'Mushroom', solid: false, transparent: true, light: 2, hardness: 0, color: '#EC407A' },
    [BLOCK.FLOWER_RED]: { name: 'Red Flower', solid: false, transparent: true, light: 0, hardness: 0, color: '#EF5350' },
    [BLOCK.FLOWER_YELLOW]: { name: 'Yellow Flower', solid: false, transparent: true, light: 0, hardness: 0, color: '#FFEE58' },
    [BLOCK.TALL_GRASS]: { name: 'Tall Grass', solid: false, transparent: true, light: 0, hardness: 0, color: '#9CCC65' },
    [BLOCK.CACTUS]: { name: 'Cactus', solid: true, transparent: false, light: 0, hardness: 1, color: '#7CB342' },
    [BLOCK.SNOW_GRASS]: { name: 'Snow Grass', solid: true, transparent: false, light: 0, hardness: 1, color: '#ECEFF1' },
    [BLOCK.JUNGLE_GRASS]: { name: 'Jungle Grass', solid: true, transparent: false, light: 0, hardness: 1, color: '#43A047' },
    [BLOCK.CRYSTAL]: { name: 'Crystal', solid: true, transparent: true, light: 8, hardness: 5, color: '#CE93D8' },
    [BLOCK.AMETHYST]: { name: 'Amethyst', solid: true, transparent: true, light: 6, hardness: 6, color: '#9C27B0' },
    [BLOCK.RUBY_ORE]: { name: 'Ruby Ore', solid: true, transparent: false, light: 3, hardness: 7, color: '#E91E63' },
    [BLOCK.EMERALD_ORE]: { name: 'Emerald Ore', solid: true, transparent: false, light: 3, hardness: 7, color: '#4CAF50' },
    [BLOCK.SAPPHIRE_ORE]: { name: 'Sapphire Ore', solid: true, transparent: false, light: 3, hardness: 7, color: '#2196F3' },
    [BLOCK.GLOWSTONE]: { name: 'Glowstone', solid: true, transparent: true, light: 12, hardness: 2, color: '#FFC107' },
    [BLOCK.MUSHROOM_GIANT]: { name: 'Giant Mushroom', solid: true, transparent: false, light: 3, hardness: 1, color: '#8E24AA' },
    [BLOCK.VINE]: { name: 'Vine', solid: false, transparent: true, light: 0, hardness: 0.1, color: '#2E7D32' },
    [BLOCK.CORAL]: { name: 'Coral', solid: true, transparent: false, light: 2, hardness: 1, color: '#FF7043' },
    [BLOCK.SANDSTONE]: { name: 'Sandstone', solid: true, transparent: false, light: 0, hardness: 2.5, color: '#D4A574' },
    [BLOCK.RED_SAND]: { name: 'Red Sand', solid: true, transparent: false, light: 0, hardness: 0.8, color: '#C75B39' },
    [BLOCK.GRAVEL]: { name: 'Gravel', solid: true, transparent: false, light: 0, hardness: 1, color: '#757575' },
    [BLOCK.LIMESTONE]: { name: 'Limestone', solid: true, transparent: false, light: 0, hardness: 2, color: '#E8DCC4' },
    [BLOCK.SLATE]: { name: 'Slate', solid: true, transparent: false, light: 0, hardness: 3, color: '#546E7A' },
    [BLOCK.BASALT]: { name: 'Basalt', solid: true, transparent: false, light: 0, hardness: 4, color: '#37474F' },
    [BLOCK.FROZEN_STONE]: { name: 'Frozen Stone', solid: true, transparent: true, light: 1, hardness: 3, color: '#B3E5FC' },
    [BLOCK.TORCH]: { name: 'Torch', solid: false, transparent: true, light: 14, hardness: 0.1, color: '#FFEB3B' },
    [BLOCK.LANTERN]: { name: 'Lantern', solid: false, transparent: true, light: 14, hardness: 0.5, color: '#FF9800' },
    [BLOCK.GLOWING_MOSS]: { name: 'Glowing Moss', solid: false, transparent: true, light: 8, hardness: 0.1, color: '#00E676' },
    [BLOCK.UNDERGROUND_MUSHROOM]: { name: 'Cave Mushroom', solid: false, transparent: true, light: 5, hardness: 0, color: '#7E57C2' },
};

// Fill remaining blocks with defaults
for (let i = 0; i <= 161; i++) {
    if (!BLOCK_DATA[i]) {
        BLOCK_DATA[i] = { name: `Block${i}`, solid: true, transparent: false, light: 0, hardness: 1, color: '#808080' };
    }
}

// ═══════════════════════════════════════════════════════════════
//            Precomputed Lookup Tables (TypedArrays)
// ═══════════════════════════════════════════════════════════════

const MAX_BLOCK_ID = 256;

/** BLOCK_SOLID[id] = 1 if solid, 0 if not */
export const BLOCK_SOLID = new Uint8Array(MAX_BLOCK_ID);

/** BLOCK_TRANSPARENT[id] = 1 if transparent */
export const BLOCK_TRANSPARENT = new Uint8Array(MAX_BLOCK_ID);

/** BLOCK_LIGHT[id] = light emission level (0-15) */
export const BLOCK_LIGHT = new Uint8Array(MAX_BLOCK_ID);

/** BLOCK_HARDNESS[id] = hardness * 10 (integer) */
export const BLOCK_HARDNESS = new Uint16Array(MAX_BLOCK_ID);

/** BLOCK_COLOR_PACKED[id] = 0xRRGGBB packed color */
export const BLOCK_COLOR_PACKED = new Uint32Array(MAX_BLOCK_ID);

/** SUN_DECAY[id] = how much sunlight is absorbed (2 for solid, 1 for transparent) */
export const SUN_DECAY = new Uint8Array(MAX_BLOCK_ID);

// Populate lookup tables
function hexToRGB(hex) {
    if (!hex || typeof hex !== 'string') return 0x808080;
    hex = hex.replace('#', '');
    return parseInt(hex, 16) || 0x808080;
}

for (let id = 0; id < MAX_BLOCK_ID; id++) {
    const data = BLOCK_DATA[id];
    if (data) {
        BLOCK_SOLID[id] = data.solid ? 1 : 0;
        BLOCK_TRANSPARENT[id] = data.transparent ? 1 : 0;
        BLOCK_LIGHT[id] = Math.min(15, Math.max(0, data.light || 0));
        BLOCK_HARDNESS[id] = Math.round((data.hardness || 0) * 10);
        BLOCK_COLOR_PACKED[id] = hexToRGB(data.color);
        SUN_DECAY[id] = data.solid && !data.transparent ? 2 : (data.transparent ? 0 : 1);
    }
}
