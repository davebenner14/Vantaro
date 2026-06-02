// src/game/enemies/enemies/TrainingBandit.ts

import {
  EnemyIntent,
  EnemyStats,
} from "../../combat/CombatTypes";

export class TrainingBandit {
  stats: EnemyStats;

  constructor() {
    this.stats = {
      id: "training_bandit",
      name: "Training Bandit",

      hp: 18,
      maxHp: 18,

      battleMomentum: 0,
      maxMomentum: 3,

      shield: 0,

      intent: null,
    };
  }

  gainMomentum() {
    this.stats.battleMomentum = Math.min(
      this.stats.battleMomentum + 1,
      this.stats.maxMomentum
    );
  }

  chooseIntent(): EnemyIntent {
    const { hp, battleMomentum } = this.stats;

    if (battleMomentum >= 3) {
      return "Attack";
    }

    if (hp <= 6 && Math.random() < 0.4) {
      return "Defend";
    }

    if (Math.random() < 0.65) {
      return "Attack";
    }

    return "Charge";
  }

  setIntent() {
    this.stats.intent = this.chooseIntent();
  }

  resolveIntent(player: {
    hp: number;
    shield: number;
  }) {
    if (!this.stats.intent) return;

    if (this.stats.intent === "Attack") {
      let damage = Math.max(
        1,
        this.stats.battleMomentum
      );

      if (this.stats.battleMomentum >= 3) {
        damage = 4;
      }

      const blockedDamage = Math.min(
        player.shield,
        damage
      );

      const finalDamage =
        damage - blockedDamage;

      player.shield -= blockedDamage;
      player.hp -= finalDamage;

      this.stats.battleMomentum = 0;
    }

    if (this.stats.intent === "Defend") {
      this.stats.shield += 3;

      this.stats.battleMomentum = 0;
    }

    this.stats.intent = null;
  }
}