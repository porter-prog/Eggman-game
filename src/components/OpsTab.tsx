import { useState } from "react";
import { HERO_MAP, HQ_ID, ZONES, ZONE_MAP } from "../game/data";
import { OPS, hasStruct, zoneDef } from "../game/engine";
import type { GameState } from "../game/types";
import type { GameActions } from "./actions";
import { Bar, Btn, Chip, Panel, Portrait, cx } from "./ui";

export function OpsTab({ s, a }: { s: GameState; a: GameActions }) {
  const [targets, setTargets] = useState<Record<string, string>>({});

  const myZones = ZONES.filter(
    (z) => z.id !== HQ_ID && s.zones[z.id].owner === "eggman",
  );
  const enemyZones = ZONES.filter(
    (z) => z.id !== HQ_ID && s.zones[z.id].owner !== "eggman" && z.act <= s.act,
  );

  return (
    <div className="h-full overflow-y-auto p-3">
      <div className="grid gap-3 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          <Panel
            title="СПЕЦИАЛЬНЫЕ ОПЕРАЦИИ"
            icon="🎯"
            right={<Chip tone="red">⌘ {s.cp} свободно</Chip>}
          >
            <div className="grid gap-2 md:grid-cols-2">
              {OPS.map((op) => {
                const needZone = op.target === "zone";
                const target = targets[op.id];
                const eligible = op.id === "broadcast" ? myZones : enemyZones;
                const extraGate =
                  op.id === "capture" ? hasStruct(s, "prison") : true;
                const can =
                  s.cp >= op.cp && s.rings >= op.rings && extraGate && (!needZone || !!target);
                return (
                  <div
                    key={op.id}
                    className={cx(
                      "border p-2.5",
                      can ? "border-zinc-700 bg-zinc-900/60" : "border-zinc-800 bg-zinc-950/60 opacity-60",
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-2xl">{op.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-[12px] tracking-wider text-zinc-100">
                          {op.name}
                        </div>
                        <div className="font-mono2 text-[10px] text-eggyellow">
                          🟡{op.rings} · ⌘{op.cp}
                        </div>
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-zinc-400">{op.desc}</p>
                    <div className="mt-1 font-mono2 text-[10px] text-cyan-300">{op.hint}</div>
                    {needZone && (
                      <select
                        value={target ?? ""}
                        onChange={(e) => setTargets((t) => ({ ...t, [op.id]: e.target.value }))}
                        className="mt-2 w-full border border-zinc-700 bg-black px-2 py-1 font-mono2 text-[11px] text-zinc-200 outline-none focus:border-eggyellow"
                      >
                        <option value="">— выберите зону —</option>
                        {eligible.map((z) => (
                          <option key={z.id} value={z.id}>
                            {z.name}
                            {op.id === "sabotage" ? ` (оборона ${Math.round(zoneDef(s, z.id))})` : ""}
                          </option>
                        ))}
                      </select>
                    )}
                    {op.id === "capture" && !extraGate && (
                      <div className="mt-1 font-mono2 text-[10px] text-red-400">
                        Нужен объект: ТЮРЕМНОЕ ЯЙЦО
                      </div>
                    )}
                    <Btn
                      size="sm"
                      variant={can ? "primary" : "ghost"}
                      className="mt-2 w-full"
                      disabled={!can}
                      onClick={() => a.runOp(op.id, needZone ? target : undefined)}
                    >
                      ВЫПОЛНИТЬ
                    </Btn>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="ВОЕННЫЙ СОВЕТ ОРБОТА" icon="🤖">
            <div className="flex items-start gap-3">
              <Portrait id="orbot" size={64} className="border border-zinc-700" />
              <div className="text-[12px] leading-relaxed text-zinc-300">
                «Доктор, рекомендации по текущей обстановке: удерживайте в каждой зоне гарнизон
                с обороной выше 40, иначе Соник будет гулять по нашим складам как по парку.
                Не забывайте про энергию — дефицит бьёт по всем войскам сразу. И, пожалуйста,
                перестаньте ставить своё лицо на всех бадников: это увеличивает себестоимость.»
              </div>
            </div>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel title="УГРОЗА ИМПЕРИИ" icon="🔥">
            <Bar
              value={s.globalThreat}
              max={100}
              height="h-4"
              color={s.globalThreat > 75 ? "bg-red-500" : s.globalThreat > 45 ? "bg-orange-400" : "bg-emerald-500"}
              label={`${Math.round(s.globalThreat)}%`}
            />
            <div className="mt-2 space-y-1 font-mono2 text-[10px] text-zinc-400">
              <div>• Угроза растёт каждый ход: чем больше зон и чем выше акт, тем быстрее.</div>
              <div>• Победа в обороне: −4. Потеря зоны: +6. Провал штурма: +9.</div>
              <div>• ЯЙЦО-ПРИМАНКА снижает угрозу на 18 — главный инструмент.</div>
              <div className="text-red-400">• При 100% герои берут Дез Эгг штурмом. Конец.</div>
            </div>
          </Panel>

          <Panel title="ПЛЕННИКИ" icon="🔒">
            {s.capturedHeroes === 0 ? (
              <div className="font-mono2 text-[11px] text-zinc-500">
                Камеры пусты. Постройте Тюремное Яйцо и запускайте операцию «Захват героя».
              </div>
            ) : (
              <div className="space-y-2">
                {Object.entries(s.heroes)
                  .filter(([, h]) => h.captured)
                  .map(([id]) => (
                    <div key={id} className="flex items-center gap-2 border border-zinc-800 bg-black/40 p-2">
                      <Portrait id={id} size={40} />
                      <div>
                        <div className="font-display text-[11px] text-zinc-200">
                          {HERO_MAP[id].name}
                        </div>
                        <div className="font-mono2 text-[10px] text-zinc-500">
                          в капсуле · не участвует в рейдах
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </Panel>

          <Panel title="ПОСЛЕДНИЕ ЦЕЛИ ГЕРОЕВ" icon="📍">
            {s.lastRaidTargets.length === 0 ? (
              <div className="font-mono2 text-[11px] text-zinc-500">
                В прошлом ходу герои не атаковали ваши зоны.
              </div>
            ) : (
              <div className="flex flex-wrap gap-1">
                {s.lastRaidTargets.map((zid, i) => (
                  <Chip key={i} tone="red">
                    {ZONE_MAP[zid]?.name ?? zid}
                  </Chip>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
