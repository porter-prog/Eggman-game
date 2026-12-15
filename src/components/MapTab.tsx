import { useState } from "react";
import {
  HERO_MAP,
  HQ_ID,
  ROLE_INFO,
  STRUCTS,
  STRUCT_MAP,
  UNIT_MAP,
  ZONES,
  ZONE_MAP,
} from "../game/data";
import {
  assaultWinLossFraction,
  canReach,
  constructionLeft,
  constructionMax,
  eggmanLocationName,
  eggmanPower,
  eggmanReady,
  forceAtk,
  forceAntiFort,
  fortMult,
  garrisonDef,
  hasStruct,
  mods,
  structBuildNeed,
  terrainMult,
  unitCost,
  vetName,
  zoneDef,
  zoneSlots,
  zoneLocked,
} from "../game/engine";
import type { GameState } from "../game/types";
import type { GameActions } from "./actions";
import { DeathEggArt, MapBackdrop } from "./Art";
import { Bar, Btn, Chip, Panel, Portrait, UnitRow, cx } from "./ui";

type ZoneNode = (typeof ZONES)[number];

function routePath(a: ZoneNode, b: ZoneNode) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const sign = (a.id.charCodeAt(0) + b.id.charCodeAt(0)) % 2 === 0 ? 1 : -1;
  const bend = Math.min(7, len * 0.18) * sign;
  const cx = (a.x + b.x) / 2 + (-dy / len) * bend;
  const cy = (a.y + b.y) / 2 + (dx / len) * bend;
  return `M ${a.x} ${a.y} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${b.x} ${b.y}`;
}

function routeVisual(s: GameState, a: ZoneNode, b: ZoneNode) {
  const az = s.zones[a.id];
  const bz = s.zones[b.id];
  const both = az.owner === "eggman" && bz.owner === "eggman";
  const one = az.owner === "eggman" || bz.owner === "eggman";
  const hero = az.owner === "heroes" && bz.owner === "heroes";
  const contested = !both && !hero && one;

  if (both) {
    return { stroke: "#ef4444", glow: "#7f1d1d", width: 0.62, dash: "0", opacity: 0.92 };
  }
  if (contested) {
    return { stroke: "#f59e0b", glow: "#78350f", width: 0.48, dash: "1.7 1.25", opacity: 0.74 };
  }
  if (hero) {
    return { stroke: "#38bdf8", glow: "#0e7490", width: 0.38, dash: "1.1 1.7", opacity: 0.42 };
  }
  return { stroke: "#71717a", glow: "#27272a", width: 0.28, dash: "1 2.2", opacity: 0.24 };
}


function blobPath(cx: number, cy: number, r: number, seed: number) {
  const pts = Array.from({ length: 12 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 12;
    const wobble = 0.78 + (((seed * 17 + i * 29) % 37) / 100);
    const rr = r * wobble;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  });
  return `M ${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L ")} Z`;
}

function sectorNodeColors(owner: string, supplied: boolean, selected: boolean, front: boolean, locked: boolean) {
  if (locked) return { stroke: "#52525b", fill: "rgba(24,24,27,0.72)", glow: "rgba(82,82,91,0.18)" };
  if (selected) return { stroke: "#ffd21f", fill: "rgba(82,59,8,0.84)", glow: "rgba(255,210,31,0.62)" };
  if (owner === "eggman") {
    return supplied
      ? { stroke: "#e01b2c", fill: "rgba(69,10,10,0.86)", glow: "rgba(224,27,44,0.45)" }
      : { stroke: "#fb923c", fill: "rgba(67,20,7,0.84)", glow: "rgba(251,146,60,0.42)" };
  }
  if (owner === "heroes") return { stroke: "#38bdf8", fill: "rgba(8,47,73,0.82)", glow: "rgba(56,189,248,0.3)" };
  if (front) return { stroke: "#f59e0b", fill: "rgba(24,24,27,0.86)", glow: "rgba(245,158,11,0.34)" };
  return { stroke: "#71717a", fill: "rgba(24,24,27,0.78)", glow: "rgba(113,113,122,0.16)" };
}


const WATER_ZONES = new Set(["aquatic", "hydrocity", "angel"]);
const SKY_ZONES = new Set(["sky", "flyingbattery", "ark", "eggfleet"]);
const INDUSTRY_ZONES = new Set(["chemical", "metropolis", "grandmetro", "studiopolis", "oilocean", "railcanyon"]);
const CITY_ZONES = new Set(["casino", "city", "springyard", "starlight"]);
const RUIN_ZONES = new Set(["mystic", "labyrinth", "marble", "lostworld", "hidden"]);
const FIRE_ZONES = new Set(["lavareef", "sandopolis"]);

function zoneShortCode(z: ZoneNode) {
  if (z.id === HQ_ID) return "DE";
  const sector = z.code.match(/СЕКТОР\s+(\d+)/)?.[1];
  if (sector) return `S${sector}`;
  return z.name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 3);
}

function zoneLetters(z: ZoneNode) {
  if (z.id === HQ_ID) return "DE";
  const words = z.name.replace(/[^A-Z0-9\s]/g, "").split(/\s+/).filter(Boolean);
  if (words.length >= 2) return words.map((w) => w[0]).join("").slice(0, 2);
  return (words[0] ?? z.id).slice(0, 2).toUpperCase();
}

function sectorKind(z: ZoneNode) {
  if (z.id === "icecap") return "ice";
  if (WATER_ZONES.has(z.id)) return "water";
  if (SKY_ZONES.has(z.id)) return "sky";
  if (INDUSTRY_ZONES.has(z.id)) return "industry";
  if (CITY_ZONES.has(z.id)) return "city";
  if (RUIN_ZONES.has(z.id)) return "ruin";
  if (FIRE_ZONES.has(z.id)) return "fire";
  return "field";
}

