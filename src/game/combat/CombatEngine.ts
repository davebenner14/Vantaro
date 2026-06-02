// src/game/combat/CombatEngine.ts

import { Warrior } from "../characters/warrior/Warrior";
import { TrainingBandit } from "../enemies/enemies/TrainingBandit";

export class CombatEngine {
  warrior: Warrior;
  enemy: TrainingBandit;

  currentRound: number = 1;

  constructor() {
    this.warrior = new Warrior();
    this.enemy = new TrainingBandit();
  }

  startRound() {
    console.log(`--- ROUND ${this.currentRound} ---`);

    this.warrior.gainMomentum();
    this.enemy.gainMomentum();

    this.enemy.setIntent();

    const sensedIntent = this.warrior.battleSense(
      this.enemy.stats.intent
    );

    console.log(
      `Enemy Intent: ${sensedIntent}`
    );

    console.log(
      `Warrior Momentum: ${this.warrior.stats.battleMomentum}`
    );

    console.log(
      `Enemy Momentum: ${this.enemy.stats.battleMomentum}`
    );
  }

  endRound() {
    this.currentRound += 1;
  }

  isBattleOver(): boolean {
    return (
      this.warrior.stats.hp <= 0 ||
      this.enemy.stats.hp <= 0
    );
  }
}