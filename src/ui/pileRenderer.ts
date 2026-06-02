// src/ui/pileRenderer.ts
// Creates visual card stacks for draw piles and won piles.

import * as Phaser from 'phaser'

function addPileLabel(scene: Phaser.Scene, pile: Phaser.GameObjects.Container, label: string) {
    const text = scene.add.text(0, 118, label, {
        fontSize: '17px',
        color: '#f4e7c5',
        fontStyle: 'bold'
    }).setOrigin(0.5)

    pile.add(text)
}

export function createDeckPile(
    scene: Phaser.Scene,
    x: number,
    y: number,
    label: string,
    visibleCards: number
): Phaser.GameObjects.Container {
    const pile = scene.add.container(x, y)
    const cardsToShow = Math.max(0, Math.min(8, visibleCards))

    for (let i = 0; i < cardsToShow; i++) {
        const card = scene.add.rectangle(i * 5, i * -5, 132, 188, 0x211f2f)
        card.setStrokeStyle(3, 0xe8d28b)
        pile.add(card)

        const inner = scene.add.rectangle(i * 5, i * -5, 105, 155, 0x2f2b45)
        inner.setStrokeStyle(2, 0x6757a8)
        pile.add(inner)
    }

    addPileLabel(scene, pile, label)
    return pile
}

export function createWinPile(
    scene: Phaser.Scene,
    x: number,
    y: number,
    label: string,
    visibleCards: number
): Phaser.GameObjects.Container {
    const pile = scene.add.container(x, y)
    const cardsToShow = Math.max(0, Math.min(8, visibleCards))

    if (cardsToShow === 0) {
        const emptySlot = scene.add.rectangle(0, 0, 132, 188, 0x101018, 0.55)
        emptySlot.setStrokeStyle(3, 0x6b5b35)
        pile.add(emptySlot)
    }

    for (let i = 0; i < cardsToShow; i++) {
        const card = scene.add.rectangle(i * 5, i * -5, 132, 188, 0x4a3517)
        card.setStrokeStyle(3, 0xffd166)
        pile.add(card)
    }

    addPileLabel(scene, pile, label)
    return pile
}