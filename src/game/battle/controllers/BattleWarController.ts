// src/game/battle/controllers/BattleWarController.ts
// Controls only the WAR/tie sequence.
// GameScene sends cards here when a tie happens.
// This file handles face-down cards, manual final flip, resolving war damage, and war animations.

import * as Phaser from 'phaser'

import { Card, compareCards } from '../../cards'
import { GameState } from '../../gameState'
import { TOTAL_WAR_CARDS_PER_PLAYER, WAR_FACE_DOWN_CARDS } from '../../warRules'
import { CombatEngine } from '../../combat/CombatEngine'
import { createCardBack, createCardFace } from '../../../ui/cardRenderer'
import { BattleUI } from '../ui/BattleUI'
import { BattleAnimations } from '../animations/BattleAnimations'
import { BATTLE_POSITIONS } from '../BattleConstants'

type WarCallbacks = {
    drawCard: () => Card
    spendPlayerCard: () => void
    spendEnemyCard: () => void
    setPlayerActionPending: (value: boolean) => void
    setIsAnimating: (value: boolean) => void
    checkGameOver: () => void
    resetCardsOnTable: () => void
    getPlayerCardContainer: () => Phaser.GameObjects.Container
    getEnemyCardContainer: () => Phaser.GameObjects.Container
    setPlayerCardContainer: (card: Phaser.GameObjects.Container) => void
    setEnemyCardContainer: (card: Phaser.GameObjects.Container) => void
}

export class BattleWarController {
    private warBanner?: Phaser.GameObjects.Container
    private warTableCards: Phaser.GameObjects.Container[] = []

    constructor(
        private scene: Phaser.Scene,
        private combat: CombatEngine,
        private state: GameState,
        private ui: BattleUI,
        private animations: BattleAnimations,
        private callbacks: WarCallbacks
    ) {}

    startWar(playerCard: Card, enemyCard: Card) {
        this.ui.hideFlipWarButton()
        this.ui.setResult(`${playerCard.label}s tie. WAR!`)
        this.showWarBanner('WAR!')

        this.warTableCards = [
            this.callbacks.getPlayerCardContainer(),
            this.callbacks.getEnemyCardContainer()
        ]

        this.animations.animateTie()
        this.animateTableIntoWarMode()

        this.scene.time.delayedCall(1100, () => {
            this.playWarBattle(2)
        })
    }

    private animateTableIntoWarMode() {
        this.scene.tweens.add({
            targets: this.callbacks.getPlayerCardContainer(),
            x: 480,
            y: 360,
            scale: 0.72,
            duration: 650,
            ease: 'Cubic.Out'
        })

        this.scene.tweens.add({
            targets: this.callbacks.getEnemyCardContainer(),
            x: 800,
            y: 360,
            scale: 0.72,
            duration: 650,
            ease: 'Cubic.Out'
        })

        this.scene.tweens.add({
            targets: this.ui.playerDrawPile,
            x: 150,
            y: 510,
            duration: 650,
            ease: 'Cubic.Out'
        })

        this.scene.tweens.add({
            targets: this.ui.enemyDrawPile,
            x: 1130,
            y: 210,
            duration: 650,
            ease: 'Cubic.Out'
        })

        this.scene.tweens.add({
            targets: this.ui.playerWinPile,
            x: 150,
            y: 220,
            duration: 650,
            ease: 'Cubic.Out'
        })

        this.scene.tweens.add({
            targets: this.ui.enemyWinPile,
            x: 1130,
            y: 510,
            duration: 650,
            ease: 'Cubic.Out'
        })
    }

