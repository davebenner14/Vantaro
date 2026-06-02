// src/scenes/GameScene.ts
// Main Phaser scene for Vantaro combat.
//
// This file is now the "battle conductor."
// It does NOT own every UI detail, animation, or WAR sequence anymore.
// Those jobs have been moved into:
//
// BattleUI.ts                 -> labels, buttons, piles, HP/momentum display
// BattleAnimations.ts         -> draw/reveal/winner/loser animations
// BattleActionsController.ts  -> Attack, Defend, Battle Cry, Charge Strike, Save
// BattleWarController.ts      -> WAR tie sequence
// BattleConstants.ts          -> shared screen positions

import * as Phaser from 'phaser'

import { Card, createDeck } from '../game/cards'
import { createInitialGameState, GameState } from '../game/gameState'
import { createCardBack, createCardFace } from '../ui/cardRenderer'
import { CombatEngine } from '../game/combat/CombatEngine'

import { BattleUI } from '../game/battle/ui/BattleUI'
import { BattleAnimations } from '../game/battle/animations/BattleAnimations'
import { BattleActionsController } from '../game/battle/controllers/BattleActionsController'
import { BattleWarController } from '../game/battle/controllers/BattleWarController'
import { BATTLE_POSITIONS } from '../game/battle/BattleConstants'

export default class GameScene extends Phaser.Scene {
    private deck: Card[] = []
    private state: GameState = createInitialGameState()
    private combat!: CombatEngine

    private ui!: BattleUI
    private animations!: BattleAnimations
    private actionsController!: BattleActionsController
    private warController!: BattleWarController

    private playerCardContainer!: Phaser.GameObjects.Container
    private enemyCardContainer!: Phaser.GameObjects.Container

    private isAnimating = false
    private playerActionPending = false

    constructor() {
        super('GameScene')
    }

    create() {
        this.cameras.main.setBackgroundColor('#0d0b16')

        this.deck = createDeck()
        this.state = createInitialGameState()
        this.combat = new CombatEngine()

        this.createBackground()

        this.animations = new BattleAnimations(this)

        this.ui = new BattleUI(
            this,
            this.combat,
            this.state,
            this.deck,
            {
                onDrawCard: () => this.playRound(),
                onTestWar: () => this.testWar(),
                onPlayerAction: (action) => this.actionsController.handlePlayerAction(action)
            }
        )

        this.actionsController = new BattleActionsController(
            this,
            this.combat,
            this.ui,
            {
                getIsAnimating: () => this.isAnimating,
                getPlayerActionPending: () => this.playerActionPending,
                setPlayerActionPending: (value) => this.setPlayerActionPending(value),
                checkGameOver: () => this.checkGameOver()
            }
        )

        this.warController = new BattleWarController(
            this,
            this.combat,
            this.state,
            this.ui,
            this.animations,
            {
                drawCard: () => this.drawCard(),
                spendPlayerCard: () => this.spendPlayerCard(),
                spendEnemyCard: () => this.spendEnemyCard(),
                setPlayerActionPending: (value) => this.setPlayerActionPending(value),
                setIsAnimating: (value) => this.setIsAnimating(value),
                checkGameOver: () => this.checkGameOver(),
                resetCardsOnTable: () => this.resetCardsOnTable(),
                getPlayerCardContainer: () => this.playerCardContainer,
                getEnemyCardContainer: () => this.enemyCardContainer,
                setPlayerCardContainer: (card) => {
                    this.playerCardContainer = card
                },
                setEnemyCardContainer: (card) => {
                    this.enemyCardContainer = card
                }
            }
        )

        this.ui.create()
        this.resetCardsOnTable()
        this.ui.updateActionButtons(this.playerActionPending, this.isAnimating)
    }

    private createBackground() {
        this.add.rectangle(640, 360, 1180, 650, 0x181224)
            .setStrokeStyle(5, 0x3d315e)

        this.add.rectangle(640, 220, 1060, 245, 0x201832, 0.9)
            .setStrokeStyle(3, 0x574482)

        this.add.rectangle(640, 500, 1060, 245, 0x201832, 0.9)
            .setStrokeStyle(3, 0xe8d28b)
    }

