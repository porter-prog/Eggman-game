import { useState } from "react";
import { EMERALDS_TOTAL, HQ_ID } from "../game/data";
import {
  assemblyLeft,
  assemblyMax,
  constructionLeft,
  constructionMax,
  cpMax,
  energyUse,
  intelIncome,
  isBrownout,
  objectives,
  production,
} from "../game/engine";
import type { GameState } from "../game/types";
import { ACTS } from "../game/story";
import { Bar, Btn, Chip, cx } from "./ui";

export type TabId = "map" | "build" | "lab" | "ops" | "intel";

export const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "map", label: "КАРТА", icon: "🗺" },
  { id: "build", label: "ЗАВОД", icon: "🏭" },
  { id: "lab", label: "ЛАБА", icon: "🧪" },
  { id: "ops", label: "ОПЕРАЦИИ", icon: "🎯" },
  { id: "intel", label: "РАЗВЕДКА", icon: "📡" },
];

function Res({
  icon,
  label,
  value,
  sub,
  tone = "text-zinc-100",
  warn,
}: {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  tone?: string;
  warn?: boolean;
}) {
  return (
    <div
      className={cx(
        "flex min-w-[74px] flex-col border-l border-zinc-800 px-2.5 py-1",
        warn && "bg-red-950/50",
      )}
      title={label}
    >
      <span className="font-mono2 text-[9px] uppercase tracking-widest text-zinc-500">
        {icon} {label}
      </span>
      <span className={cx("font-display text-sm leading-tight", tone)}>
        {value}
        {sub && <span className="ml-1 font-mono2 text-[10px] text-zinc-500">{sub}</span>}
      </span>
    </div>
  );
}

export function Hud({
  s,
  onEndTurn,
  tab,
  setTab,
}: {
  s: GameState;
  onEndTurn: () => void;
  tab: TabId;
  setTab: (t: TabId) => void;
}) {
  const [showObj, setShowObj] = useState(false);
  const p = production(s);
  const use = energyUse(s);
  const brown = isBrownout(s);
  const intel = intelIncome(s);
  const objs = objectives(s);
  const act = ACTS[Math.min(s.act, 5) - 1];
  const threatTone =
    s.globalThreat > 75 ? "bg-red-500" : s.globalThreat > 45 ? "bg-orange-400" : "bg-emerald-500";

  return (
    <div className="relative z-30 border-b border-zinc-700/80 bg-gradient-to-b from-zinc-900 to-zinc-950">
      <div className="flex flex-wrap items-stretch">
        <div className="flex items-center gap-3 border-r border-zinc-800 px-3 py-2">
          <div className="flex flex-col">
            <span className="font-display text-[11px] tracking-[0.2em] text-eggyellow">
              ХОД {s.turn}
            </span>
            <span className="font-mono2 text-[10px] text-zinc-500">
              {act.title.replace("АКТ", "АКТ")}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <Chip tone="red">⌘ {s.cp}/{cpMax(s)}</Chip>
            <Chip tone={assemblyLeft(s) > 0 ? "yellow" : "zinc"}>🔧 {assemblyLeft(s)}/{assemblyMax(s)}</Chip>
            <Chip tone={constructionLeft(s) > 0 ? "cyan" : "zinc"}>🏗 {constructionLeft(s)}/{constructionMax(s)}</Chip>
          </div>
        </div>

        <div className="flex flex-1 flex-wrap items-stretch">
          <Res icon="🟡" label="Кольца" value={s.rings} sub={`+${p.rings}`} tone="text-yellow-300" />
          <Res icon="⚙️" label="Лом" value={s.scrap} sub={`+${p.scrap}`} tone="text-zinc-200" />
          <Res icon="🧬" label="Наука" value={s.science} sub={`+${p.science}`} tone="text-emerald-300" />
          <Res icon="💠" label="Хаос" value={s.chaos} sub={`+${p.chaos}`} tone="text-fuchsia-300" />
          <Res icon="🕵️" label="Разведка" value={s.intel} sub={`+${intel}`} tone="text-sky-300" />
          <Res
            icon="⚡"
            label="Энергия"
            value={`${p.energy}/${use}`}
            warn={brown}
            tone={brown ? "text-red-400" : "text-cyan-300"}
          />
          <Res
            icon="💎"
            label="Emerald"
            value={`${s.emeralds}/${EMERALDS_TOTAL}`}
            tone="text-emerald-200"
          />
          <Res icon="🛰" label="Death Egg" value={`${s.deathEgg}%`} tone="text-red-300" />
        </div>

        <div className="flex items-center gap-2 px-3">
          <div className="w-40">
            <div className="flex items-center justify-between font-mono2 text-[9px] uppercase tracking-widest text-zinc-500">
              <span>Глоб. угроза</span>
              <span className={s.globalThreat > 75 ? "text-red-400" : "text-zinc-400"}>
                {Math.round(s.globalThreat)}%
              </span>
            </div>
            <Bar value={s.globalThreat} max={100} color={threatTone} height="h-2.5" />
            {!!s.threatLog.length && (
              <div className="truncate font-mono2 text-[8px] text-zinc-500" title={s.threatLog.map((x) => `${x.label}: ${x.delta > 0 ? "+" : ""}${x.delta}`).join(" · ")}>
                {s.threatLog.slice(0, 2).map((x) => `${x.delta > 0 ? "+" : ""}${x.delta} ${x.label}`).join(" · ")}
              </div>
            )}
          </div>
          <Btn size="sm" variant="ghost" onClick={() => setShowObj((v) => !v)}>
            🎯 ЦЕЛИ
          </Btn>
          <Btn size="lg" variant="primary" onClick={onEndTurn}>
            ЗАВЕРШИТЬ ХОД ▶
          </Btn>
        </div>
      </div>

      <div className="flex items-center gap-1 border-t border-zinc-800 bg-black/50 px-2 py-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cx(
              "flex items-center gap-1.5 border px-3 py-1 font-display text-[11px] tracking-[0.16em] transition-all",
              tab === t.id
                ? "border-eggyellow bg-eggyellow/15 text-eggyellow"
                : "border-transparent text-zinc-500 hover:border-zinc-700 hover:text-zinc-200",
            )}
          >
            <span>{t.icon}</span>
            {t.label}
          </button>
        ))}
        <div className="ml-auto hidden items-center gap-2 pr-1 font-mono2 text-[10px] text-zinc-500 sm:flex">
          {brown && <span className="text-red-400">⚠ ЭНЕРГОДЕФИЦИТ</span>}
          {s.zones[HQ_ID] && <span>ШТАБ: DEATH EGG · ОРБИТА</span>}
        </div>
      </div>

      {showObj && (
        <div className="animate-slide border-t border-zinc-800 bg-black/80 px-4 py-3">
          <div className="font-display text-[11px] tracking-[0.25em] text-eggyellow">
            {act.title} — {act.subtitle}
          </div>
          <div className="mt-2 flex flex-wrap gap-4">
            {objs.map((o, i) => (
              <div
                key={i}
                className={cx(
                  "flex items-center gap-2 border px-2 py-1 font-mono2 text-[11px]",
                  o.done
                    ? "border-emerald-600/60 bg-emerald-950/40 text-emerald-300"
                    : "border-zinc-700 bg-zinc-900/60 text-zinc-300",
                )}
              >
                <span>{o.done ? "✔" : "◻"}</span>
                {o.text}
              </div>
            ))}
          </div>
          <div className="mt-2 font-mono2 text-[10px] text-zinc-500">
            НАГРАДА ЗА АКТ: {act.reward}
          </div>
        </div>
      )}
    </div>
  );
}
