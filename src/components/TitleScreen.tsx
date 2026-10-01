import { useState } from "react";
import { DIFFS } from "../game/data";
import type { Difficulty } from "../game/types";
import { DeathEggArt, Starfield } from "./Art";
import { Btn, Panel, Portrait, cx } from "./ui";

export function TitleScreen({
  onStart,
  onContinue,
  hasSave,
  onClearSave,
}: {
  onStart: (d: Difficulty) => void;
  onContinue: () => void;
  hasSave: boolean;
  onClearSave: () => void;
}) {
  const [diff, setDiff] = useState<Difficulty>("mad");
  const [briefing, setBriefing] = useState(false);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#07080c]">
      <Starfield />
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-70" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 78% 32%, rgba(224,27,44,0.30), transparent 55%), radial-gradient(circle at 15% 80%, rgba(255,210,31,0.14), transparent 50%)",
        }}
      />

      <div className="animate-floaty pointer-events-none absolute -right-6 top-1/2 hidden -translate-y-1/2 opacity-90 lg:block xl:right-10">
        <DeathEggArt size={340} />
      </div>

      <div className="relative z-10 flex h-full w-full flex-col overflow-y-auto">
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-6 px-6 py-8">
          <div className="flex items-center gap-4">
            <Portrait id="eggman" size={92} className="border border-red-800/60" />
            <div>
              <div className="font-mono2 text-[11px] tracking-[0.4em] text-red-400">
                MOBIUS // OPERATION: EGGMAN
              </div>
              <h1 className="font-display text-4xl font-black leading-none text-white sm:text-6xl">
                ЭГГМАН
              </h1>
              <div className="mt-1 font-display text-lg font-bold tracking-[0.32em] text-eggyellow sm:text-2xl">
                ПРОТОКОЛ «ИМПЕРИЯ»
              </div>
            </div>
          </div>

          <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            Вы — <span className="text-red-400">Доктор Иво «Эггман» Роботник</span>: гений,
            инженер и дважды потерявший космическую станцию злодей. Пять актов, один
            исполинский план: построить бадников, выкачать изумруды Хаоса из зон Мобиуса,
            достроить <span className="text-eggyellow">Дез Эгг</span> и открыть парк
            развлечений «ЭГГМАНЛЕНД». Синий ёж будет мешать. Постоянно.
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            {(Object.keys(DIFFS) as Difficulty[]).map((key) => {
              const d = DIFFS[key];
              const active = diff === key;
              return (
                <button
                  key={key}
                  onClick={() => setDiff(key)}
                  className={cx(
                    "group relative border p-3 text-left transition-all",
                    active
                      ? "border-eggred bg-red-950/50 glow-red"
                      : "border-zinc-700 bg-zinc-950/60 hover:border-zinc-500",
                  )}
                >
                  <div className="font-display text-sm tracking-[0.2em] text-white">
                    {d.name}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-zinc-400">{d.desc}</div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Btn variant="primary" size="lg" onClick={() => onStart(diff)}>
              ▶ НАЧАТЬ ЗАХВАТ МИРА
            </Btn>
            {hasSave && (
              <Btn variant="gold" size="lg" onClick={onContinue}>
                ⤴ ПРОДОЛЖИТЬ КАМПАНИЮ
              </Btn>
            )}
            {hasSave && (
              <Btn variant="ghost" size="sm" onClick={onClearSave}>
                Удалить сохранение
              </Btn>
            )}
            <Btn variant="ghost" size="sm" onClick={() => setBriefing((b) => !b)}>
              {briefing ? "Скрыть брифинг" : "Как играть?"}
            </Btn>
          </div>

          {briefing && (
            <Panel title="БРИФИНГ ОРБОТА" icon="📋" className="animate-slide max-w-3xl">
              <ul className="space-y-1.5 text-[12px] leading-relaxed text-zinc-300">
                <li>
                  <span className="text-eggyellow">ХОД:</span> каждый ход вы получаете доход,
                  отдаёте приказы (командные очки ⌘), строите бадников (очки сборки 🔧) и
                  заканчиваете ход.
                </li>
                <li>
                  <span className="text-eggyellow">ЗОНЫ:</span> штурмуйте нейтральные зоны,
                  укрепляйте свои гарнизонами и стройками. Зоны дают кольца, лом, науку и
                  энергию.
                </li>
                <li>
                  <span className="text-eggyellow">ГЕРОИ:</span> Соник и компания атакуют
                  ваши зоны в конце хода. Слабый гарнизон = потеря зоны. Тюремное Яйцо и
                  Метал Сонник — ваши козыри.
                </li>
                <li>
                  <span className="text-eggyellow">НЕДОВОЛЬСТВО:</span> в захваченных зонах
                  растёт угроза. На 100% — восстание, зона потеряна. Пропаганда и барраки
                  снижают недовольство.
                </li>
                <li>
                  <span className="text-eggyellow">ЭНЕРГИЯ:</span> бадники жрут энергию.
                  Дефицит = −35% к бою и потеря техники. Стройте реакторы.
                </li>
                <li>
                  <span className="text-eggyellow">ГЛОБАЛЬНАЯ УГРОЗА:</span> если дойдёт до
                  100%, герои возьмут Дез Эгг штурмом. game over.
                </li>
                <li>
                  <span className="text-eggyellow">ПОБЕДА:</span> 7 изумрудов + 100% Дез Эгг
                  + победа над Супер Сонником в финальной битве.
                </li>
              </ul>
            </Panel>
          )}

          <div className="mt-auto pt-4 font-mono2 text-[10px] tracking-widest text-zinc-600">
            ФАНАТСКАЯ СТРАТЕГИЯ · TBS · 5 АКТОВ · АВТОСОХРАНЕНИЕ КАЖДЫЙ ХОД
          </div>
        </div>
      </div>
    </div>
  );
}