function SectorGlyph({ z, locked }: { z: ZoneNode; locked: boolean }) {
  const kind = sectorKind(z);
  const code = locked ? "LOCK" : zoneLetters(z);
  const accent =
    kind === "water"
      ? "#67e8f9"
      : kind === "sky"
        ? "#93c5fd"
        : kind === "industry"
          ? "#f59e0b"
          : kind === "city"
            ? "#facc15"
            : kind === "ruin"
              ? "#c4b5fd"
              : kind === "fire"
                ? "#fb7185"
                : kind === "ice"
                  ? "#bae6fd"
                  : "#86efac";

  return (
    <svg viewBox="0 0 64 64" className="h-10 w-10 drop-shadow-[0_0_8px_rgba(0,0,0,0.95)]" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="rgba(2,6,23,0.34)" stroke={accent} strokeWidth="1.2" opacity="0.92" />
      <circle cx="32" cy="32" r="21" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" strokeDasharray="2 3" />
      {kind === "water" && (
        <g fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" opacity="0.9">
          <path d="M14 27 C20 21 26 33 32 27 S44 21 50 27" />
          <path d="M14 37 C20 31 26 43 32 37 S44 31 50 37" opacity="0.72" />
        </g>
      )}
      {kind === "sky" && (
        <g fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.92">
          <path d="M14 37 L50 25 L39 39 L34 51 L29 41 Z" />
          <path d="M38 20 C44 17 49 19 53 23" opacity="0.55" />
        </g>
      )}
      {kind === "industry" && (
        <g fill="none" stroke={accent} strokeWidth="2.6" strokeLinejoin="round" opacity="0.92">
          <path d="M14 45 H51 V27 L40 33 V27 L29 33 V21 H22 V37 L14 41 Z" />
          <path d="M22 21 H29" />
        </g>
      )}
      {kind === "city" && (
        <g fill="none" stroke={accent} strokeWidth="2.4" strokeLinejoin="round" opacity="0.92">
          <path d="M16 47 V26 H27 V47" />
          <path d="M29 47 V18 H41 V47" />
          <path d="M43 47 V31 H51 V47" />
          <path d="M20 32 H24 M33 25 H37 M33 32 H37 M46 37 H49" opacity="0.65" />
        </g>
      )}
      {kind === "ruin" && (
        <g fill="none" stroke={accent} strokeWidth="2.5" strokeLinejoin="round" opacity="0.92">
          <path d="M16 44 H50" />
          <path d="M20 44 V25 H27 V44" />
          <path d="M31 44 V20 H38 V44" />
          <path d="M42 44 V28 H49 V44" />
          <path d="M18 25 L34 14 L50 25 Z" />
        </g>
      )}
      {kind === "fire" && (
        <g fill="none" stroke={accent} strokeWidth="2.6" strokeLinejoin="round" opacity="0.95">
          <path d="M13 48 L31 16 L51 48 Z" />
          <path d="M24 39 L32 27 L40 39" opacity="0.62" />
        </g>
      )}
      {kind === "ice" && (
        <g fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" opacity="0.96">
          <path d="M32 13 V51" />
          <path d="M16 23 L48 41" />
          <path d="M48 23 L16 41" />
          <path d="M25 18 L32 25 L39 18 M25 46 L32 39 L39 46" opacity="0.68" />
        </g>
      )}
      {kind === "field" && (
        <g fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.92">
          <path d="M15 39 C24 26 35 25 49 31" />
          <path d="M18 46 C26 38 37 36 47 41" opacity="0.68" />
          <path d="M31 34 C31 26 36 21 44 18" opacity="0.72" />
        </g>
      )}
      <text
        x="32"
        y="58"
        textAnchor="middle"
        fontFamily="Share Tech Mono, ui-monospace, monospace"
        fontSize={locked ? 8 : 11}
        letterSpacing="1.2"
        fill="#f8fafc"
        opacity="0.9"
      >
        {code}
      </text>
    </svg>
  );
}

