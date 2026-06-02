// src/game/gameState.ts
// Stores the current battle state.
// Deck counts control how thick the visible draw piles look.
// Won counts control how thick the visible won piles look.

export type GameState = {
    playerHp: number
    enemyHp: number
    playerDeckCount: number
    enemyDeckCount: number
    playerWonCount: number
    enemyWonCount: number
}

export function createInitialGameState(): GameState {
    return {
        playerHp: 10,
        enemyHp: 10,
        playerDeckCount: 26,
        enemyDeckCount: 26,
        playerWonCount: 0,
        enemyWonCount: 0
    }
}

export function getVisibleStackCount(cardCount: number): number {
    if (cardCount >= 26) return 6
    if (cardCount >= 20) return 5
    if (cardCount >= 14) return 4
    if (cardCount >= 8) return 3
    if (cardCount >= 3) return 2
    if (cardCount >= 1) return 1

    return 0
}