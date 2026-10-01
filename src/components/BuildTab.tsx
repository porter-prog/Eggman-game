import { useState } from "react";
import { STRUCT_MAP, UNITS, UNIT_MAP } from "../game/data";
import {
  assemblyLeft,
  assemblyMax,
  energyUse,
  isBrownout,
  production,
  unitCost,
} from "../game/engine";
import type { GameState } from "../game/types";
import type { GameActions } from "./actions";
import { Btn, Chip, Panel, cx } from "./ui";

export function BuildTab({ s, a }: { s: GameState; a: GameActions }) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [scrap, setScrap] = useState<Record<string, number>>({});
  const brown = isBrownout(s);
  const p = production(s);

  const ownedFactories = Object.values(s.zones)
    .flatMap((z) => z.structures)
    .filter((st) => st === "factory").length;

  return (
    <div className="h-full overflow-y-auto p-3">
      <div className="mb-3 grid gap-2 sm:grid-cols-3">
        <div className="border border-zinc-700 bg-black/40 p-3">
          <div className="font-mono2 text-[10px] tracking-widest text-zinc-500">ОЧКИ СБОРКИ</div>
          <div className="font-display text-2xl text-eggyellow">
            {assemblyLeft(s)}
            <span className="text-sm text-zinc-500">/{assemblyMax(s)}</span>
          </div>
          <div className="font-mono2 text-[10px] text-zinc-500">
            🏭 заводов: {ownedFactories} (каждый +3)
          </div>
        </div>
        <div className={cx("border p-3", brown ? "border-red-600 bg-red-950/40" : "border-zinc-700 bg-black/40")}>
          <div className="font-mono2 text-[10px] tracking-widest text-zinc-500">ЭНЕРГОБАЛАНС</div>
          <div className={cx("font-display text-2xl", brown ? "text-red-400" : "text-cyan-300")}>
            {p.energy}
            <span className="text-sm text-zinc-500">/{energyUse(s)}</span>
          </div>
          <div className="font-mono2 text-[10px] text-zinc-500">
            {brown ? "⚠ ДЕФИЦИТ: −35% к бою, потери техники" : "Производство / потребление"}
          </div>
        </div>
        <div className="border border-zinc-700 bg-black/40 p-3">
          <div className="font-mono2 text-[10px] tracking-widest text-zinc-500">РЕЗЕРВ</div>
          <div className="font-display text-2xl text-yellow-300">
            {Object.values(s.reserve).reduce((x, y) => x + y, 0)}
          </div>
          <div className="font-mono2 text-[10px] text-zinc-500">
            всего собрано за кампанию: {s.built}
          </div>
        </div>
      </div>

      <Panel title="КОНВЕЙЕР БАДНИКОВ" icon="🏭">
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {UNITS.map((u) => {
            const locked = !!u.tech && !s.researched.includes(u.tech);
            const c = unitCost(s, u.id);
            const n = counts[u.id] ?? 1;
            const cost = {
              rings: c.rings * n,
              scrap: c.scrap * n,
              chaos: c.chaos * n,
              build: u.build * n,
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
                      {u.tag} · ⚔{u.atk} 🛡{u.def} ⚡{u.upkeep} 🔧{u.build}
                      {u.antiHero ? ` · 🎯+${u.antiHero}` : ""}
                    </div>
                  </div>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-zinc-400">{u.desc}</p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  <Chip tone="yellow">🟡 {c.rings}</Chip>
                  {!!c.scrap && <Chip>⚙️ {c.scrap}</Chip>}
                  {!!c.chaos && <Chip tone="violet">💠 {c.chaos}</Chip>}
                  {locked && <Chip tone="red">🔒 {u.tech?.toUpperCase()}</Chip>}
                </div>
                {!locked && (
                  <div className="mt-2 flex items-center gap-1">
                    <Btn size="xs" variant="ghost" onClick={() => setCounts((c2) => ({ ...c2, [u.id]: Math.max(1, n - 1) }))}>
                      −
                    </Btn>
                    <span className="w-7 text-center font-display text-sm text-eggyellow">{n}</span>
                    <Btn
                      size="xs"
                      variant="ghost"
                      onClick={() => setCounts((c2) => ({ ...c2, [u.id]: Math.min(20, n + 1) }))}
                    >
                      +
                    </Btn>
                    <Btn
                      size="sm"
                      variant={can ? "primary" : "ghost"}
                      disabled={!can}
                      className="ml-auto"
                      onClick={() => a.buildUnits(u.id, n)}
                    >
                      СОБРАТЬ
                    </Btn>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="mt-3">
        <Panel title="РЕЦИКЛИНГ РЕЗЕРВА" icon="♻️">
          <p className="mb-2 font-mono2 text-[10px] text-zinc-500">
            Разберите ненужных бадников: вернётся ~35% стоимости ломом. Занимает 0 командных очков.
          </p>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {Object.entries(s.reserve)
              .filter(([, n]) => n > 0)
              .map(([id, n]) => (
                <div key={id} className="flex items-center gap-2 border border-zinc-800 bg-black/40 p-2">
                  <span className="text-lg">{UNIT_MAP[id]?.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-[11px] text-zinc-200">
                      {UNIT_MAP[id]?.name}
                    </div>
                    <div className="font-mono2 text-[10px] text-zinc-500">в резерве: {n}</div>
                  </div>
                  <Btn size="xs" variant="ghost" onClick={() => setScrap((x) => ({ ...x, [id]: Math.max(0, (x[id] ?? 0) - 1) }))}>
                    −
                  </Btn>
                  <span className="w-7 text-center font-display text-sm text-cyan-300">
                    {scrap[id] ?? 0}
                  </span>
                  <Btn size="xs" variant="ghost" onClick={() => setScrap((x) => ({ ...x, [id]: Math.min(n, (x[id] ?? 0) + 1) }))}>
                    +
                  </Btn>
                </div>
              ))}
            {Object.values(s.reserve).every((n) => n <= 0) && (
              <div className="font-mono2 text-[11px] text-zinc-500">Резерв пуст.</div>
            )}
          </div>
          <div className="mt-2">
            <Btn
              variant="default"
              size="sm"
              disabled={Object.values(scrap).every((v) => !v)}
              onClick={() => {
                const force: Record<string, number> = {};
                for (const [id, n] of Object.entries(scrap)) if (n > 0) force[id] = n;
                a.recycle(force);
                setScrap({});
              }}
            >
              ♻️ ПЕРЕРАБОТАТЬ
            </Btn>
          </div>
        </Panel>
      </div>

      <div className="mt-3">
        <Panel title="ИНФРАСТРУКТУРА ИМПЕРИИ" icon="🏗">
          <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {Object.entries(s.zones)
              .filter(([, z]) => z.owner === "eggman")
              .map(([zoneId, z]) => (
                <div key={zoneId} className="border border-zinc-800 bg-black/40 p-2">
                  <div className="font-display text-[11px] text-zinc-200">{zoneId}</div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {z.structures.length === 0 && (
                      <span className="font-mono2 text-[10px] text-zinc-600">пусто</span>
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
            Стройте объекты на вкладке КАРТА, выбрав зону империи.
          </div>
        </Panel>
      </div>
    </div>
  );
}
