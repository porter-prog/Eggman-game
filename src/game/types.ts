export type ResourceKey = "rings" | "scrap" | "science" | "chaos";
export type Owner = "eggman" | "heroes" | "neutral";
export type Difficulty = "genius" | "mad" | "lord";
export type UnitRole =
  | "ground"
  | "air"
  | "water"
  | "heavy"
  | "elite"
  | "science"
  | "intel";

export type StructSpecial =
  | "radar"
  | "prison"
  | "extractor"
  | "depot"
  | "jammer"
  | "media"
  | "academy"
  | "shipyard";

export interface UnitDef {
  id: string;
  name: string;
  en: string;
  icon: string;
  role: UnitRole;
  rings: number;
  scrap: number;
  chaos?: number;
  upkeep: number;
  atk: number;
  def: number;
  build: number;
  tech?: string;
  antiHero?: number;
  antiFort?: number;
  desc: string;
  tag?: string;
}

export interface StructDef {
  id: string;
  name: string;
  icon: string;
  rings: number;
  scrap: number;
  upkeep: number;
  yields: Partial<Record<ResourceKey, number>>;
  fort: number;
  assembly?: number;
  energy?: number;
  slots: number;
  tech?: string;
  desc: string;
  special?: StructSpecial;
}

export interface ZoneDef {
  id: string;
  name: string;
  code: string;
  x: number;
  y: number;
  yields: Partial<Record<ResourceKey, number>>;
  energy: number;
  defense: number;
  slots: number;
  act: number;
  threat: number;
  emerald?: boolean;
  hue: string;
  ring: string;
  links: string[];
  favored: UnitRole[];
  terrain: string;
  desc: string;
  homeHero?: string;
}

export interface TechMods {
  atk?: number;
  def?: number;
  income?: number;
  science?: number;
  energy?: number;
  assembly?: number;
  fort?: number;
  chaos?: number;
  threatGrowth?: number;
  unrest?: number;
  supplyRange?: number;
  intel?: number;
  emeraldFast?: boolean;
  cp?: number;
  heroPower?: number;
  unitDiscount?: number;
}

export interface TechDef {
  id: string;
  name: string;
  branch: "robotics" | "engineering" | "chaos";
  cost: number;
  requires?: string[];
  desc: string;
  unlocksUnits?: string[];
  unlocksStructs?: string[];
  mods: TechMods;
}

export type HeroAbility =
  | "doubleRaid"
  | "sabotage"
  | "inspire"
  | "guardian"
  | "steal"
  | "rival"
  | "psychic"
  | "fleet";

export interface HeroDef {
  id: string;
  name: string;
  title: string;
  color: string;
  power: number;
  act: number;
  ability: HeroAbility;
  desc: string;
}

export interface ZoneState {
  owner: Owner;
  garrison: Record<string, number>;
  structures: string[];
  threat: number;
  heldTurns: number;
  emeraldTaken: boolean;
  heroId: string | null;
  sabotage: number;
  vet: number;
  supplied: boolean;
}

export interface HeroState {
  power: number;
  captured: boolean;
  hits: number;
  cooldown: number;
  grudge: number;
}

export interface LogEntry {
  turn: number;
  text: string;
  kind: "good" | "bad" | "info" | "story";
}

export interface Dialogue {
  who: string;
  text: string;
  side?: "left" | "right";
}

export interface BattleReport {
  kind: "assault" | "raid" | "rebellion" | "op";
  zoneId: string;
  title: string;
  atkName: string;
  defName: string;
  atkPower: number;
  defPower: number;
  win: boolean;
  atkLosses: Record<string, number>;
  defLosses: Record<string, number>;
  notes: string[];
}

export interface GameState {
  diff: Difficulty;
  turn: number;
  act: number;
  rings: number;
  scrap: number;
  science: number;
  chaos: number;
  reserve: Record<string, number>;
  zones: Record<string, ZoneState>;
  techProgress: Record<string, number>;
  researched: string[];
  research: string | null;
  heroes: Record<string, HeroState>;
  cp: number;
  assemblyUsed: number;
  emeralds: number;
  deathEgg: number;
  globalThreat: number;
  doctrine: string | null;
  doctrineOffered: boolean;
  intel: number;
  log: LogEntry[];
  usedEvents: string[];
  pendingEvent: string | null;
  pendingCutscene: { dialogues: Dialogue[]; kind: "act" | "ending" | "interlude" } | null;
  reports: BattleReport[];
  summary: string[];
  built: number;
  battlesWon: number;
  battlesLost: number;
  capturedHeroes: number;
  launches: number;
  status: "play" | "final" | "over";
  ending: "victory" | "defeat" | null;
  lastRaidTargets: string[];
  seenInterludes: string[];
}
