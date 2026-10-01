import { useMemo, useState } from "react";
import { antiHeroPower, armyTotals } from "../game/engine";
import type { GameState } from "../game/types";
import { DeathEggArt, Starfield } from "./Art";
import { Bar, Btn, Panel, Portrait, cx } from "./ui";

interface Tactic {
  id: string;
  name: string;
  icon: string;
  desc: string;
  dmgMult: number;
  flat: number;
  taken: number;
  heal?: number;
  once?: boolean;
  need?: (s: GameState) => boolean;
}

const TACTICS: Tactic[] = [
  {
    id: "barrage",
    name: "ПОЛНЫЙ ЗАЛП",
    icon: "💥",
    desc: "Батареи станции отрабатывают по площади. Шанс попасть есть даже по тому, кто быстрее звука.",
    dmgMult: 1.4,
    flat: 15,
    taken: 46,
  },
  {
    id: "emp",
    name: "EMP-ИМПУЛЬС",
    icon: "🌐",
    desc: "Импульс сбивает резонанс Chaos Emerald и гасит супер-форму на несколько секунд.",
    dmgMult: 0.7,
    flat: 20,
    taken: 10,
    once: true,
  },
  {
    id: "drones",
    name: "РОЙ ПЕРЕХВАТЧИКОВ",
    icon: "✈️",
    desc: "Egg Interceptors берут его в клещи и навязывают манёвренный бой.",
    dmgMult: 1.15,
    flat: 12,
    taken: 24,
    need: (s) => (s.reserve.interceptor ?? 0) > 0 || (s.reserve.eggviper ?? 0) > 0,
  },
  {
    id: "swarm",
    name: "ВОЛНА БАДНИКОВ",
    icon: "🤖",
    desc: "Затопить его массой — он не может увернуться от всех.",
    dmgMult: 1.05,
    flat: 5,
    taken: 18,
  },
  {
    id: "cannon",
    name: "ПУШКА ХАОСА",
    icon: "💠",
    desc: "Главный калибр станции. Залп концентрированной энергии Chaos Emerald в упор.",
    dmgMult: 0.9,
    flat: 85,
    taken: 62,
    need: (s) => s.researched.includes("chaos3"),
  },
  {
    id: "duel",
    name: "EGG MOBILE В БЛИЖНИЙ БОЙ",
    icon: "🥚",
    desc: "Лично. В кабине. Как двадцать лет назад на Летающей Батарее. Каждый заход злит его сильнее — и делает предсказуемее.",
    dmgMult: 1.0,
    flat: 30,
    taken: 34,
  },
  {
    id: "metal",
    name: "ВЫПУСТИТЬ METAL SONIC",
    icon: "🦾",
    desc: "Клон против оригинала. Наконец-то.",
    dmgMult: 1.25,
    flat: 25,
    taken: 28,
    need: (s) => metalAvailable(s),
  },
  {
    id: "repair",
    name: "ДРОНЫ-РЕМОНТНИКИ",
    icon: "🔧",
    desc: "Залатать корпус станции ценой нескольких секунд.",
    dmgMult: 0,
    flat: 0,
    taken: 12,
    heal: 70,
    once: true,
  },
];

function metalAvailable(s: GameState) {
  return (s.reserve.metalsonic ?? 0) > 0 || hasMetalInGarrison(s);
}

function hasMetalInGarrison(s: GameState) {
  return Object.values(s.zones).some((z) => (z.garrison.metalsonic ?? 0) > 0);
}

