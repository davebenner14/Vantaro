// src/game/warRules.ts
// Central place for War-specific rules.
// This makes it easy to change later if we want different War styles.

export const WAR_FACE_DOWN_CARDS = 3
export const WAR_FACE_UP_CARDS = 1

// In classic War, each player places 3 cards face down,
// then flips the 4th card face up.
export const TOTAL_WAR_CARDS_PER_PLAYER = WAR_FACE_DOWN_CARDS + WAR_FACE_UP_CARDS