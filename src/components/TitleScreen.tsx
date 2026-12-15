import { useRef, useState } from "react";
import { DIFFS } from "../game/data";
import type { Difficulty } from "../game/types";
import { DeathEggArt, Starfield } from "./Art";
import { Btn, Panel, Portrait, cx } from "./ui";

export function TitleScreen({
  onStart,
  onContinue,
  hasSave,
  onClearSave,
  onImportSave,
}: {
  onStart: (d: Difficulty) => void;
  onContinue: () => void;
  hasSave: boolean;
  onClearSave: () => void;
  onImportSave: (file: File | null) => void;
}) {
  const [diff, setDiff] = useState<Difficulty>("mad");
  const [briefing, setBriefing] = useState(false);
  const importRef = useRef<HTMLInputElement | null>(null);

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
                EGGMAN
              </h1>
              <div className="mt-1 font-display text-lg font-bold tracking-[0.32em] text-eggyellow sm:text-2xl">
                ПРОТОКОЛ «ИМПЕРИЯ»
              </div>
            </div>
          </div>

          <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            Вы — <span className="text-red-400">Dr. Ivo “Eggman” Роботник</span>: инженер,
            стратег и человек, четырежды терявший орбитальную станцию по уважительным причинам.
            Пять актов большой кампании: промышленность, снабжение, разведка, Chaos Emeralds и
            достройка станции <span className="text-eggyellow">«Death Egg»</span>. Против вас —
            Restoration, G.U.N. и один крайне быстрый оппонент, с которым у вас личные счёты
            длиной в двадцать лет.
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
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => onImportSave(e.target.files?.[0] ?? null)}
            />
            <Btn variant="ghost" size="sm" onClick={() => importRef.current?.click()}>
              Импорт JSON
            </Btn>
            <Btn variant="ghost" size="sm" onClick={() => setBriefing((b) => !b)}>
              {briefing ? "Скрыть брифинг" : "Как играть?"}
            </Btn>
          </div>

          {briefing && (
            <Panel title="БРИФИНГ НАЧАЛЬНИКА ШТАБА" icon="📋" className="animate-slide max-w-3xl">
              <ul className="grid gap-1.5 text-[12px] leading-relaxed text-zinc-300 sm:grid-cols-2">
                <li>
                  <span className="text-eggyellow">ХОД.</span> Доход → приказы (командные очки ⌘)
                  → производство (очки сборки 🔧) → завершение хода и ответные действия
                  противника.
                </li>
                <li>
                  <span className="text-eggyellow">ФРОНТ И СНАБЖЕНИЕ.</span> Штурмовать можно
                  только сектор, граничащий с вашей территорией. Сектор, отрезанный от Death Egg, теряет 50% дохода и 25% обороны — спасают Supply Depot.
                </li>
                <li>
                  <span className="text-eggyellow">РОДА ВОЙСК.</span> У каждого сектора свой
                  ландшафт: авиация сильнее в небе, амфибии — в воде, тяжёлые — в заводских и
                  вулканических зонах (+25%).
                </li>
                <li>
                  <span className="text-eggyellow">ОПЫТ.</span> Гарнизон, отбивший рейд,
                  получает звание: до +30% обороны. Badnik Academy ускоряет рост вдвое.
                </li>
                <li>
                  <span className="text-eggyellow">ПРОТИВНИК.</span> Герои усиливаются каждый
                  ход и копят личные счёты. Egg Prison, Shadow Android и Metal Sonic — ваш
                  ответ.
                </li>
                <li>
                  <span className="text-eggyellow">НЕДОВОЛЬСТВО.</span> В захваченных секторах
                  растёт сопротивление. 100% — восстание и потеря сектора. Лечится
                  инфокампаниями, Badnik Barracks, Broadcast Center и точечной пацификацией.
                </li>
                <li>
                  <span className="text-eggyellow">ЭНЕРГИЯ.</span> Дефицит — это штраф к атаке и
                  обороне всей армии плюс списание техники при серьёзном дефиците. Egg Battery и Fusion Reactor не роскошь.
                </li>
                <li>
                  <span className="text-eggyellow">ПЛАНЕТАРНАЯ УГРОЗА.</span> 100% в поздней кампании — объединённый
                  флот штурмует станцию. До финальной эскалации вы получаете кризисное предупреждение. Снижается разведоперациями, пленниками и пропагандой.
                </li>
                <li>
                  <span className="text-eggyellow">ДОКТРИНА.</span> Со второго акта выбирается
                  курс империи: «Железный кулак», «Новый порядок» или «Чистая наука». Навсегда.
                </li>
                <li>
                  <span className="text-eggyellow">ПОБЕДА.</span> 7 Chaos Emeralds + 100%
                  готовности Death Egg + победа над Super Sonic в финальном сражении.
                </li>
              </ul>
            </Panel>
          )}

          <div className="mt-auto pt-4 font-mono2 text-[10px] tracking-widest text-zinc-600">
            V3 · ФАНАТСКАЯ СТРАТЕГИЯ · TBS · 5 АКТОВ · АВТОСОХРАНЕНИЕ КАЖДЫЙ ХОД
          </div>
        </div>
      </div>
    </div>
  );
}
