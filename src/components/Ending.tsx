import { EMERALDS_TOTAL, HQ_ID, TECHS, ZONES } from "../game/data";
import type { GameState } from "../game/types";
import { DeathEggArt, Starfield } from "./Art";
import { Btn, Panel, Portrait, cx } from "./ui";

export function Ending({
  s,
  onRestart,
  onMenu,
}: {
  s: GameState;
  onRestart: () => void;
  onMenu: () => void;
}) {
  const win = s.ending === "victory";
  const owned = ZONES.filter((z) => z.id !== HQ_ID && s.zones[z.id].owner === "eggman").length;
  const score =
    owned * 120 +
    s.emeralds * 140 +
    s.researched.length * 45 +
    s.battlesWon * 30 +
    s.capturedHeroes * 60 -
    s.battlesLost * 20 -
    s.turn * 6 +
    (win ? 1500 : 0);
  const rank = !win
    ? "ЗЛОДЕЙ В ОТСТАВКЕ"
    : score > 4200
      ? "ИМПЕРАТОР МОБИУСА"
      : score > 3400
        ? "ГЕНИЙ С НЕБОЛЬШОЙ КРЕДИТНОЙ ИСТОРИЕЙ"
        : score > 2600
          ? "ИНЖЕНЕР-МЕГАЛОМАН"
          : "ВЛАДЕЛЕЦ ПАРКА АТТРАКЦИОНОВ";

  return (
    <div className="scanlines vignette relative h-full w-full overflow-hidden bg-[#05070b]">
      <Starfield />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: win
            ? "radial-gradient(circle at 50% 30%, rgba(255,210,31,0.25), transparent 60%)"
            : "radial-gradient(circle at 50% 30%, rgba(224,27,44,0.28), transparent 60%)",
        }}
      />
      <div className="relative z-10 h-full overflow-y-auto p-5">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center gap-4">
            <Portrait id="eggman" size={110} className="border-2 border-zinc-700" />
            <div>
              <div
                className={cx(
                  "font-display text-3xl font-black tracking-wider sm:text-5xl",
                  win ? "text-eggyellow" : "text-red-500",
                )}
              >
                {win ? "ЭГГМАНЛЕНД ОТКРЫТ" : "ИМПЕРИЯ ПАЛА"}
              </div>
              <div className="mt-1 font-mono2 text-[11px] tracking-[0.25em] text-zinc-500">
                {win
                  ? "ФИНАЛ КАМПАНИИ · ПОЛНАЯ ПОБЕДА ЗЛОГО ГЕНИЯ"
                  : "ФИНАЛ КАМПАНИИ · ПЛАН ПРОВАЛИЛСЯ"}
              </div>
            </div>
            <div className="ml-auto hidden sm:block">
              <DeathEggArt size={130} glow={win} />
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-[1fr_300px]">
            <Panel title="ИТОГИ ПРАВЛЕНИЯ" icon="📊">
              <div className="grid grid-cols-2 gap-2 font-mono2 text-[12px] sm:grid-cols-3">
                <Stat label="Ходов" value={s.turn} />
                <Stat label="Акт" value={`${s.act} / 5`} />
                <Stat label="Зон империи" value={`${owned}/${ZONES.length - 1}`} />
                <Stat label="Изумрудов" value={`${s.emeralds}/${EMERALDS_TOTAL}`} />
                <Stat label="Бадников собрано" value={s.built} />
                <Stat label="Технологий" value={`${s.researched.length}/${TECHS.length}`} />
                <Stat label="Побед в битвах" value={s.battlesWon} tone="text-emerald-300" />
                <Stat label="Поражений" value={s.battlesLost} tone="text-red-400" />
                <Stat label="Героев в плену" value={s.capturedHeroes} tone="text-fuchsia-300" />
              </div>
              <div className="mt-3 border border-eggyellow/50 bg-amber-950/20 p-3 text-center">
                <div className="font-mono2 text-[10px] tracking-widest text-zinc-400">
                  ИТОГОВЫЙ СЧЁТ
                </div>
                <div className="font-display text-3xl text-eggyellow">{Math.max(0, score)}</div>
                <div className="mt-1 font-display text-[12px] tracking-[0.2em] text-zinc-200">
                  ЗВАНИЕ: {rank}
                </div>
              </div>
            </Panel>

            <Panel title="ЭПИЛОГ ОРБОТА" icon="🤖">
              <div className="flex gap-2">
                <Portrait id={win ? "orbot" : "cubot"} size={54} className="border border-zinc-700" />
                <p className="text-[12px] leading-relaxed text-zinc-300">
                  {win
                    ? "«Доктор, за карьеру вы построили пять станций «Дэт Эгг». Одна из них всё ещё на орбите — это абсолютный рекорд отрасли. Энергосеть планеты стабильна, бюджет профицитен, а Соник формально числится у нас подрядчиком.»"
                    : "«Доктор, станция потеряна, но позвольте отметить: чертежи шестой итерации уже в капсуле. Как вы однажды сформулировали — это кампания, а не спринт.»"}
                </p>
              </div>
              <div className="mt-3 font-mono2 text-[10px] leading-relaxed text-zinc-500">
                {win
                  ? "ИМПЕРИЯ ЭГГМАНА УСТОЙЧИВА. ЭНЕРГОСЕТЬ СТАБИЛЬНА. ОППОЗИЦИЯ — В ЛИЦЕ ОДНОГО ЕЖА."
                  : "МОБИУС ВОССТАНОВЛЕН. ФЕДЕРАЦИЯ ТОРЖЕСТВУЕТ. ДОСЬЕ «РОБОТНИК И.» ОСТАЁТСЯ ОТКРЫТЫМ."}
              </div>
            </Panel>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <Btn variant="primary" size="lg" onClick={onRestart}>
              🔁 НОВАЯ КАМПАНИЯ
            </Btn>
            <Btn variant="ghost" size="lg" onClick={onMenu}>
              🏠 В ГЛАВНОЕ МЕНЮ
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "text-zinc-100",
}: {
  label: string;
  value: string | number;
  tone?: string;
}) {
  return (
    <div className="border border-zinc-800 bg-black/40 p-2">
      <div className="text-[10px] uppercase tracking-widest text-zinc-500">{label}</div>
      <div className={cx("font-display text-lg", tone)}>{value}</div>
    </div>
  );
}
