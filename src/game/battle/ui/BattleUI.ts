// src/game/battle/ui/BattleUI.ts
// Owns battle UI: text labels, buttons, HP display, momentum display, shield display, and piles.
// GameScene controls battle flow.
// This file controls what the player sees and where UI pieces go.

import * as Phaser from 'phaser'

import { Card } from '../../cards'
import { GameState, getVisibleStackCount } from '../../gameState'
import { CombatEngine } from '../../combat/CombatEngine'
import { PlayerAction } from '../../combat/CombatTypes'
import { createDeckPile, createWinPile } from '../../../ui/pileRenderer'
import { formatMomentum } from '../helpers/battleHelpers'
import { BATTLE_POSITIONS } from '../BattleConstants'

type BattleUICallbacks = {
    onDrawCard: () => void
    onTestWar: () => void
    onPlayerAction: (action: PlayerAction) => void
}

export class BattleUI {
    playerHpText!: Phaser.GameObjects.Text
    enemyHpText!: Phaser.GameObjects.Text
    cardsRemainingText!: Phaser.GameObjects.Text
    resultText!: Phaser.GameObjects.Text

    playerMomentumText!: Phaser.GameObjects.Text
    enemyMomentumText!: Phaser.GameObjects.Text
    playerShieldText!: Phaser.GameObjects.Text
    enemyShieldText!: Phaser.GameObjects.Text
    enemyIntentText!: Phaser.GameObjects.Text

    drawButton!: Phaser.GameObjects.Text
    testWarButton!: Phaser.GameObjects.Text
    flipWarButton!: Phaser.GameObjects.Text

    attackButton!: Phaser.GameObjects.Text
    defendButton!: Phaser.GameObjects.Text
    battleCryButton!: Phaser.GameObjects.Text
    chargeStrikeButton!: Phaser.GameObjects.Text
    saveButton!: Phaser.GameObjects.Text

    playerDrawPile!: Phaser.GameObjects.Container
    enemyDrawPile!: Phaser.GameObjects.Container
    playerWinPile!: Phaser.GameObjects.Container
    enemyWinPile!: Phaser.GameObjects.Container

    private readonly colors = {
        gold: '#d8b25c',
        paleGold: '#f4e7c5',
        mutedGold: '#b58a3a',

        playerGreen: '#86f2a0',
        enemyRed: '#ff7a72',
        shieldBlue: '#9fd7ff',

        blackPanel: 0x090807,
        headerPanel: 0x130f0b,
        playerPanel: 0x07131d,
        enemyPanel: 0x1b0906,
        innerPanel: 0x100c09,

        goldStroke: 0xb88a3a,
        playerStroke: 0x345f85,
        enemyStroke: 0x8f352b
    }

    constructor(
        private scene: Phaser.Scene,
        private combat: CombatEngine,
        private state: GameState,
        private deck: Card[],
        private callbacks: BattleUICallbacks
    ) {}

    create() {
        this.createTopHeader()
        this.createSidePanels()
        this.createCenterLabels()

        this.createOrRefreshDeckPiles()
        this.createOrRefreshWinPiles()

        this.createButtons()

        this.updateText()
    }

    private createTopHeader() {
        this.scene.add.text(BATTLE_POSITIONS.titleX, BATTLE_POSITIONS.titleY, 'VANTARO', {
            fontSize: '40px',
            color: this.colors.gold,
            fontStyle: 'bold'
        }).setOrigin(0.5)

        const headerPanel = this.createPanel(
            BATTLE_POSITIONS.battleHeaderX - 210,
            BATTLE_POSITIONS.battleHeaderY - 24,
            420,
            48,
            this.colors.headerPanel,
            this.colors.goldStroke,
            0.96
        )

        headerPanel.setDepth(1)

        this.cardsRemainingText = this.scene.add.text(
            BATTLE_POSITIONS.battleHeaderX,
            BATTLE_POSITIONS.battleHeaderY,
            '',
            {
                fontSize: '17px',
                color: this.colors.paleGold,
                fontStyle: 'bold'
            }
        ).setOrigin(0.5).setDepth(2)

        this.enemyIntentText = this.scene.add.text(
            BATTLE_POSITIONS.intentX,
            BATTLE_POSITIONS.intentY,
            'Enemy Intent: Unknown',
            {
                fontSize: '17px',
                color: '#ded6c8',
                fontStyle: 'bold'
            }
        ).setOrigin(0.5)
    }

