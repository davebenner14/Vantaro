import * as Phaser from 'phaser'

export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades'

export type Card = {
    suit: Suit
    value: number
    label: string
    symbol: string
    color: string
}

export function createDeck(): Card[] {
    const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades']

    const suitSymbols: Record<Suit, string> = {
        hearts: '♥',
        diamonds: '♦',
        clubs: '♣',
        spades: '♠'
    }

    const suitColors: Record<Suit, string> = {
        hearts: '#d62828',
        diamonds: '#d62828',
        clubs: '#111111',
        spades: '#111111'
    }

    const deck: Card[] = []

    for (const suit of suits) {
        for (let value = 2; value <= 14; value++) {
            deck.push({
                suit,
                value,
                label: getCardLabel(value),
                symbol: suitSymbols[suit],
                color: suitColors[suit]
            })
        }
    }

    return Phaser.Utils.Array.Shuffle(deck)
}

export function getCardLabel(value: number): string {
    if (value === 11) return 'J'
    if (value === 12) return 'Q'
    if (value === 13) return 'K'
    if (value === 14) return 'A'

    return value.toString()
}

export function compareCards(playerCard: Card, enemyCard: Card): 'player' | 'enemy' | 'tie' {
    if (playerCard.value > enemyCard.value) return 'player'
    if (enemyCard.value > playerCard.value) return 'enemy'
    return 'tie'
}