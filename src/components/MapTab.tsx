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

const ZONE_ICON: Record<string, string> = {
  greenhill: "🌴",
  marble: "🏛",
  aquatic: "🌊",
  mystic: "🗿",
  chemical: "🧪",
  railcanyon: "🛤",
  casino: "🎰",
  icecap: "🏔",
  lavareef: "🌋",
  hidden: "🛕",
  pumpkin: "🎃",
  sky: "☁️",
  angel: "🏝",
  city: "🏙",
  grandmetro: "🌐",
  ark: "🚀",
  springyard: "🌆",
  labyrinth: "🧩",
  starlight: "🌃",
  oilocean: "🛢",
  metropolis: "🏭",
  studiopolis: "📺",
  hydrocity: "💧",
  sandopolis: "🏜",
  flyingbattery: "🛩",
  lostworld: "🌐",
  eggfleet: "🚢",
  deathegg: "🛰",
};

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

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto p-3 lg:flex-row lg:overflow-hidden">
      {/* ------------------------------------------------------------- map */}
      <div className="relative min-h-[460px] flex-1 overflow-hidden border border-zinc-700/70 bg-black/40 lg:min-h-0">
        <div className="relative h-full min-h-[460px] w-full overflow-hidden lg:min-h-0">
          <MapBackdrop />
          <div className="scanlines pointer-events-none absolute inset-0" />

          {/* supply corridors */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {ZONES.flatMap((z) =>
              z.links
                .filter((nb) => nb > z.id)
                .map((nb) => {
                  const t = ZONE_MAP[nb];
                  if (!t) return null;
                  const both =
                    s.zones[z.id].owner === "eggman" && s.zones[nb].owner === "eggman";
                  const one =
                    s.zones[z.id].owner === "eggman" || s.zones[nb].owner === "eggman";
                  return (
                    <line
                      key={`${z.id}-${nb}`}
                      x1={z.x}
                      y1={z.y}
                      x2={t.x}
                      y2={t.y}
                      stroke={both ? "#e01b2c" : one ? "#f59e0b" : "#52525b"}
                      strokeWidth={both ? 0.55 : 0.3}
                      strokeDasharray={both ? "0" : "1.4 1.4"}
                      opacity={both ? 0.85 : one ? 0.5 : 0.25}
                    />
                  );
                }),
            )}
          </svg>

          {ZONES.map((z) => {
            const st = s.zones[z.id];
            const isMine = st.owner === "eggman";
            const lock = z.act > s.act;
            const garrison = Object.values(st.garrison).reduce((x, y) => x + y, 0);
            const hero = st.heroId;
            const showHero = !!hero && !isMine;
            const front = !isMine && !lock && canReach(s, z.id);
            return (
              <button
                key={z.id}
                onClick={() => setSel(z.id)}
                style={{
                  left: `clamp(56px, ${z.x}%, calc(100% - 76px))`,
                  top: `clamp(42px, ${z.y}%, calc(100% - 58px))`,
                }}
                className={cx(
                  "group absolute -translate-x-1/2 -translate-y-1/2 transition-transform hover:z-20 hover:scale-110",
                  sel === z.id && "z-20 scale-110",
                )}
              >
                <div
                  className={cx(
                    "relative flex h-13 w-13 items-center justify-center border-2 backdrop-blur-sm sm:h-16 sm:w-16",
                    "h-14 w-14",
                    isMine
                      ? st.supplied
                        ? "border-eggred bg-red-950/80 shadow-[0_0_18px_-4px_rgba(224,27,44,0.9)]"
                        : "border-orange-400 bg-orange-950/70"
                      : st.owner === "heroes"
                        ? "border-blue-500 bg-blue-950/80"
                        : front
                          ? "border-amber-400/80 bg-zinc-900/80"
                          : "border-zinc-600 bg-zinc-900/80",
                    lock && "opacity-35 grayscale",
                    sel === z.id && "border-eggyellow shadow-[0_0_22px_-2px_rgba(255,210,31,0.9)]",
                  )}
                >
                  {z.id === HQ_ID ? (
                    <DeathEggArt size={38} glow={false} />
                  ) : (
                    <span className="text-xl sm:text-2xl">
                      {lock ? "🔒" : ZONE_ICON[z.id] ?? "❓"}
                    </span>
                  )}
                  {isMine && z.id !== HQ_ID && (
                    <span className="absolute -right-1 -top-2 border border-red-400 bg-black px-1 font-mono2 text-[9px] text-red-300">
                      🤖{garrison}
                    </span>
                  )}
                  {isMine && !st.supplied && (
                    <span
                      className="absolute -left-2 -top-2 border border-orange-400 bg-black px-1 font-mono2 text-[9px] text-orange-300"
                      title="Вне снабжения"
                    >
                      ⛓
                    </span>
                  )}
                  {z.emerald && !st.emeraldTaken && (
                    <span className="absolute -left-1.5 bottom-0 animate-pulse text-[11px]">💎</span>
                  )}
                  {showHero && (
                    <span className="absolute -bottom-3 -right-2">
                      {radar ? (
                        <Portrait id={hero!} size={22} className="border border-red-500/70" />
                      ) : (
                        <span className="flex h-[22px] w-[22px] items-center justify-center border border-zinc-500 bg-black font-mono2 text-[10px] text-zinc-400">
                          ?
                        </span>
                      )}
                    </span>
                  )}
                  {isMine && z.id !== HQ_ID && st.threat > 55 && (
                    <span className="absolute -bottom-2 left-1/2 h-1.5 w-10 -translate-x-1/2 bg-zinc-800">
                      <span className="block h-full bg-red-500" style={{ width: `${st.threat}%` }} />
                    </span>
                  )}
                </div>
                <div className="pointer-events-none absolute left-1/2 top-full mt-1 w-28 -translate-x-1/2 text-center font-display text-[8px] leading-tight tracking-wider text-zinc-300 sm:text-[8.5px]">
                  {z.name}
                </div>
              </button>
            );
          })}

          <div className="pointer-events-none absolute bottom-2 left-2 flex flex-col gap-0.5 font-mono2 text-[9px] text-zinc-400">
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-eggred bg-red-950" /> ИМПЕРИЯ
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-amber-400 bg-zinc-900" /> ДОСТУПНО ДЛЯ ШТУРМА
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-blue-500 bg-blue-950" /> ПОД КОНТРОЛЕМ ГЕРОЕВ
            </span>
            <span>⛓ вне снабжения · 💎 изумруд · 🤖 гарнизон</span>
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------------- panel */}
      <div className="flex w-full flex-col gap-3 lg:w-[370px] lg:overflow-y-auto lg:pr-1">
        <Panel
          title={zone.name}
          icon={ZONE_ICON[zone.id] ?? "📍"}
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