    private createSidePanels() {
        this.createPanel(
            BATTLE_POSITIONS.playerPanelX,
            BATTLE_POSITIONS.playerPanelY,
            BATTLE_POSITIONS.playerPanelWidth,
            BATTLE_POSITIONS.playerPanelHeight,
            this.colors.playerPanel,
            this.colors.playerStroke,
            0.84
        )

        this.createPanel(
            BATTLE_POSITIONS.enemyPanelX,
            BATTLE_POSITIONS.enemyPanelY,
            BATTLE_POSITIONS.enemyPanelWidth,
            BATTLE_POSITIONS.enemyPanelHeight,
            this.colors.enemyPanel,
            this.colors.enemyStroke,
            0.84
        )

        this.scene.add.text(70, 112, 'WARRIOR', {
            fontSize: '29px',
            color: '#f5f1e8',
            fontStyle: 'bold'
        })

        this.scene.add.text(255, 119, 'Lv. 1', {
            fontSize: '17px',
            color: this.colors.gold,
            fontStyle: 'bold'
        })

        this.scene.add.text(978, 112, 'BANDIT', {
            fontSize: '29px',
            color: '#f5f1e8',
            fontStyle: 'bold'
        })

        this.scene.add.text(1168, 119, 'Lv. 1', {
            fontSize: '17px',
            color: this.colors.gold,
            fontStyle: 'bold'
        })

        this.playerHpText = this.scene.add.text(70, 170, '', this.statStyle(this.colors.playerGreen))
        this.playerMomentumText = this.scene.add.text(70, 220, '', this.statStyle(this.colors.gold))
        this.playerShieldText = this.scene.add.text(70, 270, '', this.statStyle(this.colors.shieldBlue))

        this.enemyHpText = this.scene.add.text(978, 170, '', this.statStyle(this.colors.enemyRed))
        this.enemyMomentumText = this.scene.add.text(978, 220, '', this.statStyle(this.colors.gold))
        this.enemyShieldText = this.scene.add.text(978, 270, '', this.statStyle(this.colors.shieldBlue))

        this.createInfoBox(
            65,
            350,
            245,
            100,
            'PASSIVE ABILITY',
            'Battle Sense',
            'Chance to read enemy intent.',
            this.colors.playerStroke
        )

        this.createInfoBox(
            970,
            350,
            245,
            100,
            'ENEMY STATUS',
            'Training Bandit',
            'Simple attacks and guards.',
            this.colors.enemyStroke
        )
    }

    private createCenterLabels() {
        this.resultText = this.scene.add.text(
            BATTLE_POSITIONS.centerX,
            265,
            'Click Draw Card to begin.',
            {
                fontSize: '22px',
                color: '#f1ece2',
                fontStyle: 'bold',
                align: 'center',
                wordWrap: { width: 430 }
            }
        ).setOrigin(0.5)

        this.scene.add.text(BATTLE_POSITIONS.vsX, BATTLE_POSITIONS.vsY, 'VS', {
            fontSize: '40px',
            color: this.colors.gold,
            fontStyle: 'bold'
        }).setOrigin(0.5)

        this.scene.add.text(BATTLE_POSITIONS.playerPileX, 128, 'PLAYER DECK', this.labelStyle()).setOrigin(0.5)
        this.scene.add.text(BATTLE_POSITIONS.enemyPileX, 128, 'ENEMY DECK', this.labelStyle()).setOrigin(0.5)

        this.scene.add.text(BATTLE_POSITIONS.playerWinPileX, 450, 'PLAYER WON PILE', this.labelStyle()).setOrigin(0.5)
        this.scene.add.text(BATTLE_POSITIONS.enemyWinPileX, 450, 'ENEMY WON PILE', this.labelStyle()).setOrigin(0.5)
    }

