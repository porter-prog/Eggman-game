import { HEROES, HQ_ID, ROLE_INFO, UNIT_MAP, ZONES } from "../game/data";
import { eggmanLocationName, eggmanPower, eggmanReady, garrisonDef, hasStruct, vetName } from "../game/engine";
import type { GameState } from "../game/types";
import { Bar, Chip, Panel, Portrait, cx } from "./ui";

export function IntelTab({ s }: { s: GameState }) {
  const radar = hasStruct(s, "radar");
  const myZones = ZONES.filter((z) => z.id !== HQ_ID && s.zones[z.id].owner === "eggman");

  const roster: Record<string, number> = { ...s.reserve };
  for (const z of Object.values(s.zones))
    for (const [id, n] of Object.entries(z.garrison)) roster[id] = (roster[id] ?? 0) + n;

  return (
    <div className="h-full overflow-y-auto p-3">
      <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          <Panel title="DR. EGGMAN · ЛИЧНЫЙ СУПЕР-ЮНИТ" icon="🥚">
            <div className="flex items-start gap-3">
              <Portrait id="eggman" size={76} className="border border-red-700/70" />
              <div className="min-w-0 flex-1">
                <div className="font-display text-[13px] tracking-wider text-red-200">
                  DR. EGGMAN / EGG MOBILE COMMAND SUITE
                </div>
                <p className="mt-1 text-[11px] leading-snug text-zinc-400">
                  Eggman теперь отдельный герой игрока: может лично закрепиться в секторе, усилить оборону против Sonic/Shadow-tier рейдов или провести рискованный одиночный удар по вражескому сектору.
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  <Chip tone="red">СИЛА {eggmanPower(s)}</Chip>
                  <Chip tone={eggmanReady(s) ? "green" : "yellow"}>{eggmanReady(s) ? "ГОТОВ" : `COOLDOWN ${s.eggman?.cooldown ?? 0}`}</Chip>
                  <Chip tone="cyan">ПОЗИЦИЯ {eggmanLocationName(s)}</Chip>
                  <Chip tone={(s.eggman?.integrity ?? 100) >= 55 ? "green" : "red"}>EGG MOBILE {s.eggman?.integrity ?? 100}%</Chip>
                  <Chip tone="violet">ВЫЛЕТОВ {s.eggman?.sorties ?? 0}</Chip>
                </div>
              </div>
            </div>
          </Panel>

          <Panel
            title="ОПЕРАТИВНЫЕ ДОСЬЕ: ПРОТИВНИК"
            icon="📡"
            right={
              <Chip tone={radar ? "green" : "red"}>
                {radar ? "РАДАР АКТИВЕН" : "РАДАР ОТСУТСТВУЕТ"}
              </Chip>
            }
          >
            <div className="grid gap-2 md:grid-cols-2">
              {HEROES.map((h) => {
                const hs = s.heroes[h.id];
                const active = s.act >= h.act;
                const where = ZONES.find((z) => s.zones[z.id].heroId === h.id);
                const growth = Math.round((hs.power / h.power - 1) * 100);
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
                          {!active && <span className="ml-1 text-zinc-500">· не активен</span>}
                        </div>
                        <div className="font-mono2 text-[10px] text-zinc-500">{h.title}</div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          <Chip tone="red">СИЛА {Math.round(hs.power)}</Chip>
                          {growth > 0 && <Chip tone="yellow">↑{growth}%</Chip>}
                          {hs.captured && <Chip tone="green">В ЗАКЛЮЧЕНИИ</Chip>}
                          {hs.cooldown > 0 && <Chip tone="yellow">ВНЕ ИГРЫ {hs.cooldown}</Chip>}
                          {active && !hs.captured && hs.cooldown <= 0 && <Chip tone="cyan">АКТИВЕН</Chip>}
                          {hs.hits > 0 && <Chip tone="violet">ОТБИТ {hs.hits}×</Chip>}
                          {hs.grudge >= 2 && <Chip tone="red">ЛИЧНЫЙ СЧЁТ {hs.grudge}</Chip>}
                        </div>
                      </div>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-zinc-400">{h.desc}</p>
                    <div className="mt-1 font-mono2 text-[10px] text-zinc-500">
                      Позиция:{" "}
                      {hs.captured
                        ? "Egg Prison, стазис"
                        : !active
                          ? `резерв Restoration (с акта ${h.act})`
                          : radar
                            ? where
                              ? `удерживает ${where.name}`
                              : "в движении — вероятен рейд"
                            : "не установлена"}
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="ОБОРОНИТЕЛЬНЫЙ ОБЗОР СЕКТОРОВ" icon="🛡">
            <div className="space-y-2">
              {myZones.length === 0 && (
                <div className="font-mono2 text-[11px] text-zinc-500">
                  Наземных секторов нет. Империя существует пока только на орбите.
                </div>
              )}
              {myZones.map((z) => {
                const zs = s.zones[z.id];
                const def = garrisonDef(s, z.id);
                const g = Object.values(zs.garrison).reduce((x, y) => x + y, 0);
                return (
                  <div key={z.id} className="border border-zinc-800 bg-black/40 p-2">
                    <div className="flex items-center justify-between font-mono2 text-[11px]">
                      <span className="text-zinc-200">
                        {z.name} · 🤖{g} · {vetName(zs)}
                      </span>
                      <span className={def < 600 ? "text-red-400" : def < 1400 ? "text-orange-300" : "text-emerald-300"}>
                        оборона {Math.round(def)}
                      </span>
                    </div>
                    <Bar
                      value={Math.min(def, 3200)}
                      max={3200}
                      height="h-1.5"
                      className="mt-1"
                      color={def < 600 ? "bg-red-500" : def < 1400 ? "bg-orange-400" : "bg-emerald-500"}
                    />
                    <div className="mt-1 flex flex-wrap items-center gap-2 font-mono2 text-[10px] text-zinc-500">
                      <span>недовольство {Math.round(zs.threat)}%</span>
                      {!zs.supplied && <span className="text-orange-400">⛓ вне снабжения</span>}
                      {def < 600 && <span className="text-red-400">критически слабый гарнизон для super-hero рейдов</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>

          <Panel title="СОСТАВ ВООROUGEЁННЫХ СИЛ" icon="🤖">
            <div className="grid gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
              {Object.entries(roster)
                .filter(([, n]) => n > 0)
                .sort((a, b) => (UNIT_MAP[b[0]]?.atk ?? 0) - (UNIT_MAP[a[0]]?.atk ?? 0))
                .map(([id, n]) => {
                  const u = UNIT_MAP[id];
                  if (!u) return null;
                  return (
                    <div key={id} className="flex items-center gap-2 border border-zinc-800 bg-black/40 p-1.5">
                      <span className="text-lg">{u.icon}</span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-display text-[11px] text-zinc-200">{u.name}</div>
                        <div className="font-mono2 text-[9px] text-zinc-500">
                          {ROLE_INFO[u.role]?.icon} ⚔{u.atk} 🛡{u.def}
                        </div>
                      </div>
                      <span className="font-display text-sm text-eggyellow">×{n}</span>
                    </div>
                  );
                })}
              {Object.values(roster).every((n) => n <= 0) && (
                <div className="font-mono2 text-[11px] text-red-400">Войск нет. Совсем.</div>
              )}
            </div>
          </Panel>
        </div>

        <Panel title="ЖУРНАЛ ОПЕРАЦИЙ" icon="📖" className="max-h-[82vh] overflow-y-auto">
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
