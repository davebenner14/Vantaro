// src/game/combat/CombatTypes.ts

export type EnemyIntent =
  | "Attack"
  | "Defend"
  | "Charge";

export type PlayerAction =
  | "Attack"
  | "Defend"
  | "BattleCry"
  | "ChargeStrike"
  | "Save";

export interface FighterStats {
  id: string;
  name: string;

  hp: number;
  maxHp: number;

  battleMomentum: number;
  maxMomentum: number;

  shield: number;
}

export interface EnemyStats extends FighterStats {
  intent: EnemyIntent | null;
}