    private createButtons() {
        this.drawButton = this.createActionButton(
            BATTLE_POSITIONS.drawButtonX - 95,
            BATTLE_POSITIONS.drawButtonY,
            'DRAW CARD',
            this.callbacks.onDrawCard,
            25,
            30
        )

        this.testWarButton = this.createActionButton(
            BATTLE_POSITIONS.drawButtonX + 115,
            BATTLE_POSITIONS.drawButtonY,
            'TEST WAR',
            this.callbacks.onTestWar,
            20,
            24
        )

        this.flipWarButton = this.createActionButton(
            BATTLE_POSITIONS.drawButtonX,
            BATTLE_POSITIONS.drawButtonY + 58,
            'FLIP WAR CARD',
            () => {},
            22,
            28
        )

        this.flipWarButton.setVisible(false)

        this.createPanel(
            275,
            647,
            730,
            74,
            this.colors.blackPanel,
            this.colors.goldStroke,
            0.86
        )

        this.attackButton = this.createActionButton(
            BATTLE_POSITIONS.attackButtonX,
            BATTLE_POSITIONS.actionBarY,
            'ATTACK',
            () => this.callbacks.onPlayerAction('Attack')
        )

        this.defendButton = this.createActionButton(
            BATTLE_POSITIONS.defendButtonX,
            BATTLE_POSITIONS.actionBarY,
            'DEFEND',
            () => this.callbacks.onPlayerAction('Defend')
        )

        this.battleCryButton = this.createActionButton(
            BATTLE_POSITIONS.battleCryButtonX,
            BATTLE_POSITIONS.actionBarY,
            'BATTLE CRY',
            () => this.callbacks.onPlayerAction('BattleCry')
        )

        this.chargeStrikeButton = this.createActionButton(
            BATTLE_POSITIONS.chargeStrikeButtonX,
            BATTLE_POSITIONS.actionBarY,
            'CHARGE STRIKE',
            () => this.callbacks.onPlayerAction('ChargeStrike')
        )

        this.saveButton = this.createActionButton(
            BATTLE_POSITIONS.saveButtonX,
            BATTLE_POSITIONS.actionBarY,
            'SAVE',
            () => this.callbacks.onPlayerAction('Save')
        )
    }

    showFlipWarButton(onClick: () => void) {
        this.flipWarButton.removeAllListeners('pointerdown')
        this.flipWarButton.on('pointerdown', onClick)
        this.flipWarButton.setVisible(true)
        this.flipWarButton.setAlpha(1)
    }

    hideFlipWarButton() {
        if (!this.flipWarButton) return
        this.flipWarButton.setVisible(false)
    }

    private createInfoBox(
        x: number,
        y: number,
        width: number,
        height: number,
        eyebrow: string,
        title: string,
        description: string,
        strokeColor: number
    ) {
        this.createPanel(x, y, width, height, this.colors.innerPanel, strokeColor, 0.92)

        this.scene.add.text(x + 18, y + 16, eyebrow, {
            fontSize: '14px',
            color: this.colors.gold,
            fontStyle: 'bold'
        })

        this.scene.add.text(x + 18, y + 45, title, {
            fontSize: '18px',
            color: '#f6f1e8',
            fontStyle: 'bold'
        })

        this.scene.add.text(x + 18, y + 72, description, {
            fontSize: '13px',
            color: '#c9bda8'
        })
    }

    private createPanel(
        x: number,
        y: number,
        width: number,
        height: number,
        fillColor: number,
        strokeColor: number,
        alpha = 0.9
    ) {
        this.scene.add.rectangle(x + 5, y + 5, width, height, 0x000000, 0.32)
            .setOrigin(0)

        const panel = this.scene.add.rectangle(x, y, width, height, fillColor, alpha)
            .setOrigin(0)

        panel.setStrokeStyle(2, strokeColor)

        return panel
    }

    private statStyle(color: string): Phaser.Types.GameObjects.Text.TextStyle {
        return {
            fontSize: '21px',
            color,
            fontStyle: 'bold'
        }
    }

    private labelStyle(): Phaser.Types.GameObjects.Text.TextStyle {
        return {
            fontSize: '14px',
            color: this.colors.paleGold,
            fontStyle: 'bold'
        }
    }

