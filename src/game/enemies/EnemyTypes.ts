// src/game/enemies/EnemyTypes.ts

export type EnemyIntent = "Attack" | "Defend" | "Charge";

export interface EnemyStats {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  battleMomentum: number;
  maxMomentum: number;
  shield: number;
  intent: EnemyIntent | null;
}