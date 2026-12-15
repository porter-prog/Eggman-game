import { useState } from "react";
import { ROLE_INFO, STRUCT_MAP, UNITS, UNIT_MAP, ZONE_MAP } from "../game/data";
import {
  assemblyLeft,
  assemblyMax,
  countStruct,
  energyUse,
  isBrownout,
  production,
  unitBuildNeed,
  unitCost,
  unitLineBonus,
  zoneSlots,
} from "../game/engine";
import type { GameState, UnitRole } from "../game/types";
import type { GameActions } from "./actions";
import { Btn, Chip, Panel, cx } from "./ui";

const FILTERS: { id: UnitRole | "all"; label: string }[] = [
  { id: "all", label: "ВСЕ" },
  { id: "ground", label: "НАЗЕМНЫЕ" },
  { id: "air", label: "АВИАЦИЯ" },
  { id: "water", label: "АМФИБИИ" },
  { id: "heavy", label: "ТЯЖЁЛЫЕ" },
  { id: "artillery", label: "АРТИЛЛЕРИЯ" },
  { id: "recon", label: "РАЗВЕДКА" },
  { id: "elite", label: "ЭЛИТА" },
];

export function BuildTab({ s, a }: { s: GameState; a: GameActions }) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [scrap, setScrap] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<UnitRole | "all">("all");
  const brown = isBrownout(s);
  const p = production(s);

  const list = UNITS.filter((u) => filter === "all" || u.role === filter);

  return (
    <div className="h-full overflow-y-auto p-3">
      <div className="mb-3 grid gap-2 sm:grid-cols-4">
        <Card
          label="ОЧКИ СБОРКИ"
          value={`${assemblyLeft(s)}/${assemblyMax(s)}`}
          tone="text-eggyellow"
          sub={`🏭 заводов: ${countStruct(s, "factory")} · верфей: ${countStruct(s, "shipyard")}`}
        />
        <Card
          label="ЭНЕРГОБАЛАНС"
          value={`${p.energy}/${energyUse(s)}`}
          tone={brown ? "text-red-400" : "text-cyan-300"}
          sub={brown ? "⚠ ДЕФИЦИТ: −35% к бою, списание техники" : "производство / потребление"}
          warn={brown}
        />
        <Card
          label="РЕЗЕРВ"
          value={Object.values(s.reserve).reduce((x, y) => x + y, 0)}
          tone="text-yellow-300"
          sub={`всего собрано: ${s.built}`}
        />
        <Card
          label="КАЗНА"
          value={`🟡${s.rings}`}
          tone="text-amber-200"
          sub={`⚙️${s.scrap} лома · 💠${s.chaos} хаоса`}
        />
      </div>

      <Panel
        title="ПРОИЗВОДСТВЕННАЯ ЛИНИЯ"
        icon="🏭"
        right={
          <div className="flex flex-wrap gap-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={cx(
                  "border px-1.5 py-0.5 font-mono2 text-[9px] tracking-wider",
                  filter === f.id
                    ? "border-eggyellow text-eggyellow"
                    : "border-zinc-700 text-zinc-500 hover:text-zinc-300",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      >
        <p className="mb-2 font-mono2 text-[10px] leading-snug text-zinc-500">
          V3.2+: производство работает в индустриальном масштабе. Стройте сотни и тысячи Badniks,
          разворачивайте специализированные линии и упирайтесь не в одну валюту, а в лом, сборку, энергию, Intel и Chaos.
        </p>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {list.map((u) => {
            const locked = !!u.tech && !s.researched.includes(u.tech);
            const c = unitCost(s, u.id);
            const n = counts[u.id] ?? 1;
            const line = unitLineBonus(s, u.id);
            const buildNeed = unitBuildNeed(s, u.id, n);
            const maxByRings = c.rings > 0 ? Math.floor(s.rings / c.rings) : 100000;
            const maxByScrap = c.scrap > 0 ? Math.floor(s.scrap / c.scrap) : 100000;
            const maxByChaos = c.chaos > 0 ? Math.floor(s.chaos / c.chaos) : 100000;
            const perBuild = Math.max(0.25, u.build * (1 - line));
            const maxByAssembly = Math.floor(assemblyLeft(s) / perBuild);
            const maxAffordable = Math.max(0, Math.min(100000, maxByRings, maxByScrap, maxByChaos, maxByAssembly));
            const energyCost = Math.ceil((u.upkeep * n) / 25);
            const energyAfter = energyUse(s) + energyCost;
            const energyWarn = energyAfter > p.energy;
            const cost = {
              rings: c.rings * n,
              scrap: c.scrap * n,
              chaos: c.chaos * n,
              build: buildNeed,
            };
            const can =
              !locked &&
              s.rings >= cost.rings &&
              s.scrap >= cost.scrap &&
              s.chaos >= cost.chaos &&
              assemblyLeft(s) >= cost.build;
            return (
              <div
                key={u.id}
                className={cx(
                  "relative border bg-zinc-900/60 p-2.5",
                  locked ? "border-zinc-800 opacity-45" : "border-zinc-700 hover:border-zinc-500",
                )}
              >
                <div className="flex items-start gap-2">
                  <span className="text-2xl">{u.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-[12px] tracking-wider text-zinc-100">
                      {u.name}
                    </div>
                    <div className="font-mono2 text-[10px] text-zinc-500">
                      {ROLE_INFO[u.role]?.icon} {u.tag} · ⚔{u.atk} 🛡{u.def} ⚡{u.upkeep} 🔧{u.build}
                    </div>
                  </div>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-zinc-400">{u.desc}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {c.rings > 0 ? <Chip tone="yellow">🟡 {c.rings}</Chip> : <Chip tone="cyan">без колец</Chip>}
                  {!!c.scrap && <Chip>⚙️ {c.scrap}</Chip>}
                  {!!c.chaos && <Chip tone="violet">💠 {c.chaos}</Chip>}
                  <Chip tone="yellow">🔧 заказ {cost.build}</Chip>
                  <Chip tone={energyWarn ? "red" : "cyan"}>⚡ +{energyCost} → {p.energy}/{energyAfter}</Chip>
                  {energyWarn && <Chip tone="red">brownout risk</Chip>}
                  {line > 0 && <Chip tone="green">🏭 линия −{Math.round(line * 100)}%</Chip>}
                  {!!u.antiHero && <Chip tone="red">🎯 анти-герой +{u.antiHero}</Chip>}
                  {!!u.antiFort && <Chip tone="cyan">🧱 прорыв {Math.round(u.antiFort * 100)}%</Chip>}
                  {locked && <Chip tone="red">🔒 нужна технология</Chip>}
                </div>
                {!locked && (
                  <div className="mt-2 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1">
                      <Btn size="xs" variant="ghost" onClick={() => setCounts((x) => ({ ...x, [u.id]: Math.max(1, n - 1) }))}>
                        −1
                      </Btn>
                      <Btn size="xs" variant="ghost" onClick={() => setCounts((x) => ({ ...x, [u.id]: Math.max(1, n - 10) }))}>
                        −10
                      </Btn>
                      <input
                        type="number"
                        min={1}
                        max={100000}
                        value={n}
                        onChange={(e) => {
                          const v = Math.floor(Number(e.target.value));
                          setCounts((x) => ({ ...x, [u.id]: Number.isFinite(v) ? Math.max(1, Math.min(100000, v)) : 1 }));
                        }}
                        className="w-20 border border-zinc-700 bg-black px-1 py-0.5 text-center font-display text-sm text-eggyellow outline-none focus:border-eggyellow"
                      />
                      <Btn size="xs" variant="ghost" onClick={() => setCounts((x) => ({ ...x, [u.id]: Math.min(100000, n + 1) }))}>
                        +1
                      </Btn>
                      <Btn size="xs" variant="ghost" onClick={() => setCounts((x) => ({ ...x, [u.id]: Math.min(100000, n + 10) }))}>
                        +10
                      </Btn>
                      <Btn size="xs" variant="ghost" onClick={() => setCounts((x) => ({ ...x, [u.id]: Math.min(100000, n + 100) }))}>
                        +100
                      </Btn>
                      <Btn size="xs" variant="ghost" onClick={() => setCounts((x) => ({ ...x, [u.id]: Math.max(1, maxAffordable) }))}>
                        MAX {maxAffordable}
                      </Btn>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono2 text-[10px] text-zinc-500">
                        заказ ×{n}: 🟡{cost.rings} ⚙️{cost.scrap}{cost.chaos > 0 ? ` 💠${cost.chaos}` : ""} · 🔧{cost.build} · ⚡+{energyCost} · можно {maxAffordable}
                      </span>
                      <Btn
                        size="sm"
                        variant={can ? "primary" : "ghost"}
                        disabled={!can}
                        className="ml-auto"
                        onClick={() => a.buildUnits(u.id, n)}
                      >
                        В ПРОИЗВОДСТВО
                      </Btn>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <Panel title="ПЕРЕПЛАВКА РЕЗЕРВА" icon="♻️">
          <p className="mb-2 font-mono2 text-[10px] text-zinc-500">
            Возврат ~35% материальной стоимости ломом. Командных очков не требует.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(s.reserve)
              .filter(([, n]) => n > 0)
              .map(([id, n]) => (
                <div key={id} className="flex items-center gap-2 border border-zinc-800 bg-black/40 p-2">
                  <span className="text-lg">{UNIT_MAP[id]?.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-display text-[11px] text-zinc-200">
                      {UNIT_MAP[id]?.name}
                    </div>
                    <div className="font-mono2 text-[10px] text-zinc-500">в резерве: {n}</div>
                  </div>
                  <Btn size="xs" variant="ghost" onClick={() => setScrap((x) => ({ ...x, [id]: Math.max(0, (x[id] ?? 0) - 1) }))}>
                    −
                  </Btn>
                  <span className="w-7 text-center font-display text-sm text-cyan-300">{scrap[id] ?? 0}</span>
                  <Btn size="xs" variant="ghost" onClick={() => setScrap((x) => ({ ...x, [id]: Math.min(n, (x[id] ?? 0) + 1) }))}>
                    +
                  </Btn>
                </div>
              ))}
            {Object.values(s.reserve).every((n) => n <= 0) && (
              <div className="font-mono2 text-[11px] text-zinc-500">Резерв пуст.</div>
            )}
          </div>
          <Btn
            variant="default"
            size="sm"
            className="mt-2"
            disabled={Object.values(scrap).every((v) => !v)}
            onClick={() => {
              const force: Record<string, number> = {};
              for (const [id, n] of Object.entries(scrap)) if (n > 0) force[id] = n;
              a.recycle(force);
              setScrap({});
            }}
          >
            ♻️ ПЕРЕПЛАВИТЬ
          </Btn>
        </Panel>

        <Panel title="ИНФРАСТРУКТУРА ПО СЕКТОРАМ" icon="🏗">
          <div className="space-y-1.5">
            {Object.entries(s.zones)
              .filter(([, z]) => z.owner === "eggman")
              .map(([zoneId, z]) => (
                <div key={zoneId} className="border border-zinc-800 bg-black/40 p-2">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[11px] text-zinc-200">
                      {ZONE_MAP[zoneId]?.name ?? zoneId}
                    </span>
                    <span className="font-mono2 text-[9px] text-zinc-500">
                      {z.structures.reduce((acc, id) => acc + (STRUCT_MAP[id]?.slots ?? 1), 0)}/{zoneSlots(s, zoneId)} слот.
                      {!z.supplied && <span className="ml-1 text-orange-400">⛓</span>}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {z.structures.length === 0 && (
                      <span className="font-mono2 text-[10px] text-zinc-600">не застроен</span>
                    )}
                    {z.structures.map((st, i) => (
                      <Chip key={i} tone="yellow">
                        {STRUCT_MAP[st]?.icon} {STRUCT_MAP[st]?.name}
                      </Chip>
                    ))}
                  </div>
                </div>
              ))}
          </div>
          <div className="mt-2 font-mono2 text-[10px] text-zinc-500">
            Строительство ведётся на вкладке КАРТА в выбранном секторе.
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Card({
  label,
  value,
  sub,
  tone,
  warn,
}: {
  label: string;
  value: string | number;
  sub: string;
  tone: string;
  warn?: boolean;
}) {
  return (
    <div className={cx("border p-3", warn ? "border-red-600 bg-red-950/40" : "border-zinc-700 bg-black/40")}>
      <div className="font-mono2 text-[10px] tracking-widest text-zinc-500">{label}</div>
      <div className={cx("font-display text-2xl", tone)}>{value}</div>
      <div className="font-mono2 text-[10px] text-zinc-500">{sub}</div>
    </div>
  );
}
