// src/game/characters/warrior/Warrior.ts

import { FighterStats } from "../../combat/CombatTypes";

export class Warrior {
  stats: FighterStats;

  cardBoostTurns: number = 0;

  constructor() {
    this.stats = {
      id: "warrior",
      name: "Warrior",

      hp: 20,
      maxHp: 20,

      battleMomentum: 0,
      maxMomentum: 3,

      shield: 0,
    };
  }

  gainMomentum() {
    this.stats.battleMomentum = Math.min(
      this.stats.battleMomentum + 1,
      this.stats.maxMomentum
    );
  }

  attack(enemy: FighterStats) {
    const momentum = this.stats.battleMomentum;

    if (momentum <= 0) return;

    let damage = momentum;

    if (momentum === 2) {
      damage = Math.random() < 0.35 ? 3 : 2;
    }

    if (momentum === 3) {
      damage = 3 + Math.floor(Math.random() * 3);
      // 3–5
    }

    const blockedDamage = Math.min(enemy.shield, damage);
    const finalDamage = damage - blockedDamage;

    enemy.shield -= blockedDamage;
    enemy.hp -= finalDamage;

    this.stats.battleMomentum = 0;
  }

  defend() {
    const momentum = this.stats.battleMomentum;

    if (momentum <= 0) return;

    if (momentum === 1) {
      this.stats.shield += 2;
    }

    if (momentum === 2) {
      this.stats.shield += 4;
    }

    if (momentum >= 3) {
      this.stats.shield += 6;
    }

    this.stats.battleMomentum = 0;
  }

  battleCry() {
    if (this.stats.battleMomentum < 2) return;

    this.cardBoostTurns = 3;

    this.stats.battleMomentum = 0;
  }

  chargeStrike(enemy: FighterStats) {
    const momentum = this.stats.battleMomentum;

    if (momentum < 2) return;

    let damage = momentum + 1;

    if (momentum >= 3) {
      damage = 5 + Math.floor(Math.random() * 2);
      // 5–6
    }

    const blockedDamage = Math.min(enemy.shield, damage);
    const finalDamage = damage - blockedDamage;

    enemy.shield -= blockedDamage;
    enemy.hp -= finalDamage;

    this.stats.battleMomentum = 0;
  }

  battleSense(enemyIntent: string | null): string {
    const chance = 0.33;

    if (Math.random() < chance) {
      return enemyIntent || "Unknown";
    }

    return "Unknown";
  }
}