export interface GameActions {
  buildUnits(unitId: string, count: number): void;
  buildStruct(zoneId: string, structId: string): void;
  buildStructMany(zoneId: string, structId: string, count: number): void;
  demolish(zoneId: string, idx: number): void;
  demolishStructType(zoneId: string, structId: string, count: number): void;
  chooseDoctrine(id: string): void;
  setResearch(techId: string | null): void;
  assault(zoneId: string, force: Record<string, number>): void;
  reinforce(zoneId: string, force: Record<string, number>): void;
  recall(zoneId: string): void;
  recycle(force: Record<string, number>): void;
  runOp(opId: string, zoneId?: string): void;
  deployEggman(zoneId: string): void;
  eggmanStrike(zoneId: string): void;
  fundDeathEgg(): void;
  launch(): void;
  endTurn(): void;
  notify(msg: string): void;
}