export function MapTab({ s, a }: { s: GameState; a: GameActions }) {
  const [sel, setSel] = useState<string>("greenhill");
  const [picker, setPicker] = useState<{ mode: "assault" | "reinforce"; zoneId: string } | null>(
    null,
  );
  const zone = ZONE_MAP[sel] ?? ZONE_MAP.greenhill;
  const zs = s.zones[sel];
  const radar = hasStruct(s, "radar");
  const locked = zoneLocked(s, sel);
  const mine = zs?.owner === "eggman";
  const reachable = canReach(s, sel);
  const garrisonCount = Object.values(zs?.garrison ?? {}).reduce((x, y) => x + y, 0);
  const ownedCount = ZONES.filter((z) => z.id !== HQ_ID && s.zones[z.id].owner === "eggman").length;
  const heroCount = ZONES.filter((z) => s.zones[z.id].owner === "heroes").length;
  const frontCount = ZONES.filter((z) => z.id !== HQ_ID && s.zones[z.id].owner !== "eggman" && !zoneLocked(s, z.id) && canReach(s, z.id)).length;

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto p-3 lg:flex-row lg:overflow-hidden">
      {/* ------------------------------------------------------------- map */}
      <div data-map-canvas className="relative min-h-[520px] flex-1 overflow-hidden border border-red-950/80 bg-black/50 shadow-[inset_0_0_45px_rgba(0,0,0,0.75),0_0_28px_-18px_rgba(224,27,44,0.9)] lg:min-h-0">
        <div className="relative h-full min-h-[520px] w-full overflow-hidden lg:min-h-0">
          <MapBackdrop />
          <div data-map-tactical className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.025),transparent_42%,rgba(224,27,44,0.025))]" />

          {/* strategic influence + threat heat */}
          <svg
            data-map-tactical
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <radialGradient id="mapEmpireInfluence" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.34" />
                <stop offset="72%" stopColor="#ef4444" stopOpacity="0.09" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mapHeroInfluence" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.26" />
                <stop offset="78%" stopColor="#38bdf8" stopOpacity="0.07" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mapFrontInfluence" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
                <stop offset="75%" stopColor="#f59e0b" stopOpacity="0.07" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="mapThreatHeat" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f97316" stopOpacity="0.3" />
                <stop offset="45%" stopColor="#dc2626" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#dc2626" stopOpacity="0" />
              </radialGradient>
            </defs>
            {ZONES.map((z) => {
              const st = s.zones[z.id];
              const garrison = Object.values(st.garrison).reduce((x, y) => x + y, 0);
              const lock = z.act > s.act;
              const isMine = st.owner === "eggman";
              const isHero = st.owner === "heroes";
              const front = !isMine && !lock && canReach(s, z.id);
              const influence = z.id === HQ_ID ? 17 : isMine ? 7 + Math.min(12, st.structures.length * 0.18 + garrison / 360) : isHero ? 6.5 + Math.min(8, st.threat / 13) : front ? 6 : 0;
              if (lock || influence <= 0) return null;
              return (
                <path
                  key={`influence-${z.id}`}
                  d={blobPath(z.x, z.y, influence, z.id.length + z.act)}
                  fill={isMine ? "url(#mapEmpireInfluence)" : isHero ? "url(#mapHeroInfluence)" : "url(#mapFrontInfluence)"}
                  opacity={isMine ? 0.12 : isHero ? 0.1 : 0.08}
                />
              );
            })}
            {ZONES.map((z) => {
              const st = s.zones[z.id];
              if (z.act > s.act || st.threat < 24 || z.id === HQ_ID) return null;
              return (
                <path
                  key={`threat-${z.id}`}
                  d={blobPath(z.x, z.y, 4 + Math.min(14, st.threat / 7), st.threat + z.name.length)}
                  fill="url(#mapThreatHeat)"
                  opacity={Math.min(0.16, 0.05 + st.threat / 560)}
                />
              );
            })}
            <circle cx={50} cy={8} r={19} fill="none" stroke="#94a3b8" strokeWidth="0.22" strokeDasharray="1.5 1.2" opacity="0.36" />
            <circle cx={50} cy={8} r={27} fill="none" stroke="#e01b2c" strokeWidth="0.16" strokeDasharray="0.8 2.4" opacity="0.32" />
            <path d={blobPath(zone.x, zone.y, 8.5, 11)} fill="none" stroke="#ffd21f" strokeWidth="0.32" opacity="0.9" />
            <path d={blobPath(zone.x, zone.y, 13, 23)} fill="none" stroke="#ffd21f" strokeWidth="0.18" strokeDasharray="1.4 1.5" opacity="0.72" />
          </svg>

          {/* supply corridors */}
          <svg
            data-map-routes
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="0.7" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {ZONES.flatMap((z) =>
              z.links
                .filter((nb) => nb > z.id)
                .map((nb) => {
                  const t = ZONE_MAP[nb];
                  if (!t) return null;
                  const visual = routeVisual(s, z, t);
                  const d = routePath(z, t);
                  const active = s.zones[z.id].owner === "eggman" || s.zones[nb].owner === "eggman";
                  return (
                    <g key={`${z.id}-${nb}`}>
                      <path
                        d={d}
                        fill="none"
                        stroke={visual.glow}
                        strokeWidth={visual.width * 2.7}
                        opacity={visual.opacity * 0.18}
                        filter="url(#routeGlow)"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke={visual.stroke}
                        strokeWidth={visual.width * 0.82}
                        strokeDasharray={visual.dash}
                        opacity={visual.opacity * 0.52}
                        className={active ? "map-route-flow" : undefined}
                      />
                      {active && (
                        <path
                          d={d}
                          fill="none"
                          stroke="#fef3c7"
                          strokeWidth="0.09"
                          strokeDasharray="0.8 8"
                          opacity="0.22"
                          className="map-route-flow"
                        />
                      )}
                    </g>
                  );
                }),
            )}
          </svg>

          <div data-map-tactical className="scanlines pointer-events-none absolute inset-0" />

          <div data-map-hud className="pointer-events-none absolute left-3 top-3 border border-red-900/70 bg-black/55 px-3 py-2 shadow-[0_0_24px_-16px_rgba(224,27,44,0.9)] backdrop-blur-sm">
            <div className="font-display text-[10px] tracking-[0.28em] text-eggyellow">MOBIUS STRATEGIC HOLOGRID</div>
            <div className="mt-0.5 font-mono2 text-[9px] text-zinc-400">
              ACT {s.act} · CONTROL {ownedCount}/27 · HERO NET {heroCount} · FRONT {frontCount}
            </div>
          </div>

          <div data-map-hud className="pointer-events-none absolute right-3 top-3 h-20 w-20 rounded-full border border-cyan-500/25 bg-cyan-950/10 backdrop-blur-[1px]">
            <div className="absolute inset-2 rounded-full border border-cyan-400/15" />
            <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-cyan-400/10" />
            <div className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-cyan-400/10" />
            <div className="map-radar-sweep absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(34,211,238,0.34),transparent_24%,transparent)]" />
            <div className="absolute inset-0 flex items-center justify-center font-mono2 text-[8px] tracking-widest text-cyan-200/70">SCAN</div>
          </div>

          {ZONES.map((z) => {
            const st = s.zones[z.id];
            const isMine = st.owner === "eggman";
            const lock = z.act > s.act;
            const garrison = Object.values(st.garrison).reduce((x, y) => x + y, 0);
            const hero = st.heroId;
            const showHero = !!hero && !isMine;
            const front = !isMine && !lock && canReach(s, z.id);
            const node = sectorNodeColors(st.owner, st.supplied, sel === z.id, front, lock);
            return (
              <button
                data-map-node
                key={z.id}
                onClick={() => setSel(z.id)}
                style={{
                  left: `clamp(66px, ${z.x}%, calc(100% - 86px))`,
                  top: `clamp(54px, ${z.y}%, calc(100% - 72px))`,
                }}
                className={cx(
                  "group absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-200 hover:z-30 hover:scale-110",
                  sel === z.id && "z-30 scale-110",
                )}
              >
                <div className={cx("relative h-[72px] w-[82px]", lock && "opacity-40 grayscale")}>
                  <div
                    className="absolute inset-0 blur-md transition-opacity group-hover:opacity-100"
                    style={{ background: node.glow, clipPath: "polygon(50% 0%, 94% 23%, 94% 77%, 50% 100%, 6% 77%, 6% 23%)" }}
                  />
                  {sel === z.id && <div className="absolute -inset-2 rounded-full border border-eggyellow/35 map-node-hum" />}
                  <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" aria-hidden="true">
                    <polygon
                      points="50,2 94,24 94,76 50,98 6,76 6,24"
                      fill={node.fill}
                      stroke={node.stroke}
                      strokeWidth={sel === z.id ? 4.5 : 3.2}
                    />
                    <polygon points="50,12 82,29 82,71 50,88 18,71 18,29" fill="rgba(0,0,0,0.32)" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                    <path d="M18 29 L50 12 L82 29" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.1" />
                    <path d="M18 71 L50 88 L82 71" fill="none" stroke="rgba(0,0,0,0.52)" strokeWidth="1.1" />
                    {front && <path d="M6 24 L50 2 L94 24" fill="none" stroke="#facc15" strokeWidth="2.2" strokeDasharray="3 3" opacity="0.85" />}
                    {isMine && st.supplied && <path d="M13 77 L87 77" stroke="#ef4444" strokeWidth="2" strokeDasharray="5 3" opacity="0.72" />}
                  </svg>

                  <div className="absolute inset-0 flex items-center justify-center">
                    {z.id === HQ_ID ? <DeathEggArt size={44} glow={false} /> : <SectorGlyph z={z} locked={lock} />}
                  </div>

                  <div className="absolute left-2 top-1 font-mono2 text-[8px] tracking-widest text-zinc-300/80">
                    {zoneShortCode(z)}
                  </div>
                  {isMine && z.id !== HQ_ID && (
                    <span className="absolute -right-2 top-1 border border-red-400/80 bg-black/90 px-1 font-mono2 text-[9px] text-red-200 shadow-[0_0_12px_-5px_rgba(248,113,113,0.9)]">
                      G {garrison}
                    </span>
                  )}
                  {isMine && !st.supplied && (
                    <span
                      className="absolute -left-2 top-1 border border-orange-400 bg-black/90 px-1 font-mono2 text-[9px] text-orange-200"
                      title="Вне снабжения"
                    >
                      CUT
                    </span>
                  )}
                  {z.emerald && !st.emeraldTaken && (
                    <span className="absolute -left-1.5 bottom-2 border border-violet-400 bg-black/90 px-1 font-mono2 text-[8px] tracking-widest text-violet-200 shadow-[0_0_8px_-3px_rgba(168,85,247,0.9)]">EMR</span>
                  )}
                  {showHero && (
                    <span className="absolute -bottom-2 -right-1">
                      {radar ? (
                        <Portrait id={hero!} size={25} className="border border-red-500/80 shadow-[0_0_12px_-5px_rgba(239,68,68,0.9)]" />
                      ) : (
                        <span className="flex h-[25px] w-[25px] items-center justify-center border border-zinc-500 bg-black/90 font-mono2 text-[10px] text-zinc-400">
                          ?
                        </span>
                      )}
                    </span>
                  )}
                  {z.id !== HQ_ID && st.threat > 35 && (
                    <span className="absolute bottom-0 left-1/2 h-1.5 w-12 -translate-x-1/2 border border-black bg-zinc-900/95">
                      <span className={cx("block h-full", st.threat > 70 ? "bg-red-500" : "bg-orange-400")} style={{ width: `${Math.min(100, st.threat)}%` }} />
                    </span>
                  )}
                </div>
                <div className="pointer-events-none absolute left-1/2 top-full mt-1 w-28 -translate-x-1/2 text-center font-display text-[8px] leading-tight tracking-wider text-zinc-300 sm:text-[8.5px]">
                  {z.name}
                </div>
              </button>
            );
          })}

          <div data-map-hud className="pointer-events-none absolute bottom-2 left-2 flex flex-col gap-0.5 font-mono2 text-[9px] text-zinc-400">
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-eggred bg-red-950" /> ИМПЕРИЯ
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-amber-400 bg-zinc-900" /> ДОСТУПНО ДЛЯ ШТУРМА
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-blue-500 bg-blue-950" /> ПОД КОНТРОЛЕМ ГЕРОЕВ
            </span>
            <span>CUT вне снабжения · EMR Chaos Emerald · G гарнизон</span>
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------------- panel */}
      <div data-map-panel className="flex w-full flex-col gap-3 lg:w-[370px] lg:overflow-y-auto lg:pr-1">
        <Panel
          title={zone.name}
          icon={zoneShortCode(zone)}
          right={
            <Chip tone={mine ? "red" : zs.owner === "heroes" ? "cyan" : "zinc"}>
              {mine ? "ИМПЕРИЯ" : zs.owner === "heroes" ? "ГЕРОИ" : "НЕЙТРАЛ"}
            </Chip>
          }
        >
          <div className="flex items-center justify-between font-mono2 text-[10px] tracking-[0.18em] text-zinc-500">
            <span>{zone.code}</span>
            <span>{zone.terrain}</span>
          </div>
          <p className="mt-1 text-[12px] leading-snug text-zinc-400">{zone.desc}</p>

          <div className="mt-2 flex flex-wrap gap-1">
            {!!zone.yields.rings && <Chip tone="yellow">🟡 +{zone.yields.rings}</Chip>}
            {!!zone.yields.scrap && <Chip>⚙️ +{zone.yields.scrap}</Chip>}
            {!!zone.yields.science && <Chip tone="green">🧬 +{zone.yields.science}</Chip>}
            {!!zone.yields.chaos && <Chip tone="violet">💠 +{zone.yields.chaos}</Chip>}
            {!!zone.energy && <Chip tone="cyan">⚡ +{zone.energy}</Chip>}
            {zone.emerald && !zs.emeraldTaken && <Chip tone="violet">💎 ИЗУМРУД</Chip>}
            <Chip>📂 {zoneSlots(s, sel)} слот.</Chip>
          </div>

          {s.eggman?.zoneId === sel && (
            <div className="mt-2 flex items-center gap-2 border border-red-700/70 bg-red-950/30 p-2">
              <Portrait id="eggman" size={38} />
              <div className="min-w-0 flex-1">
                <div className="font-display text-[11px] text-red-200">DR. EGGMAN ЛИЧНО В СЕКТОРЕ</div>
                <div className="font-mono2 text-[10px] text-zinc-400">
                  супер-сила {eggmanPower(s)} · Egg Mobile {s.eggman.integrity}% · cooldown {s.eggman.cooldown}
                </div>
              </div>
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-1 border border-zinc-800 bg-black/40 p-1.5">
            <span className="font-mono2 text-[9px] tracking-widest text-zinc-500">
              ЛАНДШАФТ ВЫГОДЕН:
            </span>
            {zone.favored.map((r) => (
              <Chip key={r} tone="cyan">
                {ROLE_INFO[r]?.icon} {ROLE_INFO[r]?.name} +25%
              </Chip>
            ))}
          </div>

          <div className="mt-1.5 font-mono2 text-[10px] text-zinc-500">
            Коридоры: {zone.links.map((l) => ZONE_MAP[l]?.name ?? l).join(" · ")}
          </div>

          {locked ? (
            <div className="mt-3 border border-zinc-700 bg-zinc-900/60 p-2 text-[11px] text-zinc-400">
              🔒 Сектор не разведан. Завершите текущий акт кампании.
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {mine ? (
                <>
                  <Stat label="ОБОРОНА ГАРНИЗОНА" value={Math.round(garrisonDef(s, sel))} tone="text-emerald-300" />
                  <Stat label="УКРЕПЛЕНИЯ" value={`×${fortMult(s, sel).toFixed(2)}`} />
                  <Stat label="ОПЫТ ГАРНИЗОНА" value={`${vetName(zs)} (+${zs.vet * 10}%)`} />
                  <Stat
                    label="СНАБЖЕНИЕ"
                    value={zs.supplied ? "В СЕТИ" : "ОТРЕЗАН"}
                    tone={zs.supplied ? "text-emerald-300" : "text-orange-400"}
                  />
                  {!zs.supplied && (
                    <div className="border border-orange-600/60 bg-orange-950/30 p-2 font-mono2 text-[10px] text-orange-200">
                      Нет коридора до штаба: доход −50%, оборона −25%, недовольство +6/ход.
                      Возьмите соседний сектор или постройте ЛОГИСТИЧЕСКОЕ ДЕПО.
                    </div>
                  )}
                  <div className="flex items-center justify-between font-mono2 text-[11px]">
                    <span className="text-zinc-400">НЕДОВОЛЬСТВО</span>
                    <span className={zs.threat > 70 ? "text-red-400" : "text-zinc-200"}>
                      {Math.round(zs.threat)}%
                    </span>
                  </div>
                  <Bar
                    value={zs.threat}
                    max={100}
                    color={zs.threat > 70 ? "bg-red-500" : zs.threat > 40 ? "bg-orange-400" : "bg-emerald-500"}
                  />
                  {zone.emerald && !zs.emeraldTaken && (
                    <div className="border border-fuchsia-700/60 bg-fuchsia-950/30 p-2 font-mono2 text-[10px] text-fuchsia-200">
                      ИЗВЛЕЧЕНИЕ ИЗУМРУДА: {zs.heldTurns}/{mods(s).emeraldFast ? 1 : 2} ходов
                      удержания
                    </div>
                  )}
                  <div className="border border-zinc-700 bg-black/40 p-2">
                    <div className="mb-1 font-mono2 text-[10px] tracking-widest text-zinc-500">
                      ГАРНИЗОН ({garrisonCount})
                    </div>
                    {garrisonCount === 0 ? (
                      <div className="font-mono2 text-[10px] text-red-400">
                        ПУСТО — сектор будет потерян при первом же рейде.
                      </div>
                    ) : (
                      Object.entries(zs.garrison).map(([id, n]) => (
                        <UnitRow
                          key={id}
                          icon={UNIT_MAP[id]?.icon ?? "🤖"}
                          name={UNIT_MAP[id]?.name ?? id}
                          count={n}
                          extra={
                            terrainMult(sel, UNIT_MAP[id]?.role ?? "ground") > 1 ? "+25%" : undefined
                          }
                        />
                      ))
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Btn
                      variant="primary"
                      size="sm"
                      disabled={s.cp < 1}
                      onClick={() => setPicker({ mode: "reinforce", zoneId: sel })}
                    >
                      ➕ УСИЛИТЬ ⌘1
                    </Btn>
                    <Btn variant="ghost" size="sm" disabled={garrisonCount === 0} onClick={() => a.recall(sel)}>
                      ⤵ ОТВЕСТИ
                    </Btn>
                    <Btn
                      variant="ghost"
                      size="sm"
                      disabled={s.cp < 1 || s.rings < 55}
                      onClick={() => a.runOp("broadcast", sel)}
                    >
                      📺 ИНФОКАМПАНИЯ
                    </Btn>
                    <Btn
                      variant={s.eggman?.zoneId === sel ? "gold" : "ghost"}
                      size="sm"
                      disabled={s.cp < 1 || !eggmanReady(s) || s.eggman?.zoneId === sel}
                      onClick={() => a.deployEggman(sel)}
                    >
                      🥚 EGGMAN В СЕКТОР ⌘1
                    </Btn>
                  </div>
                  <StructBuilder s={s} zoneId={sel} a={a} />
                </>
              ) : (
                <>
                  <Stat label="ОБОРОНА СЕКТОРА" value={Math.round(zoneDef(s, sel))} tone="text-red-300" />
                  {zs.sabotage > 0 && (
                    <Stat
                      label="ОСЛАБЛЕН ДИВЕРСИЯМИ"
                      value={`−${Math.round(zs.sabotage * 100)}%`}
                      tone="text-emerald-300"
                    />
                  )}
                  {!reachable && (
                    <div className="border border-orange-600/60 bg-orange-950/30 p-2 font-mono2 text-[10px] text-orange-200">
                      ⛔ НЕТ КОРИДОРА. Штурм возможен только из сектора, граничащего с вашей
                      территорией. Сначала возьмите: {zone.links.map((l) => ZONE_MAP[l]?.name).join(" / ")}.
                    </div>
                  )}
                  {zs.heroId && radar && (
                    <div className="flex items-center gap-2 border border-blue-800/60 bg-blue-950/30 p-2">
                      <Portrait id={zs.heroId} size={40} />
                      <div>
                        <div className="font-display text-[11px] text-blue-200">
                          {HERO_MAP[zs.heroId].name} НА ПОЗИЦИИ
                        </div>
                        <div className="font-mono2 text-[10px] text-zinc-400">
                          сила {Math.round(s.heroes[zs.heroId].power)} · {HERO_MAP[zs.heroId].title}
                        </div>
                      </div>
                    </div>
                  )}
                  {!radar && (
                    <div className="border border-zinc-700 bg-black/40 p-2 font-mono2 text-[10px] text-zinc-500">
                      РАДАРА НЕТ: позиции героев не отображаются. Постройте РАДАРНУЮ СТАНЦИЮ.
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Btn
                      variant="primary"
                      size="sm"
                      disabled={s.cp < 1 || !reachable}
                      onClick={() => setPicker({ mode: "assault", zoneId: sel })}
                    >
                      ⚔ ШТУРМ ⌘1
                    </Btn>
                    <Btn
                      variant="ghost"
                      size="sm"
                      disabled={s.cp < 1 || s.rings < 70}
                      onClick={() => a.runOp("sabotage", sel)}
                    >
                      💣 ДИВЕРСИЯ
                    </Btn>
                    <Btn
                      variant="gold"
                      size="sm"
                      disabled={s.cp < 1 || !reachable || !eggmanReady(s) || s.rings < 350 || s.chaos < 1 || s.intel < 1}
                      onClick={() => a.eggmanStrike(sel)}
                    >
                      🥚 ЛИЧНЫЙ УДАР EGGMAN
                    </Btn>
                  </div>
                </>
              )}
            </div>
          )}
        </Panel>

        <Panel title="ОПЕРАТИВНАЯ СВОДКА" icon="📈">
          <div className="mb-2 flex items-center gap-2 border border-red-900/60 bg-red-950/20 p-2">
            <Portrait id="eggman" size={36} />
            <div className="min-w-0 flex-1 font-mono2 text-[10px] text-zinc-400">
              <div className="font-display text-[11px] text-red-200">DR. EGGMAN · СУПЕР-ЮНИТ ИМПЕРИИ</div>
              <div>
                позиция: {eggmanLocationName(s)} · сила {eggmanPower(s)} · корпус {s.eggman?.integrity ?? 100}% · cooldown {s.eggman?.cooldown ?? 0}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono2 text-[11px]">
            <Box label="СЕКТОРА" value={`${ZONES.filter((z) => z.id !== HQ_ID && s.zones[z.id].owner === "eggman").length}/${ZONES.length - 1}`} tone="text-red-300" />
            <Box label="РЕЗЕРВ" value={Object.values(s.reserve).reduce((x, y) => x + y, 0)} tone="text-yellow-300" />
            <Box
              label="ВНЕ СЕТИ"
              value={ZONES.filter((z) => s.zones[z.id].owner === "eggman" && !s.zones[z.id].supplied).length}
              tone="text-orange-300"
            />
          </div>
          <div className="mt-2 space-y-1">
            {ZONES.filter((z) => s.zones[z.id].owner === "eggman" && z.id !== HQ_ID)
              .sort((x, y) => s.zones[y.id].threat - s.zones[x.id].threat)
              .slice(0, 5)
              .map((z) => (
                <button
                  key={z.id}
                  onClick={() => setSel(z.id)}
                  className="flex w-full items-center gap-2 border border-zinc-800 bg-black/30 px-2 py-1 text-left hover:border-zinc-600"
                >
                  <span className="w-28 truncate font-mono2 text-[10px] text-zinc-300">{z.name}</span>
                  <Bar
                    value={s.zones[z.id].threat}
                    max={100}
                    height="h-1.5"
                    color={s.zones[z.id].threat > 70 ? "bg-red-500" : "bg-orange-400"}
                  />
                </button>
              ))}
          </div>
        </Panel>
      </div>

      {picker && (
        <ForcePicker
          s={s}
          zoneId={picker.zoneId}
          mode={picker.mode}
          onClose={() => setPicker(null)}
          onConfirm={(force) => {
            if (picker.mode === "assault") a.assault(picker.zoneId, force);
            else a.reinforce(picker.zoneId, force);
            setPicker(null);
          }}
        />
      )}
    </div>
  );
}

function Stat({ label, value, tone = "text-zinc-200" }: { label: string; value: string | number; tone?: string }) {
  return (
    <div className="flex items-center justify-between font-mono2 text-[11px]">
      <span className="text-zinc-400">{label}</span>
      <span className={tone}>{value}</span>
    </div>
  );
}

function Box({ label, value, tone }: { label: string; value: string | number; tone: string }) {
  return (
    <div className="border border-zinc-700 bg-black/40 p-2">
      <div className="text-[9px] text-zinc-500">{label}</div>
      <div className={cx("font-display text-lg", tone)}>{value}</div>
    </div>
  );
}

/* --------------------------------------------------------- struct builder */

function StructBuilder({ s, zoneId, a }: { s: GameState; zoneId: string; a: GameActions }) {
  const [open, setOpen] = useState(false);
  const zs = s.zones[zoneId];
  const used = zs.structures.reduce((acc, id) => acc + (STRUCT_MAP[id]?.slots ?? 1), 0);
  const free = zoneSlots(s, zoneId) - used;
  const structCounts = Object.entries(
    zs.structures.reduce<Record<string, number>>((acc, id) => {
      acc[id] = (acc[id] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => (STRUCT_MAP[a[0]]?.name ?? a[0]).localeCompare(STRUCT_MAP[b[0]]?.name ?? b[0]));

  return (
    <div className="border border-zinc-700 bg-black/40 p-2">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between font-mono2 text-[10px] tracking-widest text-zinc-400 hover:text-white"
      >
        <span>ИНФРАСТРУКТУРА · СЛОТЫ {used}/{zoneSlots(s, zoneId)} · 🏗 {constructionLeft(s)}/{constructionMax(s)}</span>
        <span>{open ? "▲" : "▼"}</span>
      </button>
      {structCounts.length > 0 && (
        <div className="mt-2 max-h-40 space-y-1 overflow-y-auto pr-1">
          {structCounts.map(([id, n]) => {
            const st = STRUCT_MAP[id];
            return (
              <div key={id} className="grid grid-cols-[1fr_auto] items-center gap-2 border border-amber-700/50 bg-amber-950/25 px-2 py-1.5">
                <div className="min-w-0">
                  <div className="truncate font-display text-[10px] tracking-wider text-amber-100" title={st?.name ?? id}>
                    {st?.icon} {st?.name ?? id} <span className="text-eggyellow">×{n}</span>
                  </div>
                  <div className="font-mono2 text-[9px] text-zinc-500">
                    slots {(st?.slots ?? 1) * n} · upkeep {(st?.upkeep ?? 0) * n}
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Btn size="xs" variant="ghost" onClick={() => a.demolishStructType(zoneId, id, 1)}>
                    −1
                  </Btn>
                  <Btn size="xs" variant="ghost" disabled={n < 5} onClick={() => a.demolishStructType(zoneId, id, 5)}>
                    −5
                  </Btn>
                  <Btn size="xs" variant="ghost" onClick={() => a.demolishStructType(zoneId, id, n)}>
                    ALL
                  </Btn>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {open && (
        <div className="mt-2 max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {STRUCTS.map((st) => {
            const techOk = !st.tech || s.researched.includes(st.tech);
            const buildNeed = structBuildNeed(s, st.id, 1);
            const maxBySlots = Math.floor(free / Math.max(1, st.slots));
            const maxByRings = st.rings > 0 ? Math.floor(s.rings / st.rings) : 1000;
            const maxByScrap = st.scrap > 0 ? Math.floor(s.scrap / st.scrap) : 1000;
            const maxByConstruction = buildNeed > 0 ? Math.floor(constructionLeft(s) / buildNeed) : 1000;
            const maxBuild = Math.max(0, Math.min(1000, maxBySlots, maxByRings, maxByScrap, maxByConstruction));
            const enough = s.rings >= st.rings && s.scrap >= st.scrap;
            const room = free >= st.slots;
            const crewOk = constructionLeft(s) >= buildNeed;
            const disabled = !techOk || !enough || !room || !crewOk;
            const buildN = (n: number) => a.buildStructMany(zoneId, st.id, Math.min(n, maxBuild));
            return (
              <div key={st.id} className={cx("border border-zinc-800 bg-zinc-900/60 p-2", disabled && "opacity-50")}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-[11px] text-zinc-200">
                      {st.icon} {st.name}
                    </div>
                    <div className="font-mono2 text-[9px] text-zinc-500">
                      1 шт: {st.rings > 0 ? `🟡${st.rings} ` : ""}⚙️{st.scrap} · 🏗{buildNeed} · ⚡use {st.upkeep} · слоты {st.slots} · можно {maxBuild}
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-end gap-1">
                    <Btn size="xs" variant={disabled ? "ghost" : "gold"} disabled={disabled} onClick={() => a.buildStruct(zoneId, st.id)}>
                      ×1
                    </Btn>
                    <Btn size="xs" variant={maxBuild >= 5 && techOk ? "gold" : "ghost"} disabled={!techOk || maxBuild < 5} onClick={() => buildN(5)}>
                      ×5
                    </Btn>
                    <Btn size="xs" variant={maxBuild >= 10 && techOk ? "gold" : "ghost"} disabled={!techOk || maxBuild < 10} onClick={() => buildN(10)}>
                      ×10
                    </Btn>
                    <Btn size="xs" variant={maxBuild > 0 && techOk ? "primary" : "ghost"} disabled={!techOk || maxBuild <= 0} onClick={() => buildN(maxBuild)}>
                      MAX
                    </Btn>
                  </div>
                </div>
                <div className="mt-0.5 font-mono2 text-[10px] leading-snug text-zinc-500">
                  {st.desc}
                  {!techOk && " · технология не изучена"}
                  {!!st.assembly && ` · сборка +${st.assembly}`}
                  {!!st.intel && ` · разведка +${st.intel}`}
                  {!!st.energy && ` · энергия ${st.energy > 0 ? "+" : ""}${st.energy}`}
                  {!!st.lineRole && ` · линия: ${st.lineRole}`}
                  {!!st.lineUnit && ` · линия: ${st.lineUnit}`}
                  {!room && " · нет слотов"}
                  {room && !crewOk && " · нет строительных бригад"}
                  {techOk && room && crewOk && !enough && " · не хватает ресурсов"}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ force picker */

export function ForcePicker({
  s,
  zoneId,
  mode,
  onConfirm,
  onClose,
}: {
  s: GameState;
  zoneId: string;
  mode: "assault" | "reinforce";
  onConfirm: (force: Record<string, number>) => void;
  onClose: () => void;
}) {
  const [force, setForce] = useState<Record<string, number>>({});
  const ids = Object.keys(s.reserve).filter((id) => (s.reserve[id] ?? 0) > 0);
  const atk = forceAtk(s, force, zoneId);
  const addedDef = Object.entries(force).reduce(
    (acc, [id, n]) =>
      acc + (UNIT_MAP[id]?.def ?? 0) * n * terrainMult(zoneId, UNIT_MAP[id]?.role ?? "ground"),
    0,
  );
  const antiFort = forceAntiFort(force);
  const rawDef = mode === "assault" ? zoneDef(s, zoneId) : garrisonDef(s, zoneId);
  const def = mode === "assault" ? rawDef * (1 - antiFort) : rawDef;
  const ratio = atk / Math.max(1, def);
  const total = Object.values(force).reduce((x, y) => x + y, 0);
  const winLossFrac = mode === "assault" ? assaultWinLossFraction(atk, Math.max(1, def)) : 0;
  const forecastLossFrac = mode === "assault"
    ? ratio < 1.28
      ? Math.max(0.45, winLossFrac)
      : winLossFrac
    : 0;
  const expectedLost = total * forecastLossFrac;
  const replacement = Object.entries(force).reduce(
    (acc, [id, n]) => {
      const c = unitCost(s, id);
      acc.rings += c.rings * n * forecastLossFrac;
      acc.scrap += c.scrap * n * forecastLossFrac;
      acc.chaos += c.chaos * n * forecastLossFrac;
      return acc;
    },
    { rings: 0, scrap: 0, chaos: 0 },
  );
  const forecast =
    ratio < 1
      ? { t: "ПРОВАЛ ВЕРОЯТЕН · НЕ НАЧИНАТЬ БЕЗ ОПЕРАЦИЙ", c: "text-red-400" }
      : ratio < 1.28
        ? { t: "РИСКОВАННО · ПОБЕДА НЕ ГАРАНТИРОВАНА", c: "text-yellow-300" }
        : winLossFrac > 0.4
          ? { t: "ЗАХВАТ ВЕРОЯТЕН, НО ПОТЕРИ ТЯЖЁЛЫЕ", c: "text-orange-300" }
          : winLossFrac > 0.32
            ? { t: "ПРЕВОСХОДСТВО ЕСТЬ, ПОТЕРИ СРЕДНИЕ", c: "text-yellow-300" }
            : { t: "ЧИСТЫЙ ПРОРЫВ · ПОТЕРИ НИЗКИЕ", c: "text-emerald-300" };

  const setCount = (id: string, n: number) => {
    const max = s.reserve[id] ?? 0;
    setForce((f) => ({ ...f, [id]: Math.max(0, Math.min(max, n)) }));
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/85 p-4">
      <div className="animate-pop w-full max-w-2xl border border-red-700/70 bg-zinc-950/95 p-4 glow-red">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-sm tracking-[0.2em] text-eggyellow">
              {mode === "assault" ? "ФОРМИРОВАНИЕ УДАРНОЙ ГРУППЫ" : "ПЕРЕБРОСКА В ГАРНИЗОН"}
            </div>
            <div className="font-mono2 text-[10px] text-zinc-500">
              ЦЕЛЬ: {ZONE_MAP[zoneId].name} · ⌘ ПОСЛЕ ОПЕРАЦИИ: {s.cp - 1}
            </div>
          </div>
          <Btn variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Btn>
        </div>

        <div className="mt-3 max-h-[38vh] space-y-1 overflow-y-auto pr-1">
          {ids.length === 0 && (
            <div className="border border-zinc-700 bg-black/40 p-3 text-center font-mono2 text-[11px] text-red-400">
              РЕЗЕРВ ПУСТ. Производственная линия на вкладке ЗАВОД.
            </div>
          )}
          {ids.map((id) => {
            const u = UNIT_MAP[id];
            const n = force[id] ?? 0;
            const bonus = terrainMult(zoneId, u.role) > 1;
            return (
              <div key={id} className="flex items-center gap-2 border border-zinc-800 bg-zinc-900/60 p-2">
                <span className="text-lg">{u.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[11px] text-zinc-200">
                    {u.name} {bonus && <span className="text-cyan-300">+25%</span>}
                  </div>
                  <div className="font-mono2 text-[10px] text-zinc-500">
                    ⚔{u.atk} 🛡{u.def} · {ROLE_INFO[u.role]?.name} · в резерве {s.reserve[id]}
                  </div>
                </div>
                <div className="grid w-[280px] grid-cols-[auto_auto_5.5rem_auto_auto_auto] items-center gap-1">
                  <Btn size="xs" variant="ghost" onClick={() => setCount(id, n - 100)}>
                    −100
                  </Btn>
                  <Btn size="xs" variant="ghost" onClick={() => setCount(id, n - 10)}>
                    −10
                  </Btn>
                  <input
                    type="number"
                    min={0}
                    max={s.reserve[id] ?? 0}
                    value={n}
                    onChange={(e) => {
                      const v = Math.floor(Number(e.target.value));
                      setCount(id, Number.isFinite(v) ? v : 0);
                    }}
                    title="Точный ввод количества"
                    className="w-full border border-zinc-700 bg-black px-1 py-0.5 text-center font-display text-sm text-eggyellow outline-none focus:border-eggyellow"
                  />
                  <Btn size="xs" variant="ghost" onClick={() => setCount(id, n + 10)}>
                    +10
                  </Btn>
                  <Btn size="xs" variant="ghost" onClick={() => setCount(id, n + 100)}>
                    +100
                  </Btn>
                  <Btn size="xs" variant="ghost" onClick={() => setCount(id, s.reserve[id])}>
                    ALL
                  </Btn>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 border border-zinc-700 bg-black/50 p-2">
          <div className="flex items-center justify-between font-mono2 text-[11px]">
            <span className="text-zinc-400">{mode === "assault" ? "СИЛА УДАРА" : "ПРИРОСТ ОБОРОНЫ"}</span>
            <span className="text-eggyellow">
              {Math.round(mode === "assault" ? atk : addedDef * fortMult(s, zoneId))}
            </span>
          </div>
          {mode === "reinforce" && (
            <div className="flex items-center justify-between font-mono2 text-[11px]">
              <span className="text-zinc-400">ОБОРОНА СЕКТОРА СТАНЕТ</span>
              <span className="text-emerald-300">
                {Math.round(rawDef + addedDef * fortMult(s, zoneId))}
              </span>
            </div>
          )}
          {mode === "assault" && (
            <>
              <div className="flex items-center justify-between font-mono2 text-[11px]">
                <span className="text-zinc-400">ОБОРОНА ЦЕЛИ{antiFort > 0 ? " (с прорывом)" : ""}</span>
                <span className="text-red-300">{Math.round(def)}</span>
              </div>
              <div className="mt-1 h-2 w-full bg-zinc-800">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-emerald-400"
                  style={{ width: `${Math.min(100, ratio * 60)}%` }}
                />
              </div>
              <div className={cx("mt-1 font-display text-[11px]", forecast.c)}>{forecast.t}</div>
              <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0.5 border-t border-zinc-800 pt-1 font-mono2 text-[10px]">
                <span className="text-zinc-500">ОЖИДАЕМЫЕ ПОТЕРИ</span>
                <span className={forecastLossFrac > 0.4 ? "text-orange-300" : forecastLossFrac > 0.32 ? "text-yellow-300" : "text-emerald-300"}>
                  {Math.round(forecastLossFrac * 100)}% · ≈{expectedLost.toFixed(1)} ед.
                </span>
                <span className="text-zinc-500">РИСК ЗАМЕНЫ</span>
                <span className="text-zinc-300">
                  🟡{Math.round(replacement.rings)} ⚙️{Math.round(replacement.scrap)}
                  {replacement.chaos > 0 ? ` 💠${Math.round(replacement.chaos)}` : ""}
                </span>
              </div>
              <div className="mt-1 font-mono2 text-[9px] leading-snug text-zinc-500">
                Зелёный прогноз теперь означает не только победу, но и приемлемую цену. Жёлтый — сектор можно взять, но техника сгорит.
              </div>
            </>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <Btn variant="ghost" size="sm" onClick={() => setForce({})}>
            СБРОС
          </Btn>
          <Btn variant="primary" size="lg" disabled={total === 0 || s.cp < 1} onClick={() => onConfirm(force)}>
            {mode === "assault" ? "⚔ НАЧАТЬ ШТУРМ" : "🚚 ПЕРЕБРОСИТЬ"}
          </Btn>
        </div>
      </div>
    </div>
  );
}