    createActionButton(
        x: number,
        y: number,
        label: string,
        onClick: () => void,
        fontSize = 17,
        horizontalPadding = 18
    ) {
        const button = this.scene.add.text(x, y, label, {
            fontSize: `${fontSize}px`,
            color: this.colors.paleGold,
            backgroundColor: '#14100c',
            fontStyle: 'bold',
            padding: { x: horizontalPadding, y: 10 }
        }).setOrigin(0.5).setInteractive({ useHandCursor: true })

        button.on('pointerover', () => {
            button.setScale(1.04)
            button.setColor('#ffffff')
            button.setBackgroundColor('#2a2117')
        })

        button.on('pointerout', () => {
            button.setScale(1)
            button.setColor(this.colors.paleGold)
            button.setBackgroundColor('#14100c')
        })

        button.on('pointerdown', onClick)

        return button
    }

    createOrRefreshDeckPiles() {
        this.enemyDrawPile?.destroy()
        this.playerDrawPile?.destroy()

        this.enemyDrawPile = createDeckPile(
            this.scene,
            BATTLE_POSITIONS.enemyPileX,
            BATTLE_POSITIONS.enemyPileY,
            `Enemy Deck: ${this.state.enemyDeckCount}`,
            getVisibleStackCount(this.state.enemyDeckCount)
        )

        this.playerDrawPile = createDeckPile(
            this.scene,
            BATTLE_POSITIONS.playerPileX,
            BATTLE_POSITIONS.playerPileY,
            `Your Deck: ${this.state.playerDeckCount}`,
            getVisibleStackCount(this.state.playerDeckCount)
        )
    }

    createOrRefreshWinPiles() {
        this.enemyWinPile?.destroy()
        this.playerWinPile?.destroy()

        this.enemyWinPile = createWinPile(
            this.scene,
            BATTLE_POSITIONS.enemyWinPileX,
            BATTLE_POSITIONS.enemyWinPileY,
            `Enemy Won: ${this.state.enemyWonCount}`,
            getVisibleStackCount(this.state.enemyWonCount)
        )

        this.playerWinPile = createWinPile(
            this.scene,
            BATTLE_POSITIONS.playerWinPileX,
            BATTLE_POSITIONS.playerWinPileY,
            `Your Won: ${this.state.playerWonCount}`,
            getVisibleStackCount(this.state.playerWonCount)
        )
    }

    updateText() {
        const warriorStats = this.combat.warrior.stats
        const enemyStats = this.combat.enemy.stats

        this.playerHpText.setText(`HP ${warriorStats.hp}/${warriorStats.maxHp}`)
        this.enemyHpText.setText(`HP ${enemyStats.hp}/${enemyStats.maxHp}`)

        this.playerMomentumText.setText(
            `Momentum ${formatMomentum(warriorStats.battleMomentum, warriorStats.maxMomentum)}`
        )

        this.enemyMomentumText.setText(
            `Momentum ${formatMomentum(enemyStats.battleMomentum, enemyStats.maxMomentum)}`
        )

        this.playerShieldText.setText(`Shield ${warriorStats.shield}`)
        this.enemyShieldText.setText(`Shield ${enemyStats.shield}`)

        this.cardsRemainingText.setText(`CENTER DRAW DECK: ${this.deck.length}`)
    }

    updateActionButtons(playerActionPending: boolean, isAnimating: boolean) {
        const momentum = this.combat.warrior.stats.battleMomentum
        const canAct = playerActionPending && !isAnimating && !this.combat.isBattleOver()
        const canDrawOrTest = !playerActionPending && !isAnimating && !this.combat.isBattleOver()

        this.setButtonState(this.attackButton, canAct && momentum >= 1)
        this.setButtonState(this.defendButton, canAct && momentum >= 1)
        this.setButtonState(this.battleCryButton, canAct && momentum >= 2)
        this.setButtonState(this.chargeStrikeButton, canAct && momentum >= 2)
        this.setButtonState(this.saveButton, canAct)

        this.setButtonState(this.drawButton, canDrawOrTest || this.combat.isBattleOver())
        this.setButtonState(this.testWarButton, canDrawOrTest)
    }

    setButtonState(button: Phaser.GameObjects.Text, enabled: boolean) {
        button.setAlpha(enabled ? 1 : 0.35)
    }

    setResult(text: string) {
        this.resultText.setText(text)
    }

    setEnemyIntent(text: string) {
        this.enemyIntentText.setText(`Enemy Intent: ${text}`)
    }
}