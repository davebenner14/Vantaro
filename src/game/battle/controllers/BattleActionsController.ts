// src/game/battle/controllers/BattleActionsController.ts
// Handles Warrior action choices after a card round.
// This keeps Attack / Defend / Battle Cry / Charge Strike / Save out of GameScene.

import * as Phaser from 'phaser'

import { CombatEngine } from '../../combat/CombatEngine'
import { PlayerAction } from '../../combat/CombatTypes'
import { BattleUI } from '../ui/BattleUI'

type BattleActionsCallbacks = {
    getIsAnimating: () => boolean
    getPlayerActionPending: () => boolean
    setPlayerActionPending: (value: boolean) => void
    checkGameOver: () => void
}

export class BattleActionsController {
    constructor(
        private scene: Phaser.Scene,
        private combat: CombatEngine,
        private ui: BattleUI,
        private callbacks: BattleActionsCallbacks
    ) {}

    handlePlayerAction(action: PlayerAction) {
        if (this.callbacks.getIsAnimating()) return

        if (!this.callbacks.getPlayerActionPending()) {
            this.ui.setResult('Draw a card first.')
            return
        }

        const warrior = this.combat.warrior
        const enemy = this.combat.enemy

        if ((action === 'Attack' || action === 'Defend') && warrior.stats.battleMomentum < 1) {
            this.ui.setResult('Not enough Battle Momentum.')
            return
        }

        if ((action === 'BattleCry' || action === 'ChargeStrike') && warrior.stats.battleMomentum < 2) {
            this.ui.setResult('Need at least 2 Battle Momentum.')
            return
        }

        if (action === 'Attack') {
            warrior.attack(enemy.stats)
            this.ui.setResult('Warrior attacks!')
        }

        if (action === 'Defend') {
            warrior.defend()
            this.ui.setResult('Warrior defends!')
        }

        if (action === 'BattleCry') {
            warrior.battleCry()
            this.ui.setResult('Battle Cry activated! Your next 3 cards gain +1.')
        }

        if (action === 'ChargeStrike') {
            warrior.chargeStrike(enemy.stats)
            this.ui.setResult('Charge Strike lands!')
        }

        if (action === 'Save') {
            this.ui.setResult('You save your Battle Momentum.')
        }

        this.scene.time.delayedCall(400, () => {
            enemy.resolveIntent(warrior.stats)

            this.callbacks.setPlayerActionPending(false)
            this.ui.setEnemyIntent('Unknown')

            this.ui.updateText()
            this.callbacks.checkGameOver()

            if (!this.combat.isBattleOver()) {
                this.ui.setResult(`${this.ui.resultText.text} Click Draw Card for next round.`)
            }

            this.ui.updateActionButtons(
                this.callbacks.getPlayerActionPending(),
                this.callbacks.getIsAnimating()
            )
        })
    }
}