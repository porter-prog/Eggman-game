import { DOCTRINES, EMERALDS_TOTAL, TECHS } from "../game/data";
import {
  canLaunch,
  chaosReserveBonus,
  deathEggCap,
  deathEggExtraSlots,
  intelTacticalBonus,
  launchBlockers,
  mods,
  production,
  zoneSlots,
} from "../game/engine";
import type { GameState } from "../game/types";
import type { GameActions } from "./actions";
import { DeathEggArt } from "./Art";
import { Bar, Btn, Chip, Panel, cx } from "./ui";

const BRANCHES = [
  { id: "robotics", name: "РОБОТОТЕХНИКА", icon: "🤖", color: "text-red-300" },
  { id: "engineering", name: "ИНЖЕНЕРИЯ И ТЫЛ", icon: "⚙️", color: "text-cyan-300" },
  { id: "chaos", name: "ФИЗИКА ХАОСА", icon: "💠", color: "text-fuchsia-300" },
] as const;

export function LabTab({ s, a }: { s: GameState; a: GameActions }) {
  const m = mods(s);
  const ready = canLaunch(s);
  const cap = deathEggCap(s);
  const sci = production(s).science;
  const sectionChaosCost = s.deathEgg >= 40 ? 2 : 0;
  const sectionIntelCost = s.deathEgg >= 70 ? 3 : 0;
  const canFundSection = s.deathEgg < cap && s.rings >= 600 && s.scrap >= 420 && s.chaos >= sectionChaosCost && s.intel >= sectionIntelCost;
  const activeDoc = DOCTRINES.find((d) => d.id === s.doctrine);

  return (
    <div className="h-full overflow-y-auto p-3">
      {/* -------------------------------------------------------- doctrine */}
      {!s.doctrine && s.act >= 2 && (
        <div className="mb-3 animate-slide border-2 border-eggyellow/70 bg-amber-950/20 p-3 glow-yellow">
          <div className="font-display text-sm tracking-[0.22em] text-eggyellow">
            ⚑ ТРЕБУЕТСЯ РЕШЕНИЕ: ИМПЕРСКАЯ ДОКТРИНА
          </div>
          <p className="mt-1 text-[12px] text-zinc-300">
            Империя выросла настолько, что нуждается в единой стратегии управления. Выбор
            необратим и действует до конца кампании.
          </p>
          <div className="mt-3 grid gap-2 md:grid-cols-3">
            {DOCTRINES.map((d) => (
              <button
                key={d.id}
                onClick={() => a.chooseDoctrine(d.id)}
                className="group border border-zinc-700 bg-zinc-900/70 p-3 text-left transition-all hover:border-eggyellow hover:bg-amber-950/30"
              >
                <div className="font-display text-[12px] text-zinc-100">
                  {d.icon} {d.name}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-zinc-400">{d.desc}</p>
                <div className="mt-1.5 font-mono2 text-[10px] text-eggyellow">{d.effects}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          <Panel
            title="НАУЧНО-ИССЛЕДОВАТЕЛЬСКАЯ ПРОГРАММА"
            icon="🧪"
            right={<Chip tone="green">🧬 банк {s.science} · +{sci}/ход</Chip>}
          >
            {s.research ? (
              <div className="border border-emerald-700/60 bg-emerald-950/30 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[12px] text-emerald-200">
                    ТЕКУЩИЙ ПРОЕКТ: {TECHS.find((t) => t.id === s.research)?.name}
                  </span>
                  <Btn size="xs" variant="ghost" onClick={() => a.setResearch(null)}>
                    ПРИОСТАНОВИТЬ
                  </Btn>
                </div>
                <div className="mt-2">
                  <Bar
                    value={s.techProgress[s.research] ?? 0}
                    max={TECHS.find((t) => t.id === s.research)?.cost ?? 1}
                    color="bg-emerald-500"
                    height="h-3"
                    label={`${Math.floor(s.techProgress[s.research] ?? 0)} / ${
                      TECHS.find((t) => t.id === s.research)?.cost
                    }`}
                  />
                </div>
                <div className="mt-1 font-mono2 text-[10px] text-zinc-500">
                  Весь доход науки автоматически вкладывается в проект. Излишки идут в банк.
                </div>
              </div>
            ) : (
              <div className="border border-red-700/50 bg-red-950/20 p-3 font-mono2 text-[11px] text-red-200">
                ⚠ ПРОЕКТ НЕ ВЫБРАН. Наука копится в банке, но технологическое отставание растёт.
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
                    return (
                      <div
                        key={t.id}
                        className={cx(
                          "border p-2",
                          done
                            ? "border-emerald-700/70 bg-emerald-950/30"
                            : active
                              ? "border-eggyellow bg-amber-950/20"
                              : reqOk
                                ? "border-zinc-700 bg-zinc-900/60"
                                : "border-zinc-800 bg-zinc-950/60 opacity-55",
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display text-[11px] text-zinc-100">{t.name}</span>
                          {done ? <Chip tone="green">✔</Chip> : <Chip tone={reqOk ? "yellow" : "red"}>🧬{t.cost}</Chip>}
                        </div>
                        <p className="mt-1 text-[10px] leading-snug text-zinc-400">{t.desc}</p>
                        {!done && (
                          <>
                            {!reqOk ? (
                              <div className="mt-1 font-mono2 text-[9px] text-red-400">
                                требуется: {(t.requires ?? []).map((r) => TECHS.find((x) => x.id === r)?.name).join(", ")}
                              </div>
                            ) : (
                              <div className="mt-1.5">
                                <Bar value={s.techProgress[t.id] ?? 0} max={t.cost} height="h-1.5" color="bg-emerald-500" />
                                <Btn
                                  size="xs"
                                  variant={active ? "ghost" : "gold"}
                                  className="mt-1.5 w-full"
                                  disabled={active}
                                  onClick={() => a.setResearch(t.id)}
                                >
                                  {active ? "В РАБОТЕ" : "НАЗНАЧИТЬ ПРИОРИТЕТОМ"}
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

          <Panel title="СОВОКУПНЫЕ МОДИФИКАТОРЫ ИМПЕРИИ" icon="✨">
            {activeDoc && (
              <div className="mb-2 border border-eggyellow/50 bg-amber-950/20 p-2">
                <div className="font-display text-[11px] text-eggyellow">
                  {activeDoc.icon} {activeDoc.name}
                </div>
                <div className="font-mono2 text-[10px] text-zinc-400">{activeDoc.effects}</div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-1 font-mono2 text-[10px] text-zinc-300 sm:grid-cols-3">
              <span>⚔ атака +{Math.round(m.atk * 100)}%</span>
              <span>🛡 оборона +{Math.round(m.def * 100)}%</span>
              <span>💰 доход +{Math.round(m.income * 100)}%</span>
              <span>🧬 наука +{Math.round(m.science * 100)}%</span>
              <span>⚡ энергия +{m.energy}</span>
              <span>🔧 сборка +{m.assembly}</span>
              <span>🏰 укрепления +{Math.round(m.fort * 100)}%</span>
              <span>💠 хаос +{m.chaos}/ход</span>
              <span>📉 угроза −{Math.round(m.threatGrowth * 100)}%</span>
              <span>😤 недовольство −{Math.round(m.unrest * 100)}%</span>
              <span>⌘ команды +{m.cp}</span>
              <span>🚚 радиус снабжения +{m.supplyRange}</span>
              <span>🏷 скидка на юниты {Math.round(m.unitDiscount * 100)}%</span>
              <span>💎 быстрая добыча: {m.emeraldFast ? "да" : "нет"}</span>
              <span>🕵️ развед-бонус боя +{Math.round(intelTacticalBonus(s) * 100)}%</span>
              <span>💠 chaos-бонус боя +{Math.round(chaosReserveBonus(s) * 100)}%</span>
            </div>
          </Panel>
        </div>

        {/* ------------------------------------------------------ death egg */}
        <div className="space-y-3">
          <Panel title="ПРОГРАММА «DEATH EGG»" icon="🛰">
            <div className="flex items-center justify-center py-2">
              <div className={cx(ready ? "animate-floaty" : "opacity-85")}>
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
                Chaos Emeralds:{" "}
                <span className="text-emerald-300">
                  {s.emeralds}/{EMERALDS_TOTAL}
                </span>
              </div>
              <div>Автомонтаж: {s.researched.includes("chaos3") ? "+8%/ход" : "не активен"}</div>
              <div>Слоты DEATH EGG: <span className="text-cyan-300">{zoneSlots(s, "deathegg")}</span> (+{deathEggExtraSlots(s)} от секций)</div>
              <div>
                Текущий лимит монтажа:{" "}
                <span className={cap >= 100 ? "text-emerald-300" : "text-red-300"}>{cap}%</span>
              </div>
            </div>
            <div className="mt-2 flex flex-col gap-2">
              <Btn
                variant="default"
                size="sm"
                disabled={!canFundSection}
                onClick={a.fundDeathEgg}
              >
                🔧 МОНТАЖ СЕКЦИЙ (🟡600 ⚙️420{sectionChaosCost ? ` 💠${sectionChaosCost}` : ""}{sectionIntelCost ? ` 🕵️${sectionIntelCost}` : ""} → +8% и +6 слотов HQ)
              </Btn>
              <Btn
                variant={ready ? "gold" : "ghost"}
                size="lg"
                disabled={!ready}
                onClick={a.launch}
                className={ready ? "animate-pulse" : ""}
              >
                🚀 АКТИВИРОВАТЬ DEATH EGG
              </Btn>
              {!ready && (
                <div className="font-mono2 text-[10px] text-zinc-500">
                  Не выполнено: {launchBlockers(s).join(" · ")}
                </div>
              )}
            </div>
          </Panel>

          <Panel title="СТАТУС КАМПАНИИ" icon="📜">
            <div className="space-y-1 font-mono2 text-[11px] text-zinc-300">
              <Row k="Акт" v={`${s.act} / 5`} />
              <Row k="Ход" v={s.turn} />
              <Row k="Доктрина" v={activeDoc ? activeDoc.name.replace("ДОКТРИНА ", "") : "не принята"} />
              <Row k="Бадников собрано" v={s.built} />
              <Row k="Побед / поражений" v={`${s.battlesWon} / ${s.battlesLost}`} />
              <Row k="Героев в плену" v={s.capturedHeroes} />
              <Row k="Технологий" v={`${s.researched.length} / ${TECHS.length}`} />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string | number }) {
  return (
    <div className="flex justify-between">
      <span className="text-zinc-500">{k}</span>
      <span>{v}</span>
    </div>
  );
}
