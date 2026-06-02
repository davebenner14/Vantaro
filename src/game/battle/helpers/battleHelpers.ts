// src/game/battle/helpers/battleHelpers.ts
// Tiny reusable helper functions for battle display logic.

/**
 * Turns a momentum number into a visual meter.
 * Example:
 * value 2, max 3 => ⚡⚡·
 */
export function formatMomentum(value: number, max: number) {
    return '⚡'.repeat(value) + '·'.repeat(max - value)
}