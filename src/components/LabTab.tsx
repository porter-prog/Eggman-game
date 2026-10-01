import { EMERALDS_TOTAL, TECHS } from "../game/data";
import { canLaunch, launchBlockers, mods, production } from "../game/engine";
import type { GameState } from "../game/types";
import type { GameActions } from "./actions";
import { DeathEggArt } from "./Art";
import { Bar, Btn, Chip, Panel, cx } from "./ui";

const BRANCHES: { id: "robotics" | "engineering" | "chaos"; name: string; icon: string; color: string }[] = [
  { id: "robotics", name: "РОБОТОТЕХНИКА", icon: "🤖", color: "text-red-300" },
  { id: "engineering", name: "ИНЖЕНЕРИЯ", icon: "⚙️", color: "text-cyan-300" },
  { id: "chaos", name: "НАУКА О ХАОСЕ", icon: "💠", color: "text-fuchsia-300" },
];

export function LabTab({ s, a }: { s: GameState; a: GameActions }) {
  const m = mods(s);
  const ready = canLaunch(s);
  const chaos3 = s.researched.includes("chaos3");
  const cap = chaos3 ? 100 : 40;

  return (
    <div className="h-full overflow-y-auto p-3">
      <div className="grid gap-3 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          <Panel
            title="НАУЧНАЯ ПРОГРАММА"
            icon="🧪"
            right={
              <Chip tone="green">🧬 {s.science} в банке · +{production_science(s)}/ход</Chip>
            }
          >
            {s.research ? (
              <div className="border border-emerald-700/60 bg-emerald-950/30 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[12px] text-emerald-200">
                    ТЕКУЩАЯ ЦЕЛЬ: {TECHS.find((t) => t.id === s.research)?.name}
                  </span>
                  <Btn size="xs" variant="ghost" onClick={() => a.setResearch(null)}>
                    ОТМЕНИТЬ
                  </Btn>
                </div>
                <div className="mt-2">
                  <Bar
                    value={s.techProgress[s.research] ?? 0}
                    max={TECHS.find((t) => t.id === s.research)?.cost ?? 1}
                    color="bg-emerald-500"
                    label={`${Math.floor(s.techProgress[s.research] ?? 0)} / ${TECHS.find((t) => t.id === s.research)?.cost}`}
                  />
                </div>
                <div className="mt-1 font-mono2 text-[10px] text-zinc-500">
                  Весь доход науки автоматически идёт в проект. Излишки копятся в банке.
                </div>
              </div>
            ) : (
              <div className="border border-zinc-700 bg-black/40 p-3 font-mono2 text-[11px] text-zinc-400">
                Проект не выбран. Укажите цель исследования ниже — иначе наука просто копится в
                банке.
              </div>
            )}

            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {BRANCHES.map((b) => (
                <div key={b.id} className="space-y-2">
                  <div className={cx("font-display text-[11px] tracking-[0.2em]", b.color)}>
                    {b.icon} {b.name}
                  </div>
                  {TECHS.filter((t) => t.branch === b.id).map((t) => {
                    const done = s.researched.includes(t.id);
                    const active = s.research === t.id;
                    const reqOk = (t.requires ?? []).every((r) => s.researched.includes(r));
                    const can = !done && reqOk;
                    return (
                      <div
                        key={t.id}
                        className={cx(
                          "border p-2",
                          done
                            ? "border-emerald-700/70 bg-emerald-950/30"
                            : active
                              ? "border-eggyellow bg-amber-950/20"
                              : can
                                ? "border-zinc-700 bg-zinc-900/60"
                                : "border-zinc-800 bg-zinc-950/60 opacity-55",
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display text-[11px] text-zinc-100">{t.name}</span>
                          {done ? (
                            <Chip tone="green">✔</Chip>
                          ) : (
                            <Chip tone={reqOk ? "yellow" : "red"}>🧬{t.cost}</Chip>
                          )}
                        </div>
                        <p className="mt-1 text-[10px] leading-snug text-zinc-400">{t.desc}</p>
                        {!done && (
                          <>
                            {!reqOk && (
                              <div className="mt-1 font-mono2 text-[9px] text-red-400">
                                требуется:{" "}
                                {(t.requires ?? [])
                                  .map((r) => TECHS.find((x) => x.id === r)?.name)
                                  .join(", ")}
                              </div>
                            )}
                            {reqOk && (
                              <div className="mt-1.5">
                                <Bar
                                  value={s.techProgress[t.id] ?? 0}
                                  max={t.cost}
                                  height="h-1.5"
                                  color="bg-emerald-500"
                                />
                                <Btn
                                  size="xs"
                                  variant={active ? "ghost" : "gold"}
                                  className="mt-1.5 w-full"
                                  disabled={!can || active}
                                  onClick={() => a.setResearch(t.id)}
                                >
                                  {active ? "ИЗУЧАЕТСЯ" : "ИЗУЧАТЬ"}
                                </Btn>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="АКТИВНЫЕ БОНУСЫ" icon="✨">
            <div className="grid grid-cols-2 gap-1 font-mono2 text-[10px] text-zinc-300 sm:grid-cols-3">
              <span>⚔ атака +{Math.round(m.atk * 100)}%</span>
              <span>🛡 оборона +{Math.round(m.def * 100)}%</span>
              <span>💰 доход +{Math.round(m.income * 100)}%</span>
              <span>⚡ энергия +{m.energy}</span>
              <span>🔧 сборка +{m.assembly}</span>
              <span>🏰 укрепления +{Math.round(m.fort * 100)}%</span>
              <span>💠 хаос +{m.chaos}/ход</span>
              <span>📉 рост угрозы −{Math.round(m.threatGrowth * 100)}%</span>
              <span>⌘ команды +{m.cp}</span>
              <span>💎 быстрое извлечение: {m.emeraldFast ? "да" : "нет"}</span>
            </div>
          </Panel>
        </div>

        {/* ------------------------------------------------------- death egg */}
        <div className="space-y-3">
          <Panel title="ПРОЕКТ «ДЕЗ ЭГГ»" icon="🛰">
            <div className="flex items-center justify-center py-2">
              <div className={cx(ready ? "animate-floaty" : "opacity-80")}>
                <DeathEggArt size={150} glow={s.deathEgg >= 60} />
              </div>
            </div>
            <Bar
              value={s.deathEgg}
              max={100}
              color="bg-gradient-to-r from-red-600 to-eggyellow"
              height="h-4"
              label={`${s.deathEgg}% ГОТОВНОСТИ`}
            />
            <div className="mt-2 space-y-1 font-mono2 text-[10px] text-zinc-400">
              <div>
                Изумруды Хаоса: <span className="text-emerald-300">{s.emeralds}/{EMERALDS_TOTAL}</span>
              </div>
              <div>
                Автосборка (Пушка Хаоса): {chaos3 ? "+8%/ход" : "не изучена"}
              </div>
              <div>
                Лимит без Пушки Хаоса: <span className={chaos3 ? "text-emerald-300" : "text-red-300"}>{cap}%</span>
              </div>
            </div>
            <div className="mt-2 flex flex-col gap-2">
              <Btn
                variant="default"
                size="sm"
                disabled={s.deathEgg >= cap || s.rings < 100 || s.scrap < 20}
                onClick={a.fundDeathEgg}
              >
                🔧 МОНТАЖ УЗЛОВ (🟡100 ⚙️20 → +8%)
              </Btn>
              <Btn
                variant={ready ? "gold" : "ghost"}
                size="lg"
                disabled={!ready}
                onClick={a.launch}
                className={ready ? "animate-pulse" : ""}
              >
                🚀 ЗАПУСТИТЬ ДЕЗ ЭГГ
              </Btn>
              {!ready && (
                <div className="font-mono2 text-[10px] text-zinc-500">
                  Для запуска нужны: Акт V, все 7 изумрудов и 100% готовности станции.
                  <br />
                  Не выполнено: {launchBlockers(s).join(" · ") || "—"}
                </div>
              )}
            </div>
          </Panel>

          <Panel title="СТАТУС КАМПАНИИ" icon="📜">
            <div className="space-y-1 font-mono2 text-[11px] text-zinc-300">
              <div className="flex justify-between">
                <span className="text-zinc-500">Акт</span>
                <span>{s.act} / 5</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Ход</span>
                <span>{s.turn}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Бадников собрано</span>
                <span>{s.built}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Битв выиграно / проиграно</span>
                <span>
                  <span className="text-emerald-300">{s.battlesWon}</span> /{" "}
                  <span className="text-red-400">{s.battlesLost}</span>
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Героев в плену</span>
                <span>{s.capturedHeroes}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Технологий</span>
                <span>{s.researched.length} / {TECHS.length}</span>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function production_science(s: GameState): number {
  return production(s).science;
}
