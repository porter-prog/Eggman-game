import { useState } from "react";
import {
  HERO_MAP,
  HQ_ID,
  STRUCTS,
  STRUCT_MAP,
  UNIT_MAP,
  ZONES,
  ZONE_MAP,
} from "../game/data";
import {
  forceAtk,
  fortMult,
  garrisonDef,
  hasStruct,
  mods,
  zoneDef,
  zoneLocked,
} from "../game/engine";
import type { GameState } from "../game/types";
import type { GameActions } from "./actions";
import { MapBackdrop, DeathEggArt } from "./Art";
import { Bar, Btn, Chip, Panel, Portrait, UnitRow, cx } from "./ui";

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

  const garrisonCount = Object.values(zs?.garrison ?? {}).reduce((x, y) => x + y, 0);

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-3 lg:flex-row lg:overflow-hidden">
      {/* ---------------------------------------------------------------- map */}
      <div className="relative flex-1 border border-zinc-700/70 bg-black/40">
        <div className="relative aspect-[16/10] w-full">
          <MapBackdrop />
          <div className="scanlines pointer-events-none absolute inset-0" />

          {/* orbit path */}
          <div className="pointer-events-none absolute left-1/2 top-[9%] h-[120%] w-[150%] -translate-x-1/2 rounded-full border border-dashed border-red-500/20" />

          {ZONES.map((z) => {
            const st = s.zones[z.id];
            const isMine = st.owner === "eggman";
            const lock = z.act > s.act;
            const garrison = Object.values(st.garrison).reduce((x, y) => x + y, 0);
            const hero = st.heroId;
            const showHero = !!hero && z.id !== HQ_ID;
            return (
              <button
                key={z.id}
                onClick={() => setSel(z.id)}
                style={{ left: `${z.x}%`, top: `${z.y}%` }}
                className={cx(
                  "group absolute -translate-x-1/2 -translate-y-1/2 transition-transform hover:z-20 hover:scale-110",
                  sel === z.id && "z-20 scale-110",
                )}
              >
                <div
                  className={cx(
                    "relative flex h-14 w-14 items-center justify-center border-2 backdrop-blur-sm sm:h-16 sm:w-16",
                    isMine
                      ? "border-eggred bg-red-950/80 shadow-[0_0_18px_-4px_rgba(224,27,44,0.9)]"
                      : st.owner === "heroes"
                        ? "border-blue-500 bg-blue-950/80"
                        : "border-zinc-500 bg-zinc-900/80",
                    lock && "opacity-35 grayscale",
                    sel === z.id && "border-eggyellow shadow-[0_0_22px_-2px_rgba(255,210,31,0.9)]",
                  )}
                >
                  {z.id === HQ_ID ? (
                    <DeathEggArt size={38} glow={false} />
                  ) : (
                    <span className="text-xl sm:text-2xl">
                      {lock ? "🔒" : zoneIcon(z.id)}
                    </span>
                  )}
                  {isMine && z.id !== HQ_ID && (
                    <span className="absolute -right-1 -top-2 border border-red-400 bg-black px-1 font-mono2 text-[9px] text-red-300">
                      🤖{garrison}
                    </span>
                  )}
                  {z.emerald && !st.emeraldTaken && (
                    <span className="absolute -left-1.5 -top-2 animate-pulse text-[11px]">💎</span>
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
                  {isMine && z.id !== HQ_ID && st.threat > 60 && (
                    <span className="absolute -bottom-2 left-1/2 h-1.5 w-10 -translate-x-1/2 bg-zinc-800">
                      <span
                        className="block h-full bg-red-500"
                        style={{ width: `${st.threat}%` }}
                      />
                    </span>
                  )}
                </div>
                <div className="mt-1 whitespace-nowrap text-center font-display text-[9px] tracking-widest text-zinc-300">
                  {z.name}
                </div>
              </button>
            );
          })}

          <div className="pointer-events-none absolute bottom-2 left-2 flex flex-col gap-1 font-mono2 text-[9px] text-zinc-400">
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-eggred bg-red-950" /> ИМПЕРИЯ
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-zinc-500 bg-zinc-900" /> НЕЙТРАЛ
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 border border-blue-500 bg-blue-950" /> ГЕРОИ
            </span>
            <span className="flex items-center gap-1">💎 изумруд · 🤖 гарнизон</span>
          </div>
        </div>
      </div>

      {/* --------------------------------------------------------------- panel */}
      <div className="flex w-full flex-col gap-3 lg:w-[360px] lg:overflow-y-auto lg:pr-1">
        <Panel
          title={zone.name}
          icon={zone.id === HQ_ID ? "🛰" : zoneIcon(zone.id)}
          right={
            <Chip tone={mine ? "red" : zs.owner === "heroes" ? "cyan" : "zinc"}>
              {mine ? "ИМПЕРИЯ" : zs.owner === "heroes" ? "ГЕРОИ" : "НЕЙТРАЛ"}
            </Chip>
          }
        >
          <div className="font-mono2 text-[10px] tracking-[0.2em] text-zinc-500">{zone.code}</div>
          <p className="mt-1 text-[12px] leading-snug text-zinc-400">{zone.desc}</p>

          <div className="mt-2 flex flex-wrap gap-1">
            {!!zone.yields.rings && <Chip tone="yellow">🟡 +{zone.yields.rings}</Chip>}
            {!!zone.yields.scrap && <Chip>⚙️ +{zone.yields.scrap}</Chip>}
            {!!zone.yields.science && <Chip tone="green">🧬 +{zone.yields.science}</Chip>}
            {!!zone.yields.chaos && <Chip tone="violet">💠 +{zone.yields.chaos}</Chip>}
            {!!zone.energy && <Chip tone="cyan">⚡ +{zone.energy}</Chip>}
            {zone.emerald && <Chip tone="violet">💎 ИЗУМРУД</Chip>}
            <Chip>📂 слотов: {zone.slots}</Chip>
          </div>

          {locked ? (
            <div className="mt-3 border border-zinc-700 bg-zinc-900/60 p-2 text-[11px] text-zinc-400">
              🔒 Зона не разведана. Завершите текущий акт кампании, чтобы открыть её.
            </div>
          ) : (
            <div className="mt-3 space-y-2">
              {mine ? (
                <>
                  <div className="flex items-center justify-between font-mono2 text-[11px]">
                    <span className="text-zinc-400">ОБОРОНА ГАРНИЗОНА</span>
                    <span className="text-emerald-300">{Math.round(garrisonDef(s, sel))}</span>
                  </div>
                  <div className="flex items-center justify-between font-mono2 text-[11px]">
                    <span className="text-zinc-400">УКРЕПЛЕНИЯ</span>
                    <span className="text-zinc-200">×{fortMult(s, sel).toFixed(2)}</span>
                  </div>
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
                    height="h-2"
                  />
                  {zone.emerald && !zs.emeraldTaken && (
                    <div className="border border-fuchsia-700/60 bg-fuchsia-950/30 p-2 font-mono2 text-[10px] text-fuchsia-200">
                      ИЗВЛЕЧЕНИЕ ИЗУМРУДА: {zs.heldTurns}/{mods(s).emeraldFast ? 1 : 2} хода
                    </div>
                  )}
                  <div className="border border-zinc-700 bg-black/40 p-2">
                    <div className="mb-1 font-mono2 text-[10px] tracking-widest text-zinc-500">
                      ГАРНИЗОН ({garrisonCount})
                    </div>
                    {garrisonCount === 0 ? (
                      <div className="font-mono2 text-[10px] text-red-400">
                        ПУСТО — герои отбьют зону без боя!
                      </div>
                    ) : (
                      Object.entries(zs.garrison).map(([id, n]) => (
                        <UnitRow
                          key={id}
                          icon={UNIT_MAP[id]?.icon ?? "🤖"}
                          name={UNIT_MAP[id]?.name ?? id}
                          count={n}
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
                      ➕ УСИЛИТЬ (⌘1)
                    </Btn>
                    <Btn
                      variant="ghost"
                      size="sm"
                      disabled={garrisonCount === 0}
                      onClick={() => a.recall(sel)}
                    >
                      ⤵ ОТОЗВАТЬ
                    </Btn>
                    <Btn
                      variant="ghost"
                      size="sm"
                      disabled={s.cp < 1 || s.rings < 90}
                      onClick={() => a.runOp("broadcast", sel)}
                      title="Снизить недовольство в зоне на 35"
                    >
                      📺 ПРОПАГАНДА
                    </Btn>
                  </div>
                  <StructBuilder s={s} zoneId={sel} a={a} />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between font-mono2 text-[11px]">
                    <span className="text-zinc-400">ОБОРОНА ЗОНЫ</span>
                    <span className="text-red-300">{Math.round(zoneDef(s, sel))}</span>
                  </div>
                  {zs.heroId && radar && (
                    <div className="flex items-center gap-2 border border-blue-800/60 bg-blue-950/30 p-2">
                      <Portrait id={zs.heroId} size={40} />
                      <div>
                        <div className="font-display text-[11px] text-blue-200">
                          {HERO_MAP[zs.heroId].name} ЗДЕСЬ
                        </div>
                        <div className="font-mono2 text-[10px] text-zinc-400">
                          сила {Math.round(s.heroes[zs.heroId].power)} · {HERO_MAP[zs.heroId].title}
                        </div>
                      </div>
                    </div>
                  )}
                  {!radar && (
                    <div className="border border-zinc-700 bg-black/40 p-2 font-mono2 text-[10px] text-zinc-500">
                      НЕТ РЕЙДАРА: расположение героев неизвестно. Постройте РЕЙДАР-ТАРЕЛКУ,
                      чтобы видеть их точно.
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Btn
                      variant="primary"
                      size="sm"
                      disabled={s.cp < 1}
                      onClick={() => setPicker({ mode: "assault", zoneId: sel })}
                    >
                      ⚔ ШТУРМ (⌘1)
                    </Btn>
                    <Btn
                      variant="ghost"
                      size="sm"
                      disabled={s.cp < 1 || s.rings < 120}
                      onClick={() => a.runOp("sabotage", sel)}
                      title="Ослабить оборону зоны на 30%"
                    >
                      💣 ДИВЕРСИЯ
                    </Btn>
                  </div>
                  <div className="font-mono2 text-[10px] text-zinc-500">
                    Атака резерва: {Math.round(forceAtk(s, s.reserve))} · прогноз обороны:{" "}
                    {Math.round(zoneDef(s, sel))}
                  </div>
                </>
              )}
            </div>
          )}
        </Panel>

        <Panel title="СВОДКА ФРОНТА" icon="📈">
          <div className="grid grid-cols-2 gap-2 font-mono2 text-[11px]">
            <div className="border border-zinc-700 bg-black/40 p-2">
              <div className="text-zinc-500">ЗОН ИМПЕРИИ</div>
              <div className="font-display text-lg text-red-300">
                {ZONES.filter((z) => z.id !== HQ_ID && s.zones[z.id].owner === "eggman").length}
                /{ZONES.length - 1}
              </div>
            </div>
            <div className="border border-zinc-700 bg-black/40 p-2">
              <div className="text-zinc-500">РЕЗЕРВ БАДНИКОВ</div>
              <div className="font-display text-lg text-yellow-300">
                {Object.values(s.reserve).reduce((x, y) => x + y, 0)}
              </div>
            </div>
          </div>
          <div className="mt-2 space-y-1">
            {ZONES.filter((z) => s.zones[z.id].owner === "eggman" && z.id !== HQ_ID)
              .sort((x, y) => s.zones[y.id].threat - s.zones[x.id].threat)
              .slice(0, 4)
              .map((z) => (
                <button
                  key={z.id}
                  onClick={() => setSel(z.id)}
                  className="flex w-full items-center gap-2 border border-zinc-800 bg-black/30 px-2 py-1 text-left hover:border-zinc-600"
                >
                  <span className="w-24 truncate font-mono2 text-[10px] text-zinc-300">
                    {z.name}
                  </span>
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

function zoneIcon(id: string) {
  const map: Record<string, string> = {
    greenhill: "🌴",
    marble: "🏛",
    aquatic: "🌊",
    mystic: "🗿",
    chemical: "🧪",
    casino: "🎰",
    icecap: "🏔",
    lavareef: "🌋",
    sky: "☁️",
    angel: "🏝",
    city: "🏙",
    deathegg: "🛰",
  };
  return map[id] ?? "❓";
}

/* --------------------------------------------------------- struct builder */

function StructBuilder({
  s,
  zoneId,
  a,
}: {
  s: GameState;
  zoneId: string;
  a: GameActions;
}) {
  const [open, setOpen] = useState(false);
  const zs = s.zones[zoneId];
  const zone = ZONE_MAP[zoneId];
  const used = zs.structures.reduce((acc, id) => acc + (STRUCT_MAP[id]?.slots ?? 1), 0);
  const free = zone.slots - used;

  return (
    <div className="border border-zinc-700 bg-black/40 p-2">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between font-mono2 text-[10px] tracking-widest text-zinc-400 hover:text-white"
      >
        <span>СТРОИТЕЛЬСТВО · СВОБОДНО СЛОТОВ: {free}</span>
        <span>{open ? "▲" : "▼"}</span>
      </button>
      {zs.structures.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {zs.structures.map((id, i) => (
            <Chip key={i} tone="yellow">
              {STRUCT_MAP[id]?.icon} {STRUCT_MAP[id]?.name}
            </Chip>
          ))}
        </div>
      )}
      {open && (
        <div className="mt-2 space-y-1.5">
          {STRUCTS.map((st) => {
            const techOk = !st.tech || s.researched.includes(st.tech);
            const unique = st.special && hasStruct(s, st.special);
            const enough = s.rings >= st.rings && s.scrap >= st.scrap;
            const room = free >= st.slots;
            const disabled = !techOk || !!unique || !enough || !room;
            return (
              <div
                key={st.id}
                className={cx(
                  "border border-zinc-800 bg-zinc-900/60 p-2",
                  disabled && "opacity-50",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[11px] text-zinc-200">
                    {st.icon} {st.name}
                  </span>
                  <Btn
                    size="xs"
                    variant={disabled ? "ghost" : "gold"}
                    disabled={disabled}
                    onClick={() => a.buildStruct(zoneId, st.id)}
                  >
                    🟡{st.rings} ⚙️{st.scrap}
                  </Btn>
                </div>
                <div className="mt-0.5 font-mono2 text-[10px] leading-snug text-zinc-500">
                  {st.desc}
                  {!techOk && ` · нужна технология: ${st.tech?.toUpperCase()}`}
                  {unique && " · уже построен в империи"}
                  {!room && " · нет слотов"}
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
  const atk = forceAtk(s, force);
  const def = mode === "assault" ? zoneDef(s, zoneId) : garrisonDef(s, zoneId);
  const ratio = atk / Math.max(1, def);
  const forecast =
    ratio > 1.35
      ? { t: "ПОБЕДА ПОЧТИ ГАРАНТИРОВАНА", c: "text-emerald-300" }
      : ratio > 1.05
        ? { t: "ПРЕИМУЩЕСТВО ВАШЕ", c: "text-lime-300" }
        : ratio > 0.85
          ? { t: "РАВНЫЙ БОЙ — РИСК ВЫСОК", c: "text-yellow-300" }
          : { t: "САМОУБИЙСТВО", c: "text-red-400" };

  const setCount = (id: string, n: number) => {
    const max = s.reserve[id] ?? 0;
    const v = Math.max(0, Math.min(max, n));
    setForce((f) => ({ ...f, [id]: v }));
  };

  const total = Object.values(force).reduce((x, y) => x + y, 0);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
      <div className="animate-pop w-full max-w-lg border border-red-700/70 bg-zinc-950/95 p-4 glow-red">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-sm tracking-[0.2em] text-eggyellow">
              {mode === "assault" ? "ШТУРМОВАЯ ГРУППА" : "ПЕРЕБРОСКА ГАРНИЗОНА"}
            </div>
            <div className="font-mono2 text-[10px] text-zinc-500">
              ЦЕЛЬ: {ZONE_MAP[zoneId].name} · КОМАНДНЫХ ОЧКОВ ПОСЛЕ: {s.cp - 1}
            </div>
          </div>
          <Btn variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Btn>
        </div>

        <div className="mt-3 max-h-[46vh] space-y-1.5 overflow-y-auto pr-1">
          {ids.length === 0 && (
            <div className="border border-zinc-700 bg-black/40 p-3 text-center font-mono2 text-[11px] text-red-400">
              РЕЗЕРВ ПУСТ. Соберите бадников на заводе.
            </div>
          )}
          {ids.map((id) => {
            const u = UNIT_MAP[id];
            const n = force[id] ?? 0;
            return (
              <div key={id} className="flex items-center gap-2 border border-zinc-800 bg-zinc-900/60 p-2">
                <span className="text-lg">{u.icon}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[11px] text-zinc-200">{u.name}</div>
                  <div className="font-mono2 text-[10px] text-zinc-500">
                    ⚔{u.atk} 🛡{u.def} · в резерве {s.reserve[id]}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Btn size="xs" variant="ghost" onClick={() => setCount(id, n - 1)}>
                    −
                  </Btn>
                  <span className="w-8 text-center font-display text-sm text-eggyellow">{n}</span>
                  <Btn size="xs" variant="ghost" onClick={() => setCount(id, n + 1)}>
                    +
                  </Btn>
                  <Btn size="xs" variant="ghost" onClick={() => setCount(id, s.reserve[id])}>
                    ВСЕ
                  </Btn>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-3 border border-zinc-700 bg-black/50 p-2">
          <div className="flex items-center justify-between font-mono2 text-[11px]">
            <span className="text-zinc-400">
              {mode === "assault" ? "АТАКА ГРУППЫ" : "ДОБАВЛЕНА ОБОРОНА"}
            </span>
            <span className="text-eggyellow">{Math.round(mode === "assault" ? atk : def + atk)}</span>
          </div>
          {mode === "assault" && (
            <>
              <div className="flex items-center justify-between font-mono2 text-[11px]">
                <span className="text-zinc-400">ОБОРОНА ЦЕЛИ</span>
                <span className="text-red-300">{Math.round(def)}</span>
              </div>
              <div className="mt-1 h-2 w-full bg-zinc-800">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-emerald-400"
                  style={{ width: `${Math.min(100, ratio * 60)}%` }}
                />
              </div>
              <div className={cx("mt-1 font-display text-[11px]", forecast.c)}>{forecast.t}</div>
            </>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <Btn variant="ghost" size="sm" onClick={() => setForce({})}>
            СБРОС
          </Btn>
          <Btn
            variant="primary"
            size="lg"
            disabled={total === 0 || s.cp < 1}
            onClick={() => onConfirm(force)}
          >
            {mode === "assault" ? "⚔ В АТАКУ!" : "🚚 ПЕРЕБРОСИТЬ"}
          </Btn>
        </div>
      </div>
    </div>
  );
}
