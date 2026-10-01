import { UNIT_MAP, ZONES, ZONE_MAP } from "../game/data";
import { EVENT_MAP } from "../game/events";
import { energyUse, production } from "../game/engine";
import type { BattleReport, GameState } from "../game/types";
import { Btn, Chip, Portrait, cx } from "./ui";

export function TurnReportModal({
  s,
  onClose,
}: {
  s: GameState;
  onClose: () => void;
}) {
  const good = s.reports.every((r) => r.win);
  const hotZones = ZONES.filter(
    (z) => z.id !== "deathegg" && s.zones[z.id]?.owner === "eggman" && s.zones[z.id].threat >= 70,
  ).sort((a, b) => s.zones[b.id].threat - s.zones[a.id].threat);
  const p = production(s);
  const use = energyUse(s);
  const reserve = Object.values(s.reserve).reduce((a, b) => a + b, 0);
  const advice = [
    use > p.energy
      ? `⚡ Энергокризис ${p.energy}/${use}: стройте EGG POWER PLANT / EGG BATTERY / CHAOS REACTOR или временно прекратите массовую сборку.`
      : null,
    hotZones.length
      ? `😤 Риск восстания: ${hotZones.slice(0, 3).map((z) => z.name).join(", ")}. Нужны Broadcast, Pacify, Barracks, Media Hub или гарнизон.`
      : null,
    s.globalThreat >= 75
      ? "🔥 Глобальная угроза критична: используйте Egg Decoy, Counterintelligence, False Flag, Egg Prison и Broadcast Centers."
      : null,
    reserve < 100
      ? `🤖 Резерв низкий (${reserve}): запустите массовую сборку дешёвых Badniks или перебросьте гарнизоны осторожнее.`
      : null,
    (s.eggman?.integrity ?? 100) < 55
      ? `🥚 Egg Mobile повреждён (${s.eggman?.integrity ?? 0}%): держите Eggman на Death Egg для быстрого ремонта.`
      : null,
  ].filter(Boolean) as string[];
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
      <div className="animate-pop max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-red-700/70 bg-zinc-950/95 p-4 glow-red">
        <div className="flex items-center justify-between">
          <div className="font-display text-sm tracking-[0.24em] text-eggyellow">
            ОТЧЁТ О ХОДЕ {s.turn - 1}
          </div>
          <Btn variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Btn>
        </div>

        <div className="mt-3 space-y-1.5">
          {s.summary.map((line, i) => (
            <div
              key={i}
              className="border-l-2 border-zinc-700 bg-black/40 px-2 py-1 font-mono2 text-[11px] text-zinc-300"
            >
              {line}
            </div>
          ))}
        </div>


        {advice.length > 0 && (
          <div className="mt-4 border border-cyan-700/60 bg-cyan-950/20 p-2">
            <div className="font-display text-[11px] tracking-[0.2em] text-cyan-300">
              РЕКОМЕНДАЦИИ ШТАБА
            </div>
            <div className="mt-1 space-y-1 font-mono2 text-[10px] text-zinc-300">
              {advice.map((line, i) => (
                <div key={i} className="border-l-2 border-cyan-700/70 pl-2">
                  {line}
                </div>
              ))}
            </div>
          </div>
        )}

        {(s.threatLog.length > 0 || hotZones.length > 0) && (
          <div className="mt-4 grid gap-2 md:grid-cols-2">
            {s.threatLog.length > 0 && (
              <div className="border border-orange-700/60 bg-orange-950/20 p-2">
                <div className="font-display text-[11px] tracking-[0.2em] text-orange-300">
                  ДИНАМИКА УГРОЗЫ
                </div>
                <div className="mt-1 space-y-0.5 font-mono2 text-[10px] text-zinc-300">
                  {s.threatLog.map((x, i) => (
                    <div key={i} className="flex justify-between gap-2">
                      <span>{x.label}</span>
                      <span className={x.delta > 0 ? "text-red-300" : "text-emerald-300"}>
                        {x.delta > 0 ? "+" : ""}{x.delta}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {hotZones.length > 0 && (
              <div className="border border-red-700/60 bg-red-950/20 p-2">
                <div className="font-display text-[11px] tracking-[0.2em] text-red-300">
                  РИСК ВОССТАНИЯ
                </div>
                <div className="mt-1 space-y-0.5 font-mono2 text-[10px] text-zinc-300">
                  {hotZones.slice(0, 5).map((z) => (
                    <div key={z.id} className="flex justify-between gap-2">
                      <span>{z.name}</span>
                      <span className="text-red-300">{Math.round(s.zones[z.id].threat)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {s.reports.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="font-display text-[11px] tracking-[0.2em] text-zinc-400">
              БОЕВЫЕ ДОНЕСЕНИЯ ({s.reports.length})
            </div>
            {s.reports.map((r, i) => (
              <BattleCard key={i} r={r} />
            ))}
          </div>
        )}

        {s.reports.length === 0 && (
          <div className="mt-3 border border-zinc-700 bg-black/40 p-2 font-mono2 text-[11px] text-zinc-500">
            {good ? "Боевых столкновений не зафиксировано. Тишина — тоже результат." : ""}
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <Btn variant="primary" size="lg" onClick={onClose}>
            ПРИНЯТЬ ▶
          </Btn>
        </div>
      </div>
    </div>
  );
}

export function BattleCard({ r }: { r: BattleReport }) {
  const atkLossTotal = Object.values(r.atkLosses).reduce((a, b) => a + b, 0);
  const defLossTotal = Object.values(r.defLosses).reduce((a, b) => a + b, 0);
  return (
    <div
      className={cx(
        "border p-3",
        r.win ? "border-emerald-700/70 bg-emerald-950/25" : "border-red-800/70 bg-red-950/25",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="font-display text-[12px] tracking-wider text-zinc-100">{r.title}</div>
        <Chip tone={r.win ? "green" : "red"}>{r.win ? "УСПЕХ" : "ПРОВАЛ"}</Chip>
      </div>
      <div className="mt-1 font-mono2 text-[10px] text-zinc-500">
        {ZONE_MAP[r.zoneId]?.name ?? r.zoneId} · {r.atkName} против {r.defName}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <div>
          <div className="flex justify-between font-mono2 text-[10px] text-zinc-400">
            <span>АТАКА</span>
            <span className="text-eggyellow">{r.atkPower}</span>
          </div>
          <div className="h-2 bg-zinc-800">
            <div
              className="h-full bg-eggyellow"
              style={{ width: `${Math.min(100, (r.atkPower / Math.max(r.atkPower, r.defPower, 1)) * 100)}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between font-mono2 text-[10px] text-zinc-400">
            <span>ОБОРОНА</span>
            <span className="text-red-300">{r.defPower}</span>
          </div>
          <div className="h-2 bg-zinc-800">
            <div
              className="h-full bg-red-500"
              style={{ width: `${Math.min(100, (r.defPower / Math.max(r.atkPower, r.defPower, 1)) * 100)}%` }}
            />
          </div>
        </div>
      </div>
      {(atkLossTotal > 0 || defLossTotal > 0) && (
        <div className="mt-2 space-y-0.5 font-mono2 text-[10px] text-zinc-400">
          {Object.entries(r.atkLosses).map(([id, n]) => (
            <div key={id} className="text-red-300">
              −{n}× {UNIT_MAP[id]?.name ?? id}
            </div>
          ))}
          {Object.entries(r.defLosses).map(([id, n]) => (
            <div key={id} className="text-zinc-500">
              в резерв вернулось {n}× {UNIT_MAP[id]?.name ?? id}
            </div>
          ))}
        </div>
      )}
      {r.notes.map((n, i) => (
        <div key={i} className="mt-1 border-l-2 border-zinc-700 pl-2 text-[11px] text-zinc-300">
          {n}
        </div>
      ))}
    </div>
  );
}

export function EventModal({
  s,
  onChoice,
}: {
  s: GameState;
  onChoice: (idx: number) => void;
}) {
  const ev = s.pendingEvent ? EVENT_MAP[s.pendingEvent] : null;
  if (!ev) return null;
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
      <div className="animate-pop w-full max-w-xl border border-eggyellow/70 bg-zinc-950/95 p-4 glow-yellow">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{ev.icon}</span>
          <div>
            <div className="font-display text-sm tracking-[0.2em] text-eggyellow">{ev.title}</div>
            <div className="font-mono2 text-[10px] text-zinc-500">
              НЕПРЕДВИДЕННОЕ ОБСТОЯТЕЛЬСТВО · ХОД {s.turn}
            </div>
          </div>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-zinc-200">{ev.text}</p>
        <div className="mt-4 space-y-2">
          {ev.choices.map((c, i) => (
            <button
              key={i}
              onClick={() => onChoice(i)}
              className="group w-full border border-zinc-700 bg-zinc-900/70 p-2.5 text-left transition-all hover:border-eggyellow hover:bg-amber-950/25"
            >
              <div className="font-display text-[12px] text-zinc-100">{c.label}</div>
              <div className="font-mono2 text-[10px] text-zinc-500 group-hover:text-zinc-400">
                {c.hint}
              </div>
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <Portrait id="eggman" size={34} className="border border-zinc-700" />
          <div className="font-mono2 text-[10px] text-zinc-500">
            Решение принимается немедленно и необратимо. Как всегда.
          </div>
        </div>
      </div>
    </div>
  );
}

export function Toast({ msg }: { msg: string }) {
  return (
    <div className="pointer-events-none absolute bottom-4 left-1/2 z-[60] -translate-x-1/2">
      <div className="animate-slide border border-red-600 bg-red-950/95 px-4 py-2 font-mono2 text-[12px] text-red-100 shadow-lg">
        ⚠ {msg}
      </div>
    </div>
  );
}
