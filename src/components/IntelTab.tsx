import { HEROES, HQ_ID, ZONES, ZONE_MAP } from "../game/data";
import { garrisonDef, hasStruct } from "../game/engine";
import type { GameState } from "../game/types";
import { Bar, Chip, Panel, Portrait, cx } from "./ui";

export function IntelTab({ s }: { s: GameState }) {
  const radar = hasStruct(s, "radar");
  const myZones = ZONES.filter((z) => z.id !== HQ_ID && s.zones[z.id].owner === "eggman");

  return (
    <div className="h-full overflow-y-auto p-3">
      <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          <Panel
            title="ДОСЬЕ ГЕРОЕВ"
            icon="📡"
            right={
              <Chip tone={radar ? "green" : "red"}>
                {radar ? "РЕЙДАР АКТИВЕН" : "РЕЙДАР НЕ УСТАНОВЛЕН"}
              </Chip>
            }
          >
            <div className="grid gap-2 md:grid-cols-2">
              {HEROES.map((h) => {
                const hs = s.heroes[h.id];
                const active = s.act >= h.act;
                const where = ZONES.find((z) => s.zones[z.id].heroId === h.id);
                return (
                  <div
                    key={h.id}
                    className={cx(
                      "border p-2.5",
                      !active
                        ? "border-zinc-800 bg-zinc-950/70 opacity-45"
                        : hs.captured
                          ? "border-emerald-800/70 bg-emerald-950/25"
                          : "border-red-900/60 bg-zinc-900/60",
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <Portrait id={h.id} size={54} className="border border-zinc-700" />
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-[12px] tracking-wider text-zinc-100">
                          {h.name}
                          {!active && <span className="ml-1 text-zinc-500">· ещё не явился</span>}
                        </div>
                        <div className="font-mono2 text-[10px] text-zinc-500">{h.title}</div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          <Chip tone="red">СИЛА {Math.round(hs.power)}</Chip>
                          {hs.captured && <Chip tone="green">В ПЛЕНУ</Chip>}
                          {hs.cooldown > 0 && <Chip tone="yellow">ОТДЫХАЕТ {hs.cooldown}</Chip>}
                          {active && !hs.captured && hs.cooldown <= 0 && (
                            <Chip tone="cyan">АКТИВЕН</Chip>
                          )}
                          {hs.hits > 0 && <Chip tone="violet">ОТБИТ {hs.hits}×</Chip>}
                        </div>
                      </div>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-zinc-400">{h.desc}</p>
                    <div className="mt-1 font-mono2 text-[10px] text-zinc-500">
                      Позиция:{" "}
                      {hs.captured
                        ? "Тюремное Яйцо"
                        : !active
                          ? "вне игры (до акта " + h.act + ")"
                          : radar
                            ? where
                              ? `зона ${where.name}`
                              : "в движении — опасен!"
                            : "неизвестно (нужен рейдар)"}
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="ОБОРОНИТЕЛЬНЫЙ ОБЗОР" icon="🛡">
            <div className="space-y-2">
              {myZones.length === 0 && (
                <div className="font-mono2 text-[11px] text-zinc-500">
                  У империи нет наземных зон. Может, стоит начать с Грин Хилл?
                </div>
              )}
              {myZones.map((z) => {
                const def = garrisonDef(s, z.id);
                const g = Object.values(s.zones[z.id].garrison).reduce((x, y) => x + y, 0);
                return (
                  <div key={z.id} className="border border-zinc-800 bg-black/40 p-2">
                    <div className="flex items-center justify-between font-mono2 text-[11px]">
                      <span className="text-zinc-200">
                        {z.name} · 🤖 {g}
                      </span>
                      <span className={def < 40 ? "text-red-400" : "text-emerald-300"}>
                        оборона {Math.round(def)}
                      </span>
                    </div>
                    <Bar
                      value={Math.min(def, 200)}
                      max={200}
                      height="h-1.5"
                      className="mt-1"
                      color={def < 40 ? "bg-red-500" : def < 90 ? "bg-orange-400" : "bg-emerald-500"}
                    />
                    <div className="mt-1 flex items-center justify-between font-mono2 text-[10px] text-zinc-500">
                      <span>недовольство {Math.round(s.zones[z.id].threat)}%</span>
                      {def < 40 && <span className="text-red-400">СЛАБО: риск потери зоны</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>

        <Panel title="ЖУРНАЛ ИМПЕРИИ" icon="📖" className="max-h-[80vh] overflow-y-auto">
          <div className="space-y-1.5">
            {s.log.length === 0 && (
              <div className="font-mono2 text-[11px] text-zinc-500">Записей нет.</div>
            )}
            {s.log.map((l, i) => (
              <div
                key={i}
                className={cx(
                  "border-l-2 bg-black/30 px-2 py-1 text-[11px] leading-snug",
                  l.kind === "good"
                    ? "border-emerald-600 text-emerald-200"
                    : l.kind === "bad"
                      ? "border-red-600 text-red-200"
                      : l.kind === "story"
                        ? "border-eggyellow text-yellow-100"
                        : "border-zinc-600 text-zinc-300",
                )}
              >
                <span className="mr-1 font-mono2 text-[9px] text-zinc-600">Х{l.turn}</span>
                {l.text}
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

export function ZoneName({ id }: { id: string }) {
  return <>{ZONE_MAP[id]?.name ?? id}</>;
}
