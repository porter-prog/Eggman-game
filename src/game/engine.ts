import {
  DIFFS,
  DOCTRINES,
  EMERALDS_TOTAL,
  HEROES,
  HERO_MAP,
  HQ_ID,
  STRUCT_MAP,
  TECH_MAP,
  UNITS,
  UNIT_MAP,
  VET_NAMES,
  ZONES,
  ZONE_MAP,
} from "./data";
import { EVENTS, EVENT_MAP } from "./events";
import {
  ACTS,
  ENDING_DEFEAT,
  ENDING_VICTORY,
  INTERLUDES,
  RETREAT,
} from "./story";
import type {
  BattleReport,
  Difficulty,
  GameState,
  HeroState,
  ResourceKey,
  UnitRole,
  ZoneState,
} from "./types";

export const SAVE_KEY = "eggman-empire-save-v3";

const ECONOMY_SCALE = 10;
const ASSEMBLY_SCALE = 35;
const BASE_ASSEMBLY = 120;
const BASE_CONSTRUCTION = 20;
const ENEMY_DEFENSE_SCALE = 55;
const HERO_POWER_SCALE = 18;
const DEATH_EGG_SECTION_STEP = 8;
const DEATH_EGG_SLOTS_PER_SECTION = 6;


function clone<T>(v: T): T {
  return structuredClone(v);
}
function rnd(a: number, b: number) {
  return a + Math.random() * (b - a);
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function sum(o: Record<string, number>) {
  return Object.values(o).reduce((a, b) => a + b, 0);
}

export function log(
  s: GameState,
  text: string,
  kind: "good" | "bad" | "info" | "story" = "info",
) {
  s.log.unshift({ turn: s.turn, text, kind });
  if (s.log.length > 160) s.log.pop();
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

/** Изменить мировую угрозу прозрачно: причина сохраняется в отчёте хода. */
function changeThreat(s: GameState, delta: number, label: string) {
  if (!Number.isFinite(delta) || Math.abs(delta) < 0.01) return;
  const before = s.globalThreat;
  s.globalThreat = clamp(s.globalThreat + delta, 0, 100);
  const real = s.globalThreat - before;
  if (Math.abs(real) >= 0.01) {
    s.threatLog.push({ label, delta: Math.round(real * 10) / 10 });
  }
}

function brownoutBattleMult(s: GameState) {
  if (!isBrownout(s)) return 1;
  return s.researched.includes("grid") ? 0.8 : 0.65;
}

/* ------------------------------------------------------------------ setup */

export function createGame(diff: Difficulty): GameState {
  const zones: Record<string, ZoneState> = {};
  for (const z of ZONES) {
    zones[z.id] = {
      owner: z.id === HQ_ID ? "eggman" : "neutral",
      garrison: {},
      structures: z.id === HQ_ID ? ["factory", "battery"] : [],
      threat: 0,
      heldTurns: 0,
      emeraldTaken: false,
      heroId: z.homeHero ?? null,
      sabotage: 0,
      vet: 0,
      supplied: true,
    };
  }
  const heroes: Record<string, HeroState> = {};
  for (const h of HEROES) {
    heroes[h.id] = { power: h.power, captured: false, hits: 0, cooldown: 0, grudge: 0 };
  }
  const s: GameState = {
    diff,
    turn: 1,
    act: 1,
    rings: 8000,
    scrap: 5000,
    science: 260,
    chaos: 25,
    intel: 25,
    reserve: { motobug: 120, chopper: 60, crabmeat: 80, caterkiller: 30 },
    zones,
    techProgress: {},
    researched: [],
    research: null,
    heroes,
    eggman: { zoneId: HQ_ID, cooldown: 0, integrity: 100, sorties: 0 },
    cp: 3,
    assemblyUsed: 0,
    constructionUsed: 0,
    emeralds: 0,
    deathEgg: 0,
    globalThreat: 8,
    threatLog: [],
    doctrine: null,
    doctrineOffered: false,
    log: [],
    usedEvents: [],
    pendingEvent: null,
    pendingCutscene: { dialogues: ACTS[0].intro, kind: "act" },
    reports: [],
    summary: [],
    built: 0,
    battlesWon: 0,
    battlesLost: 0,
    capturedHeroes: 0,
    releasedHeroes: 0,
    launches: 0,
    status: "play",
    ending: null,
    endCause: null,
    lastRaidTargets: [],
    seenInterludes: ["v32_scale_migration"],
    disinfo: 0,
  };
  log(s, "Death Egg выведен на геосинхронную орбиту. Операция «Империя» начата.", "story");
  return s;
}

/* -------------------------------------------------------------- modifiers */

export function mods(s: GameState) {
  const m = {
    atk: 0,
    def: 0,
    income: 0,
    science: 0,
    energy: 0,
    assembly: 0,
    fort: 0,
    chaos: 0,
    threatGrowth: 0,
    unrest: 0,
    supplyRange: 0,
    intel: 0,
    cp: 0,
    heroPower: 0,
    unitDiscount: 0,
    emeraldFast: false,
  };
  for (const id of s.researched) {
    const t = TECH_MAP[id];
    if (!t) continue;
    m.atk += t.mods.atk ?? 0;
    m.def += t.mods.def ?? 0;
    m.income += t.mods.income ?? 0;
    m.science += t.mods.science ?? 0;
    m.energy += t.mods.energy ?? 0;
    m.assembly += t.mods.assembly ?? 0;
    m.fort += t.mods.fort ?? 0;
    m.chaos += t.mods.chaos ?? 0;
    m.threatGrowth += t.mods.threatGrowth ?? 0;
    m.unrest += t.mods.unrest ?? 0;
    m.supplyRange += t.mods.supplyRange ?? 0;
    m.intel += t.mods.intel ?? 0;
    m.cp += t.mods.cp ?? 0;
    m.heroPower += t.mods.heroPower ?? 0;
    m.unitDiscount += t.mods.unitDiscount ?? 0;
    m.emeraldFast = m.emeraldFast || !!t.mods.emeraldFast;
  }
  const doc = DOCTRINES.find((d) => d.id === s.doctrine);
  if (doc) {
    const dm = doc.mods as Record<string, number>;
    m.atk += dm.atk ?? 0;
    m.def += dm.def ?? 0;
    m.income += dm.income ?? 0;
    m.science += dm.science ?? 0;
    m.assembly += dm.assembly ?? 0;
    m.unrest += dm.unrest ?? 0;
    m.cp += dm.cp ?? 0;
    m.unitDiscount += dm.unitDiscount ?? 0;
    m.threatGrowth += dm.threatGrowth ?? 0;
  }
  m.unrest = clamp(m.unrest, 0, 0.75);
  m.threatGrowth = clamp(m.threatGrowth, -0.5, 0.75);
  return m;
}

/* ----------------------------------------------------------------- supply */

/** Зоны, связанные с DEATH EGGОМ цепочкой контролируемых секторов.
 *  Депо и технология логистики расширяют радиус «проброса» через чужие зоны. */
export function computeSupply(s: GameState): Record<string, boolean> {
  const range = 0 + mods(s).supplyRange;
  const owned = new Set(
    Object.keys(s.zones).filter((id) => s.zones[id].owner === "eggman"),
  );
  const depots = new Set(
    Object.keys(s.zones).filter((id) =>
      s.zones[id].structures.some((st) => STRUCT_MAP[st]?.special === "depot"),
    ),
  );
  const supplied: Record<string, boolean> = {};
  for (const id of owned) supplied[id] = false;

  // BFS от штаба и от каждого депо через свои зоны
  const roots = [HQ_ID, ...Array.from(depots)].filter((id) => owned.has(id));
  const queue: { id: string; slack: number }[] = roots.map((id) => ({
    id,
    slack: range,
  }));
  const best: Record<string, number> = {};
  while (queue.length) {
    const cur = queue.shift()!;
    if (best[cur.id] !== undefined && best[cur.id] >= cur.slack) continue;
    best[cur.id] = cur.slack;
    if (owned.has(cur.id)) supplied[cur.id] = true;
    const z = ZONE_MAP[cur.id];
    if (!z) continue;
    for (const nb of z.links) {
      if (owned.has(nb)) queue.push({ id: nb, slack: range });
      else if (cur.slack > 0) queue.push({ id: nb, slack: cur.slack - 1 });
    }
  }
  return supplied;
}

export function refreshSupply(s: GameState) {
  const sup = computeSupply(s);
  for (const id of Object.keys(s.zones)) {
    s.zones[id].supplied = s.zones[id].owner === "eggman" ? !!sup[id] : true;
  }
}

/** Можно ли штурмовать: цель должна граничить с территорией империи. */
export function canReach(s: GameState, zoneId: string): boolean {
  const z = ZONE_MAP[zoneId];
  if (!z) return false;
  return z.links.some((nb) => s.zones[nb]?.owner === "eggman");
}

export function unsuppliedPenalty(s: GameState) {
  return s.researched.includes("logistics") ? 0.5 : 1;
}

/* ------------------------------------------------------------- production */

export function production(s: GameState) {
  const m = mods(s);
  const p = { rings: 0, scrap: 0, science: 0, chaos: 0, energy: 0 };
  const pen = unsuppliedPenalty(s);
  for (const z of ZONES) {
    const zs = s.zones[z.id];
    if (zs.owner !== "eggman") continue;
    const cut = zs.supplied ? 1 : 1 - 0.5 * pen;
    p.rings += (z.yields.rings ?? 0) * cut;
    p.scrap += (z.yields.scrap ?? 0) * cut;
    p.science += (z.yields.science ?? 0) * cut;
    p.chaos += z.yields.chaos ?? 0;
    p.energy += z.energy;
    for (const stId of zs.structures) {
      const st = STRUCT_MAP[stId];
      if (!st) continue;
      p.rings += (st.yields.rings ?? 0) * cut;
      p.scrap += (st.yields.scrap ?? 0) * cut;
      p.science += (st.yields.science ?? 0) * cut;
      p.chaos += st.yields.chaos ?? 0;
      p.energy += st.energy ?? 0;
    }
  }
  const d = DIFFS[s.diff];
  const mult = (1 + m.income) * d.income;
  p.rings = Math.round(p.rings * mult * ECONOMY_SCALE);
  p.scrap = Math.round(p.scrap * mult * ECONOMY_SCALE);
  p.science = Math.round(p.science * (1 + m.income + m.science) * Math.max(1, ECONOMY_SCALE * 0.65));
  p.chaos += m.chaos;
  p.energy += m.energy;
  return p;
}

function unitEnergyUse(unitId: string, n: number) {
  // V3.2 scale: armies are counted in hundreds/thousands, so power draw is
  // logistical/battalion-level rather than one full energy point per tiny bot.
  return Math.ceil(((UNIT_MAP[unitId]?.upkeep ?? 0) * n) / 25);
}

export function energyUse(s: GameState) {
  let u = 0;
  for (const [id, n] of Object.entries(s.reserve)) u += unitEnergyUse(id, n);
  for (const zs of Object.values(s.zones)) {
    for (const [id, n] of Object.entries(zs.garrison)) u += unitEnergyUse(id, n);
    for (const st of zs.structures) u += STRUCT_MAP[st]?.upkeep ?? 0;
  }
  return u;
}

export function intelIncome(s: GameState) {
  let v = mods(s).intel;
  for (const zs of Object.values(s.zones)) {
    if (zs.owner !== "eggman") continue;
    for (const stId of zs.structures) v += STRUCT_MAP[stId]?.intel ?? 0;
  }
  return v;
}

export function isBrownout(s: GameState) {
  return energyUse(s) > production(s).energy;
}

export function countStruct(s: GameState, structId: string) {
  let n = 0;
  for (const zs of Object.values(s.zones))
    for (const st of zs.structures) if (st === structId) n += 1;
  return n;
}

export function hasStruct(s: GameState, special: string) {
  return Object.values(s.zones).some((zs) =>
    zs.structures.some((st) => STRUCT_MAP[st]?.special === special),
  );
}

export function zoneHasStruct(s: GameState, zoneId: string, special: string) {
  return !!s.zones[zoneId]?.structures.some(
    (st) => STRUCT_MAP[st]?.special === special,
  );
}

export function assemblyMax(s: GameState) {
  let a = BASE_ASSEMBLY + mods(s).assembly * ASSEMBLY_SCALE;
  for (const zs of Object.values(s.zones)) {
    if (zs.owner !== "eggman") continue;
    for (const st of zs.structures) a += (STRUCT_MAP[st]?.assembly ?? 0) * ASSEMBLY_SCALE;
  }
  return Math.round(a);
}

export function assemblyLeft(s: GameState) {
  return Math.max(0, assemblyMax(s) - s.assemblyUsed);
}

export function constructionMax(s: GameState) {
  let c = BASE_CONSTRUCTION + Math.max(0, s.act - 1) * 3 + Math.floor(s.deathEgg / 16) * 2;
  if (s.researched.includes("eng1")) c += 3;
  if (s.researched.includes("eng2")) c += 5;
  if (s.researched.includes("eng3")) c += 6;
  if (s.researched.includes("massprod")) c += 5;
  for (const zs of Object.values(s.zones)) {
    if (zs.owner !== "eggman") continue;
    for (const stId of zs.structures) {
      if (stId === "factory") c += 1;
      else if (stId === "megafactory") c += 4;
      else if (stId === "nanoforge") c += 7;
      else if (stId === "shipyard") c += 3;
      else if (stId === "depot") c += 1;
      else if (stId === "commandnode") c += 1;
    }
  }
  return Math.round(c);
}

export function constructionLeft(s: GameState) {
  return Math.max(0, constructionMax(s) - (s.constructionUsed ?? 0));
}

export function structBuildNeed(_s: GameState, structId: string, count = 1) {
  const st = STRUCT_MAP[structId];
  if (!st || count <= 0) return 0;
  const energyComplexity = Math.max(0, st.energy ?? 0) / 12;
  const defenseComplexity = Math.max(0, st.fort) * 20;
  const industryComplexity = (st.assembly ?? 0) * 0.8 + (st.intel ?? 0) * 0.5;
  const costComplexity = (st.rings + st.scrap) / 120;
  const upkeepComplexity = st.upkeep * 0.5;
  const per = Math.max(
    1,
    Math.ceil(st.slots * 4 + energyComplexity + defenseComplexity + industryComplexity + costComplexity + upkeepComplexity),
  );
  return per * Math.floor(count);
}

export function cpMax(s: GameState) {
  return 3 + Math.floor((s.act - 1) * 0.8) + mods(s).cp;
}

export function deathEggExtraSlots(s: GameState) {
  return Math.floor(s.deathEgg / DEATH_EGG_SECTION_STEP) * DEATH_EGG_SLOTS_PER_SECTION;
}

export function zoneSlots(s: GameState, zoneId: string) {
  const base = ZONE_MAP[zoneId]?.slots ?? 0;
  return zoneId === HQ_ID ? base + deathEggExtraSlots(s) : base;
}

export function intelTacticalBonus(s: GameState) {
  return Math.min(0.18, s.intel / 600);
}

export function chaosReserveBonus(s: GameState) {
  return Math.min(0.22, s.chaos / 450);
}

function tacticalBattleMult(s: GameState) {
  return 1 + intelTacticalBonus(s) + chaosReserveBonus(s);
}

function casualtyControlBonus(s: GameState) {
  return Math.min(0.16, s.intel / 900 + s.chaos / 1400);
}

export function eggmanPower(s: GameState) {
  const e = s.eggman ?? { zoneId: HQ_ID, cooldown: 0, integrity: 100, sorties: 0 };
  let p = 520 + s.act * 90 + s.deathEgg * 3 + s.researched.length * 12;
  if (s.researched.includes("eng1")) p += 80;
  if (s.researched.includes("eng2")) p += 120;
  if (s.researched.includes("robotics3")) p += 140;
  if (s.researched.includes("chaos3")) p += 180;
  if (s.researched.includes("final")) p += 260;
  p *= 0.55 + clamp(e.integrity, 0, 100) / 220;
  return Math.round(p * (1 + chaosReserveBonus(s) * 0.6 + intelTacticalBonus(s) * 0.45));
}

export function eggmanReady(s: GameState) {
  return (s.eggman?.cooldown ?? 0) <= 0 && (s.eggman?.integrity ?? 100) >= 35;
}

export function eggmanLocationName(s: GameState) {
  const id = s.eggman?.zoneId;
  return id ? (ZONE_MAP[id]?.name ?? id) : "Egg Mobile";
}

/* ------------------------------------------------------------ battle math */

export function fortMult(s: GameState, zoneId: string) {
  const zs = s.zones[zoneId];
  if (!zs) return 1;
  let f = 1 + mods(s).fort;
  for (const st of zs.structures) f += STRUCT_MAP[st]?.fort ?? 0;
  return f;
}

export function vetMult(zs: ZoneState | undefined) {
  return 1 + 0.1 * Math.min(3, zs?.vet ?? 0);
}

export function vetName(zs: ZoneState | undefined) {
  return VET_NAMES[Math.min(3, Math.max(0, zs?.vet ?? 0))];
}

/** Бонус рода войск за ландшафт зоны (+25% к атаке/обороне профильных). */
export function terrainMult(zoneId: string, role: UnitRole) {
  const z = ZONE_MAP[zoneId];
  if (!z) return 1;
  return z.favored.includes(role) ? 1.25 : 1;
}

export function forceAtk(s: GameState, force: Record<string, number>, zoneId?: string) {
  let atk = 0;
  for (const [id, n] of Object.entries(force)) {
    const u = UNIT_MAP[id];
    if (!u) continue;
    atk += u.atk * n * (zoneId ? terrainMult(zoneId, u.role) : 1);
  }
  return atk * (1 + mods(s).atk) * brownoutBattleMult(s) * tacticalBattleMult(s);
}

export function forceAntiFort(force: Record<string, number>) {
  let best = 0;
  for (const [id, n] of Object.entries(force)) {
    if (n > 0) best = Math.max(best, UNIT_MAP[id]?.antiFort ?? 0);
  }
  return best;
}

export function antiHeroPower(force: Record<string, number>) {
  let a = 0;
  for (const [id, n] of Object.entries(force)) a += (UNIT_MAP[id]?.antiHero ?? 0) * n;
  return a;
}

export function garrisonDef(s: GameState, zoneId: string) {
  const zs = s.zones[zoneId];
  if (!zs) return 0;
  let d = 8;
  for (const [id, n] of Object.entries(zs.garrison)) {
    const u = UNIT_MAP[id];
    if (!u) continue;
    d += u.def * n * terrainMult(zoneId, u.role);
  }
  if (s.eggman?.zoneId === zoneId && s.eggman.integrity > 0) {
    d += eggmanPower(s) * 0.75;
  }
  const supply = zs.supplied ? 1 : 1 - 0.25 * unsuppliedPenalty(s);
  return (
    d *
    (1 + mods(s).def) *
    fortMult(s, zoneId) *
    vetMult(zs) *
    supply *
    brownoutBattleMult(s) *
    tacticalBattleMult(s)
  );
}

export function zoneDef(s: GameState, zoneId: string) {
  const z = ZONE_MAP[zoneId];
  const zs = s.zones[zoneId];
  if (!z || !zs) return 0;
  let d = z.defense * DIFFS[s.diff].hero;
  if (zs.heroId && !s.heroes[zs.heroId]?.captured) {
    const h = HERO_MAP[zs.heroId];
    if (h) d += s.heroes[h.id].power * 1.7 * DIFFS[s.diff].hero;
  }
  return d * ENEMY_DEFENSE_SCALE * (1 - Math.min(0.5, zs.sabotage));
}


export function assaultWinLossFraction(aScore: number, dScore: number) {
  const pressure = dScore / Math.max(1, aScore);
  // V3.1: successful attacks should still hurt, but a green forecast must not
  // secretly mean losing half of the strike group.  The old curve was
  // 20% + 40% * pressure, capped at 60%; this one keeps attrition strategic
  // while making 2:1+ superiority feel meaningfully safer.
  return clamp(0.12 + 0.33 * pressure, 0.12, 0.52);
}

function unitMaterialValue(unitId: string) {
  const u = UNIT_MAP[unitId];
  if (!u) return 0;
  return Math.max(1, u.scrap + Math.round(u.rings * 0.5) + (u.chaos ?? 0) * 10);
}

function salvageScrap(losses: Record<string, number>, rate: number) {
  let gained = 0;
  for (const [id, n] of Object.entries(losses)) {
    gained += Math.round(unitMaterialValue(id) * rate) * n;
  }
  return gained;
}

export function zoneValue(zoneId: string) {
  const z = ZONE_MAP[zoneId];
  if (!z) return 0;
  return (
    (z.yields.rings ?? 0) +
    (z.yields.scrap ?? 0) * 2 +
    (z.yields.science ?? 0) * 3 +
    (z.emerald ? 40 : 0)
  );
}

export function ownedZoneIds(s: GameState) {
  return Object.keys(s.zones).filter(
    (id) => s.zones[id].owner === "eggman" && id !== HQ_ID,
  );
}

export function zoneLocked(s: GameState, zoneId: string) {
  return ZONE_MAP[zoneId].act > s.act;
}

export function unlockedUnits(s: GameState) {
  return UNITS.filter((u) => !u.tech || s.researched.includes(u.tech));
}

export function unitCost(s: GameState, unitId: string) {
  const u = UNIT_MAP[unitId];
  const m = mods(s);
  const disc = (s.researched.includes("eng1") ? 0.85 : 1) * (1 - m.unitDiscount);
  return {
    rings: Math.round(u.rings * disc),
    scrap: Math.round(u.scrap * disc),
    chaos: u.chaos ?? 0,
  };
}

export function unitLineBonus(s: GameState, unitId: string) {
  const u = UNIT_MAP[unitId];
  if (!u) return 0;
  let bonus = 0;
  for (const zs of Object.values(s.zones)) {
    if (zs.owner !== "eggman") continue;
    for (const stId of zs.structures) {
      const st = STRUCT_MAP[stId];
      if (!st) continue;
      if (st.lineUnit === unitId || st.lineRole === u.role) bonus += st.lineBonus ?? 0;
    }
  }
  return clamp(bonus, 0, 0.75);
}

export function unitBuildNeed(s: GameState, unitId: string, count: number) {
  const u = UNIT_MAP[unitId];
  if (!u || count <= 0) return 0;
  const line = unitLineBonus(s, unitId);
  return Math.max(1, Math.ceil(u.build * count * (1 - line)));
}

export function armyTotals(s: GameState) {
  let atk = 0;
  let count = 0;
  const all: Record<string, number> = { ...s.reserve };
  for (const zs of Object.values(s.zones))
    for (const [id, n] of Object.entries(zs.garrison)) all[id] = (all[id] ?? 0) + n;
  for (const [id, n] of Object.entries(all)) {
    atk += (UNIT_MAP[id]?.atk ?? 0) * n;
    count += n;
  }
  return { atk: atk * (1 + mods(s).atk), count, all };
}

/* --------------------------------------------------------------- actions */

export interface Result {
  state: GameState;
  error?: string;
  report?: BattleReport;
  ok?: boolean;
}

function err(state: GameState, error: string): Result {
  return { state, error };
}

export function buildUnits(state: GameState, unitId: string, count: number): Result {
  const s = clone(state);
  const u = UNIT_MAP[unitId];
  if (!u) return err(state, "Неизвестная модель");
  count = Math.floor(count);
  if (count <= 0) return err(state, "Некорректное количество");
  if (count > 100000) return err(state, "Слишком крупный заказ: максимум 100000 за раз");
  if (u.tech && !s.researched.includes(u.tech)) return err(state, "Технология не изучена");
  const c = unitCost(s, unitId);
  const need = unitBuildNeed(s, unitId, count);
  if (assemblyLeft(s) < need)
    return err(state, `Нужно очков сборки: ${need}, доступно ${assemblyLeft(s)}`);
  if (s.rings < c.rings * count) return err(state, `Не хватает колец: ${c.rings * count - s.rings}`);
  if (s.scrap < c.scrap * count) return err(state, `Не хватает лома: ${c.scrap * count - s.scrap}`);
  if (s.chaos < c.chaos * count)
    return err(state, `Не хватает энергии Хаоса: ${c.chaos * count - s.chaos}`);
  s.rings -= c.rings * count;
  s.scrap -= c.scrap * count;
  s.chaos -= c.chaos * count;
  s.assemblyUsed += need;
  s.reserve[unitId] = (s.reserve[unitId] ?? 0) + count;
  s.built += count;
  log(s, `Конвейер: ${u.name} ×${count} принят в резерв.`, "good");
  return { state: s, ok: true };
}

export function buildStruct(state: GameState, zoneId: string, structId: string): Result {
  const s = clone(state);
  const st = STRUCT_MAP[structId];
  const zs = s.zones[zoneId];
  if (!st || !zs) return err(state, "Ошибка строительства");
  if (zs.owner !== "eggman") return err(state, "Сектор не под контролем империи");
  if (st.tech && !s.researched.includes(st.tech)) return err(state, "Технология не изучена");
  const used = zs.structures.reduce((a, id) => a + (STRUCT_MAP[id]?.slots ?? 1), 0);
  const buildNeed = structBuildNeed(s, structId, 1);
  if (used + st.slots > zoneSlots(s, zoneId))
    return err(state, "В секторе не осталось свободных слотов");
  if (constructionLeft(s) < buildNeed)
    return err(state, `Не хватает строительных бригад: ${buildNeed}, доступно ${constructionLeft(s)}`);
  if (s.rings < st.rings) return err(state, `Не хватает колец: ${st.rings - s.rings}`);
  if (s.scrap < st.scrap) return err(state, `Не хватает лома: ${st.scrap - s.scrap}`);
  s.rings -= st.rings;
  s.scrap -= st.scrap;
  s.constructionUsed = (s.constructionUsed ?? 0) + buildNeed;
  zs.structures.push(structId);
  if (st.special === "academy") zs.vet = Math.max(zs.vet, 2);
  refreshSupply(s);
  log(s, `${st.name} введён в строй: ${ZONE_MAP[zoneId].name}.`, "good");
  return { state: s, ok: true };
}

export function buildStructMany(
  state: GameState,
  zoneId: string,
  structId: string,
  count: number,
): Result {
  const s = clone(state);
  count = Math.floor(count);
  if (count <= 0) return err(state, "Некорректное количество объектов");
  if (count > 1000) return err(state, "Слишком большой строительный заказ: максимум 1000 за раз");
  const st = STRUCT_MAP[structId];
  const zs = s.zones[zoneId];
  if (!st || !zs) return err(state, "Ошибка строительства");
  if (zs.owner !== "eggman") return err(state, "Сектор не под контролем империи");
  if (st.tech && !s.researched.includes(st.tech)) return err(state, "Технология не изучена");

  let built = 0;
  let stop = "";
  const perBuild = structBuildNeed(s, structId, 1);
  for (let i = 0; i < count; i++) {
    const used = zs.structures.reduce((a, id) => a + (STRUCT_MAP[id]?.slots ?? 1), 0);
    if (used + st.slots > zoneSlots(s, zoneId)) {
      stop = "нет слотов";
      break;
    }
    if (constructionLeft(s) < perBuild) {
      stop = `не хватает строительных бригад: ${perBuild}, доступно ${constructionLeft(s)}`;
      break;
    }
    if (s.rings < st.rings) {
      stop = `не хватает колец: ${st.rings - s.rings}`;
      break;
    }
    if (s.scrap < st.scrap) {
      stop = `не хватает лома: ${st.scrap - s.scrap}`;
      break;
    }
    s.rings -= st.rings;
    s.scrap -= st.scrap;
    s.constructionUsed = (s.constructionUsed ?? 0) + perBuild;
    zs.structures.push(structId);
    if (st.special === "academy") zs.vet = Math.max(zs.vet, 2);
    built += 1;
  }
  if (built === 0) return err(state, stop || "Нельзя начать массовую стройку");
  refreshSupply(s);
  log(
    s,
    built === count
      ? `Массовая стройка: ${st.name} ×${built} введено в строй (${ZONE_MAP[zoneId].name}).`
      : `${st.name}: построено ${built}/${count}. Дальше нельзя: ${stop}.`,
    built === count ? "good" : "info",
  );
  return { state: s, ok: true };
}

export function demolish(state: GameState, zoneId: string, idx: number): Result {
  const s = clone(state);
  const zs = s.zones[zoneId];
  if (!zs || !zs.structures[idx]) return err(state, "Объект не найден");
  const st = STRUCT_MAP[zs.structures[idx]];
  zs.structures.splice(idx, 1);
  s.scrap += Math.round((st?.scrap ?? 0) * 0.5);
  refreshSupply(s);
  log(s, `${st?.name} демонтирован в ${ZONE_MAP[zoneId].name}.`, "info");
  return { state: s, ok: true };
}
export function demolishStructType(
  state: GameState,
  zoneId: string,
  structId: string,
  count: number,
): Result {
  const s = clone(state);
  const zs = s.zones[zoneId];
  const st = STRUCT_MAP[structId];
  count = Math.floor(count);
  if (!zs || !st || count <= 0) return err(state, "Объект не найден");
  if (zs.owner !== "eggman") return err(state, "Сектор не под контролем империи");
  let removed = 0;
  let gained = 0;
  for (let i = zs.structures.length - 1; i >= 0 && removed < count; i--) {
    if (zs.structures[i] !== structId) continue;
    zs.structures.splice(i, 1);
    gained += Math.round((st.scrap ?? 0) * 0.5);
    removed += 1;
  }
  if (removed <= 0) return err(state, "Объект не найден");
  s.scrap += gained;
  refreshSupply(s);
  log(s, `${st.name} демонтирован ×${removed} в ${ZONE_MAP[zoneId].name}. Возвращено ⚙️${gained}.`, "info");
  return { state: s, ok: true };
}


export function setResearch(state: GameState, techId: string | null): Result {
  const s = clone(state);
  if (techId === null) {
    s.research = null;
    return { state: s, ok: true };
  }
  const t = TECH_MAP[techId];
  if (!t) return err(state, "Нет такой технологии");
  if (s.researched.includes(techId)) return err(state, "Уже изучено");
  for (const r of t.requires ?? [])
    if (!s.researched.includes(r)) return err(state, `Сначала нужно: ${TECH_MAP[r].name}`);
  s.research = techId;
  log(s, `Приоритет НИОКР: ${t.name}.`, "info");
  return { state: s, ok: true };
}

export function chooseDoctrine(state: GameState, id: string): Result {
  const s = clone(state);
  const d = DOCTRINES.find((x) => x.id === id);
  if (!d) return err(state, "Неизвестная доктрина");
  if (s.doctrine) return err(state, "Доктрина уже принята");
  if (s.act < 2) return err(state, "Доктрина доступна со второго акта");
  s.doctrine = id;
  log(s, `Принята ${d.name}. Империя меняет курс.`, "story");
  return { state: s, ok: true };
}

function applyLosses(pool: Record<string, number>, frac: number) {
  const losses: Record<string, number> = {};
  const f = clamp(frac, 0, 1);
  for (const [id, n] of Object.entries(pool)) {
    let lost = 0;
    if (n <= 35) {
      for (let i = 0; i < n; i++) if (Math.random() < f) lost += 1;
    } else {
      // Large armies need fast attrition math; Sonic may cut through thousands.
      lost = Math.round(n * f * rnd(0.92, 1.08));
    }
    lost = clamp(lost, 0, n);
    if (lost > 0) {
      losses[id] = lost;
      const left = n - lost;
      if (left <= 0) delete pool[id];
      else pool[id] = left;
    }
  }
  return losses;
}

export function assault(
  state: GameState,
  zoneId: string,
  force: Record<string, number>,
): Result {
  const s = clone(state);
  if (zoneId === HQ_ID) return err(state, "Это ваша собственная станция");
  const zs = s.zones[zoneId];
  const z = ZONE_MAP[zoneId];
  if (!zs || !z) return err(state, "Сектор не найден");
  if (zoneLocked(s, zoneId)) return err(state, "Сектор не разведан — завершите текущий акт");
  if (zs.owner === "eggman") return err(state, "Сектор уже ваш");
  if (!canReach(s, zoneId))
    return err(state, "Нет коридора снабжения: нужен контроль над соседним сектором");
  if (s.cp < 1) return err(state, "Командные очки исчерпаны");
  if (sum(force) <= 0) return err(state, "Ударная группа пуста");
  for (const [id, n] of Object.entries(force))
    if ((s.reserve[id] ?? 0) < n) return err(state, "Недостаточно бадников в резерве");

  const atk = forceAtk(s, force, zoneId);
  const antiFort = forceAntiFort(force);
  const def = zoneDef(s, zoneId) * (1 - antiFort);
  const aScore = atk * rnd(0.9, 1.2);
  const dScore = def * rnd(0.9, 1.15);
  const win = aScore > dScore;

  s.cp -= 1;
  const pool: Record<string, number> = { ...force };
  const frac = win
    ? assaultWinLossFraction(aScore, dScore) * (1 - casualtyControlBonus(s))
    : rnd(0.42, 0.6) * (1 - casualtyControlBonus(s) * 0.5);
  const atkLosses = applyLosses(pool, frac);
  const salvage = salvageScrap(atkLosses, win ? 0.28 : 0.18);
  if (salvage > 0) s.scrap += salvage;

  const survivors: Record<string, number> = {};
  for (const [id, n] of Object.entries(force)) {
    s.reserve[id] = (s.reserve[id] ?? 0) - n;
    if ((s.reserve[id] ?? 0) <= 0) delete s.reserve[id];
    const back = n - (atkLosses[id] ?? 0);
    if (back > 0) survivors[id] = back;
  }

  const notes: string[] = [];
  if (salvage > 0)
    notes.push(`Аварийные бригады вернули ⚙️${salvage} лома с поля боя.`);
  if (antiFort > 0)
    notes.push(`Инженерный прорыв: укрепления цели пробиты на ${Math.round(antiFort * 100)}%.`);
  const heroHere = zs.heroId;

  if (win) {
    zs.garrison = {};
    for (const [id, n] of Object.entries(survivors)) zs.garrison[id] = n;
    zs.owner = "eggman";
    zs.threat = s.act === 1 ? 12 : 18;
    zs.heldTurns = 0;
    zs.heroId = null;
    zs.sabotage = 0;
    zs.vet = 1;
    if (zs.structures.length > 0 && Math.random() < 0.55) {
      const idx = Math.floor(Math.random() * zs.structures.length);
      const removed = STRUCT_MAP[zs.structures[idx]]?.name ?? "объект";
      zs.structures.splice(idx, 1);
      notes.push(`Сопутствующий ущерб: ${removed} уничтожен при штурме.`);
    }
    if (heroHere) {
      const hs = s.heroes[heroHere];
      hs.cooldown = 2;
      hs.grudge += 1;
      notes.push(`${HERO_MAP[heroHere].name} выбит с позиции и вне игры 2 хода. Счёт личный.`);
    }
    s.battlesWon += 1;
    changeThreat(s, 2, "успешный штурм");
    refreshSupply(s);
    log(s, `СЕКТОР ВЗЯТ: ${z.name}.`, "good");
  } else {
    for (const [id, n] of Object.entries(survivors)) {
      s.reserve[id] = (s.reserve[id] ?? 0) + n;
    }
    if (heroHere) s.heroes[heroHere].grudge += 1;
    s.battlesLost += 1;
    changeThreat(s, 4, "провал штурма");
    log(s, `ШТУРМ ОТБИТ: ${z.name}. Оборона устояла.`, "bad");
  }

  return {
    state: s,
    ok: true,
    report: {
      kind: "assault",
      zoneId,
      title: win ? "СЕКТОР ЗАХВАЧЕН" : "ШТУРМ ПРОВАЛЕН",
      atkName: "Имперская ударная группа",
      defName: (heroHere && !win ? `${HERO_MAP[heroHere].name} · ` : "") + z.name,
      atkPower: Math.round(aScore),
      defPower: Math.round(dScore),
      win,
      atkLosses,
      defLosses: {},
      notes,
    },
  };
}

export function reinforce(
  state: GameState,
  zoneId: string,
  force: Record<string, number>,
): Result {
  const s = clone(state);
  const zs = s.zones[zoneId];
  if (!zs) return err(state, "Сектор не найден");
  if (zs.owner !== "eggman") return err(state, "Сектор не под контролем империи");
  if (s.cp < 1) return err(state, "Командные очки исчерпаны");
  const total = sum(force);
  if (total <= 0) return err(state, "Не выбрано ни одного бадника");
  for (const [id, n] of Object.entries(force))
    if ((s.reserve[id] ?? 0) < n) return err(state, "Недостаточно бадников в резерве");
  s.cp -= 1;
  for (const [id, n] of Object.entries(force)) {
    s.reserve[id] = (s.reserve[id] ?? 0) - n;
    if (s.reserve[id] <= 0) delete s.reserve[id];
    zs.garrison[id] = (zs.garrison[id] ?? 0) + n;
  }
  log(s, `Гарнизон ${ZONE_MAP[zoneId].name} усилен (+${total}).`, "good");
  return { state: s, ok: true };
}

export function recall(state: GameState, zoneId: string): Result {
  const s = clone(state);
  const zs = s.zones[zoneId];
  if (!zs) return err(state, "Сектор не найден");
  const total = sum(zs.garrison);
  if (total <= 0) return err(state, "В секторе нет гарнизона");
  for (const [id, n] of Object.entries(zs.garrison))
    s.reserve[id] = (s.reserve[id] ?? 0) + n;
  zs.garrison = {};
  zs.vet = Math.max(0, zs.vet - 1);
  log(s, `Гарнизон ${ZONE_MAP[zoneId].name} отведён в резерв (${total}).`, "info");
  return { state: s, ok: true };
}

export function recycle(state: GameState, force: Record<string, number>): Result {
  const s = clone(state);
  let gained = 0;
  let n = 0;
  for (const [id, cnt] of Object.entries(force))
    if ((s.reserve[id] ?? 0) < cnt) return err(state, "Недостаточно бадников");
  for (const [id, cnt] of Object.entries(force)) {
    gained += Math.max(1, Math.round(unitMaterialValue(id) * 0.35)) * cnt;
    n += cnt;
    s.reserve[id] = (s.reserve[id] ?? 0) - cnt;
    if (s.reserve[id] <= 0) delete s.reserve[id];
  }
  if (n === 0) return err(state, "Нечего перерабатывать");
  s.scrap += gained;
  log(s, `Переплавлено ${n} корпусов. Возвращено лома: ${gained}.`, "info");
  return { state: s, ok: true };
}

export function deployEggman(state: GameState, zoneId: string): Result {
  const s = clone(state);
  const z = ZONE_MAP[zoneId];
  const zs = s.zones[zoneId];
  if (!z || !zs) return err(state, "Сектор не найден");
  s.eggman ??= { zoneId: HQ_ID, cooldown: 0, integrity: 100, sorties: 0 };
  if (zs.owner !== "eggman") return err(state, "Eggman может закрепиться только в секторе империи");
  if (!eggmanReady(s))
    return err(state, `Egg Mobile не готов: ремонт/перезарядка ${s.eggman.cooldown} ход., состояние ${s.eggman.integrity}%`);
  if (s.cp < 1) return err(state, "Нужно 1 командное очко");
  if (s.eggman.zoneId === zoneId) return err(state, "Eggman уже лично командует этим сектором");
  s.cp -= 1;
  s.eggman.zoneId = zoneId;
  s.eggman.cooldown = 1;
  log(s, `Eggman лично прибыл в ${z.name}. Оборона сектора получает супер-юнита.`, "story");
  return { state: s, ok: true };
}

export function eggmanStrike(state: GameState, zoneId: string): Result {
  const s = clone(state);
  const z = ZONE_MAP[zoneId];
  const zs = s.zones[zoneId];
  if (!z || !zs) return err(state, "Сектор не найден");
  if (zoneId === HQ_ID) return err(state, "Death Egg — ваш штаб");
  if (zoneLocked(s, zoneId)) return err(state, "Сектор ещё не разведан");
  if (zs.owner === "eggman") return err(state, "Для своих секторов используйте переброску Eggman");
  if (!canReach(s, zoneId)) return err(state, "Нужен коридор до цели");
  s.eggman ??= { zoneId: HQ_ID, cooldown: 0, integrity: 100, sorties: 0 };
  if (!eggmanReady(s))
    return err(state, `Egg Mobile не готов: ремонт/перезарядка ${s.eggman.cooldown} ход., состояние ${s.eggman.integrity}%`);
  if (s.cp < 1) return err(state, "Нужно 1 командное очко");
  const ringCost = 350;
  const chaosCost = 1;
  const intelCost = 1;
  if (s.rings < ringCost) return err(state, `Не хватает колец: ${ringCost - s.rings}`);
  if (s.chaos < chaosCost) return err(state, `Не хватает хаоса: ${chaosCost - s.chaos}`);
  if (s.intel < intelCost) return err(state, `Не хватает разведданных: ${intelCost - s.intel}`);

  s.cp -= 1;
  s.rings -= ringCost;
  s.chaos -= chaosCost;
  s.intel -= intelCost;
  s.eggman.sorties += 1;
  const ep = eggmanPower(s) * rnd(0.86, 1.2);
  const zd = zoneDef(s, zoneId) * rnd(0.82, 1.06);
  const ratio = ep / Math.max(1, zd);
  const notes: string[] = [];
  const heroHere = zs.heroId;
  const sabotageGain = clamp(0.12 + ratio * 0.16, 0.12, 0.42);
  zs.sabotage = clamp(zs.sabotage + sabotageGain, 0, 0.72);
  if (heroHere) {
    const hs = s.heroes[heroHere];
    hs.cooldown = Math.max(hs.cooldown, ratio >= 0.9 ? 3 : 1);
    hs.hits += ratio >= 0.9 ? 1 : 0;
    hs.grudge += 1;
    notes.push(`${HERO_MAP[heroHere].name} втянут в личную дуэль и теряет темп.`);
  }

  let win = ratio >= 0.82;
  if (win) {
    if (zs.structures.length > 0 && Math.random() < 0.5) {
      const idx = Math.floor(Math.random() * zs.structures.length);
      const destroyed = STRUCT_MAP[zs.structures[idx]]?.name ?? "объект";
      zs.structures.splice(idx, 1);
      notes.push(`Egg Mobile уничтожил ключевой объект: ${destroyed}.`);
    }
    s.eggman.cooldown = 2;
    s.eggman.integrity = clamp(s.eggman.integrity - Math.round(rnd(5, 14)), 0, 100);
    changeThreat(s, 2.5, "личный удар Eggman");
    notes.push(`Оборона цели ослаблена на ${Math.round(sabotageGain * 100)}%. Eggman не захватывает сектор один, но открывает окно для армии.`);
    log(s, `Личный вылет Eggman по ${z.name}: оборона вскрыта.`, "good");
  } else {
    const dmg = Math.round(rnd(18, 34));
    s.eggman.cooldown = 3;
    s.eggman.integrity = clamp(s.eggman.integrity - dmg, 0, 100);
    changeThreat(s, 4, "рискованный вылет Eggman");
    notes.push(`Оборона цели всё равно ослаблена на ${Math.round(sabotageGain * 100)}%, но Egg Mobile повреждён на ${dmg}%.`);
    log(s, `Личный вылет Eggman по ${z.name} сорвался под плотным огнём.`, "bad");
  }
  s.eggman.zoneId = HQ_ID;
  s.reports.push({
    kind: "op",
    zoneId,
    title: win ? "ЛИЧНЫЙ УДАР EGGMAN" : "EGG MOBILE ПОВРЕЖДЁН",
    atkName: "Dr. Eggman · Egg Mobile",
    defName: z.name,
    atkPower: Math.round(ep),
    defPower: Math.round(zd),
    win,
    atkLosses: {},
    defLosses: {},
    notes,
  });
  return { state: s, ok: true };
}

/* ------------------------------------------------------------- operations */

export interface OpDef {
  id: string;
  name: string;
  icon: string;
  rings: number;
  science?: number;
  intel?: number;
  chaos?: number;
  cp: number;
  target: "zone" | "enemyZone" | "none";
  tech?: string;
  desc: string;
  hint: string;
}

export const OPS: OpDef[] = [
  {
    id: "decoy",
    name: "ОПЕРАЦИЯ «EGG DECOY»",
    icon: "🎈",
    rings: 105,
    cp: 1,
    target: "none",
    desc: "Ложный конвой с макетом Egg Mobile уводит силы Restoration в пустой сектор.",
    hint: "Глобальная угроза −18 · один герой теряет ход",
  },
  {
    id: "broadcast",
    name: "ИНФОРМАЦИОННАЯ КАМПАНИЯ",
    icon: "📺",
    rings: 55,
    cp: 1,
    target: "zone",
    desc: "Круглосуточное вещание о пользе имперского управления и стабильных поставках энергии.",
    hint: "Недовольство в секторе −35",
  },
  {
    id: "sabotage",
    name: "ВОЗДУШНАЯ ДИВЕРСИЯ",
    icon: "💣",
    rings: 70,
    cp: 1,
    target: "enemyZone",
    desc: "Налёт на узлы ПВО и мосты цели перед основным штурмом.",
    hint: "Оборона цели −30% · расходует 1 воздушный бадник",
  },
  {
    id: "capture",
    name: "ОПЕРАЦИЯ «ЗАХВАТ»",
    icon: "🔒",
    rings: 85,
    cp: 1,
    target: "none",
    desc: "Группа Egg Prisonа проводит задержание героя с применением стазис-капсулы.",
    hint: "Нужен Egg Prison · шанс ~40% (+20% с Metal Sonicом)",
  },
  {
    id: "bribe",
    name: "ПОДКУП АДМИНИСТРАЦИИ",
    icon: "💼",
    rings: 95,
    intel: 1,
    cp: 1,
    target: "enemyZone",
    tech: "intel1",
    desc: "Местные чиновники получают предложение, от которого неудобно отказываться.",
    hint: "Оборона цели −18% навсегда · недовольство в будущем секторе ниже на 15",
  },
  {
    id: "falseflag",
    name: "ОПЕРАЦИЯ «ЛОЖНЫЙ ФЛАГ»",
    icon: "🎭",
    rings: 95,
    intel: 2,
    science: 18,
    cp: 1,
    target: "none",
    tech: "intel1",
    desc: "Инсценировка нападения героев на гражданский конвой. Пресса делает остальное.",
    hint: "Угроза −25 · unrest −12 во всех секторах · риск 25% · требует разведданные",
  },

  {
    id: "pacify",
    name: "ТОЧЕЧНАЯ ПАЦИФИКАЦИЯ",
    icon: "🕊️",
    rings: 45,
    intel: 1,
    cp: 1,
    target: "zone",
    tech: "intel1",
    desc: "Адресная работа с лидерами сопротивления: компромат, субсидии, парочка очень убедительных дронов.",
    hint: "Недовольство −28 · глобальная угроза −4",
  },
  {
    id: "counterintel",
    name: "КОНТРРАЗВЕДЫВАТЕЛЬНАЯ СЕТЬ",
    icon: "🕵️",
    rings: 45,
    intel: 3,
    cp: 1,
    target: "none",
    tech: "intel1",
    desc: "Фальшивые маршруты конвоев, поддельные частоты и сотня приманок размером с Sonic.",
    hint: "Угроза −8 · следующие рейды героев слабее · дорогая разведсеть",
  },
  {
    id: "orbitalstrike",
    name: "ОРБИТАЛЬНЫЙ УДАР ECLIPSE",
    icon: "☄️",
    rings: 95,
    science: 10,
    chaos: 2,
    cp: 1,
    target: "enemyZone",
    tech: "eclipse",
    desc: "Точечный импульс прототипа Eclipse Cannon. Формально это не штурм. Фактически — сектор после этого спорить не любит.",
    hint: "Оборона цели −45% · герой ранен · угроза +6 · нужны расчёты наведения",
  },
  {
    id: "blackout",
    name: "ЭНЕРГЕТИЧЕСКАЯ БЛОКАДА",
    icon: "🔌",
    rings: 65,
    science: 8,
    cp: 1,
    target: "enemyZone",
    tech: "eng2",
    desc: "Отключение сектора от континентальной сети перед вводом войск.",
    hint: "Оборона цели −22% · угроза +4 · требует инженерные расчёты",
  },
];

export function runOp(state: GameState, opId: string, zoneId?: string): Result {
  const s = clone(state);
  const op = OPS.find((o) => o.id === opId);
  if (!op) return err(state, "Нет такой операции");
  if (op.tech && !s.researched.includes(op.tech)) return err(state, "Технология не изучена");
  if (s.cp < op.cp) return err(state, "Командные очки исчерпаны");
  if (s.rings < op.rings) return err(state, `Не хватает колец: ${op.rings - s.rings}`);
  if (op.science && s.science < op.science)
    return err(state, `Не хватает науки: ${op.science - s.science}`);
  if (op.intel && s.intel < op.intel)
    return err(state, `Не хватает разведданных: ${op.intel - s.intel}`);
  if (op.chaos && s.chaos < op.chaos)
    return err(state, `Не хватает энергии Хаоса: ${op.chaos - s.chaos}`);

  const zs = zoneId ? s.zones[zoneId] : null;
  if (op.target === "zone" && (!zs || zs.owner !== "eggman"))
    return err(state, "Выберите сектор империи");
  if (op.target === "enemyZone" && (!zs || zs.owner === "eggman" || zoneId === HQ_ID))
    return err(state, "Выберите враждебный сектор");

  const pay = () => {
    s.rings -= op.rings;
    s.science -= op.science ?? 0;
    s.intel -= op.intel ?? 0;
    s.chaos -= op.chaos ?? 0;
    s.cp -= op.cp;
  };

  switch (opId) {
    case "broadcast": {
      pay();
      zs!.threat = Math.max(0, zs!.threat - 35);
      log(s, `Информкампания в ${ZONE_MAP[zoneId!].name}: недовольство −35.`, "good");
      return { state: s, ok: true };
    }
    case "sabotage": {
      const airId = ["buzzbomber", "flapper", "interceptor", "eggviper"].find(
        (id) => (s.reserve[id] ?? 0) > 0,
      );
      const air = ["buzzbomber", "flapper", "interceptor", "eggviper"].reduce(
        (a, id) => a + (s.reserve[id] ?? 0),
        0,
      );
      if (air < 2) return err(state, "Нужно минимум 2 воздушных бадника в резерве");
      pay();
      zs!.sabotage = Math.min(0.5, zs!.sabotage + 0.3);
      if (airId) {
        s.reserve[airId] = (s.reserve[airId] ?? 0) - 1;
        if (s.reserve[airId] <= 0) delete s.reserve[airId];
      }
      log(s, `Диверсия: оборона ${ZONE_MAP[zoneId!].name} ослаблена на 30%.`, "good");
      return { state: s, ok: true };
    }
    case "pacify": {
      pay();
      zs!.threat = Math.max(0, zs!.threat - 28);
      changeThreat(s, -4, "точечная пацификация");
      log(s, `ПАЦИФИКАЦИЯ: ${ZONE_MAP[zoneId!].name} успокоен. Недовольство −28.`, "good");
      return { state: s, ok: true };
    }
    case "counterintel": {
      pay();
      s.disinfo += 4;
      changeThreat(s, -8, "контрразведка");
      const active = HEROES.filter(
        (h) => s.act >= h.act && !s.heroes[h.id].captured && s.heroes[h.id].cooldown <= 0,
      );
      if (active.length) s.heroes[pick(active).id].cooldown = 1;
      log(s, "Контрразведка запустила ложные следы: угроза −8, ближайшие рейды героев ослаблены.", "good");
      return { state: s, ok: true };
    }
    case "orbitalstrike": {
      pay();
      zs!.sabotage = Math.min(0.6, zs!.sabotage + 0.45);
      if (zs!.heroId) {
        const hs = s.heroes[zs!.heroId];
        hs.cooldown = Math.max(hs.cooldown, 1);
        hs.hits += 1;
      }
      changeThreat(s, 6, "орбитальный удар Eclipse");
      log(s, `ECLIPSE STRIKE: ${ZONE_MAP[zoneId!].name} подавлен, оборона −45%.`, "good");
      return { state: s, ok: true };
    }
    case "blackout": {
      pay();
      zs!.sabotage = Math.min(0.5, zs!.sabotage + 0.22);
      changeThreat(s, 4, "энергетическая блокада");
      log(s, `Блокада: ${ZONE_MAP[zoneId!].name} обесточен, оборона −22%.`, "good");
      return { state: s, ok: true };
    }
    case "bribe": {
      pay();
      zs!.sabotage = Math.min(0.5, zs!.sabotage + 0.18);
      zs!.threat = Math.max(0, zs!.threat - 15);
      log(s, `Администрация ${ZONE_MAP[zoneId!].name} куплена. Сопротивление вялое.`, "good");
      return { state: s, ok: true };
    }
    case "decoy": {
      pay();
      changeThreat(s, -18, "Egg Decoy");
      const free = HEROES.filter(
        (h) => s.act >= h.act && !s.heroes[h.id].captured && s.heroes[h.id].cooldown <= 0,
      );
      if (free.length) {
        const h = pick(free);
        s.heroes[h.id].cooldown = 1;
        log(s, `Приманка сработала: ${h.name} потерял ход. Угроза −18.`, "good");
      } else log(s, "Приманка запущена. Угроза −18.", "good");
      return { state: s, ok: true };
    }
    case "falseflag": {
      pay();
      if (Math.random() < 0.25) {
        changeThreat(s, 14, "операция разоблачена");
        log(s, "Операция «Ложный флаг» раскрыта прессой! Угроза +14.", "bad");
        return { state: s, ok: true };
      }
      changeThreat(s, -25, "ложный флаг");
      for (const id of ownedZoneIds(s))
        s.zones[id].threat = Math.max(0, s.zones[id].threat - 12);
      log(s, "«Ложный флаг» удался: общественность винит героев. Угроза −25.", "good");
      return { state: s, ok: true };
    }
    case "capture": {
      if (!hasStruct(s, "prison")) return err(state, "Требуется Egg Prison");
      const free = HEROES.filter((h) => s.act >= h.act && !s.heroes[h.id].captured);
      if (!free.length) return err(state, "Нет доступных целей");
      pay();
      const bonus =
        ((s.reserve.metalsonic ?? 0) > 0 ? 0.2 : 0) +
        ((s.reserve.shadowandroid ?? 0) > 0 ? 0.08 : 0);
      const chance = 0.35 + bonus - s.capturedHeroes * 0.1;
      if (Math.random() < chance) {
        const h = pick(free);
        s.heroes[h.id].captured = true;
        s.capturedHeroes += 1;
        changeThreat(s, -12, "герой захвачен");
        log(s, `${h.name} ЗАДЕРЖАН и помещён в стазис-капсулу. Угроза −12.`, "good");
      } else {
        changeThreat(s, 7, "операция провалена");
        log(s, "Операция «Захват» сорвана. Цель ушла. Угроза +7.", "bad");
      }
      return { state: s, ok: true };
    }
  }
  return err(state, "Неизвестная операция");
}

/* -------------------------------------------------------------- death egg */

export function deathEggCap(s: GameState) {
  return s.researched.includes("chaos3") ? 100 : 40;
}

export function fundDeathEgg(state: GameState): Result {
  const s = clone(state);
  const cap = deathEggCap(s);
  if (s.deathEgg >= cap)
    return err(
      state,
      s.researched.includes("chaos3")
        ? "Станция полностью собрана"
        : "Лимит монтажа 40%: требуется технология ПУШКА ХАОСА",
    );
  const ringCost = 600;
  const scrapCost = 420;
  const chaosCost = s.deathEgg >= 40 ? 2 : 0;
  const intelCost = s.deathEgg >= 70 ? 3 : 0;
  if (s.rings < ringCost) return err(state, `Не хватает колец: ${ringCost - s.rings}`);
  if (s.scrap < scrapCost) return err(state, `Не хватает лома: ${scrapCost - s.scrap}`);
  if (s.chaos < chaosCost) return err(state, `Не хватает энергии Хаоса: ${chaosCost - s.chaos}`);
  if (s.intel < intelCost) return err(state, `Не хватает разведданных: ${intelCost - s.intel}`);
  s.rings -= ringCost;
  s.scrap -= scrapCost;
  s.chaos -= chaosCost;
  s.intel -= intelCost;
  s.deathEgg = Math.min(cap, s.deathEgg + 8);
  log(s, `Монтаж Death Egg: готовность ${s.deathEgg}%, слоты штаба ${zoneSlots(s, HQ_ID)}.`, "good");
  return { state: s, ok: true };
}

export function canLaunch(s: GameState) {
  return (
    s.emeralds >= EMERALDS_TOTAL && s.deathEgg >= 100 && s.status === "play" && s.act >= 5
  );
}

export function launchBlockers(s: GameState): string[] {
  const out: string[] = [];
  if (s.act < 5) out.push(`Акт V не начат (сейчас ${s.act})`);
  if (s.emeralds < EMERALDS_TOTAL) out.push(`Emerald ${s.emeralds}/${EMERALDS_TOTAL}`);
  if (s.deathEgg < 100) out.push(`Готовность станции ${s.deathEgg}%`);
  return out;
}

export function launchDeathEgg(state: GameState): Result {
  const s = clone(state);
  if (!canLaunch(s)) return err(state, launchBlockers(s).join(" · "));
  s.status = "final";
  s.launches += 1;
  s.pendingCutscene = { dialogues: ACTS[4].intro, kind: "act" };
  log(s, "DEATH EGG АКТИВИРОВАН. Финальная фаза операции.", "story");
  return { state: s, ok: true };
}

export function finishFinalBattle(state: GameState, win: boolean): Result {
  const s = clone(state);
  if (win) {
    s.status = "over";
    s.ending = "victory";
    s.endCause = "Eggmanland открыт. Планета перешла под административный контроль империи.";
    s.pendingCutscene = { dialogues: ENDING_VICTORY, kind: "ending" };
    log(s, "EGGMANLAND. Планета переходит под администрацию империи.", "story");
  } else {
    s.status = "play";
    s.deathEgg = 55;
    changeThreat(s, 10, "отступление Death Egg");
    s.pendingCutscene = { dialogues: RETREAT, kind: "act" };
    log(s, "Станция повреждена и отведена на ремонт. Готовность сброшена до 55%.", "bad");
  }
  return { state: s, ok: true };
}

export function applyEventChoice(
  state: GameState,
  eventId: string,
  choiceIdx: number,
): Result {
  const s = clone(state);
  const ev = EVENT_MAP[eventId];
  if (!ev || !ev.choices[choiceIdx]) return err(state, "Ошибка события");
  const text = ev.choices[choiceIdx].apply(s);
  s.pendingEvent = null;
  s.rings = Math.max(0, s.rings);
  s.scrap = Math.max(0, s.scrap);
  s.science = Math.max(0, s.science);
  s.chaos = Math.max(0, s.chaos);
  s.intel = Math.max(0, s.intel);
  s.globalThreat = clamp(s.globalThreat, 0, 100);
  refreshSupply(s);
  log(s, text, "info");
  s.summary.push(text);
  return { state: s, ok: true };
}

/* ------------------------------------------------------------ objectives */

export function objectives(s: GameState): { text: string; done: boolean }[] {
  const own = (id: string) => s.zones[id]?.owner === "eggman";
  switch (s.act) {
    case 1:
      return [
        { text: "Взять GREEN HILL", done: own("greenhill") },
        { text: "Взять MARBLE ZONE", done: own("marble") },
        {
          text: "Ввести в строй ROBO-FACTORY",
          done: Object.values(s.zones).some((z) => z.structures.includes("factory")),
        },
      ];
    case 2:
      return [
        { text: "Взять CHEMICAL PLANT", done: own("chemical") },
        { text: "Взять CASINO NIGHT", done: own("casino") },
        { text: "Принять имперскую доктрину", done: !!s.doctrine },
      ];
    case 3:
      return [
        { text: "Взять LAVA REEF", done: own("lavareef") },
        { text: "Взять SKY SANCTUARY", done: own("sky") },
        { text: "Контролировать любой храм: HIDDEN PALACE или PUMPKIN HILL", done: own("hidden") || own("pumpkin") },
        { text: "Добыть 4 Chaos Emerald", done: s.emeralds >= 4 },
      ];
    case 4:
      return [
        { text: "Взять ANGEL ISLAND", done: own("angel") },
        { text: "Взять CENTRAL CITY", done: own("city") },
        { text: "Взять GRAND METROPOLIS", done: own("grandmetro") },
        { text: "Взять SPACE COLONY ARK", done: own("ark") },
        { text: "Изучить 9 технологий", done: s.researched.length >= 9 },
        { text: "Удерживать 8 наземных секторов", done: ownedZoneIds(s).length >= 8 },
      ];
    default:
      return [
        { text: `Собрать ${EMERALDS_TOTAL} Chaos Emerald`, done: s.emeralds >= EMERALDS_TOTAL },
        { text: "Довести DEATH EGG до 100%", done: s.deathEgg >= 100 },
        {
          text: "Победить Super Sonic",
          done: s.status === "over" && s.ending === "victory",
        },
      ];
  }
}

export function actComplete(s: GameState) {
  return objectives(s).every((o) => o.done);
}

/* --------------------------------------------------------------- end turn */

export function endTurn(state: GameState): GameState {
  const s = clone(state);
  s.reports = [];
  s.summary = [];
  s.threatLog = [];
  s.lastRaidTargets = [];
  refreshSupply(s);
  const m = mods(s);
  const d = DIFFS[s.diff];

  /* 1. снабжение */
  const cutOff = ownedZoneIds(s).filter((id) => !s.zones[id].supplied);
  if (cutOff.length)
    s.summary.push(
      `⚠ ВНЕ СНАБЖЕНИЯ: ${cutOff
        .map((id) => ZONE_MAP[id].name)
        .join(", ")} — доход и оборона снижены.`,
    );

  /* 2. доход */
  const p = production(s);
  s.rings += p.rings;
  s.scrap += p.scrap;
  s.science += p.science;
  s.chaos += p.chaos;
  const intel = intelIncome(s);
  s.intel += intel;
  s.summary.push(
    `Доход: +${p.rings} колец · +${p.scrap} лома · +${p.science} науки · +${p.chaos} хаоса · +${intel} разведки`,
  );

  /* 3. НИОКР */
  if (s.research) {
    const t = TECH_MAP[s.research];
    const need = t.cost - (s.techProgress[s.research] ?? 0);
    const spend = Math.min(s.science, need);
    if (spend > 0) {
      s.techProgress[s.research] = (s.techProgress[s.research] ?? 0) + spend;
      s.science -= spend;
    }
    if ((s.techProgress[s.research] ?? 0) >= t.cost) {
      s.researched.push(s.research);
      s.summary.push(`НИОКР ЗАВЕРШЁН: ${t.name}`);
      log(s, `Технология освоена: ${t.name}.`, "good");
      s.research = null;
    } else {
      const prog = Math.floor(s.techProgress[s.research] ?? 0);
      s.summary.push(`НИОКР «${t.name}»: ${prog}/${t.cost}`);
    }
  }

  /* 4. изумруды */
  for (const z of ZONES) {
    const zs = s.zones[z.id];
    if (!z.emerald || zs.owner !== "eggman" || zs.emeraldTaken || s.emeralds >= EMERALDS_TOTAL) continue;
    zs.heldTurns += 1;
    const need = m.emeraldFast ? 1 : 2;
    if (zs.heldTurns >= need) {
      zs.emeraldTaken = true;
      s.emeralds += 1;
      s.chaos += 2;
      changeThreat(s, 3, "извлечение Chaos Emerald");
      s.summary.push(
        `CHAOS EMERALD ИЗВЛЕЧЁН · ${z.name} (${s.emeralds}/${EMERALDS_TOTAL})`,
      );
      log(s, `Emerald извлечён: ${z.name}. Итого ${s.emeralds}/${EMERALDS_TOTAL}.`, "story");
    }
  }

  /* 5. верфь / пушка хаоса */
  let autoBuild = 0;
  if (s.researched.includes("chaos3")) autoBuild += 8;
  autoBuild += countStruct(s, "shipyard") * 4;
  const capNow = deathEggCap(s);
  if (autoBuild > 0 && s.deathEgg < capNow) {
    const before = s.deathEgg;
    s.deathEgg = Math.min(capNow, s.deathEgg + autoBuild);
    s.summary.push(`Монтаж станции: +${s.deathEgg - before}% → ${s.deathEgg}%`);
  }

  /* 5b. безопасное закрытие акта до рейдов героев */
  if (actComplete(s) && s.act < 5) {
    const act = ACTS[s.act - 1];
    const next = ACTS[s.act];
    const bonus = [
      { rings: 1200, scrap: 700 },
      { rings: 2200, scrap: 1000 },
      { rings: 3200, scrap: 1400 },
      { rings: 4500, scrap: 1900 },
    ][s.act - 1];
    if (bonus) {
      s.rings += bonus.rings;
      s.scrap += bonus.scrap;
    }
    s.act += 1;
    s.cp = cpMax(s);
    s.summary.push(`${act.title} ЗАВЕРШЁН · ${act.reward}`);
    log(s, `${next.title}: ${next.subtitle}`, "story");
    s.pendingCutscene = { dialogues: [...act.outro, ...next.intro], kind: "act" };
    s.turn += 1;
    s.cp = cpMax(s);
    s.assemblyUsed = 0;
    s.constructionUsed = 0;
    refreshSupply(s);
    log(s, `— Ход ${s.turn} —`, "info");
    return s;
  }

  /* 6. глобальная угроза
     V3: угроза больше не является таймером неизбежного поражения. Она растёт от
     масштаба империи, Emerald-резонанса и готовности станции, но администрация,
     пропаганда, пленники и спецоперации могут реально сбивать её вниз. */
  const owned = ownedZoneIds(s);
  const mediaRelief = countStruct(s, "mediahub") * 0.8;
  const prisonRelief = s.capturedHeroes * 0.65;
  const resortRelief = countStruct(s, "resort") * 0.35;
  const baseHeat =
    d.baseThreat +
    owned.length * 0.18 +
    (s.act - 1) * 0.45 +
    s.emeralds * 0.12 +
    (s.deathEgg >= 40 ? 0.45 : 0) +
    (s.deathEgg >= 80 ? 0.55 : 0);
  let tg = baseHeat * d.threat * (1 - m.threatGrowth) - mediaRelief - prisonRelief - resortRelief;
  if (s.disinfo > 0) {
    tg -= Math.min(2.5, s.disinfo * 0.45);
    s.disinfo = Math.max(0, s.disinfo - 1);
  }
  changeThreat(s, tg, "мировая реакция");

  /* 7. недовольство и восстания */
  const amyActive =
    s.act >= 2 && !s.heroes.amy?.captured && (s.heroes.amy?.cooldown ?? 0) <= 0;
  const radar = hasStruct(s, "radar");
  const highUnrest: string[] = [];
  for (const z of ZONES) {
    const zs = s.zones[z.id];
    if (zs.owner !== "eggman" || z.id === HQ_ID) continue;
    let growth = 1.2 + z.threat * 0.35 + (s.act - 1) * 0.25;
    if (s.globalThreat >= 70) growth += 1.4;
    if (zs.threat >= 70) growth += 1.2;
    if (zs.structures.includes("barracks")) growth -= 3;
    if (zoneHasStruct(s, z.id, "media")) growth -= 6;
    if (zs.structures.includes("resort")) growth -= 4;
    if (zoneHasStruct(s, z.id, "academy")) growth -= 1;
    if (amyActive) growth += 3.5;
    if (!zs.supplied) growth += 3.5;
    if (radar) growth *= 0.85;
    growth *= 1 - m.unrest;
    zs.threat = clamp(zs.threat + growth, 0, 100);
    if (zs.threat >= 70) highUnrest.push(`${z.name} ${Math.round(zs.threat)}%`);

    if (zs.threat >= 100) {
      const survivors: Record<string, number> = {};
      for (const [id, n] of Object.entries(zs.garrison)) {
        const left = Math.floor(n / 2);
        if (left > 0) {
          survivors[id] = left;
          s.reserve[id] = (s.reserve[id] ?? 0) + left;
        }
      }
      zs.garrison = {};
      zs.owner = "neutral";
      zs.threat = 45;
      zs.heldTurns = 0;
      zs.vet = 0;
      if (zs.structures.length > 0) zs.structures.pop();
      changeThreat(s, 4, "восстание в секторе");
      s.battlesLost += 1;
      s.reports.push({
        kind: "rebellion",
        zoneId: z.id,
        title: "ВОССТАНИЕ В СЕКТОРЕ",
        atkName: "Гражданское сопротивление",
        defName: z.name,
        atkPower: 100,
        defPower: 0,
        win: true,
        atkLosses: {},
        defLosses: survivors,
        notes: [
          "Недовольство достигло предела. Администрация свергнута, половина гарнизона эвакуирована. Это было видно заранее по шкале недовольства.",
        ],
      });
      log(s, `ВОССТАНИЕ: ${z.name} потерян.`, "bad");
    }
  }
  if (highUnrest.length) {
    s.summary.push(`ОПАСНОЕ НЕДОВОЛЬСТВО: ${highUnrest.slice(0, 4).join(" · ")}`);
  }

  /* 8. энергодефицит */
  if (isBrownout(s)) {
    const prod = production(s).energy;
    const use = energyUse(s);
    const deficit = use - prod;
    const id = Object.keys(s.reserve)
      .filter((k) => (s.reserve[k] ?? 0) > 0)
      .sort((a, b) => (UNIT_MAP[a]?.upkeep ?? 0) - (UNIT_MAP[b]?.upkeep ?? 0))[0];
    if (id && deficit >= 5) {
      s.reserve[id] -= 1;
      if (s.reserve[id] <= 0) delete s.reserve[id];
      s.summary.push(`ЭНЕРГОДЕФИЦИТ: ${UNIT_MAP[id].name} обесточен и списан (дефицит ${deficit}).`);
    }
    const penalty = Math.round((1 - brownoutBattleMult(s)) * 100);
    s.summary.push(`Сеть перегружена: армия получает −${penalty}% к бою. Постройте EGG BATTERY или FUSION REACTOR.`);
  }

  /* 9. развёртывание героев */
  const activeHeroes = HEROES.filter(
    (h) => s.act >= h.act && !s.heroes[h.id].captured && s.heroes[h.id].cooldown <= 0,
  );
  for (const zs of Object.values(s.zones)) if (zs.owner === "eggman") zs.heroId = null;
  const enemyZones = ZONES.filter(
    (z) => z.id !== HQ_ID && s.zones[z.id].owner !== "eggman" && z.act <= s.act,
  );
  for (const z of enemyZones) s.zones[z.id].heroId = null;
  for (const h of activeHeroes) {
    if (h.id === "knuckles" && s.zones.angel?.owner !== "eggman") {
      s.zones.angel.heroId = "knuckles";
      continue;
    }
    if (h.id === "shadow" && s.zones.ark?.owner !== "eggman" && Math.random() < 0.5) {
      s.zones.ark.heroId = "shadow";
      continue;
    }
    if (Math.random() > 0.42) continue;
    const free = enemyZones.filter((z) => !s.zones[z.id].heroId);
    if (!free.length) break;
    s.zones[pick(free).id].heroId = h.id;
  }

  /* 10. рейды героев */
  const myZones = ownedZoneIds(s);
  const raiders = activeHeroes.filter(
    (h) => !enemyZones.some((z) => s.zones[z.id].heroId === h.id),
  );
  for (const h of raiders) {
    const attempts = h.ability === "doubleRaid" ? 2 : 1;
    for (let i = 0; i < attempts; i++) {
      if (!myZones.length) break;
      if (i === 1 && Math.random() > 0.55) break;
      const chance = clamp(
        (h.id === "sonic" ? 0.28 : 0.2) +
          (s.globalThreat > 60 ? 0.08 : 0) +
          (s.globalThreat > 82 ? 0.08 : 0) +
          s.heroes[h.id].grudge * 0.03 -
          (hasStruct(s, "radar") ? 0.04 : 0) -
          Math.min(0.24, s.disinfo * 0.04),
        0.08,
        0.82,
      );
      if (Math.random() > chance) continue;

      /* выбор цели с учётом глушителей */
      const weigh = (id: string) => {
        const jam = zoneHasStruct(s, id, "jammer") ? 0.6 : 1;
        return (zoneValue(id) / (garrisonDef(s, id) + 25)) * jam;
      };
      let targetId: string;
      if (h.ability === "rival") {
        targetId = myZones.reduce((b, id) =>
          garrisonDef(s, id) > garrisonDef(s, b) ? id : b,
        );
      } else if (h.ability === "fleet") {
        targetId = myZones.reduce((b, id) => (zoneValue(id) > zoneValue(b) ? id : b));
      } else {
        const cands = [pick(myZones), pick(myZones), pick(myZones)];
        targetId = cands.reduce((b, id) => (weigh(id) > weigh(b) ? id : b));
      }
      const zs = s.zones[targetId];
      if (zs.owner !== "eggman") continue;

      const hs = s.heroes[h.id];
      let heroP =
        hs.power *
        HERO_POWER_SCALE *
        d.hero *
        (1 + m.heroPower) *
        (1 + s.globalThreat / 220) *
        (0.62 + zs.threat / 220) *
        (1 + hs.grudge * 0.045) *
        (1 - Math.min(0.35, s.disinfo * 0.05));
      if (h.ability === "guardian") heroP *= 1.12;
      let def = garrisonDef(s, targetId);
      if (h.ability === "guardian") def *= 0.7;
      def += antiHeroPower(zs.garrison) * 1.6;

      const hp = heroP * rnd(0.9, 1.15);
      const dp = def * rnd(0.9, 1.1);
      s.lastRaidTargets.push(targetId);
      const notes: string[] = [];
      const atkLosses: Record<string, number> = {};
      const eggmanOnSite = s.eggman?.zoneId === targetId && s.eggman.integrity > 0;
      if (eggmanOnSite) notes.push(`Eggman лично командует обороной: +${eggmanPower(s)} супер-силы.`);

      if (hp > dp) {
        if (eggmanOnSite) {
          const dmg = Math.round(rnd(16, 32) * clamp(hp / Math.max(1, dp), 0.8, 1.8));
          s.eggman.integrity = clamp(s.eggman.integrity - dmg, 0, 100);
          s.eggman.cooldown = Math.max(s.eggman.cooldown, 3);
          s.eggman.zoneId = HQ_ID;
          notes.push(`Egg Mobile повреждён на ${dmg}%. Eggman отходит к Death Egg на ремонт.`);
        }
        hs.grudge = Math.max(0, hs.grudge - 1);
        hs.cooldown = Math.max(hs.cooldown, 2);
        if (h.ability === "sabotage") {
          const destroyed: string[] = [];
          for (let k = 0; k < 2 && zs.structures.length > 0; k++) {
            const idx = Math.floor(Math.random() * zs.structures.length);
            destroyed.push(STRUCT_MAP[zs.structures[idx]]?.name ?? "объект");
            zs.structures.splice(idx, 1);
          }
          zs.threat = Math.min(100, zs.threat + 25);
          for (const [id, n] of Object.entries(zs.garrison)) {
            const l = Math.floor(n * 0.3);
            if (l > 0) {
              atkLosses[id] = l;
              zs.garrison[id] = n - l;
              if (zs.garrison[id] <= 0) delete zs.garrison[id];
            }
          }
          notes.push(
            destroyed.length
              ? `Подрыв инфраструктуры: ${destroyed.join(", ")}. Недовольство +25.`
              : "Инфраструктуры для подрыва не нашлось — ограничился агитацией.",
          );
          changeThreat(s, 2, "диверсия героя");
          s.battlesLost += 1;
          s.reports.push(raidReport(h.name, targetId, hp, dp, false, atkLosses, notes, "ДИВЕРСИЯ"));
        } else if (h.ability === "steal") {
          const stolen = Math.min(s.rings, 48 + Math.floor(Math.random() * 45));
          s.rings -= stolen;
          zs.threat = Math.min(100, zs.threat + 15);
          notes.push(`Изъято ${stolen} колец из бюджета сектора. Квитанция не предусмотрена.`);
          s.reports.push(raidReport(h.name, targetId, hp, dp, false, {}, notes, "КРАЖА СРЕДСТВ"));
        } else if (h.ability === "phantom") {
          const priority = zs.structures.findIndex((id) => ["radar", "jammer", "mediahub", "blacksite"].includes(id));
          const idx = priority >= 0 ? priority : zs.structures.length ? Math.floor(Math.random() * zs.structures.length) : -1;
          if (idx >= 0) {
            const destroyed = zs.structures.splice(idx, 1)[0];
            notes.push(`Espio снял охранный контур: ${STRUCT_MAP[destroyed]?.name ?? destroyed} уничтожен.`);
          } else {
            notes.push("Espio не нашёл инфраструктуры и украл частотные таблицы.");
          }
          const stolenIntel = Math.min(s.intel, 2);
          s.intel -= stolenIntel;
          zs.threat = Math.min(100, zs.threat + 12);
          changeThreat(s, 2, "диверсия Espio");
          s.battlesLost += 1;
          s.reports.push(raidReport(h.name, targetId, hp, dp, false, {}, notes, "ФАНТОМНАЯ ДИВЕРСИЯ"));
        } else if (h.ability === "omegaHunt") {
          const losses = applyLosses(zs.garrison, rnd(0.32, 0.48));
          zs.threat = Math.min(100, zs.threat + 10);
          notes.push("Omega провёл зачистку машин: уничтожена часть гарнизона, сектор не захвачен.");
          changeThreat(s, 2, "рейд Omega");
          s.battlesLost += 1;
          s.reports.push(raidReport(h.name, targetId, hp, dp, false, losses, notes, "ОХОТА НА БАДНИКОВ"));
        } else if (h.ability === "inferno") {
          const destroyed: string[] = [];
          for (let k = 0; k < 2 && zs.structures.length > 0; k++) {
            const idx = Math.floor(Math.random() * zs.structures.length);
            destroyed.push(STRUCT_MAP[zs.structures[idx]]?.name ?? "объект");
            zs.structures.splice(idx, 1);
          }
          zs.threat = Math.min(100, zs.threat + 20);
          notes.push(
            destroyed.length
              ? `Огненный шторм Blaze выжег: ${destroyed.join(", ")}.`
              : "Blaze не нашла инфраструктуры и выжгла дороги снабжения.",
          );
          changeThreat(s, 3, "рейд Blaze");
          s.battlesLost += 1;
          s.reports.push(raidReport(h.name, targetId, hp, dp, false, {}, notes, "SOL INFERNO"));
        } else if (h.ability === "psychic") {
          const moved: Record<string, number> = {};
          for (const [id, n] of Object.entries(zs.garrison)) {
            const l = Math.ceil(n * 0.6);
            if (l > 0) {
              moved[id] = l;
              zs.garrison[id] = n - l;
              if (zs.garrison[id] <= 0) delete zs.garrison[id];
              s.reserve[id] = (s.reserve[id] ?? 0) + l;
            }
          }
          zs.threat = Math.min(100, zs.threat + 18);
          notes.push("Телекинетический сброс: 60% гарнизона выброшено за периметр без потерь.");
          s.reports.push(raidReport(h.name, targetId, hp, dp, false, moved, notes, "ТЕЛЕКИНЕЗ"));
        } else if (h.ability === "fleet") {
          const destroyed = zs.structures.length ? zs.structures.pop() : null;
          const loss = Math.round(Math.min(s.rings, 60 + zoneValue(targetId)));
          s.rings = Math.max(0, s.rings - loss);
          zs.threat = Math.min(100, zs.threat + 20);
          notes.push(
            `Орбитальный удар G.U.N.: ${
              destroyed ? STRUCT_MAP[destroyed]?.name + " разрушен, " : ""
            }ущерб ${loss} колец.`,
          );
          changeThreat(s, 3, "орбитальный удар G.U.N.");
          s.battlesLost += 1;
          s.reports.push(raidReport(h.name, targetId, hp, dp, false, {}, notes, "ОРБИТАЛЬНЫЙ УДАР"));
        } else {
          const garrisonBefore = sum(zs.garrison);
          if (garrisonBefore > 0 && hp < dp * 1.35) {
            const losses = applyLosses(zs.garrison, rnd(0.28, 0.46));
            zs.threat = Math.min(100, zs.threat + 14);
            if (zs.structures.length > 0 && Math.random() < 0.35) {
              const destroyed = zs.structures.pop();
              notes.push(`${STRUCT_MAP[destroyed!]?.name ?? "объект"} повреждён во время прорыва.`);
            }
            notes.push("Герой прорвал периметр, но не смог удержать сектор: гарнизон понёс потери, недовольство выросло.");
            changeThreat(s, 1.5, "частичный прорыв героя");
            s.battlesLost += 1;
            s.reports.push(raidReport(h.name, targetId, hp, dp, false, losses, notes, "ПЕРИМЕТР ПРОРВАН"));
          } else {
            const survivors: Record<string, number> = {};
            for (const [id, n] of Object.entries(zs.garrison)) {
              const left = Math.floor(n / 2);
              if (left > 0) {
                survivors[id] = left;
                s.reserve[id] = (s.reserve[id] ?? 0) + left;
              }
            }
            zs.garrison = {};
            zs.owner = "heroes";
            zs.threat = 30;
            zs.heldTurns = 0;
            zs.vet = 0;
            if (zs.structures.length > 0) zs.structures.pop();
            changeThreat(s, 3, "потеря сектора");
            s.battlesLost += 1;
            notes.push("Гарнизон разгромлен, уцелевшие машины эвакуированы в резерв.");
            s.reports.push(
              raidReport(h.name, targetId, hp, dp, false, survivors, notes, "СЕКТОР ПОТЕРЯН"),
            );
            const idx = myZones.indexOf(targetId);
            if (idx >= 0) myZones.splice(idx, 1);
            log(s, `${h.name} отбил ${ZONE_MAP[targetId].name}.`, "bad");
          }
        }
      } else {
        const losses = applyLosses(zs.garrison, rnd(0.18, 0.34));
        hs.cooldown = 2;
        hs.hits += 1;
        hs.grudge += 1;
        if (eggmanOnSite) {
          const dmg = Math.round(rnd(4, 12));
          s.eggman.integrity = clamp(s.eggman.integrity - dmg, 0, 100);
          s.eggman.cooldown = Math.max(s.eggman.cooldown, 1);
          hs.cooldown = Math.max(hs.cooldown, 3);
          hs.grudge += 1;
          notes.push(`Личная дуэль: Eggman удержал линию, Egg Mobile повреждён на ${dmg}%, ${h.name} выведен из темпа.`);
        }
        const acad = zoneHasStruct(s, targetId, "academy") ? 2 : 1;
        zs.vet = Math.min(3, zs.vet + acad);
        changeThreat(s, -4, "рейд отражён");
        s.battlesWon += 1;
        notes.push(
          `${h.name} отброшен. Гарнизон получает опыт: ${vetName(zs)}.`,
        );
        s.reports.push(raidReport(h.name, targetId, hp, dp, true, losses, notes, "АТАКА ОТБИТА"));
        log(s, `Рейд ${h.name} на ${ZONE_MAP[targetId].name} отражён.`, "good");
      }
    }
  }

  /* 11. эскалация героев */
  for (const h of HEROES) {
    const hs = s.heroes[h.id];
    if (hs.cooldown > 0) hs.cooldown -= 1;
    if (s.act >= h.act && !hs.captured) {
      hs.power = Math.min(h.power * 1.65, hs.power * 1.012 + 0.18 + s.emeralds * 0.05);
    }
    if (hs.captured) {
      const escapeChance = hasStruct(s, "blacksite") ? 0.015 : 0.035;
      if (Math.random() < escapeChance) {
        hs.captured = false;
        s.capturedHeroes = Math.max(0, s.capturedHeroes - 1);
        s.releasedHeroes += 1;
        changeThreat(s, 6, "побег пленника");
        s.summary.push(`ПОБЕГ: ${h.name} вырвался из Egg Prison.`);
        log(s, `${h.name} совершил побег из Egg Prison.`, "bad");
      }
    }
  }

  /* 11b. Eggman как супер-юнит игрока */
  s.eggman ??= { zoneId: HQ_ID, cooldown: 0, integrity: 100, sorties: 0 };
  if (s.eggman.cooldown > 0) s.eggman.cooldown -= 1;
  const repair = s.eggman.zoneId === HQ_ID ? 12 : 5;
  if (s.eggman.integrity < 100) {
    const before = s.eggman.integrity;
    s.eggman.integrity = clamp(s.eggman.integrity + repair, 0, 100);
    if (s.eggman.integrity !== before && s.eggman.zoneId === HQ_ID)
      s.summary.push(`Egg Mobile ремонтируется на Death Egg: +${s.eggman.integrity - before}% → ${s.eggman.integrity}%.`);
  }

  /* 12. доктрина */
  if (!s.doctrine && !s.doctrineOffered && s.act >= 2) {
    s.doctrineOffered = true;
    s.summary.push("ШТАБ ЗАПРАШИВАЕТ ВЫБОР ИМПЕРСКОЙ ДОКТРИНЫ (вкладка ЛАБОРАТОРИЯ).");
  }

  /* 13. смена акта */
  if (actComplete(s) && s.act < 5) {
    const act = ACTS[s.act - 1];
    const next = ACTS[s.act];
    const bonus = [
      { rings: 1200, scrap: 700 },
      { rings: 2200, scrap: 1000 },
      { rings: 3200, scrap: 1400 },
      { rings: 4500, scrap: 1900 },
    ][s.act - 1];
    if (bonus) {
      s.rings += bonus.rings;
      s.scrap += bonus.scrap;
    }
    s.act += 1;
    s.cp = cpMax(s);
    s.summary.push(`${act.title} ЗАВЕРШЁН · ${act.reward}`);
    log(s, `${next.title}: ${next.subtitle}`, "story");
    s.pendingCutscene = { dialogues: [...act.outro, ...next.intro], kind: "act" };
  }

  /* 14. поражение */
  const reserveSize = sum(s.reserve);
  if (s.status === "play") {
    if (s.globalThreat >= 100 && s.act < 4 && s.deathEgg < 70) {
      s.globalThreat = 88;
      s.disinfo = Math.max(s.disinfo, 2);
      s.summary.push("КРИТИЧЕСКАЯ УГРОЗА: G.U.N. готовит коалицию, но пока не имеет политического мандата на штурм Death Egg. Угроза сброшена до 88% — срочно снижайте её операциями.");
      log(s, "Кризис угрозы: ранний флот G.U.N. остановлен дипломатией и дезинформацией. Это последний запас времени.", "bad");
    } else if (s.globalThreat >= 100) {
      s.status = "over";
      s.ending = "defeat";
      s.endCause = "Мировая угроза достигла 100%: Restoration и G.U.N. объединили флот и пошли на штурм Death Egg.";
      s.pendingCutscene = { dialogues: ENDING_DEFEAT, kind: "ending" };
      s.summary.push("ОБЪЕДИНЁННЫЙ ФЛОТ ШТУРМУЕТ DEATH EGG. Угроза достигла предела.");
      log(s, s.endCause, "bad");
    } else if (ownedZoneIds(s).length === 0 && reserveSize === 0 && s.rings < 60) {
      s.status = "over";
      s.ending = "defeat";
      s.endCause = "Империя стала неплатёжеспособной: нет наземных секторов, нет резерва бадников и меньше 60 колец.";
      s.pendingCutscene = { dialogues: ENDING_DEFEAT, kind: "ending" };
      s.summary.push("Империя неплатёжеспособна: ни секторов, ни войск, ни средств.");
      log(s, s.endCause, "bad");
    }
  }

  /* 15. интерлюдия */
  if (s.status === "play" && !s.pendingCutscene) {
    const il = INTERLUDES.find(
      (x) => !s.seenInterludes.includes(x.id) && x.when(s),
    );
    if (il) {
      s.seenInterludes.push(il.id);
      s.pendingCutscene = { dialogues: il.dialogues, kind: "interlude" };
    }
  }

  /* 16. случайное событие */
  if (s.status === "play" && !s.pendingCutscene && Math.random() < 0.58) {
    const recent = s.usedEvents.slice(-8);
    const pool = EVENTS.filter((e) => !recent.includes(e.id) && (!e.when || e.when(s)));
    const weighted: string[] = [];
    for (const e of pool) for (let i = 0; i < e.weight; i++) weighted.push(e.id);
    if (weighted.length) {
      const id = pick(weighted);
      s.usedEvents.push(id);
      s.pendingEvent = id;
    }
  }

  /* 17. новый ход */
  s.turn += 1;
  s.cp = cpMax(s);
  s.assemblyUsed = 0;
  s.constructionUsed = 0;
  refreshSupply(s);
  log(s, `— Ход ${s.turn} —`, "info");
  return s;
}

function raidReport(
  hero: string,
  zoneId: string,
  hp: number,
  dp: number,
  win: boolean,
  losses: Record<string, number>,
  notes: string[],
  title: string,
): BattleReport {
  return {
    kind: "raid",
    zoneId,
    title,
    atkName: hero,
    defName: ZONE_MAP[zoneId].name,
    atkPower: Math.round(hp),
    defPower: Math.round(dp),
    win,
    atkLosses: losses,
    defLosses: {},
    notes,
  };
}

/* ------------------------------------------------------------- persistence */

export function saveGame(s: GameState) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch {
    /* noop */
  }
}

function migrateUnitPool(pool: Record<string, number> | undefined) {
  const out: Record<string, number> = {};
  const aliases: Record<string, string> = {
    gunner: "egggunner",
    egghammer: "spiker",
    spikebonker: "spiker",
  };
  for (const [id, n] of Object.entries(pool ?? {})) {
    const next = aliases[id] ?? id;
    if (!UNIT_MAP[next]) continue;
    out[next] = (out[next] ?? 0) + n;
  }
  return out;
}

function scaleUnitPool(pool: Record<string, number>, factor: number) {
  for (const id of Object.keys(pool)) pool[id] = Math.max(1, Math.round(pool[id] * factor));
}

export function migrateGame(parsed: GameState): GameState | null {
  if (!parsed?.zones || !parsed?.heroes || !parsed?.log) return null;
  const s = parsed as GameState;
  s.intel ??= 0;
  s.threatLog ??= [];
  s.doctrine ??= null;
  s.doctrineOffered ??= false;
  s.releasedHeroes ??= 0;
  s.endCause ??= null;
  s.seenInterludes ??= [];
  s.disinfo ??= 0;
  s.constructionUsed ??= 0;
  s.eggman ??= { zoneId: HQ_ID, cooldown: 0, integrity: 100, sorties: 0 };
  s.eggman.zoneId ??= HQ_ID;
  s.eggman.cooldown ??= 0;
  s.eggman.integrity ??= 100;
  s.eggman.sorties ??= 0;
  s.pendingEvent ??= null;
  s.reports ??= [];
  s.summary ??= [];
  s.lastRaidTargets ??= [];
  s.reserve = migrateUnitPool(s.reserve);
  s.researched = (s.researched ?? []).filter((id) => !!TECH_MAP[id]);
  if (s.research && !TECH_MAP[s.research]) s.research = null;
  s.techProgress = Object.fromEntries(
    Object.entries(s.techProgress ?? {}).filter(([id]) => !!TECH_MAP[id]),
  );

  for (const z of ZONES) {
    if (!s.zones[z.id]) {
      s.zones[z.id] = {
        owner: z.id === HQ_ID ? "eggman" : "neutral",
        garrison: {},
        structures: [],
        threat: 0,
        heldTurns: 0,
        emeraldTaken: false,
        heroId: z.homeHero ?? null,
        sabotage: 0,
        vet: 0,
        supplied: true,
      };
    } else {
      const zs = s.zones[z.id];
      zs.garrison = migrateUnitPool(zs.garrison);
      zs.structures = (zs.structures ?? []).filter((id) => !!STRUCT_MAP[id]);
      zs.threat ??= 0;
      zs.heldTurns ??= 0;
      zs.emeraldTaken ??= false;
      zs.heroId ??= z.homeHero ?? null;
      zs.sabotage ??= 0;
      zs.vet ??= 0;
      zs.supplied ??= true;
    }
  }
  for (const h of HEROES) {
    s.heroes[h.id] ??= { power: h.power, captured: false, hits: 0, cooldown: 0, grudge: 0 };
    s.heroes[h.id].grudge ??= 0;
  }

  if (!s.seenInterludes.includes("v32_scale_migration")) {
    s.rings = Math.max(Math.round(s.rings * 10), 5000 + s.act * 1500);
    s.scrap = Math.max(Math.round(s.scrap * 10), 3500 + s.act * 1200);
    s.science = Math.max(Math.round(s.science * 6), 220 + s.act * 80);
    s.chaos = Math.max(s.chaos + 15, 25);
    s.intel = Math.max(s.intel + 15, 25);
    scaleUnitPool(s.reserve, 25);
    for (const zs of Object.values(s.zones)) scaleUnitPool(zs.garrison, 25);
    s.built = Math.max(s.built, armyTotals(s).count);
    s.seenInterludes.push("v32_scale_migration");
    log(
      s,
      "V3.2 scale migration: экономика и армии переведены в индустриальный масштаб Eggman Empire.",
      "story",
    );
  }

  refreshSupply(s);
  return s;
}

export function loadGame(): GameState | null {
  try {
    const keys = [SAVE_KEY, "eggman-empire-save-v2", "eggman-empire-save-v1"];
    for (const key of keys) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as GameState;
      const migrated = migrateGame(parsed);
      if (migrated) return migrated;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    for (const key of [SAVE_KEY, "eggman-empire-save-v2", "eggman-empire-save-v1"]) {
      localStorage.removeItem(key);
    }
  } catch {
    /* noop */
  }
}

export function resourceList(s: GameState) {
  const p = production(s);
  const keys: ResourceKey[] = ["rings", "scrap", "science", "chaos"];
  return keys.map((k) => ({ key: k, value: s[k], income: p[k] as number }));
}
