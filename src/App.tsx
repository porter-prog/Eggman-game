import { useCallback, useEffect, useRef, useState } from "react";
import { DIFFS } from "./game/data";
import {
  applyEventChoice,
  assault as doAssault,
  buildStruct as doBuildStruct,
  buildStructMany as doBuildStructMany,
  buildUnits as doBuildUnits,
  chooseDoctrine as doDoctrine,
  clearSave,
  createGame,
  demolish as doDemolish,
  demolishStructType as doDemolishStructType,
  deployEggman as doDeployEggman,
  eggmanStrike as doEggmanStrike,
  endTurn,
  finishFinalBattle,
  fundDeathEgg as doFund,
  launchDeathEgg,
  loadGame,
  migrateGame,
  recall as doRecall,
  recycle as doRecycle,
  reinforce as doReinforce,
  runOp as doRunOp,
  saveGame,
  setResearch as doResearch,
  type Result,
} from "./game/engine";
import { ACTS } from "./game/story";
import type { BattleReport, Difficulty, GameState } from "./game/types";
import type { GameActions } from "./components/actions";
import { Cutscene } from "./components/Cutscene";
import { Ending } from "./components/Ending";
import { FinalBattle } from "./components/FinalBattle";
import { Hud, type TabId } from "./components/Hud";
import { IntelTab } from "./components/IntelTab";
import { LabTab } from "./components/LabTab";
import { MapTab } from "./components/MapTab";
import { BuildTab } from "./components/BuildTab";
import { BattleCard, EventModal, Toast, TurnReportModal } from "./components/Modals";
import { OpsTab } from "./components/OpsTab";
import { TitleScreen } from "./components/TitleScreen";
import { Btn } from "./components/ui";

