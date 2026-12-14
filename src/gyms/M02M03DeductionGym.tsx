import { useEffect, useMemo, useRef, useState } from 'react';
import { M01_CASES } from '../content/campaigns/s01-mirage/m01_cases';
import { playSound, soundEngine } from '../core/audio';
import defaultGridTuning from '../data/tuning/grid.json';
import defaultVerdictTuning from '../data/tuning/verdict.json';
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
import { computeSmartHint, type SmartHint } from '../systems/solver/smartHint';
import { evaluateAccusation, type VerdictEvaluation } from '../systems/verdict/verdict';
import { EvidenceSvg } from '../view/EvidenceSvg';
import { FloorplanView, type SuspectView } from '../view/FloorplanView';

interface M02M03DeductionGymProps {
  platform: PlatformBridge;
  initialCaseIdx?: number;
  initialState?: string | null;
}

export function M02M03DeductionGym({
  platform,
  initialCaseIdx = 0,
  initialState = null,
}: M02M03DeductionGymProps) {
  const [caseIdx, setCaseIdx] = useState(initialCaseIdx);
  const currentCase = M01_CASES[caseIdx];

  const [tuning, setTuning] = useState<GridTuning>({ ...defaultGridTuning });
  const [showTuning, setShowTuning] = useState(false);
  const [showAllClues, setShowAllClues] = useState(false);
  const [showBriefing, setShowBriefing] = useState(initialState !== 'accuse' && initialState !== 'hint');
  const [board, setBoard] = useState(() => {
    if (initialState === 'accuse') {
      const sol = solveCase(M01_CASES[initialCaseIdx], 1).solutions[0];
      const placedTokens: Record<string, string> = {};
      if (sol) {
        for (const [id, pos] of Object.entries(sol)) placedTokens[`${pos.r},${pos.c}`] = id;
      }
      return { manualX: {}, placedTokens, history: [], moves: 6 };
    }
    return createBoardState();
  });

  const [activeSlot, setActiveSlot] = useState<'x' | string>(currentCase.suspects[0].id);
  const [inspectedId, setInspectedId] = useState<string>(currentCase.suspects[0].id);
  const [checkedClues, setCheckedClues] = useState<Record<string, boolean>>({});
  const [soundOn, setSoundOn] = useState(false);

  // M02 Smart Hint state
  const [hintsLeft, setHintsLeft] = useState(defaultVerdictTuning.maxSmartHintsPerCase);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [activeHint, setActiveHint] = useState<SmartHint | null>(() =>
    initialState === 'hint' ? computeSmartHint(M01_CASES[initialCaseIdx], {}) : null,
  );

  // M03 Interactive Verdict Accusation state
  const [showAccusation, setShowAccusation] = useState(initialState === 'accuse');
  const [selectedAccused, setSelectedAccused] = useState<string | null>(null);
  const [wrongVerdicts, setWrongVerdicts] = useState(0);
  const [verdictEval, setVerdictEval] = useState<VerdictEvaluation | null>(null);

  const dragModeRef = useRef<null | boolean>(null);

  const blockedCells = useMemo(() => getBlockedCells(currentCase), [currentCase]);
  const suspectsById = useMemo(() => {
    const map: Record<string, SuspectView> = {};
    for (const s of currentCase.suspects) map[s.id] = s;
    return map;
  }, [currentCase]);

  const livingSuspects = useMemo(
    () => currentCase.suspects.filter((s) => !s.isVictim),
    [currentCase],
  );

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

  const hintHighlight = useMemo(() => {
    if (!activeHint?.cell || !defaultVerdictTuning.highlightCellOnHint) return undefined;
    return { [`${activeHint.cell.r},${activeHint.cell.c}`]: true };
  }, [activeHint]);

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
    setActiveHint(null);
    setHintsLeft(defaultVerdictTuning.maxSmartHintsPerCase);
    setHintsUsed(0);
    setWrongVerdicts(0);
    setShowAccusation(false);
    setSelectedAccused(null);
    setVerdictEval(null);
    setShowBriefing(true);
    playSound('select');
  };

  const resetCase = () => {
    setBoard(createBoardState());
    setCheckedClues({});
    setActiveHint(null);
    setShowAccusation(false);
    setSelectedAccused(null);
    setVerdictEval(null);
    playSound('clear');
  };

  const handleUndo = () => {
    setBoard((prev) => undoBoard(prev));
    setActiveHint(null);
    setVerdictEval(null);
    playSound('clear');
  };

  const handleSmartHint = () => {
    const hint = computeSmartHint(currentCase, board.placedTokens);
    if (hint.kind !== 'ready_for_verdict' && hintsLeft <= 0) {
      setActiveHint({
        kind: 'ready_for_verdict',
        suspectId: null,
        cell: null,
        title: 'Умные лупы закончились',
        explanation: 'На это дело запас луп исчерпан — перечитай показания и сопоставь ряды.',
      });
      return;
    }

    if (hint.kind !== 'ready_for_verdict') {
      setHintsLeft((h) => Math.max(0, h - 1));
      setHintsUsed((u) => u + 1);
    }
    setActiveHint(hint);
    if (hint.suspectId) {
      setActiveSlot(hint.suspectId);
      setInspectedId(hint.suspectId);
    }
    playSound('clue_ping');
    platform.haptic('light');
  };

  const handleCellPointerDown = (r: number, c: number, button: number) => {
    setActiveHint(null);
    setVerdictEval(null);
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

  const handleOpenVerdict = () => {
    playSound('select');
    if (!allPlaced) {
      setVerdictEval(evaluateAccusation(currentCase, board.placedTokens, '', hintsUsed, wrongVerdicts));
      return;
    }
    setVerdictEval(null);
    setSelectedAccused(null);
    setShowAccusation(true);
  };

  const handleSubmitAccusation = () => {
    if (!selectedAccused) return;
    playSound('verdict');
    platform.haptic('heavy');
    const result = evaluateAccusation(
      currentCase,
      board.placedTokens,
      selectedAccused,
      hintsUsed,
      wrongVerdicts,
    );
    if (!result.ok) {
      setWrongVerdicts((w) => w + 1);
    }
    setShowAccusation(false);
    setVerdictEval(result);
  };

  const fillSolutionDebug = () => {
    const sol = solveCase(currentCase, 1).solutions[0];
    if (!sol) return;
    const placedTokens: Record<string, string> = {};
    for (const [id, pos] of Object.entries(sol)) {
      placedTokens[`${pos.r},${pos.c}`] = id;
    }
    setBoard({ manualX: {}, placedTokens, history: [], moves: board.moves + 1 });
    setActiveHint(null);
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
        setActiveHint(null);
        setShowAccusation(false);
        setVerdictEval(null);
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
      gym: 'M02M03',
      caseId: currentCase.id,
      moves: board.moves,
      placedCount,
      totalSuspects,
      hintsUsed,
      wrongVerdicts,
      showAccusation,
      solved: Boolean(verdictEval?.ok),
    };
  }, [
    board.moves,
    currentCase.id,
    hintsUsed,
    placedCount,
    showAccusation,
    totalSuspects,
    verdictEval?.ok,
    wrongVerdicts,
  ]);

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
          className={`icon-btn hint-btn ${activeHint ? 'active' : ''}`}
          title="Умная лупа: показать следующий логический шаг"
          onClick={handleSmartHint}
        >
          ЛУПА · {hintsLeft}
        </button>
      </header>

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
          <button type="button" className="mini-btn" onClick={() => setShowBriefing(true)}>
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
            Показания
          </button>
          <button
            type="button"
            className={`mini-btn ${soundOn ? 'active' : ''}`}
            onClick={toggleSound}
            title="Фон и звуки"
          >
            {soundOn ? '♪' : '♪×'}
          </button>
          <button type="button" className="mini-btn" onClick={resetCase} title="Сбросить (R)">
            ↺
          </button>
        </div>
      </div>

      {/* M02 Smart Hint Callout Banner */}
      {activeHint && (
        <section className={`smart-hint-banner ${activeHint.kind}`} role="status">
          <div className="smart-hint-head">
            <span>{activeHint.title}</span>
            <button
              type="button"
              className="hint-close"
              onClick={() => setActiveHint(null)}
              aria-label="Закрыть подсказку"
            >
              ✕
            </button>
          </div>
          <p className="smart-hint-body">{activeHint.explanation}</p>
        </section>
      )}

      {showTuning && (
        <section className="tuning-panel">
          <div className="tuning-title">Панель настройки (Tab)</div>
          <label className="tuning-row">
            <input
              type="checkbox"
              checked={tuning.autoCrossRowCol}
              onChange={(e) => setTuning((t) => ({ ...t, autoCrossRowCol: e.target.checked }))}
            />
            Авто-вычёркивание строки и столбца
          </label>
          <label className="tuning-row">
            <input
              type="checkbox"
              checked={tuning.dragPaintX}
              onChange={(e) => setTuning((t) => ({ ...t, dragPaintX: e.target.checked }))}
            />
            Рисовать ✕ проведением
          </label>
          <label className="tuning-row">
            <input
              type="checkbox"
              checked={tuning.highlightConflicts}
              onChange={(e) => setTuning((t) => ({ ...t, highlightConflicts: e.target.checked }))}
            />
            Подсвечивать конфликт ряда/столбца
          </label>
          <div className="tuning-actions">
            <button type="button" className="mini-btn" onClick={fillSolutionDebug}>
              Расставить верно (debug)
            </button>
          </div>
        </section>
      )}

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
          highlightCells={hintHighlight}
          onCellPointerDown={handleCellPointerDown}
          onCellPointerEnter={handleCellPointerEnter}
          onBoardPointerUp={() => {
            dragModeRef.current = null;
          }}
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
              const isHinted = activeHint?.suspectId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`suspect-card ${isSelected ? 'selected' : ''} ${isPlaced ? 'placed' : ''} ${
                    isHinted ? 'hinted' : ''
                  }`}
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
            onClick={handleOpenVerdict}
          >
            ВЕРДИКТ
          </button>
        </div>
      </section>

      {/* Case Briefing Dossier */}
      {showBriefing && (
        <div className="stamp-overlay" onClick={() => setShowBriefing(false)}>
          <div className="briefing-card" onClick={(e) => e.stopPropagation()}>
            <div className="briefing-kicker">МАТЕРИАЛЫ ДЕЛА · ГРАНД-ОТЕЛЬ «МИРАЖ»</div>
            <h2 className="briefing-title">{currentCase.title}</h2>
            <p className="briefing-body">{currentCase.intro}</p>
            <div className="briefing-rules">
              <span>• По 1 человеку в каждом ряду и столбце</span>
              <span>• На кресло и диван встать можно, на стол и растение — нет</span>
              <span>• Расставь всех, нажми «ВЕРДИКТ» и сам назови убийцу</span>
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

      {/* M03 Interactive Killer Accusation Modal */}
      {showAccusation && (
        <div className="stamp-overlay" onClick={() => setShowAccusation(false)}>
          <div className="accusation-card" onClick={(e) => e.stopPropagation()}>
            <div className="briefing-kicker">ВЕРДИКТ ДЕТЕКТИВА</div>
            <h2 className="briefing-title">Кто убил Барона Виктора?</h2>
            <p className="accusation-sub">
              Вспомни свой план: убийца остался в одной комнате с Бароном наедине. Выбери виновного:
            </p>
            <div className="accusation-grid">
              {livingSuspects.map((s) => {
                const picked = selectedAccused === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`accuse-tile ${picked ? 'picked' : ''}`}
                    style={picked ? { borderColor: s.ringColor } : undefined}
                    onClick={() => {
                      setSelectedAccused(s.id);
                      playSound('select');
                    }}
                  >
                    <div className="accuse-img-wrap" style={{ background: s.accent }}>
                      <img src={s.portrait} alt={s.name} className="card-portrait" />
                      <span className="card-initial-badge" style={{ background: s.ringColor }}>
                        {s.initial}
                      </span>
                    </div>
                    <span className="accuse-name">{s.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="accusation-actions">
              <button
                type="button"
                className="mini-btn"
                onClick={() => setShowAccusation(false)}
              >
                ← Вернуться к плану
              </button>
              <button
                type="button"
                className="briefing-start-btn accuse-submit"
                disabled={!selectedAccused}
                onClick={handleSubmitAccusation}
              >
                ОБВИНИТЬ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* M03 Verdict Outcome (Stamp + Killer Confession + Stars) */}
      {verdictEval && (
        <div className="stamp-overlay" onClick={() => setVerdictEval(null)}>
          <div className="stamp-box" onClick={(e) => e.stopPropagation()}>
            <div className={`stamp-ring ${verdictEval.ok ? 'win slam' : 'retry'}`}>
              {verdictEval.ok ? 'ВИНОВЕН · ДЕЛО ЗАКРЫТО' : 'ОШИБКА ВЕРДИКТА'}
            </div>

            {verdictEval.ok && verdictEval.killerId && (
              <>
                <div className="stars-row" aria-label={`Оценка: ${verdictEval.stars} из 3 звёзд`}>
                  {[1, 2, 3].map((n) => (
                    <span key={n} className={`star ${n <= verdictEval.stars ? 'lit' : ''}`}>
                      ★
                    </span>
                  ))}
                </div>
                <div className="killer-banner">
                  <img
                    src={suspectsById[verdictEval.killerId].portrait}
                    alt={verdictEval.killerName ?? ''}
                    className="killer-avatar"
                  />
                  <div>
                    <div className="killer-reveal">{verdictEval.killerName}</div>
                    <div className="killer-room">Комната: {verdictEval.killerRoomName}</div>
                  </div>
                </div>
                {verdictEval.confession && (
                  <blockquote className="killer-confession">{verdictEval.confession}</blockquote>
                )}
                <div className="verdict-stats">
                  Ходов: <b>{board.moves}</b> · Луп: <b>{hintsUsed}</b> · Ошибок:{' '}
                  <b>{wrongVerdicts}</b>
                </div>
              </>
            )}

            {!verdictEval.ok && <p className="stamp-sub">{verdictEval.message}</p>}

            <div className="stamp-btns">
              {verdictEval.reason === 'wrong_killer' && (
                <button
                  type="button"
                  className="mini-tab active"
                  onClick={() => {
                    setVerdictEval(null);
                    setShowAccusation(true);
                  }}
                >
                  Выбрать другого подозреваемого
                </button>
              )}
              {verdictEval.ok && caseIdx + 1 < M01_CASES.length && (
                <button
                  type="button"
                  className="briefing-start-btn"
                  onClick={() => switchCase(caseIdx + 1)}
                >
                  Следующее дело ({M01_CASES[caseIdx + 1].floorplan.size}×
                  {M01_CASES[caseIdx + 1].floorplan.size}) →
                </button>
              )}
              <button type="button" className="mini-btn" onClick={() => setVerdictEval(null)}>
                {verdictEval.ok ? 'К плану' : 'Исправить план'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
