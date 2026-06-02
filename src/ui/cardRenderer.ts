// src/ui/cardRenderer.ts
// Creates card backs and card faces.

import * as Phaser from 'phaser'
import { Card } from '../game/cards'

export function createCardBack(scene: Phaser.Scene, x: number, y: number): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y)

    const shadow = scene.add.rectangle(10, 12, 154, 214, 0x000000, 0.45)
    const card = scene.add.rectangle(0, 0, 148, 208, 0x211f2f)
    card.setStrokeStyle(4, 0xe8d28b)

    const inner = scene.add.rectangle(0, 0, 118, 176, 0x2f2b45)
    inner.setStrokeStyle(2, 0x6757a8)

    const text = scene.add.text(0, 0, '◆', {
        fontSize: '62px',
        color: '#f7d774'
    }).setOrigin(0.5)

    container.add([shadow, card, inner, text])
    return container
}

export function createCardFace(scene: Phaser.Scene, x: number, y: number, cardData: Card): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y)

    const shadow = scene.add.rectangle(10, 12, 154, 214, 0x000000, 0.45)
    const card = scene.add.rectangle(0, 0, 148, 208, 0xf6ead0)
    card.setStrokeStyle(4, 0xfff6dc)

    const inner = scene.add.rectangle(0, 0, 125, 182, 0xfdf7e8)
    inner.setStrokeStyle(2, 0xd8c48a)

    const topLabel = scene.add.text(-50, -78, `${cardData.label}${cardData.symbol}`, {
        fontSize: '27px',
        color: cardData.color,
        fontStyle: 'bold'
    }).setOrigin(0.5)

    const centerSymbol = scene.add.text(0, 0, cardData.symbol, {
        fontSize: '82px',
        color: cardData.color
    }).setOrigin(0.5)

    const bottomLabel = scene.add.text(50, 78, `${cardData.label}${cardData.symbol}`, {
        fontSize: '27px',
        color: cardData.color,
        fontStyle: 'bold'
    }).setOrigin(0.5)

    bottomLabel.setAngle(180)

    container.add([shadow, card, inner, topLabel, centerSymbol, bottomLabel])
    return container
}