export default function App() {
  const [screen, setScreen] = useState<"title" | "game">("title");
  const [state, setState] = useState<GameState | null>(null);
  const [tab, setTab] = useState<TabId>("map");
  const [toast, setToast] = useState<string | null>(null);
  const [report, setReport] = useState<BattleReport | null>(null);
  const [turnReport, setTurnReport] = useState(false);
  const [hasSave, setHasSave] = useState<boolean>(() => !!loadGame());

  const stateRef = useRef<GameState | null>(null);
  const reportRef = useRef<BattleReport | null>(null);
  const turnRef = useRef(false);
  const importRef = useRef<HTMLInputElement | null>(null);
  stateRef.current = state;
  reportRef.current = report;
  turnRef.current = turnReport;

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  /* горячие клавиши: 1..5 — вкладки, Enter/E — завершить ход */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screen !== "game" || !stateRef.current) return;
      const st = stateRef.current;
      if (st.pendingEvent || st.pendingCutscene || st.status !== "play") return;
      const tabs: TabId[] = ["map", "build", "lab", "ops", "intel"];
      const idx = ["1", "2", "3", "4", "5"].indexOf(e.key);
      if (idx >= 0) {
        setTab(tabs[idx]);
        return;
      }
      if (e.key === "Enter" || e.key.toLowerCase() === "e") {
        if (!reportRef.current && !turnRef.current) {
          setState(endTurn(st));
          setTurnReport(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen]);

  useEffect(() => {
    if (!state) return;
    if (state.status === "over") {
      clearSave();
      setHasSave(false);
    } else {
      saveGame(state);
    }
  }, [state]);

  const apply = useCallback((fn: () => Result) => {
    const res = fn();
    if (res.error) {
      setToast(res.error);
      return;
    }
    if (res.report) setReport(res.report);
    setState(res.state);
  }, []);

  const start = (diff: Difficulty) => {
    const g = createGame(diff);
    setState(g);
    saveGame(g);
    setTab("map");
    setTurnReport(false);
    setReport(null);
    setScreen("game");
  };

  const cont = () => {
    const s = loadGame();
    if (!s) return;
    setState(s);
    setTurnReport(false);
    setReport(null);
    setScreen("game");
  };

  const toMenu = () => {
    setScreen("title");
    setHasSave(!!loadGame());
  };


  const exportSave = () => {
    if (!state) return;
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `eggman-empire-v3-turn-${state.turn}-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setToast("Сохранение экспортировано в JSON");
  };

  const importSave = async (file: File | null) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as GameState;
      const migrated = migrateGame(parsed);
      if (!migrated?.zones || !migrated?.heroes || typeof migrated.turn !== "number") {
        throw new Error("bad save");
      }
      setState(migrated);
      saveGame(migrated);
      setHasSave(true);
      setScreen("game");
      setTab("map");
      setReport(null);
      setTurnReport(false);
      setToast(`Сохранение импортировано: ход ${migrated.turn}`);
    } catch {
      setToast("Не удалось импортировать сохранение: неверный JSON");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  };

  if (screen === "title" || !state) {
    return (
      <TitleScreen
        onStart={start}
        onContinue={cont}
        hasSave={hasSave}
        onClearSave={() => {
          clearSave();
          setHasSave(false);
        }}
        onImportSave={(file) => void importSave(file)}
      />
    );
  }

  if (state.status === "over" && !state.pendingCutscene) {
    return <Ending s={state} onRestart={() => start(state.diff)} onMenu={toMenu} />;
  }

  if (state.status === "final" && !state.pendingCutscene) {
    return (
      <FinalBattle s={state} onFinish={(win) => apply(() => finishFinalBattle(state, win))} />
    );
  }

  if (state.pendingCutscene) {
    const act = ACTS[Math.min(state.act, 5) - 1];
    const isEnding = state.pendingCutscene.kind === "ending";
    return (
      <Cutscene
        dialogues={state.pendingCutscene.dialogues}
        onDone={() => setState({ ...state, pendingCutscene: null })}
        chapter={
          isEnding ? (state.ending === "victory" ? "ФИНАЛ: EGGMANLAND" : "ФИНАЛ: ПАДЕНИЕ") : act.title
        }
        chapterSub={isEnding ? undefined : act.subtitle}
      />
    );
  }

  const a: GameActions = {
    buildUnits: (unitId, count) => apply(() => doBuildUnits(state, unitId, count)),
    buildStruct: (zoneId, structId) => apply(() => doBuildStruct(state, zoneId, structId)),
    buildStructMany: (zoneId, structId, count) => apply(() => doBuildStructMany(state, zoneId, structId, count)),
    demolish: (zoneId, idx) => apply(() => doDemolish(state, zoneId, idx)),
    demolishStructType: (zoneId, structId, count) => apply(() => doDemolishStructType(state, zoneId, structId, count)),
    chooseDoctrine: (id) => apply(() => doDoctrine(state, id)),
    setResearch: (techId) => apply(() => doResearch(state, techId)),
    assault: (zoneId, force) => apply(() => doAssault(state, zoneId, force)),
    reinforce: (zoneId, force) => apply(() => doReinforce(state, zoneId, force)),
    recall: (zoneId) => apply(() => doRecall(state, zoneId)),
    recycle: (force) => apply(() => doRecycle(state, force)),
    runOp: (opId, zoneId) => apply(() => doRunOp(state, opId, zoneId)),
    deployEggman: (zoneId) => apply(() => doDeployEggman(state, zoneId)),
    eggmanStrike: (zoneId) => apply(() => doEggmanStrike(state, zoneId)),
    fundDeathEgg: () => apply(() => doFund(state)),
    launch: () => apply(() => launchDeathEgg(state)),
    endTurn: () => {
      if (state.status !== "play") return;
      setState(endTurn(state));
      setTurnReport(true);
    },
    notify: (msg) => setToast(msg),
  };

  const showTurn = turnReport && (state.reports.length > 0 || state.summary.length > 0);

  return (
    <div className="relative flex h-full flex-col bg-[#07080c]">
      <Hud s={state} onEndTurn={a.endTurn} tab={tab} setTab={setTab} />

      <div className="relative flex-1 overflow-hidden">
        {tab === "map" && <MapTab s={state} a={a} />}
        {tab === "build" && <BuildTab s={state} a={a} />}
        {tab === "lab" && <LabTab s={state} a={a} />}
        {tab === "ops" && <OpsTab s={state} a={a} />}
        {tab === "intel" && <IntelTab s={state} />}

        {state.pendingEvent && (
          <EventModal
            s={state}
            onChoice={(idx) =>
              apply(() => applyEventChoice(state, state.pendingEvent as string, idx))
            }
          />
        )}

        {report && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
            <div className="animate-pop w-full max-w-xl border border-red-700/70 bg-zinc-950/95 p-4 glow-red">
              <div className="mb-2 font-display text-sm tracking-[0.24em] text-eggyellow">
                БОЕВОЕ ДОНЕСЕНИЕ
              </div>
              <BattleCard r={report} />
              <div className="mt-3 flex justify-end">
                <Btn variant="primary" onClick={() => setReport(null)}>
                  ПРИНЯТЬ
                </Btn>
              </div>
            </div>
          </div>
        )}

        {showTurn && !state.pendingEvent && (
          <TurnReportModal s={state} onClose={() => setTurnReport(false)} />
        )}

        {toast && <Toast msg={toast} />}
      </div>

      <footer className="flex items-center gap-3 border-t border-zinc-800 bg-black/70 px-3 py-1 font-mono2 text-[10px] text-zinc-500">
        <span className="hidden sm:inline">
          СЛОЖНОСТЬ: <span className="text-zinc-300">{DIFFS[state.diff].name}</span>
        </span>
        <span className="hidden md:inline">
          Клавиши: <span className="text-zinc-300">1–5</span> — вкладки ·{" "}
          <span className="text-zinc-300">ENTER</span> — завершить ход
        </span>
        <div className="ml-auto flex items-center gap-2">
          <span>АВТОСОХРАНЕНИЕ · ХОД {state.turn}</span>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => void importSave(e.target.files?.[0] ?? null)}
          />
          <Btn size="xs" variant="ghost" onClick={exportSave}>
            ЭКСПОРТ
          </Btn>
          <Btn size="xs" variant="ghost" onClick={() => importRef.current?.click()}>
            ИМПОРТ
          </Btn>
          <Btn size="xs" variant="ghost" onClick={toMenu}>
            МЕНЮ
          </Btn>
        </div>
      </footer>
    </div>
  );
}
