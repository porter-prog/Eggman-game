import {
  DIFFS,
  EMERALDS_TOTAL,
  HEROES,
  HERO_MAP,
  HQ_ID,
  STRUCT_MAP,
  TECH_MAP,
  UNITS,
  UNIT_MAP,
  ZONES,
  ZONE_MAP,
} from "./data";
import { EVENTS, EVENT_MAP } from "./events";
import {
  ACTS,
  ENDING_DEFEAT,
  ENDING_VICTORY,
  RETREAT,
} from "./story";
import type {
  BattleReport,
  Difficulty,
  GameState,
  HeroState,
  ResourceKey,
  ZoneState,
} from "./types";

export const SAVE_KEY = "eggman-empire-save-v1";

function clone<T>(v: T): T {
  return structuredClone(v);
}

function rnd(a: number, b: number) {
  return a + Math.random() * (b - a);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function log(s: GameState, text: string, kind: "good" | "bad" | "info" | "story" = "info") {
  s.log.unshift({ turn: s.turn, text, kind });
  if (s.log.length > 120) s.log.pop();
}

/* ------------------------------------------------------------------ setup */

export function createGame(diff: Difficulty): GameState {
  const zones: Record<string, ZoneState> = {};
  for (const z of ZONES) {
    zones[z.id] = {
      owner: z.id === HQ_ID ? "eggman" : "neutral",
      garrison: {},
      structures: [],
      threat: 0,
      heldTurns: 0,
      emeraldTaken: false,
      heroId: z.homeHero ?? null,
      sabotage: 0,
    };
  }
  const heroes: Record<string, HeroState> = {};
  for (const h of HEROES) {
    heroes[h.id] = { power: h.power, captured: false, hits: 0, cooldown: 0 };
  }
  const s: GameState = {
    diff,
    turn: 1,
    act: 1,
    rings: 300,
    scrap: 70,
    science: 12,
    chaos: 0,
    reserve: { motobug: 3, chopper: 2 },
    zones,
    techProgress: {},
    researched: [],
    research: null,
    heroes,
    cp: 3,
    assemblyUsed: 0,
    emeralds: 0,
    deathEgg: 0,
    globalThreat: 8,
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
    launches: 0,
    status: "play",
    ending: null,
    lastRaidTargets: [],
  };
  log(s, "Дез Эгг выведен на орбиту. Империя начинает отсчёт.", "story");
  return s;
}

/* -------------------------------------------------------------- selectors */

export function mods(s: GameState) {
  let atk = 0,
    def = 0,
    income = 0,
    energy = 0,
    assembly = 0,
    fort = 0,
    chaos = 0,
    threatGrowth = 0,
    cp = 0;
  let emeraldFast = false;
  for (const id of s.researched) {
    const t = TECH_MAP[id];
    if (!t) continue;
    atk += t.mods.atk ?? 0;
    def += t.mods.def ?? 0;
    income += t.mods.income ?? 0;
    energy += t.mods.energy ?? 0;
    assembly += t.mods.assembly ?? 0;
    fort += t.mods.fort ?? 0;
    chaos += t.mods.chaos ?? 0;
    threatGrowth += t.mods.threatGrowth ?? 0;
    cp += t.mods.cp ?? 0;
    emeraldFast = emeraldFast || !!t.mods.emeraldFast;
  }
  return { atk, def, income, energy, assembly, fort, chaos, threatGrowth, cp, emeraldFast };
}

export function production(s: GameState) {
  const m = mods(s);
  const p = { rings: 0, scrap: 0, science: 0, chaos: 0, energy: 0 };
  for (const z of ZONES) {
    const zs = s.zones[z.id];
    if (zs.owner !== "eggman") continue;
    p.rings += z.yields.rings ?? 0;
    p.scrap += z.yields.scrap ?? 0;
    p.science += z.yields.science ?? 0;
    p.chaos += z.yields.chaos ?? 0;
    p.energy += z.energy;
    for (const stId of zs.structures) {
      const st = STRUCT_MAP[stId];
      if (!st) continue;
      p.rings += st.yields.rings ?? 0;
      p.scrap += st.yields.scrap ?? 0;
      p.science += st.yields.science ?? 0;
      p.chaos += st.yields.chaos ?? 0;
    }
  }
  const d = DIFFS[s.diff];
  const mult = (1 + m.income) * d.income;
  p.rings = Math.round(p.rings * mult);
  p.scrap = Math.round(p.scrap * mult);
  p.science = Math.round(p.science * (1 + m.income));
  p.chaos += m.chaos;
  p.energy += m.energy;
  return p;
}

export function energyUse(s: GameState) {
  let u = 0;
  for (const [id, n] of Object.entries(s.reserve)) u += (UNIT_MAP[id]?.upkeep ?? 0) * n;
  for (const zs of Object.values(s.zones)) {
    for (const [id, n] of Object.entries(zs.garrison)) u += (UNIT_MAP[id]?.upkeep ?? 0) * n;
    for (const st of zs.structures) u += STRUCT_MAP[st]?.upkeep ?? 0;
  }
  return u;
}

export function isBrownout(s: GameState) {
  return energyUse(s) > production(s).energy;
}

export function factoryCount(s: GameState) {
  let f = 0;
  for (const zs of Object.values(s.zones)) {
    for (const st of zs.structures) if (st === "factory") f += 1;
  }
  return f;
}

export function hasStruct(s: GameState, special: "radar" | "prison" | "extractor") {
  return Object.values(s.zones).some((zs) =>
    zs.structures.some((st) => STRUCT_MAP[st]?.special === special),
  );
}

export function assemblyMax(s: GameState) {
  return 3 + factoryCount(s) * 3 + mods(s).assembly;
}

export function assemblyLeft(s: GameState) {
  return Math.max(0, assemblyMax(s) - s.assemblyUsed);
}

export function cpMax(s: GameState) {
  return 3 + Math.floor((s.act - 1) * 0.8) + mods(s).cp;
}

export function fortMult(s: GameState, zoneId: string) {
  const zs = s.zones[zoneId];
  if (!zs) return 1;
  let f = 1 + mods(s).fort;
  for (const st of zs.structures) f += STRUCT_MAP[st]?.fort ?? 0;
  return f;
}

export function forceAtk(s: GameState, force: Record<string, number>) {
  let atk = 0;
  for (const [id, n] of Object.entries(force)) atk += (UNIT_MAP[id]?.atk ?? 0) * n;
  return atk * (1 + mods(s).atk) * (isBrownout(s) ? 0.65 : 1);
}

export function forceDef(s: GameState, force: Record<string, number>) {
  let def = 0;
  for (const [id, n] of Object.entries(force)) def += (UNIT_MAP[id]?.def ?? 0) * n;
  return def * (1 + mods(s).def);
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
  for (const [id, n] of Object.entries(zs.garrison)) d += (UNIT_MAP[id]?.def ?? 0) * n;
  return d * (1 + mods(s).def) * fortMult(s, zoneId) * (isBrownout(s) ? 0.65 : 1);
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
  return d * (1 - Math.min(0.5, zs.sabotage));
}

export function zoneValue(zoneId: string) {
  const z = ZONE_MAP[zoneId];
  if (!z) return 0;
  return (z.yields.rings ?? 0) + (z.yields.scrap ?? 0) * 2 + (z.emerald ? 40 : 0);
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
  const disc = s.researched.includes("eng1") ? 0.85 : 1;
  return {
    rings: Math.round(u.rings * disc),
    scrap: u.scrap,
    chaos: u.chaos ?? 0,
  };
}

export function armyTotals(s: GameState) {
  let atk = 0;
  let count = 0;
  const all: Record<string, number> = { ...s.reserve };
  for (const zs of Object.values(s.zones)) {
    for (const [id, n] of Object.entries(zs.garrison)) all[id] = (all[id] ?? 0) + n;
  }
  for (const [id, n] of Object.entries(all)) {
    atk += (UNIT_MAP[id]?.atk ?? 0) * n;
    count += n;
  }
  return { atk: atk * (1 + mods(s).atk), count };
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
  if (!u) return err(state, "Неизвестный бадник");
  if (count <= 0) return err(state, "Некорректное количество");
  if (u.tech && !s.researched.includes(u.tech)) return err(state, "Технология не изучена");
  const c = unitCost(s, unitId);
  const totalRings = c.rings * count;
  const totalScrap = c.scrap * count;
  const totalChaos = c.chaos * count;
  const need = u.build * count;
  if (assemblyLeft(s) < need)
    return err(
      state,
      `Не хватает очков сборки: нужно ${need}, доступно ${assemblyLeft(s)}`,
    );
  if (s.rings < totalRings) return err(state, `Не хватает колец: ${totalRings - s.rings}`);
  if (s.scrap < totalScrap) return err(state, `Не хватает лома: ${totalScrap - s.scrap}`);
  if (s.chaos < totalChaos) return err(state, `Не хватает энергии Хаоса: ${totalChaos - s.chaos}`);
  s.rings -= totalRings;
  s.scrap -= totalScrap;
  s.chaos -= totalChaos;
  s.assemblyUsed += need;
  s.reserve[unitId] = (s.reserve[unitId] ?? 0) + count;
  s.built += count;
  log(s, `Собрано: ${u.name} ×${count}`, "good");
  return { state: s, ok: true };
}

export function buildStruct(state: GameState, zoneId: string, structId: string): Result {
  const s = clone(state);
  const st = STRUCT_MAP[structId];
  const zs = s.zones[zoneId];
  if (!st || !zs) return err(state, "Ошибка строительства");
  if (zs.owner !== "eggman") return err(state, "Зона не под контролем империи");
  if (st.tech && !s.researched.includes(st.tech)) return err(state, "Технология не изучена");
  const used = zs.structures.reduce((a, id) => a + (STRUCT_MAP[id]?.slots ?? 1), 0);
  if (used + st.slots > ZONE_MAP[zoneId].slots)
    return err(state, "В зоне не осталось свободных слотов");
  if (s.rings < st.rings) return err(state, `Не хватает колец: ${st.rings - s.rings}`);
  if (s.scrap < st.scrap) return err(state, `Не хватает лома: ${st.scrap - s.scrap}`);
  s.rings -= st.rings;
  s.scrap -= st.scrap;
  zs.structures.push(structId);
  log(s, `${st.name} построен: ${ZONE_MAP[zoneId].name}`, "good");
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
  for (const r of t.requires ?? []) {
    if (!s.researched.includes(r)) return err(state, `Сначала нужно: ${TECH_MAP[r].name}`);
  }
  s.research = techId;
  log(s, `Научная цель: ${t.name}`, "info");
  return { state: s, ok: true };
}

function applyLosses(pool: Record<string, number>, frac: number) {
  const losses: Record<string, number> = {};
  for (const [id, n] of Object.entries(pool)) {
    let lost = 0;
    for (let i = 0; i < n; i++) if (Math.random() < frac) lost += 1;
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
  if (!zs || !z) return err(state, "Зона не найдена");
  if (zoneLocked(s, zoneId))
    return err(state, "Зона ещё не разведана — завершите текущий акт");
  if (zs.owner === "eggman") return err(state, "Зона уже ваша");
  if (s.cp < 1) return err(state, "Командные очки исчерпаны");
  const total = Object.values(force).reduce((a, b) => a + b, 0);
  if (total <= 0) return err(state, "Ударная группа пуста");

  for (const [id, n] of Object.entries(force)) {
    if ((s.reserve[id] ?? 0) < n) return err(state, "Недостаточно бадников в резерве");
  }

  const atk = forceAtk(s, force);
  const def = zoneDef(s, zoneId);
  const rollA = rnd(0.9, 1.2);
  const rollD = rnd(0.9, 1.15);
  const aScore = atk * rollA;
  const dScore = def * rollD;
  const win = aScore > dScore;

  s.cp -= 1;
  const pool: Record<string, number> = { ...force };
  const frac = win
    ? Math.min(0.62, 0.22 + 0.4 * (dScore / Math.max(1, aScore)))
    : rnd(0.5, 0.68);
  const atkLosses = applyLosses(pool, frac);

  const survivors: Record<string, number> = {};
  for (const [id, n] of Object.entries(force)) {
    s.reserve[id] = (s.reserve[id] ?? 0) - n;
    if ((s.reserve[id] ?? 0) <= 0) delete s.reserve[id];
    const back = n - (atkLosses[id] ?? 0);
    if (back > 0) survivors[id] = back;
  }

  if (win) {
    zs.garrison = {};
    for (const [id, n] of Object.entries(survivors)) {
      zs.garrison[id] = (zs.garrison[id] ?? 0) + n;
    }
  } else {
    for (const [id, n] of Object.entries(survivors)) {
      s.reserve[id] = (s.reserve[id] ?? 0) + n;
      if (s.reserve[id] <= 0) delete s.reserve[id];
    }
  }

  const notes: string[] = [];
  const heroHere = zs.heroId;

  if (win) {
    zs.owner = "eggman";
    zs.threat = 22;
    zs.heldTurns = 0;
    zs.heroId = null;
    zs.sabotage = 0;
    if (zs.structures.length > 0 && Math.random() < 0.6) {
      const idx = Math.floor(Math.random() * zs.structures.length);
      const removed = STRUCT_MAP[zs.structures[idx]]?.name ?? "объект";
      zs.structures.splice(idx, 1);
      notes.push(`Боевые повреждения: ${removed} уничтожен.`);
    }
    if (heroHere) {
      const hs = s.heroes[heroHere];
      hs.cooldown = 2;
      hs.power = Math.max(HERO_MAP[heroHere].power * 0.6, hs.power * 0.9);
      notes.push(`${HERO_MAP[heroHere].name} отброшен и вышел из боя на 2 хода.`);
    }
    s.battlesWon += 1;
    s.globalThreat = Math.min(100, s.globalThreat + 4);
    log(s, `ЗОНА ЗАХВАЧЕНА: ${z.name}`, "good");
  } else {
    s.battlesLost += 1;
    s.globalThreat = Math.min(100, s.globalThreat + 9);
    log(s, `ШТУРМ ПРОВАЛЕН: ${z.name}. Герои удержали зону.`, "bad");
  }

  const report: BattleReport = {
    kind: "assault",
    zoneId,
    title: win ? "ШТУРМ УСПЕШЕН" : "ШТУРМ ПРОВАЛЕН",
    atkName: "Имперская ударная группа",
    defName:
      (heroHere && !win ? `${HERO_MAP[heroHere].name} · ` : "") + z.name,
    atkPower: Math.round(aScore),
    defPower: Math.round(dScore),
    win,
    atkLosses,
    defLosses: {},
    notes,
  };
  return { state: s, report, ok: true };
}

export function reinforce(
  state: GameState,
  zoneId: string,
  force: Record<string, number>,
): Result {
  const s = clone(state);
  const zs = s.zones[zoneId];
  if (!zs) return err(state, "Зона не найдена");
  if (zs.owner !== "eggman") return err(state, "Зона не под контролем империи");
  if (s.cp < 1) return err(state, "Командные очки исчерпаны");
  const total = Object.values(force).reduce((a, b) => a + b, 0);
  if (total <= 0) return err(state, "Не выбрано ни одного бадника");
  for (const [id, n] of Object.entries(force)) {
    if ((s.reserve[id] ?? 0) < n) return err(state, "Недостаточно бадников в резерве");
  }
  s.cp -= 1;
  for (const [id, n] of Object.entries(force)) {
    s.reserve[id] = (s.reserve[id] ?? 0) - n;
    if (s.reserve[id] <= 0) delete s.reserve[id];
    zs.garrison[id] = (zs.garrison[id] ?? 0) + n;
  }
  log(s, `Гарнизон ${ZONE_MAP[zoneId].name} усилен (+${total})`, "good");
  return { state: s, ok: true };
}

export function recall(state: GameState, zoneId: string): Result {
  const s = clone(state);
  const zs = s.zones[zoneId];
  if (!zs) return err(state, "Зона не найдена");
  const total = Object.values(zs.garrison).reduce((a, b) => a + b, 0);
  if (total <= 0) return err(state, "В зоне нет гарнизона");
  for (const [id, n] of Object.entries(zs.garrison)) {
    s.reserve[id] = (s.reserve[id] ?? 0) + n;
  }
  zs.garrison = {};
  log(s, `Гарнизон ${ZONE_MAP[zoneId].name} отозван в резерв (${total})`, "info");
  return { state: s, ok: true };
}

export function recycle(state: GameState, force: Record<string, number>): Result {
  const s = clone(state);
  let gained = 0;
  let n = 0;
  for (const [id, cnt] of Object.entries(force)) {
    if ((s.reserve[id] ?? 0) < cnt) return err(state, "Недостаточно бадников");
  }
  for (const [id, cnt] of Object.entries(force)) {
    const u = UNIT_MAP[id];
    gained += Math.round(u.rings * 0.35) * cnt + cnt * 2;
    n += cnt;
    s.reserve[id] = (s.reserve[id] ?? 0) - cnt;
    if (s.reserve[id] <= 0) delete s.reserve[id];
  }
  if (n === 0) return err(state, "Нечего перерабатывать");
  s.scrap += gained;
  log(s, `Переработано бадников: ${n}. Получено лома: ${gained}`, "info");
  return { state: s, ok: true };
}

export interface OpDef {
  id: string;
  name: string;
  icon: string;
  rings: number;
  cp: number;
  target: "zone" | "none";
  desc: string;
  hint: string;
}

export const OPS: OpDef[] = [
  {
    id: "decoy",
    name: "ЯЙЦО-ПРИМАНКА",
    icon: "🎈",
    rings: 140,
    cp: 1,
    target: "none",
    desc: "Гигантская копия вашего Яйцо-Мобиля уводит героев в сторону.",
    hint: "Угроза −18, один герой пропускает ход",
  },
  {
    id: "broadcast",
    name: "ПРОПАГАНДА",
    icon: "📺",
    rings: 90,
    cp: 1,
    target: "zone",
    desc: "Обязательные трансляции «Империя любит вас» на всех каналах зоны.",
    hint: "Недовольство в зоне −35",
  },
  {
    id: "sabotage",
    name: "ДИВЕРСИЯ",
    icon: "💣",
    rings: 120,
    cp: 1,
    target: "zone",
    desc: "Авиация воет над зоной и ломает укрепления перед штурмом.",
    hint: "Оборона цели −30% (нужно 2 воздушных бадника)",
  },
  {
    id: "capture",
    name: "ЗАХВАТ ГЕРОЯ",
    icon: "🔒",
    rings: 130,
    cp: 1,
    target: "none",
    desc: "Команда Тюремных Яйц пытается упаковать героя в капсулу.",
    hint: "Требуется Тюремное Яйцо. Шанс ~40%",
  },
];

export function runOp(state: GameState, opId: string, zoneId?: string): Result {
  const s = clone(state);
  const op = OPS.find((o) => o.id === opId);
  if (!op) return err(state, "Нет такой операции");
  if (s.cp < op.cp) return err(state, "Командные очки исчерпаны");
  if (s.rings < op.rings) return err(state, `Не хватает колец: ${op.rings - s.rings}`);

  if (opId === "broadcast") {
    const zs = zoneId ? s.zones[zoneId] : null;
    if (!zs || zs.owner !== "eggman") return err(state, "Выберите зону империи");
    s.rings -= op.rings;
    s.cp -= 1;
    zs.threat = Math.max(0, zs.threat - 35);
    log(s, `Пропаганда в ${ZONE_MAP[zoneId!].name}: недовольство −35`, "good");
    return { state: s, ok: true };
  }

  if (opId === "sabotage") {
    const zs = zoneId ? s.zones[zoneId] : null;
    if (!zs || zs.owner === "eggman" || zoneId === HQ_ID)
      return err(state, "Выберите враждебную зону");
    const air = (s.reserve.buzzbomber ?? 0) + (s.reserve.flapper ?? 0) + (s.reserve.interceptor ?? 0);
    if (air < 2) return err(state, "Нужно минимум 2 воздушных бадника в резерве");
    s.rings -= op.rings;
    s.cp -= 1;
    zs.sabotage = Math.min(0.5, zs.sabotage + 0.3);
    const airId = ["buzzbomber", "flapper", "interceptor"].find(
      (id) => (s.reserve[id] ?? 0) > 0,
    );
    if (airId) {
      s.reserve[airId] = (s.reserve[airId] ?? 0) - 1;
      if (s.reserve[airId] <= 0) delete s.reserve[airId];
    }
    log(
      s,
      `Диверсия в ${ZONE_MAP[zoneId!].name}: оборона цели ослаблена на 30%. Потерян 1 воздушный бадник.`,
      "good",
    );
    return { state: s, ok: true };
  }

  if (opId === "decoy") {
    s.rings -= op.rings;
    s.cp -= 1;
    s.globalThreat = Math.max(0, s.globalThreat - 18);
    const free = HEROES.filter(
      (h) => s.act >= h.act && !s.heroes[h.id].captured && s.heroes[h.id].cooldown <= 0,
    );
    if (free.length) {
      const h = pick(free);
      s.heroes[h.id].cooldown = 1;
      log(s, `Приманка запущена: ${h.name} погнался за ней. Угроза −18.`, "good");
    } else {
      log(s, "Приманка запущена: герои не повелись, но шум снизил угрозу −18.", "good");
    }
    return { state: s, ok: true };
  }

  if (opId === "capture") {
    if (!hasStruct(s, "prison")) return err(state, "Требуется Тюремное Яйцо");
    const free = HEROES.filter(
      (h) => s.act >= h.act && !s.heroes[h.id].captured,
    );
    if (!free.length) return err(state, "Нет доступных героев для захвата");
    s.rings -= op.rings;
    s.cp -= 1;
    const bonus = (s.reserve.metalsonic ?? 0) > 0 ? 0.2 : 0;
    const chance = 0.35 + bonus + (s.capturedHeroes > 0 ? -0.1 : 0);
    if (Math.random() < chance) {
      const h = pick(free);
      s.heroes[h.id].captured = true;
      s.capturedHeroes += 1;
      s.globalThreat = Math.max(0, s.globalThreat - 12);
      log(s, `${h.name} ЗАХВАЧЕН и помещён в Тюремное Яйцо! Угроза −12.`, "good");
      return { state: s, ok: true };
    }
    s.globalThreat = Math.min(100, s.globalThreat + 7);
    log(s, "Попытка захвата провалилась. Герои в ярости: угроза +7.", "bad");
    return { state: s, ok: true };
  }
  return err(state, "Неизвестная операция");
}

export function fundDeathEgg(state: GameState): Result {
  const s = clone(state);
  const cost = { rings: 100, scrap: 20 };
  const cap = s.researched.includes("chaos3") ? 100 : 40;
  if (s.deathEgg >= cap)
    return err(
      state,
      s.researched.includes("chaos3")
        ? "Станция уже готова"
        : "Дальше 40% нужны исследования: ПУШКА ХАОСА",
    );
  if (s.rings < cost.rings) return err(state, `Не хватает колец: ${cost.rings - s.rings}`);
  if (s.scrap < cost.scrap) return err(state, `Не хватает лома: ${cost.scrap - s.scrap}`);
  s.rings -= cost.rings;
  s.scrap -= cost.scrap;
  s.deathEgg = Math.min(cap, s.deathEgg + 8);
  log(s, `Монтаж Дез Эгг: ${s.deathEgg}% готовности.`, "good");
  return { state: s, ok: true };
}

export function canLaunch(s: GameState) {
  return (
    s.emeralds >= EMERALDS_TOTAL && s.deathEgg >= 100 && s.status === "play" && s.act >= 5
  );
}

export function launchBlockers(s: GameState): string[] {
  const out: string[] = [];
  if (s.act < 5) out.push(`нужно дойти до Акта V (сейчас ${s.act})`);
  if (s.emeralds < EMERALDS_TOTAL) out.push(`изумруды ${s.emeralds}/${EMERALDS_TOTAL}`);
  if (s.deathEgg < 100) out.push(`готовность станции ${s.deathEgg}%`);
  return out;
}

export function launchDeathEgg(state: GameState): Result {
  const s = clone(state);
  if (!canLaunch(s)) return err(state, "Нужны все 7 изумрудов и 100% готовности станции");
  s.status = "final";
  s.launches += 1;
  s.pendingCutscene = { dialogues: ACTS[4].intro, kind: "act" };
  log(s, "ДЕЗ ЭГГ ЗАПУЩЕН! Финальная битва началась.", "story");
  return { state: s, ok: true };
}

export function finishFinalBattle(state: GameState, win: boolean): Result {
  const s = clone(state);
  if (win) {
    s.status = "over";
    s.ending = "victory";
    s.pendingCutscene = { dialogues: ENDING_VICTORY, kind: "ending" };
    log(s, "ЭГГМАНЛЕНД ПОСТРОЕН. Империя вечна.", "story");
  } else {
    s.status = "play";
    s.deathEgg = 55;
    s.globalThreat = Math.min(95, s.globalThreat + 10);
    s.pendingCutscene = { dialogues: RETREAT, kind: "act" };
    log(s, "Дез Эгг повреждён и отступил. Нужен ремонт.", "bad");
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
        { text: "Захватить ГРИН ХИЛЛ", done: own("greenhill") },
        { text: "Захватить МАРБЛ ЗОУН", done: own("marble") },
        {
          text: "Построить РОБО-ЗАВОД",
          done: Object.values(s.zones).some((z) => z.structures.includes("factory")),
        },
      ];
    case 2:
      return [
        { text: "Захватить КЕМИКАЛ ПЛАНТ", done: own("chemical") },
        { text: "Захватить КАЗИНО НОЧЬ", done: own("casino") },
      ];
    case 3:
      return [
        { text: "Захватить СКАЙ САНКТУАРИ", done: own("sky") },
        { text: "Захватить АНГЕЛ АЙЛЕНД", done: own("angel") },
      ];
    case 4:
      return [
        { text: "Захватить ЦЕНТРАЛ СИТИ", done: own("city") },
        { text: "Изучить 8 технологий", done: s.researched.length >= 8 },
        {
          text: "Удерживать 6 зон одновременно",
          done: ownedZoneIds(s).length >= 6,
        },
      ];
    default:
      return [
        { text: "Собрать все 7 ИЗУМРУДОВ", done: s.emeralds >= EMERALDS_TOTAL },
        { text: "Достроить ДЕЗ ЭГГ до 100%", done: s.deathEgg >= 100 },
        {
          text: "Победить Супер Соника",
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
  s.lastRaidTargets = [];
  const m = mods(s);
  const d = DIFFS[s.diff];

  /* 1. income */
  const p = production(s);
  s.rings += p.rings;
  s.scrap += p.scrap;
  s.science += p.science;
  s.chaos += p.chaos;
  s.summary.push(
    `Доход: +${p.rings} колец, +${p.scrap} лома, +${p.science} науки, +${p.chaos} хаоса`,
  );

  /* 2. research */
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
      s.science += (s.techProgress[s.research] ?? 0) - t.cost;
      s.summary.push(`ИССЛЕДОВАНИЕ ЗАВЕРШЕНО: ${t.name}`);
      log(s, `Изучено: ${t.name}`, "good");
      s.research = null;
    } else {
      const prog = s.techProgress[s.research] ?? 0;
      s.summary.push(`Исследование «${t.name}»: ${Math.floor(prog)}/${t.cost}`);
    }
  }

  /* 3. emeralds */
  for (const z of ZONES) {
    const zs = s.zones[z.id];
    if (!z.emerald || zs.owner !== "eggman" || zs.emeraldTaken) continue;
    zs.heldTurns += 1;
    const need = m.emeraldFast ? 1 : 2;
    if (zs.heldTurns >= need) {
      zs.emeraldTaken = true;
      s.emeralds += 1;
      s.chaos += 2;
      s.summary.push(`ХАОС-ИЗУМРУД ИЗВЛЕЧЁН из ${z.name} (${s.emeralds}/${EMERALDS_TOTAL})`);
      log(s, `Изумруд извлечён: ${z.name}. Всего: ${s.emeralds}/${EMERALDS_TOTAL}`, "story");
    }
  }

  /* 4. death egg passive */
  if (s.researched.includes("chaos3") && s.deathEgg < 100) {
    s.deathEgg = Math.min(100, s.deathEgg + 8);
    s.summary.push(`Автоматическая сборка Дез Эгг: ${s.deathEgg}%`);
  }

  /* 5. threat growth */
  const owned = ownedZoneIds(s);
  const tg = (1 + owned.length * 0.6 + (s.act - 1)) * d.threat * (1 - m.threatGrowth);
  s.globalThreat = Math.min(100, s.globalThreat + tg);

  /* 6. zone unrest + rebellion */
  const amyFree = s.act >= 2 && !s.heroes.amy?.captured;
  const radar = hasStruct(s, "radar");
  for (const z of ZONES) {
    const zs = s.zones[z.id];
    if (zs.owner !== "eggman" || z.id === HQ_ID) continue;
    let growth = z.threat;
    if (zs.structures.includes("barracks")) growth -= 2;
    if (amyFree && s.heroes.amy.cooldown <= 0) growth += 7;
    if (radar) growth *= 0.75;
    zs.threat = Math.max(0, Math.min(100, zs.threat + growth));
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
      if (zs.structures.length > 0) zs.structures.pop();
      s.globalThreat = Math.min(100, s.globalThreat + 6);
      s.battlesLost += 1;
      s.reports.push({
        kind: "rebellion",
        zoneId: z.id,
        title: "ВОССТАНИЕ В ЗОНЕ",
        atkName: "Местное население",
        defName: z.name,
        atkPower: 100,
        defPower: 0,
        win: true,
        atkLosses: {},
        defLosses: survivors,
        notes: [
          "Недовольство достигло 100%. Жители отбили зону, половина гарнизона отступила в резерв.",
        ],
      });
      log(s, `ВОССТАНИЕ: ${z.name} потеряна.`, "bad");
    }
  }

  /* 7. brownout */
  if (isBrownout(s)) {
    const pool: Record<string, number> = { ...s.reserve };
    for (const [id, n] of Object.entries(pool)) {
      if (n > 0) {
        s.reserve[id] = n - 1;
        if (s.reserve[id] <= 0) delete s.reserve[id];
        s.summary.push(
          `ЭНЕРГОДЕФИЦИТ: ${UNIT_MAP[id].name} обесточен и потерян. Постройте ФУЗ-РЕАКТОР!`,
        );
        break;
      }
    }
    s.summary.push("Энергии меньше, чем потребляют войска: атака и оборона −35%!");
  }

  /* 8. hero deployment */
  const activeHeroes = HEROES.filter(
    (h) => s.act >= h.act && !s.heroes[h.id].captured && s.heroes[h.id].cooldown <= 0,
  );
  for (const zs of Object.values(s.zones)) {
    if (zs.owner !== "eggman" && zs.heroId && s.zones[HQ_ID]) zs.heroId = null;
  }
  const enemyZones = ZONES.filter(
    (z) => z.id !== HQ_ID && s.zones[z.id].owner !== "eggman" && z.act <= s.act,
  );
  for (const h of activeHeroes) {
    if (Math.random() > 0.7) continue;
    const free = enemyZones.filter((z) => !s.zones[z.id].heroId);
    if (!free.length) break;
    if (h.id === "knuckles" && enemyZones.some((z) => z.id === "angel")) {
      if (!s.zones.angel.heroId) {
        s.zones.angel.heroId = "knuckles";
        continue;
      }
    }
    const target = pick(free);
    s.zones[target.id].heroId = h.id;
  }

  /* 9. hero raids */
  const myZones = ownedZoneIds(s);
  const raiders = activeHeroes.filter((h) => {
    const assigned = enemyZones.some((z) => s.zones[z.id].heroId === h.id);
    return !assigned;
  });
  for (const h of raiders) {
    const attempts = h.ability === "doubleRaid" ? 2 : 1;
    for (let i = 0; i < attempts; i++) {
      if (!myZones.length) break;
      if (i === 1 && Math.random() > 0.55) break;
      const chance =
        (h.id === "sonic" ? 0.8 : 0.55) + (s.globalThreat > 60 ? 0.2 : 0);
      if (Math.random() > chance) continue;
      if (!myZones.length) break;
      let targetId: string;
      if (h.ability === "rival") {
        targetId = myZones.reduce((best, id) =>
          garrisonDef(s, id) > garrisonDef(s, best) ? id : best,
        );
      } else {
        const cands = [pick(myZones), pick(myZones), pick(myZones)];
        targetId = cands.reduce((best, id) =>
          zoneValue(id) / (garrisonDef(s, id) + 25) >
          zoneValue(best) / (garrisonDef(s, best) + 25)
            ? id
            : best,
        );
      }
      const zs = s.zones[targetId];
      if (zs.owner !== "eggman") continue;
      let heroP =
        s.heroes[h.id].power * d.hero * (1 + s.globalThreat / 150) * (0.7 + zs.threat / 150);
      if (h.ability === "guardian") heroP *= 1.12;
      let def = garrisonDef(s, targetId);
      if (h.ability === "guardian") def *= 0.7;
      const anti = 0;
      def += anti;
      const hp = heroP * rnd(0.9, 1.15);
      const dp = def * rnd(0.9, 1.1);
      s.lastRaidTargets.push(targetId);
      const notes: string[] = [];
      const atkLosses: Record<string, number> = {};
      if (hp > dp) {
        if (h.ability === "sabotage") {
          const destroyed: string[] = [];
          for (let k = 0; k < 2 && zs.structures.length > 0; k++) {
            const idx = Math.floor(Math.random() * zs.structures.length);
            destroyed.push(STRUCT_MAP[zs.structures[idx]]?.name ?? "?");
            zs.structures.splice(idx, 1);
          }
          zs.threat = Math.min(100, zs.threat + 25);
          for (const [id, n] of Object.entries(zs.garrison)) {
            const l = Math.max(0, Math.floor(n * 0.3));
            if (l > 0) atkLosses[id] = l;
            zs.garrison[id] = n - l;
            if (zs.garrison[id] <= 0) delete zs.garrison[id];
          }
          notes.push(
            destroyed.length
              ? `${h.name} взорвал: ${destroyed.join(", ")}. Недовольство +25.`
              : `${h.name} не нашёл, что взорвать, и просто поднял недовольство.`,
          );
          s.globalThreat = Math.min(100, s.globalThreat + 5);
          s.battlesLost += 1;
          s.reports.push({
            kind: "raid",
            zoneId: targetId,
            title: "ДИВЕРСИЯ ГЕРОЯ",
            atkName: h.name,
            defName: ZONE_MAP[targetId].name,
            atkPower: Math.round(hp),
            defPower: Math.round(dp),
            win: false,
            atkLosses,
            defLosses: {},
            notes,
          });
        } else if (h.ability === "steal") {
          const stolen = Math.min(s.rings, 45 + Math.floor(Math.random() * 40));
          s.rings -= stolen;
          zs.threat = Math.min(100, zs.threat + 15);
          notes.push(`${h.name} вынесла ${stolen} колец из вашего бюджета.`);
          s.reports.push({
            kind: "raid",
            zoneId: targetId,
            title: "КРАЖА",
            atkName: h.name,
            defName: ZONE_MAP[targetId].name,
            atkPower: Math.round(hp),
            defPower: Math.round(dp),
            win: false,
            atkLosses: {},
            defLosses: {},
            notes,
          });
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
          if (zs.structures.length > 0) zs.structures.pop();
          s.globalThreat = Math.min(100, s.globalThreat + 6);
          s.battlesLost += 1;
          notes.push("Гарнизон рассеян, половина бадников ушла в резерв.");
          s.reports.push({
            kind: "raid",
            zoneId: targetId,
            title: "ЗОНА ПОТЕРЯНА",
            atkName: h.name,
            defName: ZONE_MAP[targetId].name,
            atkPower: Math.round(hp),
            defPower: Math.round(dp),
            win: false,
            atkLosses: survivors,
            defLosses: {},
            notes,
          });
          const idx = myZones.indexOf(targetId);
          if (idx >= 0) myZones.splice(idx, 1);
          log(s, `${h.name} отбил ${ZONE_MAP[targetId].name}!`, "bad");
        }
      } else {
        const losses = applyLosses(zs.garrison, rnd(0.2, 0.38));
        s.heroes[h.id].cooldown = 1;
        s.heroes[h.id].hits += 1;
        s.globalThreat = Math.max(0, s.globalThreat - 4);
        s.battlesWon += 1;
        notes.push(`${h.name} отброшен обороной и пропустит следующий ход.`);
        s.reports.push({
          kind: "raid",
          zoneId: targetId,
          title: "АТАКА ОТБИТА",
          atkName: h.name,
          defName: ZONE_MAP[targetId].name,
          atkPower: Math.round(hp),
          defPower: Math.round(dp),
          win: true,
          atkLosses: losses,
          defLosses: {},
          notes,
        });
        log(s, `Атака ${h.name} на ${ZONE_MAP[targetId].name} отбита!`, "good");
      }
    }
  }

  /* 10. cooldowns */
  for (const h of Object.values(s.heroes)) {
    if (h.cooldown > 0) h.cooldown -= 1;
  }

  /* 11. act progression */
  if (actComplete(s) && s.act < 5) {
    const act = ACTS[s.act - 1];
    const next = ACTS[s.act];
    if (s.act === 1) {
      s.rings += 120;
      s.scrap += 40;
    }
    if (s.act === 2) {
      s.rings += 200;
      s.scrap += 60;
    }
    s.act += 1;
    s.summary.push(`${act.title} ЗАВЕРШЁН! ${act.reward}`);
    log(s, `${next.title}: ${next.subtitle}`, "story");
    s.pendingCutscene = {
      dialogues: [...act.outro, ...next.intro],
      kind: "act",
    };
  }

  /* 12. defeat checks */
  const stillOwn = ownedZoneIds(s);
  const reserveSize = Object.values(s.reserve).reduce((a, b) => a + b, 0);
  if (s.status === "play") {
    if (s.globalThreat >= 100) {
      s.status = "over";
      s.ending = "defeat";
      s.pendingCutscene = { dialogues: ENDING_DEFEAT, kind: "ending" };
      s.summary.push("ГЕРОИ ШТУРМУЮТ ДЕЗ ЭГГ. Угроза достигла 100%.");
      log(s, "Угроза достигла 100%: герои взяли станцию штурмом.", "bad");
    } else if (stillOwn.length === 0 && reserveSize === 0 && s.rings < 60) {
      s.status = "over";
      s.ending = "defeat";
      s.pendingCutscene = { dialogues: ENDING_DEFEAT, kind: "ending" };
      s.summary.push("Империя банкрот: ни зон, ни бадников, ни колец.");
      log(s, "Империя обанкротилась.", "bad");
    }
  }

  /* 13. random event */
  if (s.status === "play" && !s.pendingCutscene && Math.random() < 0.55) {
    const pool = EVENTS.filter(
      (e) => !s.usedEvents.slice(-6).includes(e.id) && (!e.when || e.when(s)),
    );
    const weighted: string[] = [];
    for (const e of pool) for (let i = 0; i < e.weight; i++) weighted.push(e.id);
    if (weighted.length) {
      const id = pick(weighted);
      s.usedEvents.push(id);
      s.pendingEvent = id;
    }
  }

  /* 14. next turn */
  s.turn += 1;
  s.cp = cpMax(s);
  s.assemblyUsed = 0;
  log(s, `— Ход ${s.turn} —`, "info");
  return s;
}

/* ------------------------------------------------------------- persistence */

export function saveGame(s: GameState) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export function loadGame(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed.zones || !parsed.heroes) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}

export function resourceList(s: GameState) {
  const p = production(s);
  const keys: ResourceKey[] = ["rings", "scrap", "science", "chaos"];
  return keys.map((k) => ({
    key: k,
    value: s[k],
    income: p[k] as number,
  }));
}
