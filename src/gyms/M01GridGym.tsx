import { useEffect, useMemo, useRef, useState } from 'react';
import { M01_CASES } from '../content/campaigns/s01-mirage/m01_cases';
import { playSound, soundEngine } from '../core/audio';
import defaultTuning from '../data/tuning/grid.json';
import type { PlatformBridge } from '../platform/bridge';
import { getBlockedCells, solveCase } from '../systems/grid/caseVerify';
import {
  computeAutoCrosses,
  createBoardState,
  findRowColConflicts,
  placeSuspectAt,
  setManualXAt,
  toggleManualXAt,
  undoBoard,
} from '../systems/grid/gridState';
import type { GridTuning } from '../systems/grid/types';
import { EvidenceSvg } from '../view/EvidenceSvg';
import { FloorplanView, type SuspectView } from '../view/FloorplanView';

interface M01GridGymProps {
  platform: PlatformBridge;
  initialCaseIdx?: number;
}

export function M01GridGym({ platform, initialCaseIdx = 0 }: M01GridGymProps) {
  const [caseIdx, setCaseIdx] = useState(initialCaseIdx);
  const currentCase = M01_CASES[caseIdx];

  const [tuning, setTuning] = useState<GridTuning>({ ...defaultTuning });
  const [showTuning, setShowTuning] = useState(false);
  const [showAllClues, setShowAllClues] = useState(false);
  const [showBriefing, setShowBriefing] = useState(true);
  const [board, setBoard] = useState(() => createBoardState());
  const [activeSlot, setActiveSlot] = useState<'x' | string>(currentCase.suspects[0].id);
  const [inspectedId, setInspectedId] = useState<string>(currentCase.suspects[0].id);
  const [checkedClues, setCheckedClues] = useState<Record<string, boolean>>({});
  const [soundOn, setSoundOn] = useState(false);
  const [verdictResult, setVerdictResult] = useState<null | {
    ok: boolean;
    message: string;
    killerName?: string;
  }>(null);

  const dragModeRef = useRef<null | boolean>(null);

  const blockedCells = useMemo(() => getBlockedCells(currentCase), [currentCase]);
  const verified = useMemo(() => solveCase(currentCase, 1), [currentCase]);
  const suspectsById = useMemo(() => {
    const map: Record<string, SuspectView> = {};
    for (const s of currentCase.suspects) map[s.id] = s;
    return map;
  }, [currentCase]);

  const autoX = useMemo(
    () =>
      tuning.autoCrossRowCol
        ? computeAutoCrosses(currentCase.floorplan.size, board.placedTokens, blockedCells)
        : {},
    [blockedCells, board.placedTokens, currentCase.floorplan.size, tuning.autoCrossRowCol],
  );

  const conflicts = useMemo(
    () => (tuning.highlightConflicts ? findRowColConflicts(board.placedTokens) : {}),
    [board.placedTokens, tuning.highlightConflicts],
  );

  const placedCount = Object.keys(board.placedTokens).length;
  const totalSuspects = currentCase.suspects.length;
  const allPlaced = placedCount === totalSuspects;
  const inspectedSuspect = suspectsById[inspectedId] ?? currentCase.suspects[0];

  const switchCase = (nextIdx: number) => {
    const next = M01_CASES[nextIdx];
    setCaseIdx(nextIdx);
    setBoard(createBoardState());
    setActiveSlot(next.suspects[0].id);
    setInspectedId(next.suspects[0].id);
    setCheckedClues({});
    setVerdictResult(null);
    setShowBriefing(true);
    playSound('select');
  };

  const resetCase = () => {
    setBoard(createBoardState());
    setCheckedClues({});
    setVerdictResult(null);
    playSound('clear');
  };

  const handleUndo = () => {
    setBoard((prev) => undoBoard(prev));
    setVerdictResult(null);
    playSound('clear');
  };

  const handleCellPointerDown = (r: number, c: number, button: number) => {
    setVerdictResult(null);
    // Right-click always toggles X immediately
    if (button === 2 || activeSlot === 'x') {
      const key = `${r},${c}`;
      if (board.placedTokens[key]) {
        setBoard((prev) => toggleManualXAt(prev, r, c, tuning.maxUndoSteps));
        playSound('clear');
        platform.haptic('light');
        return;
      }
      const nextVal = !board.manualX[key];
      if (tuning.dragPaintX) dragModeRef.current = nextVal;
      setBoard((prev) => setManualXAt(prev, r, c, nextVal, tuning.maxUndoSteps));
      playSound(nextVal ? 'mark_x' : 'clear');
      platform.haptic('light');
      return;
    }

    // Place or remove selected suspect
    const wasHere = board.placedTokens[`${r},${c}`] === activeSlot;
    setBoard((prev) => placeSuspectAt(prev, r, c, activeSlot, tuning.maxUndoSteps));
    playSound(wasHere ? 'clear' : 'place_token');
    platform.haptic(wasHere ? 'light' : 'medium');
  };

  const handleCellPointerEnter = (r: number, c: number) => {
    if (dragModeRef.current === null || !tuning.dragPaintX) return;
    const key = `${r},${c}`;
    if (board.placedTokens[key]) return;
    if (Boolean(board.manualX[key]) === dragModeRef.current) return;
    setBoard((prev) => setManualXAt(prev, r, c, dragModeRef.current as boolean, tuning.maxUndoSteps));
    playSound(dragModeRef.current ? 'mark_x' : 'clear');
  };

  const handleBoardPointerUp = () => {
    dragModeRef.current = null;
  };

  const handleVerdict = () => {
    playSound('verdict');
    platform.haptic('heavy');

    if (!allPlaced) {
      setVerdictResult({
        ok: false,
        message: `Расставлены не все: на плане ${placedCount} из ${totalSuspects}. Поставь всех гостей и Барона, затем жми «ВЕРДИКТ».`,
      });
      return;
    }

    const rowColErrors = Object.keys(findRowColConflicts(board.placedTokens));
    if (rowColErrors.length > 0) {
      setVerdictResult({
        ok: false,
        message: 'Нарушено правило Murdoku: два человека стоят в одной строке или столбце (подсвечены красным).',
      });
      return;
    }

    const solution = verified.solutions[0];
    let wrongCount = 0;
    for (const s of currentCase.suspects) {
      const target = solution[s.id];
      const placedKey = Object.entries(board.placedTokens).find(([, id]) => id === s.id)?.[0];
      if (placedKey !== `${target.r},${target.c}`) {
        wrongCount++;
      }
    }

    if (wrongCount === 0 && verified.killerId) {
      const killer = suspectsById[verified.killerId];
      setVerdictResult({
        ok: true,
        killerName: killer.name,
        message: `Дело раскрыто! ${killer.name} оказался наедине с Бароном в одной комнате. Ходов: ${board.moves}.`,
      });
    } else {
      setVerdictResult({
        ok: false,
        message: `Почти! ${wrongCount} ${wrongCount === 1 ? 'персонаж стоит' : 'персонажа стоят'} не на своих местах — перепроверь улики и поправь расстановку.`,
      });
    }
  };

  const fillSolutionDebug = () => {
    const sol = verified.solutions[0];
    if (!sol) return;
    const placedTokens: Record<string, string> = {};
    for (const [id, pos] of Object.entries(sol)) {
      placedTokens[`${pos.r},${pos.c}`] = id;
    }
    setBoard({ manualX: {}, placedTokens, history: [], moves: board.moves + 1 });
    playSound('clue_ping');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Tab') {
        e.preventDefault();
        setShowTuning((v) => !v);
      } else if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setBoard(createBoardState());
        setCheckedClues({});
        setVerdictResult(null);
      } else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setBoard((prev) => undoBoard(prev));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    window.__GAME__ = { ready: true };
    window.__metrics = {
      completed: true,
      gym: 'M01',
      caseId: currentCase.id,
      moves: board.moves,
      placedCount,
      totalSuspects,
      solved: Boolean(verdictResult?.ok),
    };
  }, [board.moves, currentCase.id, placedCount, totalSuspects, verdictResult?.ok]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.setMuted(!next);
    if (next) {
      soundEngine.startAmbience();
      playSound('select');
    }
  };

  return (
    <main className="lookdev-shell">
      <div className="deco-corners" aria-hidden="true" />

      <header className="deco-header">
        <button
          type="button"
          className={`icon-btn ${showTuning ? 'active' : ''}`}
          title="Настройки гима (Tab)"
          onClick={() => setShowTuning((v) => !v)}
        >
          ⚙
        </button>

        <div className="header-center">
          <h1 className="brand-title">MURDOKU</h1>
          <p className="brand-sub">{currentCase.title}</p>
        </div>

        <button
          type="button"
          className={`icon-btn ${soundOn ? 'active' : ''}`}
          title="Фон и звуки"
          onClick={toggleSound}
        >
          {soundOn ? 'ЗВУК ✓' : 'ЗВУК'}
        </button>
      </header>

      {/* Case switcher + quick utility bar */}
      <div className="gym-bar">
        <div className="case-tabs">
          {M01_CASES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              className={`mini-tab ${idx === caseIdx ? 'active' : ''}`}
              onClick={() => switchCase(idx)}
            >
              {c.floorplan.size}×{c.floorplan.size} · #{idx + 1}
            </button>
          ))}
        </div>
        <div className="utility-btns">
          <button
            type="button"
            className="mini-btn"
            onClick={() => setShowBriefing(true)}
            title="Открыть завязку дела"
          >
            Досье
          </button>
          <button
            type="button"
            className="mini-btn"
            disabled={board.history.length === 0}
            onClick={handleUndo}
            title="Отменить ход (Ctrl+Z)"
          >
            ↶
          </button>
          <button
            type="button"
            className={`mini-btn ${showAllClues ? 'active' : ''}`}
            onClick={() => setShowAllClues((v) => !v)}
          >
            Показания ({totalSuspects})
          </button>
          <button type="button" className="mini-btn" onClick={resetCase} title="Сбросить (R)">
            ↺
          </button>
        </div>
      </div>

      {/* Live M01 Tuning Panel (Tab or ⚙) */}
      {showTuning && (
        <section className="tuning-panel">
          <div className="tuning-title">Панель настройки M01 (Tab)</div>
          <label className="tuning-row">
            <input
              type="checkbox"
              checked={tuning.autoCrossRowCol}
              onChange={(e) => setTuning((t) => ({ ...t, autoCrossRowCol: e.target.checked }))}
            />
            Авто-вычёркивание строки и столбца при постановке гостя
          </label>
          <label className="tuning-row">
            <input
              type="checkbox"
              checked={tuning.dragPaintX}
              onChange={(e) => setTuning((t) => ({ ...t, dragPaintX: e.target.checked }))}
            />
            Рисовать ✕ проведением (зажал и повёл по клеткам)
          </label>
          <label className="tuning-row">
            <input
              type="checkbox"
              checked={tuning.highlightConflicts}
              onChange={(e) => setTuning((t) => ({ ...t, highlightConflicts: e.target.checked }))}
            />
            Подсвечивать конфликт (2 человека в ряду/столбце)
          </label>
          <label className="tuning-row">
            <input
              type="checkbox"
              checked={tuning.showTargetDots}
              onChange={(e) => setTuning((t) => ({ ...t, showTargetDots: e.target.checked }))}
            />
            Золотые точки на доступных клетках
          </label>
          <label className="tuning-row">
            Яркость авто-✕ ({Math.round(tuning.autoCrossOpacity * 100)}%)
            <input
              type="range"
              min={0.2}
              max={0.8}
              step={0.05}
              value={tuning.autoCrossOpacity}
              onChange={(e) =>
                setTuning((t) => ({ ...t, autoCrossOpacity: Number(e.target.value) }))
              }
            />
          </label>
          <div className="tuning-actions">
            <button type="button" className="mini-btn" onClick={fillSolutionDebug}>
              Показать решение (debug)
            </button>
          </div>
        </section>
      )}

      {/* Full clues drawer when toggled */}
      {showAllClues && (
        <section className="clues-drawer">
          <div className="clues-intro">{currentCase.intro}</div>
          {currentCase.suspects.map((s) => {
            const done = Boolean(checkedClues[s.id]);
            return (
              <div key={s.id} className={`clue-item ${done ? 'done' : ''}`}>
                <button
                  type="button"
                  className="clue-check-btn"
                  onClick={() => setCheckedClues((p) => ({ ...p, [s.id]: !p[s.id] }))}
                  title="Отметить улику как учтённую"
                >
                  {done ? '✓' : ''}
                </button>
                <div
                  className="clue-item-body"
                  onClick={() => {
                    setActiveSlot(s.id);
                    setInspectedId(s.id);
                    setShowAllClues(false);
                  }}
                >
                  <b style={{ color: s.ringColor }}>
                    [{s.initial}] {s.name}
                    {s.isVictim ? ' (ЖЕРТВА)' : ''}:
                  </b>{' '}
                  {s.clue}
                </div>
              </div>
            );
          })}
        </section>
      )}

      <section className="floorplan-stage">
        <FloorplanView
          spec={currentCase.floorplan}
          suspects={suspectsById}
          xMarks={board.manualX}
          autoX={autoX}
          autoCrossOpacity={tuning.autoCrossOpacity}
          placedTokens={board.placedTokens}
          conflictCells={conflicts}
          activeTool={activeSlot === 'x' ? 'x' : 'place'}
          showTargetDots={tuning.showTargetDots}
          onCellPointerDown={handleCellPointerDown}
          onCellPointerEnter={handleCellPointerEnter}
          onBoardPointerUp={handleBoardPointerUp}
        />
      </section>

      <section className="clue-strip" aria-live="polite">
        <div className="clue-line">
          <span className="clue-speaker" style={{ color: inspectedSuspect.ringColor }}>
            [{inspectedSuspect.initial}] {inspectedSuspect.name}:
          </span>{' '}
          <span className="clue-text">{inspectedSuspect.clue}</span>
        </div>
        <div className="action-hint">
          {activeSlot === 'x'
            ? 'Режим ✕ — клик или проведи по клеткам, чтобы вычеркнуть'
            : `Ставим «${suspectsById[activeSlot]?.name}» — нажми на свободную клетку (ПКМ = ✕) · ${placedCount}/${totalSuspects}`}
        </div>
      </section>

      <section className="suspect-tray">
        <div className="tray-split">
          <button
            type="button"
            className={`x-tool-card ${activeSlot === 'x' ? 'selected' : ''}`}
            onClick={() => {
              setActiveSlot('x');
              playSound('select');
            }}
          >
            <span className="x-glyph" aria-hidden="true">
              ✕
            </span>
            <span className="x-label">ИСКЛЮЧИТЬ</span>
          </button>

          <div className="tray-scroll">
            {currentCase.suspects.map((s) => {
              const isSelected = activeSlot === s.id;
              const isPlaced = Object.values(board.placedTokens).includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`suspect-card ${isSelected ? 'selected' : ''} ${isPlaced ? 'placed' : ''}`}
                  style={isSelected ? { borderColor: s.ringColor } : undefined}
                  onClick={() => {
                    setActiveSlot(s.id);
                    setInspectedId(s.id);
                    playSound('select');
                  }}
                >
                  <div className="card-img-wrap" style={{ background: s.accent }}>
                    <img src={s.portrait} alt={s.name} className="card-portrait" />
                    <span className="card-initial-badge" style={{ background: s.ringColor }}>
                      {s.initial}
                    </span>
                    {s.evidenceKind && (
                      <span className="card-ev-badge" title="Личный вещдок на плане">
                        <svg viewBox="0 0 100 100" width="20" height="20">
                          <EvidenceSvg kind={s.evidenceKind} x={0} y={0} ring={false} />
                        </svg>
                      </span>
                    )}
                    {s.isVictim && !isPlaced && <span className="victim-tag">ЖЕРТВА</span>}
                    {isPlaced && <span className="placed-check">НА ПЛАНЕ</span>}
                  </div>
                  <span className="card-name">{s.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="verdict-wrap">
          <button
            type="button"
            className={`seal-btn ${allPlaced ? 'ready' : ''}`}
            onClick={handleVerdict}
          >
            ВЕРДИКТ
          </button>
        </div>
      </section>

      {showBriefing && (
        <div className="stamp-overlay" onClick={() => setShowBriefing(false)}>
          <div className="briefing-card" onClick={(e) => e.stopPropagation()}>
            <div className="briefing-kicker">МАТЕРИАЛЫ ДЕЛА · ГРАНД-ОТЕЛЬ «МИРАЖ»</div>
            <h2 className="briefing-title">{currentCase.title}</h2>
            <p className="briefing-body">{currentCase.intro}</p>
            <div className="briefing-rules">
              <span>• По 1 человеку в каждом ряду и столбце</span>
              <span>• На кресло и диван встать можно, на стол и растение — нет</span>
              <span>• Все показания правдивы; убийца был наедине с жертвой</span>
            </div>
            <button
              type="button"
              className="briefing-start-btn"
              onClick={() => {
                setShowBriefing(false);
                playSound('select');
              }}
            >
              Начать расследование →
            </button>
          </div>
        </div>
      )}

      {verdictResult && (
        <div className="stamp-overlay" onClick={() => setVerdictResult(null)}>
          <div className="stamp-box" onClick={(e) => e.stopPropagation()}>
            <div className={`stamp-ring ${verdictResult.ok ? 'win' : 'retry'}`}>
              {verdictResult.ok ? 'ДЕЛО ЗАКРЫТО' : 'ЕЩЁ НЕ СХОДИТСЯ'}
            </div>
            {verdictResult.killerName && (
              <p className="killer-reveal">Убийца: {verdictResult.killerName}</p>
            )}
            <p className="stamp-sub">{verdictResult.message}</p>
            <div className="stamp-btns">
              {verdictResult.ok && caseIdx + 1 < M01_CASES.length && (
                <button
                  type="button"
                  className="mini-tab active"
                  onClick={() => switchCase(caseIdx + 1)}
                >
                  Следующее дело ({M01_CASES[caseIdx + 1].floorplan.size}×
                  {M01_CASES[caseIdx + 1].floorplan.size}) →
                </button>
              )}
              <button
                type="button"
                className="mini-btn"
                onClick={() => setVerdictResult(null)}
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