    private playWarBattle(currentPotCount: number) {
        let potCount = currentPotCount

        this.ui.setResult('Each side places 3 cards face down...')

        const playerFaceDownPositions = [
            { x: 405, y: 470 },
            { x: 480, y: 470 },
            { x: 555, y: 470 }
        ]

        const enemyFaceDownPositions = [
            { x: 725, y: 470 },
            { x: 800, y: 470 },
            { x: 875, y: 470 }
        ]

        for (let i = 0; i < WAR_FACE_DOWN_CARDS; i++) {
            this.callbacks.drawCard()
            this.callbacks.drawCard()

            this.callbacks.spendPlayerCard()
            this.callbacks.spendEnemyCard()

            potCount += 2

            const playerBack = createCardBack(this.scene, 150, 510)
            const enemyBack = createCardBack(this.scene, 1130, 210)

            playerBack.setScale(0.5)
            enemyBack.setScale(0.5)

            this.warTableCards.push(playerBack, enemyBack)

            this.scene.tweens.add({
                targets: playerBack,
                x: playerFaceDownPositions[i].x,
                y: playerFaceDownPositions[i].y,
                scale: 0.45,
                duration: 650,
                delay: i * 260,
                ease: 'Cubic.Out'
            })

            this.scene.tweens.add({
                targets: enemyBack,
                x: enemyFaceDownPositions[i].x,
                y: enemyFaceDownPositions[i].y,
                scale: 0.45,
                duration: 650,
                delay: i * 260,
                ease: 'Cubic.Out'
            })
        }

        this.scene.time.delayedCall(1800, () => {
            this.ui.setResult('WAR cards are placed. Click FLIP WAR CARD.')
            this.ui.showFlipWarButton(() => {
                this.ui.hideFlipWarButton()
                this.flipWarFaceUpCards(potCount)
            })
        })
    }

    private flipWarFaceUpCards(currentPotCount: number) {
        let potCount = currentPotCount

        this.ui.setResult('Final WAR cards are being placed...')

        const playerWarCard = this.callbacks.drawCard()
        const enemyWarCard = this.callbacks.drawCard()

        this.callbacks.spendPlayerCard()
        this.callbacks.spendEnemyCard()

        potCount += TOTAL_WAR_CARDS_PER_PLAYER > 0 ? 2 : 0

        const playerBack = createCardBack(this.scene, 150, 510)
        const enemyBack = createCardBack(this.scene, 1130, 210)

        playerBack.setScale(0.5)
        enemyBack.setScale(0.5)

        this.warTableCards.push(playerBack, enemyBack)

        this.scene.tweens.add({
            targets: playerBack,
            x: 480,
            y: 585,
            scale: 0.7,
            duration: 700,
            ease: 'Cubic.Out'
        })

        this.scene.tweens.add({
            targets: enemyBack,
            x: 800,
            y: 585,
            scale: 0.7,
            duration: 700,
            ease: 'Cubic.Out'
        })

        this.scene.time.delayedCall(850, () => {
            this.ui.setResult('Revealing final WAR cards...')

            playerBack.destroy()
            enemyBack.destroy()

            const playerFaceUp = createCardFace(this.scene, 480, 585, playerWarCard)
            const enemyFaceUp = createCardFace(this.scene, 800, 585, enemyWarCard)

            playerFaceUp.setScale(0.08, 0.7)
            enemyFaceUp.setScale(0.08, 0.7)

            this.warTableCards.push(playerFaceUp, enemyFaceUp)

            this.scene.tweens.add({
                targets: playerFaceUp,
                scaleX: 0.7,
                scaleY: 0.7,
                duration: 450,
                ease: 'Back.Out'
            })

            this.scene.tweens.add({
                targets: enemyFaceUp,
                scaleX: 0.7,
                scaleY: 0.7,
                duration: 450,
                ease: 'Back.Out'
            })

            this.scene.time.delayedCall(1000, () => {
                this.resolveWar(playerWarCard, enemyWarCard, playerFaceUp, enemyFaceUp, potCount)
            })
        })
    }

