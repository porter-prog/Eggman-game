import { HQ_ID, STRUCTS, UNITS, ZONES } from "../src/game/data";
import type { GameState } from "../src/game/types";
import {
  applyEventChoice,
  assault,
  buildStruct,
  buildUnits,
  canReach,
  createGame,
  deployEggman,
  eggmanStrike,
  endTurn,
  energyUse,
  forceAtk,
  garrisonDef,
  production,
  zoneDef,
  zoneLocked,
} from "../src/game/engine";

interface SimRow {
  seed: number;
  turn: number;
  act: number;
  status: GameState["status"];
  owned: number;
  reserve: number;
  rings: number;
  scrap: number;
  threat: number;
  reports: number;
  battlesWon: number;
  battlesLost: number;
  energy: string;
}

function makeRng(seed0: number) {
  let seed = seed0 >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

function clearBlockingUi(s: GameState) {
  if (s.pendingCutscene) s.pendingCutscene = null;
  if (s.pendingEvent) {
    const r = applyEventChoice(s, s.pendingEvent, 0);
    s = r.state;
  }
  return s;
}

function reserveCount(s: GameState) {
  return Object.values(s.reserve).reduce((a, b) => a + b, 0);
}

function ownedCount(s: GameState) {
  return ZONES.filter((z) => z.id !== HQ_ID && s.zones[z.id].owner === "eggman").length;
}

function freeSlots(s: GameState, zoneId: string) {
  const zone = ZONES.find((z) => z.id === zoneId);
  if (!zone) return 0;
  const used = s.zones[zoneId].structures.reduce(
    (a, id) => a + (STRUCTS.find((st) => st.id === id)?.slots ?? 1),
    0,
  );
  return zone.slots - used;
}

function tryBuildStruct(s: GameState) {
  const owned = ZONES.filter((z) => s.zones[z.id].owner === "eggman");
  const prefs = ["powerplant", "metalpit", "ringmine", "factory", "motobugline", "commandnode", "turret", "barracks"];
  for (const z of owned) {
    for (const id of prefs) {
      const st = STRUCTS.find((x) => x.id === id);
      if (!st) continue;
      if (st.tech && !s.researched.includes(st.tech)) continue;
      if (freeSlots(s, z.id) < st.slots) continue;
      if (s.rings < st.rings || s.scrap < st.scrap) continue;
      const r = buildStruct(s, z.id, id);
      if (r.ok) return r.state;
    }
  }
  return s;
}

function tryBuildUnits(s: GameState) {
  const prefs = ["motobug", "crabmeat", "chopper", "caterkiller", "spiker", "eggwalker"];
  for (const id of prefs) {
    const unit = UNITS.find((u) => u.id === id);
    if (!unit) continue;
    if (unit.tech && !s.researched.includes(unit.tech)) continue;
    const n = id === "motobug" ? 120 : id === "crabmeat" ? 80 : 50;
    const r = buildUnits(s, id, n);
    if (r.ok) return r.state;
  }
  return s;
}

function tryDeployEggman(s: GameState) {
  if (s.cp < 1 || (s.eggman?.cooldown ?? 0) > 0) return s;
  const owned = ZONES.filter((z) => z.id !== HQ_ID && s.zones[z.id].owner === "eggman");
  if (!owned.length) return s;
  owned.sort((a, b) => garrisonDef(s, a.id) - garrisonDef(s, b.id));
  const r = deployEggman(s, owned[0].id);
  return r.ok ? r.state : s;
}

function tryAttack(s: GameState) {
  if (s.cp < 1 || reserveCount(s) < 40) return s;
  const targets = ZONES.filter(
    (z) => z.id !== HQ_ID && s.zones[z.id].owner !== "eggman" && !zoneLocked(s, z.id) && canReach(s, z.id),
  ).sort((a, b) => zoneDef(s, a.id) - zoneDef(s, b.id));

  for (const z of targets) {
    let force = { ...s.reserve };
    let ratio = forceAtk(s, force, z.id) / Math.max(1, zoneDef(s, z.id));
    if (ratio < 1.2 && s.cp >= 1 && (s.eggman?.cooldown ?? 0) <= 0 && s.rings >= 350 && s.chaos >= 1 && s.intel >= 1) {
      const er = eggmanStrike(s, z.id);
      if (er.ok) s = er.state;
      force = { ...s.reserve };
      ratio = forceAtk(s, force, z.id) / Math.max(1, zoneDef(s, z.id));
    }
    if (s.cp >= 1 && ratio >= 1.18) {
      const r = assault(s, z.id, force);
      if (r.ok) return r.state;
    }
  }
  return s;
}

function simulate(seed: number, turns: number): SimRow {
  const oldRandom = Math.random;
  Math.random = makeRng(seed);
  let s = clearBlockingUi(createGame("mad"));
  for (let i = 0; i < turns && s.status === "play"; i++) {
    s = clearBlockingUi(s);
    s = tryDeployEggman(s);
    s = tryBuildStruct(s);
    s = tryBuildUnits(s);
    s = tryAttack(s);
    s = clearBlockingUi(endTurn(clearBlockingUi(s)));
  }
  Math.random = oldRandom;
  const p = production(s);
  return {
    seed,
    turn: s.turn,
    act: s.act,
    status: s.status,
    owned: ownedCount(s),
    reserve: reserveCount(s),
    rings: s.rings,
    scrap: s.scrap,
    threat: Math.round(s.globalThreat),
    reports: s.reports.length,
    battlesWon: s.battlesWon,
    battlesLost: s.battlesLost,
    energy: `${p.energy}/${energyUse(s)}`,
  };
}

const seeds = [1, 2, 3, 4, 5];
const turns = Number(process.env.TURNS ?? 35);
const rows = seeds.map((seed) => simulate(seed, turns));
console.table(rows);

const defeats = rows.filter((r) => r.status === "over").length;
if (defeats > 0) {
  console.warn(`WARN: ${defeats}/${rows.length} simulations ended in defeat by turn ${turns}.`);
}
