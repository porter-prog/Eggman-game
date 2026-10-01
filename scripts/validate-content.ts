import {
  HEROES,
  HQ_ID,
  STRUCTS,
  STRUCT_MAP,
  TECHS,
  TECH_MAP,
  UNITS,
  UNIT_MAP,
  ZONES,
  ZONE_MAP,
} from "../src/game/data";
import { assemblyMax, constructionMax, createGame, energyUse, production, zoneSlots } from "../src/game/engine";

let bad = 0;
let warn = 0;

function fail(message: string) {
  bad += 1;
  console.error(`BAD: ${message}`);
}

function note(message: string) {
  warn += 1;
  console.warn(`WARN: ${message}`);
}

function uniqueIds<T extends { id: string }>(kind: string, rows: T[]) {
  const seen = new Set<string>();
  for (const row of rows) {
    if (seen.has(row.id)) fail(`${kind} duplicate id: ${row.id}`);
    seen.add(row.id);
  }
}

uniqueIds("zone", ZONES);
uniqueIds("unit", UNITS);
uniqueIds("struct", STRUCTS);
uniqueIds("tech", TECHS);
uniqueIds("hero", HEROES);

for (const z of ZONES) {
  if (z.id !== HQ_ID && z.slots < 40) fail(`${z.id} has only ${z.slots} slots; V3.2+ minimum is 40`);
  if (z.id === HQ_ID && z.slots < 60) fail(`Death Egg has only ${z.slots} slots; V3.2+ minimum is 60`);
  for (const link of z.links) {
    const other = ZONE_MAP[link];
    if (!other) fail(`${z.id} links missing zone ${link}`);
    else if (!other.links.includes(z.id)) fail(`${z.id}<->${link} link is not symmetric`);
  }
}

for (const unit of UNITS) {
  if (unit.tech && !TECH_MAP[unit.tech]) fail(`${unit.id} references missing tech ${unit.tech}`);
  if (unit.rings < 0 || unit.scrap < 0 || (unit.chaos ?? 0) < 0) fail(`${unit.id} has negative cost`);
  if (unit.atk <= 0 || unit.def <= 0) fail(`${unit.id} has non-positive combat stats`);
}

for (const st of STRUCTS) {
  if (st.tech && !TECH_MAP[st.tech]) fail(`${st.id} references missing tech ${st.tech}`);
  if (st.lineUnit && !UNIT_MAP[st.lineUnit]) fail(`${st.id} lineUnit missing ${st.lineUnit}`);
  if (st.slots <= 0) fail(`${st.id} has non-positive slots`);
  if (st.rings < 0 || st.scrap < 0) fail(`${st.id} has negative cost`);
}

for (const tech of TECHS) {
  for (const req of tech.requires ?? []) if (!TECH_MAP[req]) fail(`${tech.id} requires missing tech ${req}`);
  for (const unit of tech.unlocksUnits ?? []) if (!UNIT_MAP[unit]) fail(`${tech.id} unlocks missing unit ${unit}`);
  for (const st of tech.unlocksStructs ?? []) if (!STRUCT_MAP[st]) fail(`${tech.id} unlocks missing struct ${st}`);
}

const start = createGame("mad");
const prod = production(start);
const use = energyUse(start);
if (prod.energy < use) note(`new Mad game starts in brownout: ${prod.energy}/${use}`);
if (assemblyMax(start) < 100) fail(`new Mad game assembly too low: ${assemblyMax(start)}`);
if (constructionMax(start) < 15) fail(`new Mad game construction too low: ${constructionMax(start)}`);
if (zoneSlots(start, HQ_ID) < 60) fail(`new Mad game HQ slots too low: ${zoneSlots(start, HQ_ID)}`);

console.log(
  JSON.stringify(
    {
      bad,
      warn,
      counts: {
        zones: ZONES.length,
        units: UNITS.length,
        structs: STRUCTS.length,
        techs: TECHS.length,
        heroes: HEROES.length,
      },
      start: {
        production: prod,
        energyUse: use,
        assembly: assemblyMax(start),
        construction: constructionMax(start),
        hqSlots: zoneSlots(start, HQ_ID),
      },
    },
    null,
    2,
  ),
);

if (bad > 0) process.exit(1);