    private resetCardsOnTable() {
        this.playerCardContainer?.destroy()
        this.enemyCardContainer?.destroy()

        this.enemyCardContainer = createCardBack(
            this,
            BATTLE_POSITIONS.enemyCardX,
            BATTLE_POSITIONS.enemyCardY
        )

        this.playerCardContainer = createCardBack(
            this,
            BATTLE_POSITIONS.playerCardX,
            BATTLE_POSITIONS.playerCardY
        )
    }

    private drawCard() {
        if (this.deck.length < 2) {
            this.deck = createDeck()
        }

        return this.deck.pop() as Card
    }

    private spendPlayerCard() {
        this.state.playerDeckCount = Math.max(0, this.state.playerDeckCount - 1)
    }

    private spendEnemyCard() {
        this.state.enemyDeckCount = Math.max(0, this.state.enemyDeckCount - 1)
    }

    private testWar() {
        if (this.isAnimating) return
        if (this.playerActionPending) return
        if (this.combat.isBattleOver()) return

        this.setIsAnimating(true)

        const playerCard = this.drawCard()
        const enemyCard = this.drawCard()

        this.spendPlayerCard()
        this.spendEnemyCard()

        const forcedEnemyTieCard = {
            ...enemyCard,
            value: playerCard.value,
            label: playerCard.label
        } as Card

        this.ui.setResult('Debug WAR test started.')
        this.warController.startWar(playerCard, forcedEnemyTieCard)
    }

    private playRound() {
        if (this.isAnimating) return

        if (this.combat.isBattleOver()) {
            this.restartGame()
            return
        }

        if (this.playerActionPending) {
            this.ui.setResult('Choose Attack, Defend, Battle Cry, Charge Strike, or Save first.')
            return
        }

        this.setIsAnimating(true)

        this.combat.warrior.stats.shield = 0
        this.combat.enemy.stats.shield = 0

        this.combat.warrior.gainMomentum()
        this.combat.enemy.gainMomentum()

        this.combat.enemy.setIntent()

        const sensedIntent = this.combat.warrior.battleSense(this.combat.enemy.stats.intent)
        this.ui.setEnemyIntent(sensedIntent)

        this.ui.setResult('Drawing cards...')
        this.ui.updateText()
        this.ui.updateActionButtons(this.playerActionPending, this.isAnimating)

        const playerCard = this.drawCard()
        const enemyCard = this.drawCard()

        this.spendPlayerCard()
        this.spendEnemyCard()

        this.playerCardContainer.destroy()
        this.enemyCardContainer.destroy()

        this.enemyCardContainer = createCardBack(
            this,
            BATTLE_POSITIONS.enemyCardX,
            BATTLE_POSITIONS.enemyCardY
        )

        this.playerCardContainer = createCardBack(
            this,
            BATTLE_POSITIONS.playerCardX,
            BATTLE_POSITIONS.playerCardY
        )

        this.animations.animateDrawFromPile(
            this.enemyCardContainer,
            this.ui.enemyDrawPile,
            BATTLE_POSITIONS.enemyCardX,
            BATTLE_POSITIONS.enemyCardY
        )

        this.animations.animateDrawFromPile(
            this.playerCardContainer,
            this.ui.playerDrawPile,
            BATTLE_POSITIONS.playerCardX,
            BATTLE_POSITIONS.playerCardY
        )

        this.time.delayedCall(450, () => {
            this.enemyCardContainer.destroy()
            this.playerCardContainer.destroy()

            this.enemyCardContainer = createCardFace(
                this,
                BATTLE_POSITIONS.enemyCardX,
                BATTLE_POSITIONS.enemyCardY,
                enemyCard
            )

            this.playerCardContainer = createCardFace(
                this,
                BATTLE_POSITIONS.playerCardX,
                BATTLE_POSITIONS.playerCardY,
                playerCard
            )

            this.animations.animateReveal(this.enemyCardContainer)
            this.animations.animateReveal(this.playerCardContainer)

            this.ui.setResult('Revealed...')

            this.time.delayedCall(700, () => {
                this.resolveRound(playerCard, enemyCard)
            })
        })
    }

