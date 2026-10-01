import { useEffect, useState } from "react";
import type { Dialogue } from "../game/types";
import { Starfield } from "./Art";
import { Btn, Portrait, cx } from "./ui";

export function Cutscene({
  dialogues,
  onDone,
  chapter,
  chapterSub,
}: {
  dialogues: Dialogue[];
  onDone: () => void;
  chapter?: string;
  chapterSub?: string;
}) {
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const line = dialogues[Math.min(idx, dialogues.length - 1)];
  const full = line?.text ?? "";
  const done = typed.length >= full.length;

  useEffect(() => {
    setTyped("");
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setTyped(full.slice(0, i));
      if (i >= full.length) window.clearInterval(timer);
    }, 18);
    return () => window.clearInterval(timer);
  }, [full]);

  const next = () => {
    if (!done) {
      setTyped(full);
      return;
    }
    if (idx + 1 >= dialogues.length) onDone();
    else setIdx(idx + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const side = line?.side ?? "left";

  return (
    <div
      className="scanlines vignette relative h-full w-full overflow-hidden bg-[#05070b]"
      onClick={next}
    >
      <Starfield />
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 20%, rgba(224,27,44,0.22), transparent 60%), radial-gradient(circle at 50% 100%, rgba(255,210,31,0.10), transparent 55%)",
        }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            {chapter && (
              <div className="font-display text-xs tracking-[0.35em] text-red-400 sm:text-sm">
                {chapter}
              </div>
            )}
            {chapterSub && (
              <div className="mt-1 font-mono2 text-[11px] tracking-[0.2em] text-zinc-400">
                {chapterSub}
              </div>
            )}
          </div>
          <Btn variant="ghost" size="sm" onClick={onDone}>
            ПРОПУСТИТЬ ⏭
          </Btn>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="relative">
            <div className="absolute -inset-6 animate-ring rounded-full border border-red-600/40" />
            <div
              key={line?.who ?? "x"}
              className={cx("animate-pop", side === "left" && "animate-floaty")}
            >
              <Portrait id={line?.who ?? "narrator"} size={190} className="border-2 border-zinc-700/70" />
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-4xl border-l-4 border-eggred bg-gradient-to-r from-zinc-950/95 to-zinc-900/70 p-4 backdrop-blur sm:p-5">
          <div className="mb-1 font-display text-sm tracking-[0.22em] text-eggyellow">
            {(line?.who && CHARS_NAME(line.who)) || "—"}
          </div>
          <p className="min-h-[3.5rem] text-[15px] leading-relaxed text-zinc-100 sm:text-lg">
            {typed}
            {!done && <span className="ml-0.5 animate-pulse text-eggred">▍</span>}
          </p>
          <div className="mt-2 flex items-center justify-between font-mono2 text-[10px] text-zinc-500">
            <span>
              {idx + 1} / {dialogues.length} · ПРОБЕЛ — ДАЛЕЕ
            </span>
            <span className="flex gap-1">
              {dialogues.map((_, i) => (
                <span
                  key={i}
                  className={cx("h-1.5 w-4", i <= idx ? "bg-eggred" : "bg-zinc-700")}
                />
              ))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function CHARS_NAME(id: string): string {
  const map: Record<string, string> = {
    eggman: "DR. EGGMAN",
    orbot: "ОРБОТ",
    cubot: "КЬЮБОТ",
    sonic: "SONIC",
    tails: "TAILS",
    amy: "AMY ROSE",
    knuckles: "KNUCKLES",
    rouge: "ROUGE",
    shadow: "SHADOW",
    silver: "SILVER",
    gunfleet: "G.U.N. FLEET",
    metal: "METAL SONIC",
    gun: "КОМАНДОВАНИЕ G.U.N.",
    narrator: "ХРОНИКА МОБИУСА",
  };
  return map[id] ?? "ГОЛОС";
}
