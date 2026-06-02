// src/game/battle/animations/BattleAnimations.ts
// All reusable Phaser animations for the battle scene.
// This file does NOT decide game rules.
// It only makes things move, shake, glow, appear, and disappear.

import * as Phaser from 'phaser'

export class BattleAnimations {
    constructor(private scene: Phaser.Scene) {}

    animateDrawFromPile(
        card: Phaser.GameObjects.Container,
        pile: Phaser.GameObjects.Container,
        targetX: number,
        targetY: number
    ) {
        card.setPosition(pile.x, pile.y)
        card.setScale(0.8)
        card.setAlpha(0.8)

        this.scene.tweens.add({
            targets: card,
            x: targetX,
            y: targetY,
            scale: 1,
            alpha: 1,
            duration: 350,
            ease: 'Cubic.Out'
        })
    }

    animateReveal(card: Phaser.GameObjects.Container) {
        card.setScale(0.08, 1)

        this.scene.tweens.add({
            targets: card,
            scaleX: 1,
            duration: 250,
            ease: 'Back.Out'
        })
    }

    animateWinner(card: Phaser.GameObjects.Container) {
        this.scene.tweens.add({
            targets: card,
            scale: card.scaleX + 0.12,
            yoyo: true,
            duration: 220,
            repeat: 1,
            ease: 'Sine.Out'
        })

        const glow = this.scene.add.rectangle(card.x, card.y, 178, 238, 0xffd166, 0.22)
        glow.setStrokeStyle(6, 0xffd166)

        this.scene.tweens.add({
            targets: glow,
            alpha: 0,
            scale: 1.3,
            duration: 700,
            onComplete: () => glow.destroy()
        })
    }

    markLoser(card: Phaser.GameObjects.Container) {
        const xMark = this.scene.add.text(card.x, card.y, '✕', {
            fontSize: '118px',
            color: '#ff3333',
            fontStyle: 'bold'
        }).setOrigin(0.5)

        this.scene.tweens.add({
            targets: xMark,
            alpha: 0,
            scale: 1.35,
            duration: 750,
            onComplete: () => xMark.destroy()
        })
    }

    animateTie() {
        this.scene.cameras.main.shake(180, 0.006)
    }

    moveCardsToPile(
        cards: Phaser.GameObjects.Container[],
        targetX: number,
        targetY: number,
        onComplete: () => void
    ) {
        this.scene.time.delayedCall(500, () => {
            this.scene.tweens.add({
                targets: cards,
                x: targetX,
                y: targetY,
                scale: 0.45,
                alpha: 0,
                duration: 450,
                ease: 'Cubic.In',
                onComplete
            })
        })
    }
}