    private getBoostedPlayerCardValue(card: Card) {
        let value = card.value

        if (this.combat.warrior.cardBoostTurns > 0) {
            value += 1
            this.combat.warrior.cardBoostTurns -= 1
        }

        return value
    }

    private resolveRound(playerCard: Card, enemyCard: Card) {
        const playerValue = this.getBoostedPlayerCardValue(playerCard)
        const enemyValue = enemyCard.value

        if (playerValue > enemyValue) {
            this.resolvePlayerCardWin(playerCard, enemyCard, playerValue)
            return
        }

        if (enemyValue > playerValue) {
            this.resolveEnemyCardWin(playerCard, enemyCard)
            return
        }

        this.warController.startWar(playerCard, enemyCard)
    }

    private resolvePlayerCardWin(playerCard: Card, enemyCard: Card, boostedValue: number) {
        this.combat.enemy.stats.hp -= 1
        this.state.playerDeckCount += 2
        this.state.playerWonCount += 2

        const boostText = boostedValue !== playerCard.value ? ` boosted to ${boostedValue}` : ''

        this.ui.setResult(
            `${playerCard.label}${playerCard.symbol}${boostText} beats ${enemyCard.label}${enemyCard.symbol}. You win!`
        )

        this.animations.markLoser(this.enemyCardContainer)
        this.animations.animateWinner(this.playerCardContainer)

        this.moveNormalCardsToPile(
            BATTLE_POSITIONS.playerWinPileX,
            BATTLE_POSITIONS.playerWinPileY
        )

        this.finishNormalRound()
    }

    private resolveEnemyCardWin(playerCard: Card, enemyCard: Card) {
        this.combat.warrior.stats.hp -= 1
        this.state.enemyDeckCount += 2
        this.state.enemyWonCount += 2

        this.ui.setResult(
            `${enemyCard.label}${enemyCard.symbol} beats ${playerCard.label}${playerCard.symbol}. Enemy wins.`
        )

        this.animations.markLoser(this.playerCardContainer)
        this.animations.animateWinner(this.enemyCardContainer)

        this.moveNormalCardsToPile(
            BATTLE_POSITIONS.enemyWinPileX,
            BATTLE_POSITIONS.enemyWinPileY
        )

        this.finishNormalRound()
    }

    private finishNormalRound() {
        this.ui.updateText()
        this.ui.createOrRefreshDeckPiles()
        this.ui.createOrRefreshWinPiles()
        this.checkGameOver()

        if (!this.combat.isBattleOver()) {
            this.setPlayerActionPending(true)
            this.ui.setResult(`${this.ui.resultText.text} Choose your Warrior action.`)
        }

        this.ui.updateActionButtons(this.playerActionPending, this.isAnimating)
    }

    private moveNormalCardsToPile(targetX: number, targetY: number) {
        this.animations.moveCardsToPile(
            [this.playerCardContainer, this.enemyCardContainer],
            targetX,
            targetY,
            () => {
                this.playerCardContainer.destroy()
                this.enemyCardContainer.destroy()

                this.resetCardsOnTable()
                this.setIsAnimating(false)

                this.ui.updateActionButtons(this.playerActionPending, this.isAnimating)
            }
        )
    }

    private checkGameOver() {
        if (this.combat.enemy.stats.hp <= 0) {
            this.setPlayerActionPending(false)
            this.ui.setResult('VICTORY! Click Draw Card to restart.')
        }

        if (this.combat.warrior.stats.hp <= 0) {
            this.setPlayerActionPending(false)
            this.ui.setResult('DEFEAT! Click Draw Card to restart.')
        }

        this.ui.updateActionButtons(this.playerActionPending, this.isAnimating)
    }

    private restartGame() {
        this.scene.restart()
    }

    private setPlayerActionPending(value: boolean) {
        this.playerActionPending = value
        this.ui?.updateActionButtons(this.playerActionPending, this.isAnimating)
    }

    private setIsAnimating(value: boolean) {
        this.isAnimating = value
        this.ui?.updateActionButtons(this.playerActionPending, this.isAnimating)
    }
}