export function FinalBattle({
  s,
  onFinish,
}: {
  s: GameState;
  onFinish: (win: boolean) => void;
}) {
  const totals = useMemo(() => armyTotals(s), [s]);
  const anti = useMemo(() => antiHeroPower(totals.all), [totals]);

  const SONIC_MAX = 320 + Math.round(s.globalThreat * 0.8);
  const EGG_MAX = 300 + Math.round(s.deathEgg * 0.4) + totals.count * 2;

  const [sonicHP, setSonicHP] = useState(SONIC_MAX);
  const [eggHP, setEggHP] = useState(EGG_MAX);
  const [round, setRound] = useState(1);
  const [boost, setBoost] = useState(1);
  const [usedOnce, setUsedOnce] = useState<string[]>([]);
  const [lines, setLines] = useState<string[]>([
    `DEATH EGG НА БОЕВОЙ ПОЗИЦИИ. Super Sonic вышел на дистанцию. Запас прочности станции: ${EGG_MAX}.`,
  ]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"win" | "lose" | null>(null);

  const base = 26 + totals.atk * 0.1 + anti * 0.6;

  const available = TACTICS.filter(
    (t) => (!t.need || t.need(s)) && !(t.once && usedOnce.includes(t.id)),
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const options = useMemo(() => pickRoundOptions(available), [round, usedOnce.length]);

  const ROUNDS = 7;

  const act = (t: Tactic) => {
    if (busy || result) return;
    setBusy(true);
    const dmg = Math.round((base * t.dmgMult + t.flat) * boost * (0.9 + Math.random() * 0.25));
    // Sonic бьёт больнее, чем дольше тянется бой
    const taken = Math.round(t.taken * (0.85 + Math.random() * 0.35) * (1 + (round - 1) * 0.08));
    const newSonic = Math.max(0, sonicHP - dmg);
    const newEgg = Math.min(EGG_MAX, Math.max(0, eggHP - taken + (t.heal ?? 0)));
    setSonicHP(newSonic);
    setEggHP(newEgg);
    if (t.once) setUsedOnce((u) => [...u, t.id]);
    if (t.id === "duel") setBoost((b) => b * 1.12);
    if (t.id === "emp") setBoost((b) => b * 1.2);
    const newLines = [
      `РАУНД ${round} · ${t.name}: цель получает ${dmg}, станция теряет ${taken}.`,
      ...lines,
    ];
    setLines(newLines.slice(0, 40));

    window.setTimeout(() => {
      if (newSonic <= 0) {
        setResult("win");
        setLines([
          "РЕЗОНАНС СОРВАН. Золотое свечение гаснет, Chaos Emeralds рассыпаются по орбите.",
          ...newLines,
        ]);
      } else if (newEgg <= 0) {
        setResult("lose");
        setLines(["КРИТИЧЕСКОЕ ПОРАЖЕНИЕ КОРПУСА. Реакторный контур погашен.", ...newLines]);
      } else if (round >= ROUNDS) {
        const win = newSonic / SONIC_MAX <= newEgg / EGG_MAX;
        setResult(win ? "win" : "lose");
        setLines([
          win
            ? "Супер-форма нестабильна: он выдохся первым и уходит в атмосферу."
            : "Станция больше не держит нагрузку. Отвод с орбиты — единственный вариант.",
          ...newLines,
        ]);
      } else {
        setRound((r) => r + 1);
      }
      setBusy(false);
    }, 620);
  };

  return (
    <div className="scanlines vignette relative h-full w-full overflow-hidden bg-[#05070b]">
      <Starfield />
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative z-10 flex h-full flex-col gap-3 overflow-y-auto p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-lg tracking-[0.24em] text-eggyellow">
              ФИНАЛЬНАЯ БИТВА
            </div>
            <div className="font-mono2 text-[10px] text-zinc-500">
              DEATH EGG · ОРБИТА МОБИУСА · РАУНД {Math.min(round, ROUNDS)}/{ROUNDS}
            </div>
          </div>
          <div className="font-mono2 text-[10px] text-zinc-500">
            АРМИЯ: ⚔{Math.round(totals.atk)} · АНТИ-ГЕРОЙ: +{anti}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr]">
          <div className="border border-amber-500/60 bg-amber-950/15 p-3 text-center">
            <div className="mx-auto w-fit animate-floaty">
              <Portrait id="supersonic" size={140} className="border-2 border-amber-400/70" />
            </div>
            <div className="mt-2 font-display text-[12px] tracking-[0.2em] text-amber-200">
              SUPER SONIC
            </div>
            <Bar
              value={sonicHP}
              max={SONIC_MAX}
              color="bg-gradient-to-r from-amber-400 to-yellow-200"
              height="h-4"
              label={`${sonicHP} / ${SONIC_MAX}`}
            />
          </div>

          <div className="flex flex-col items-center justify-center gap-2">
            <div className="font-display text-3xl text-red-500">VS</div>
            <div className={cx(busy && "animate-shake")}>
              <DeathEggArt size={150} />
            </div>
          </div>

          <div className="border border-red-600/60 bg-red-950/15 p-3 text-center">
            <div className="mx-auto w-fit animate-floaty">
              <Portrait id="eggman" size={140} className="border-2 border-red-500/70" />
            </div>
            <div className="mt-2 font-display text-[12px] tracking-[0.2em] text-red-200">
              DEATH EGG (ВЫ)
            </div>
            <Bar
              value={eggHP}
              max={EGG_MAX}
              color="bg-gradient-to-r from-red-700 to-red-400"
              height="h-4"
              label={`${eggHP} / ${EGG_MAX}`}
            />
          </div>
        </div>

        {result === null ? (
          <Panel title="ПРИКАЗ DR. EGGMAN" icon="🎯">
            <div className="grid gap-2 md:grid-cols-3">
              {options.map((t) => (
                <button
                  key={t.id}
                  disabled={busy}
                  onClick={() => act(t)}
                  className={cx(
                    "border p-3 text-left transition-all",
                    busy
                      ? "border-zinc-800 bg-zinc-950/60 opacity-50"
                      : "border-zinc-700 bg-zinc-900/70 hover:border-eggyellow hover:bg-amber-950/25",
                  )}
                >
                  <div className="font-display text-[12px] text-zinc-100">
                    {t.icon} {t.name}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-zinc-400">{t.desc}</div>
                  <div className="mt-1 font-mono2 text-[10px] text-eggyellow">
                    урон ≈{Math.round((base * t.dmgMult + t.flat) * boost)} · получение ≈{t.taken}
                    {t.heal ? ` · ремонт +${t.heal}` : ""}
                  </div>
                </button>
              ))}
            </div>
          </Panel>
        ) : (
          <Panel title="ИСХОД БИТВЫ" icon={result === "win" ? "🏆" : "💥"}>
            <div
              className={cx(
                "p-4 text-center",
                result === "win" ? "text-emerald-300" : "text-red-300",
              )}
            >
              <div className="font-display text-2xl">
                {result === "win" ? "ПОБЕДА!" : "ОТСТУПЛЕНИЕ"}
              </div>
              <div className="mt-1 font-mono2 text-[12px] text-zinc-400">
                {result === "win"
                  ? "Супер-форма погашена, Chaos Emeralds рассеяны. Станция удержана — и планета вместе с ней."
                  : "Death Egg повреждён, но подлежит восстановлению. Ремонт — и новая попытка."}
              </div>
              <Btn
                variant={result === "win" ? "gold" : "primary"}
                size="lg"
                className="mt-4"
                onClick={() => onFinish(result === "win")}
              >
                {result === "win" ? "👑 ЗАБРАТЬ ПОБЕДУ" : "🔧 ОТСТУПИТЬ НА РЕМОНТ"}
              </Btn>
            </div>
          </Panel>
        )}

        <Panel title="ХРОНИКА БОЯ" icon="📜">
          <div className="max-h-40 space-y-1 overflow-y-auto">
            {lines.map((l, i) => (
              <div
                key={i}
                className="border-l-2 border-zinc-700 bg-black/40 px-2 py-1 font-mono2 text-[11px] text-zinc-300"
              >
                {l}
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function pickRoundOptions(list: Tactic[]): Tactic[] {
  const pool = [...list];
  const out: Tactic[] = [];
  while (out.length < 3 && pool.length) {
    out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return out.length >= 3 ? out : list.slice(0, 3);
}
