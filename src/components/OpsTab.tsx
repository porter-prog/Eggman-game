import { useState } from "react";
import { DOCTRINES, HERO_MAP, HQ_ID, ZONES, ZONE_MAP } from "../game/data";
import { OPS, hasStruct, zoneDef } from "../game/engine";
import type { GameState } from "../game/types";
import type { GameActions } from "./actions";
import { Bar, Btn, Chip, Panel, Portrait, cx } from "./ui";

export function OpsTab({ s, a }: { s: GameState; a: GameActions }) {
  const [targets, setTargets] = useState<Record<string, string>>({});

  const myZones = ZONES.filter((z) => z.id !== HQ_ID && s.zones[z.id].owner === "eggman");
  const enemyZones = ZONES.filter(
    (z) => z.id !== HQ_ID && s.zones[z.id].owner !== "eggman" && z.act <= s.act,
  );
  const doc = DOCTRINES.find((d) => d.id === s.doctrine);

  return (
    <div className="h-full overflow-y-auto p-3">
      <div className="grid gap-3 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          <Panel
            title="УПРАВЛЕНИЕ СПЕЦИАЛЬНЫХ ОПЕРАЦИЙ"
            icon="🎯"
            right={<Chip tone="red">⌘ {s.cp} доступно</Chip>}
          >
            <div className="grid gap-2 md:grid-cols-2">
              {OPS.map((op) => {
                const needZone = op.target !== "none";
                const target = targets[op.id];
                const eligible = op.target === "zone" ? myZones : enemyZones;
                const techOk = !op.tech || s.researched.includes(op.tech);
                const extraGate = op.id === "capture" ? hasStruct(s, "prison") : true;
                const can =
                  techOk &&
                  extraGate &&
                  s.cp >= op.cp &&
                  s.rings >= op.rings &&
                  s.science >= (op.science ?? 0) &&
                  s.intel >= (op.intel ?? 0) &&
                  s.chaos >= (op.chaos ?? 0) &&
                  (!needZone || !!target);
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
                          🟡{op.rings}{op.science ? ` · 🧬${op.science}` : ""}{op.intel ? ` · 🕵️${op.intel}` : ""}{op.chaos ? ` · 💠${op.chaos}` : ""} · ⌘{op.cp}
                        </div>
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-zinc-400">{op.desc}</p>
                    <div className="mt-1 font-mono2 text-[10px] text-cyan-300">{op.hint}</div>
                    {!techOk && (
                      <div className="mt-1 font-mono2 text-[10px] text-red-400">
                        Требуется технология: {op.tech === "intel1" ? "EGG INTELLIGENCE" : op.tech === "eclipse" ? "ECLIPSE PROTOCOL" : "POWERED ARMOR"}
                      </div>
                    )}
                    {op.id === "capture" && !extraGate && (
                      <div className="mt-1 font-mono2 text-[10px] text-red-400">
                        Требуется объект: EGG PRISON
                      </div>
                    )}
                    {needZone && techOk && (
                      <select
                        value={target ?? ""}
                        onChange={(e) => setTargets((t) => ({ ...t, [op.id]: e.target.value }))}
                        className="mt-2 w-full border border-zinc-700 bg-black px-2 py-1 font-mono2 text-[11px] text-zinc-200 outline-none focus:border-eggyellow"
                      >
                        <option value="">— выберите сектор —</option>
                        {eligible.map((z) => (
                          <option key={z.id} value={z.id}>
                            {z.name}
                            {op.target === "enemyZone" ? ` · оборона ${Math.round(zoneDef(s, z.id))}` : ""}
                            {op.target === "zone"
                              ? ` · недовольство ${Math.round(s.zones[z.id].threat)}%`
                              : ""}
                          </option>
                        ))}
                      </select>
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

          <Panel title="АНАЛИТИЧЕСКАЯ ЗАПИСКА ОРБОТА" icon="🤖">
            <div className="flex items-start gap-3">
              <Portrait id="orbot" size={60} className="border border-zinc-700" />
              <div className="space-y-1 text-[12px] leading-relaxed text-zinc-300">
                <p>{advice(s)}</p>
                <p className="text-zinc-500">
                  Напоминание: операции расходуют командные очки, которых всегда меньше, чем
                  амбиций.
                </p>
              </div>
            </div>
          </Panel>
        </div>

        <div className="space-y-3">
          <Panel title="ПЛАНЕТАРНАЯ УГРОЗА" icon="🔥">
            <Bar
              value={s.globalThreat}
              max={100}
              height="h-4"
              color={s.globalThreat > 75 ? "bg-red-500" : s.globalThreat > 45 ? "bg-orange-400" : "bg-emerald-500"}
              label={`${Math.round(s.globalThreat)}%`}
            />
            <div className="mt-2 space-y-1 font-mono2 text-[10px] text-zinc-400">
              <div>• Растёт каждый ход: от числа секторов, акта и агрессивных действий.</div>
              <div>• Отражённый рейд: −4 · Потеря сектора: +3 · Провал штурма: +4.</div>
              <div>• Снижают: Egg Decoy, False Flag, Counterintel, Pacify, Broadcast Centers и пленные герои.</div>
              <div className="text-red-400">• При 100% объединённый флот штурмует Death Egg. Поражение.</div>
            </div>
          </Panel>

          {doc && (
            <Panel title="ДЕЙСТВУЮЩАЯ ДОКТРИНА" icon={doc.icon}>
              <div className="font-display text-[12px] text-eggyellow">{doc.name}</div>
              <p className="mt-1 text-[11px] text-zinc-400">{doc.desc}</p>
              <div className="mt-1 font-mono2 text-[10px] text-cyan-300">{doc.effects}</div>
            </Panel>
          )}

          <Panel title="EGG PRISON" icon="🔒">
            {s.capturedHeroes === 0 ? (
              <div className="font-mono2 text-[11px] text-zinc-500">
                Камеры пусты. Постройте Egg Prison и проводите операцию «Захват».
              </div>
            ) : (
              <div className="space-y-2">
                {Object.entries(s.heroes)
                  .filter(([, h]) => h.captured)
                  .map(([id]) => (
                    <div key={id} className="flex items-center gap-2 border border-zinc-800 bg-black/40 p-2">
                      <Portrait id={id} size={40} />
                      <div>
                        <div className="font-display text-[11px] text-zinc-200">{HERO_MAP[id].name}</div>
                        <div className="font-mono2 text-[10px] text-zinc-500">
                          стазис-капсула · риск побега 7%/ход
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </Panel>

          <Panel title="ЦЕЛИ ПРОШЛОГО ХОДА" icon="📍">
            {s.lastRaidTargets.length === 0 ? (
              <div className="font-mono2 text-[11px] text-zinc-500">
                Рейдов по вашим секторам не зафиксировано.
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

function advice(s: GameState): string {
  const unsupplied = ZONES.filter(
    (z) => s.zones[z.id].owner === "eggman" && !s.zones[z.id].supplied && z.id !== HQ_ID,
  );
  if (unsupplied.length)
    return `«Доктор, ${unsupplied[0].name} отрезан от сети снабжения. Доход оттуда срезан вдвое, оборона просела. Либо берём промежуточный сектор, либо ставим Логистическое Депо.»`;
  if (s.globalThreat > 70)
    return "«Доктор, планетарная угроза в красной зоне. Настоятельно рекомендую Эгг-Приманку или операцию «Ложный флаг» вместо очередного штурма.»";
  if (!s.research)
    return "«Доктор, научный отдел простаивает без приоритетного проекта. Это буквально сжигание бюджета.»";
  const weak = ZONES.filter(
    (z) =>
      s.zones[z.id].owner === "eggman" &&
      z.id !== HQ_ID &&
      Object.values(s.zones[z.id].garrison).reduce((x, y) => x + y, 0) === 0,
  );
  if (weak.length)
    return `«Доктор, в секторе ${weak[0].name} нет гарнизона. Это не оборона, это приглашение.»`;
  if (s.emeralds < 3 && s.act >= 3)
    return "«Доктор, темпы сбора Emerald ниже графика. Без семи камней запуск станции невозможен в принципе.»";
  return "«Доктор, обстановка под контролем. Рекомендую наращивать производство и не забывать про энергобаланс.»";
}