    private resolveWar(
        playerWarCard: Card,
        enemyWarCard: Card,
        playerFaceUp: Phaser.GameObjects.Container,
        enemyFaceUp: Phaser.GameObjects.Container,
        potCount: number
    ) {
        const winner = compareCards(playerWarCard, enemyWarCard)

        if (winner === 'player') {
            this.combat.enemy.stats.hp -= 2
            this.state.playerDeckCount += potCount
            this.state.playerWonCount += potCount

            this.ui.setResult(
                `WAR WON! ${playerWarCard.label}${playerWarCard.symbol} beats ${enemyWarCard.label}${enemyWarCard.symbol}. You take ${potCount} cards!`
            )

            this.animations.markLoser(enemyFaceUp)
            this.animations.animateWinner(playerFaceUp)
            this.finishWar(BATTLE_POSITIONS.playerWinPileX, BATTLE_POSITIONS.playerWinPileY)
        } else if (winner === 'enemy') {
            this.combat.warrior.stats.hp -= 2
            this.state.enemyDeckCount += potCount
            this.state.enemyWonCount += potCount

            this.ui.setResult(
                `WAR LOST! ${enemyWarCard.label}${enemyWarCard.symbol} beats ${playerWarCard.label}${playerWarCard.symbol}. Enemy takes ${potCount} cards.`
            )

            this.animations.markLoser(playerFaceUp)
            this.animations.animateWinner(enemyFaceUp)
            this.finishWar(BATTLE_POSITIONS.enemyWinPileX, BATTLE_POSITIONS.enemyWinPileY)
        } else {
            this.ui.setResult(`${playerWarCard.label}s tie again. WAR CONTINUES!`)
            this.showWarBanner('WAR CONTINUES!')
            this.animations.animateTie()
            this.compressWarCardsIntoPot()

            this.scene.time.delayedCall(1200, () => {
                this.playWarBattle(potCount)
            })
        }

        this.ui.updateText()
        this.ui.createOrRefreshDeckPiles()
        this.ui.createOrRefreshWinPiles()
        this.callbacks.checkGameOver()
    }

    private compressWarCardsIntoPot() {
        this.scene.tweens.add({
            targets: this.warTableCards,
            x: 640,
            y: 420,
            scale: 0.25,
            alpha: 0.35,
            duration: 750,
            ease: 'Cubic.InOut'
        })
    }

    private finishWar(targetX: number, targetY: number) {
        this.scene.time.delayedCall(900, () => {
            this.scene.tweens.add({
                targets: this.warTableCards,
                x: targetX,
                y: targetY,
                scale: 0.25,
                alpha: 0,
                duration: 850,
                ease: 'Cubic.In',
                onComplete: () => {
                    this.warTableCards.forEach((card) => card.destroy())
                    this.warTableCards = []

                    this.hideWarBanner()
                    this.ui.hideFlipWarButton()

                    const playerCard = createCardBack(
                        this.scene,
                        BATTLE_POSITIONS.playerCardX,
                        BATTLE_POSITIONS.playerCardY
                    )

                    const enemyCard = createCardBack(
                        this.scene,
                        BATTLE_POSITIONS.enemyCardX,
                        BATTLE_POSITIONS.enemyCardY
                    )

                    this.callbacks.setPlayerCardContainer(playerCard)
                    this.callbacks.setEnemyCardContainer(enemyCard)

                    this.ui.createOrRefreshDeckPiles()
                    this.ui.createOrRefreshWinPiles()
                    this.ui.updateText()
                    this.callbacks.checkGameOver()

                    if (!this.combat.isBattleOver()) {
                        this.callbacks.setPlayerActionPending(true)
                        this.ui.setResult(`${this.ui.resultText.text} Choose your Warrior action.`)
                    }

                    this.callbacks.setIsAnimating(false)
                }
            })
        })
    }

    private showWarBanner(text: string) {
        this.warBanner?.destroy()

        this.warBanner = this.scene.add.container(640, 145)

        const box = this.scene.add.rectangle(0, 0, 460, 80, 0x5a1028, 0.95)
        box.setStrokeStyle(4, 0xffd166)

        const label = this.scene.add.text(0, 0, text, {
            fontSize: '42px',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5)

        this.warBanner.add([box, label])
        this.warBanner.setScale(0.7)
        this.warBanner.setAlpha(0)

        this.scene.tweens.add({
            targets: this.warBanner,
            scale: 1,
            alpha: 1,
            duration: 350,
            ease: 'Back.Out'
        })
    }

    private hideWarBanner() {
        if (!this.warBanner) return

        this.scene.tweens.add({
            targets: this.warBanner,
            alpha: 0,
            y: 120,
            duration: 350,
            onComplete: () => {
                this.warBanner?.destroy()
                this.warBanner = undefined
            }
        })
    }

    reset() {
        this.ui.hideFlipWarButton()

        this.warBanner?.destroy()
        this.warBanner = undefined

        this.warTableCards.forEach((card) => card.destroy())
        this.warTableCards = []
    }
}