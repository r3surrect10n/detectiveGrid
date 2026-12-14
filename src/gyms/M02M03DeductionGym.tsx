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
import type { CaseDef, GridTuning } from '../systems/grid/types';
import { computeSmartHint, type SmartHint } from '../systems/solver/smartHint';
import {
  evaluateAccusation,
  splitSymmetricalRows,
  type VerdictEvaluation,
} from '../systems/verdict/verdict';
import { FloorplanView, type SuspectView } from '../view/FloorplanView';

function renderNarrativeClue(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="clue-key">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

interface M02M03DeductionGymProps {
  platform: PlatformBridge;
  initialCaseIdx?: number;
  initialState?: string | null;
  externalCase?: CaseDef;
  onSolved?: (result: VerdictEvaluation, hintsUsed: number, wrongVerdicts: number) => void;
  onBack?: () => void;
  onSwitchGym?: (gym: 'M02' | 'M04' | 'M07') => void;
}

export function M02M03DeductionGym({
  platform,
  initialCaseIdx = 0,
  initialState = null,
  externalCase,
  onSolved,
  onBack,
  onSwitchGym,
}: M02M03DeductionGymProps) {
  const [caseIdx, setCaseIdx] = useState(initialCaseIdx);
  const currentCase = externalCase ?? M01_CASES[caseIdx];

  const [tuning, setTuning] = useState<GridTuning>({ ...defaultGridTuning });
  const [showTuning, setShowTuning] = useState(false);
  const [dossierTab, setDossierTab] = useState<'story' | 'clues'>('story');
  const [showBriefing, setShowBriefing] = useState(initialState === null);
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

  const startOpen = initialState === 'play' || initialState === 'hint';
  const [activeSlot, setActiveSlot] = useState<'x' | string>(
    startOpen ? currentCase.suspects[0].id : 'x',
  );
  const [inspectedId, setInspectedId] = useState<string>(currentCase.suspects[0].id);
  const [cardOpen, setCardOpen] = useState<boolean>(startOpen);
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
    setActiveSlot('x');
    setInspectedId(next.suspects[0].id);
    setCardOpen(false);
    setCheckedClues({});
    setActiveHint(null);
    setHintsLeft(defaultVerdictTuning.maxSmartHintsPerCase);
    setHintsUsed(0);
    setWrongVerdicts(0);
    setShowAccusation(false);
    setSelectedAccused(null);
    setVerdictEval(null);
    setDossierTab('story');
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
      setCardOpen(true);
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
    if (!tuning.dragPaintX) return;
    const key = `${r},${c}`;
    if (dragModeRef.current === null) {
      if (activeSlot !== 'x') return;
      dragModeRef.current = !board.manualX[key];
    }
    const mode = dragModeRef.current;
    if (board.placedTokens[key]) return;
    if (Boolean(board.manualX[key]) === mode) return;
    setBoard((prev) => {
      if (prev.placedTokens[key] || Boolean(prev.manualX[key]) === mode) return prev;
      return setManualXAt(prev, r, c, mode, tuning.maxUndoSteps);
    });
    playSound(mode ? 'mark_x' : 'clear');
    platform.haptic('light');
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
    } else {
      onSolved?.(result, hintsUsed, wrongVerdicts);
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
      } else if (e.code === 'Escape') {
        setCardOpen(false);
        setShowBriefing(false);
        setShowAccusation(false);
        setActiveHint(null);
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
        {onBack ? (
          <button
            type="button"
            className="icon-btn"
            title="Назад к Daily"
            onClick={() => {
              playSound('clear');
              onBack();
            }}
          >
            ← Назад
          </button>
        ) : (
          <button
            type="button"
            className={`icon-btn ${showTuning ? 'active' : ''}`}
            title="Настройки гима (Tab)"
            onClick={() => setShowTuning((v) => !v)}
          >
            ⚙
          </button>
        )}

        <div className="header-center">
          <h1 className="brand-title">MURDOKU</h1>
          <p className="brand-sub">{currentCase.title}</p>
        </div>

        <button
          type="button"
          className={`icon-btn ${soundOn ? 'active' : ''}`}
          title="Фон и звуки"
          onClick={toggleSound}
          aria-label="Звук"
        >
          {soundOn ? '♪ ✓' : '♪'}
        </button>
      </header>

      {showTuning && (
        <section className="tuning-panel">
          <div className="tuning-title">Настройки и тестовые сцены (Tab)</div>
          {!externalCase && (
            <div className="tuning-cases">
              {M01_CASES.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  className={`mini-tab ${idx === caseIdx ? 'active' : ''}`}
                  onClick={() => {
                    switchCase(idx);
                    setShowTuning(false);
                  }}
                >
                  Дело #{idx + 1} ({c.floorplan.size}×{c.floorplan.size})
                </button>
              ))}
              {onSwitchGym && (
                <>
                  <button
                    type="button"
                    className="mini-tab"
                    onClick={() => onSwitchGym('M04')}
                  >
                    M04: Комикс и Доска
                  </button>
                  <button
                    type="button"
                    className="mini-tab"
                    onClick={() => onSwitchGym('M07')}
                  >
                    M07: Daily и Генератор
                  </button>
                </>
              )}
            </div>
          )}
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

      <section className="floorplan-stage">
        {/* M02 Side Slide-In Smart Hint Toast (anchored to top-right of board, never pushes layout) */}
        {activeHint && (
          <aside className={`side-hint-toast ${activeHint.kind}`} role="status">
            <div className="smart-hint-head">
              <span className="hint-badge-title">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <line x1="15.5" y1="15.5" x2="21" y2="21" strokeLinecap="round" />
                </svg>
                {activeHint.title}
              </span>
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
          </aside>
        )}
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

      {/* Unified Dock: Multi-row big medallions when closed; 1-row scrollable strip + Cream Card when open */}
      <section className="interrogation-dock" aria-live="polite">
        {(() => {
          type DockItem =
            | { kind: 'x'; key: string }
            | { kind: 'suspect'; key: string; suspect: (typeof currentCase.suspects)[number] };
          const allItems: DockItem[] = [
            { kind: 'x', key: 'x-tool' },
            ...currentCase.suspects.map((suspect) => ({
              kind: 'suspect' as const,
              key: suspect.id,
              suspect,
            })),
          ];

          const renderItem = (item: DockItem) => {
            if (item.kind === 'x') {
              return (
                <button
                  key={item.key}
                  type="button"
                  className={`medallion-btn x-medallion ${
                    activeSlot === 'x' && !cardOpen ? 'selected' : ''
                  } ${cardOpen ? 'receded' : ''}`}
                  onClick={() => {
                    setActiveSlot('x');
                    setCardOpen(false);
                    playSound('select');
                  }}
                  title="Режим ✕ — вычеркнуть клетку"
                  aria-label="Исключить клетку"
                >
                  ✕
                </button>
              );
            }
            const s = item.suspect;
            const isFocused = cardOpen && inspectedId === s.id;
            const isSelected = activeSlot === s.id;
            const isReceded = cardOpen && !isFocused;
            const isPlaced = Object.values(board.placedTokens).includes(s.id);
            const isHinted = activeHint?.suspectId === s.id;
            return (
              <button
                key={item.key}
                type="button"
                className={`medallion-btn ${isFocused ? 'focused' : ''} ${
                  isSelected && !cardOpen ? 'selected' : ''
                } ${isReceded ? 'receded' : ''} ${isPlaced ? 'placed' : ''} ${
                  isHinted ? 'hinted' : ''
                }`}
                style={{ borderColor: s.ringColor, background: s.accent }}
                onClick={() => {
                  if (isFocused) {
                    setCardOpen(false);
                    playSound('clear');
                  } else {
                    setActiveSlot(s.id);
                    setInspectedId(s.id);
                    setCardOpen(true);
                    playSound('select');
                  }
                }}
                title={s.name}
              >
                <span className="medallion-face-clip">
                  <img src={s.portrait} alt={s.name} className="medallion-img" />
                </span>
                <span className="medallion-letter" style={{ background: s.ringColor }}>
                  {s.initial}
                </span>
                {isPlaced && <span className="medallion-done">✓</span>}
              </button>
            );
          };

          if (cardOpen) {
            return (
              <div className="medallion-row has-focus" data-count={allItems.length}>
                {allItems.map(renderItem)}
              </div>
            );
          }

          const rows = splitSymmetricalRows(allItems);
          return (
            <div className="medallion-grid-box" data-count={allItems.length}>
              {rows.map((row, rIdx) => (
                <div key={rIdx} className="medallion-grid-row">
                  {row.map(renderItem)}
                </div>
              ))}
            </div>
          );
        })()}

        {cardOpen ? (
          <div className="witness-spotlight unfurl" key={inspectedSuspect.id}>
            <button
              type="button"
              className="witness-corner-close"
              onClick={() => {
                setCardOpen(false);
                playSound('clear');
              }}
              title="Закрыть показание"
              aria-label="Закрыть показание"
            >
              ✕
            </button>
            <div className="witness-portrait-box" style={{ background: inspectedSuspect.accent }}>
              <img
                src={inspectedSuspect.portrait}
                alt={inspectedSuspect.name}
                className="card-portrait"
              />
              <span
                className="card-initial-badge"
                style={{ background: inspectedSuspect.ringColor }}
              >
                {inspectedSuspect.initial}
              </span>
              {currentCase.suspects.find((x) => x.id === inspectedSuspect.id)?.isVictim && (
                <span className="victim-tag">ЖЕРТВА</span>
              )}
            </div>
            <div className="witness-body">
              <div className="witness-head">
                <span className="witness-name">{inspectedSuspect.name}</span>
              </div>
              <p className={`witness-quote ${checkedClues[inspectedSuspect.id] ? 'done' : ''}`}>
                {renderNarrativeClue(inspectedSuspect.clue)}
              </p>
            </div>
          </div>
        ) : (
          <p className="dock-whisper">
            {activeSlot === 'x'
              ? `Режим ✕ · отмечай пустые клетки (${placedCount}/${totalSuspects})`
              : `Выбери жетон персонажа для допроса (${placedCount}/${totalSuspects})`}
          </p>
        )}
      </section>

      {/* Symmetrical 5-Button Bottom Action Bar: Dossier · Hint · VERDICT · Undo · Restart */}
      <div className="verdict-bar-5">
        <div className="bar-slot">
          <button
            type="button"
            className={`brass-round-btn ${showBriefing ? 'active' : ''}`}
            onClick={() => {
              setDossierTab('story');
              setShowBriefing(true);
              playSound('select');
            }}
            title="Досье дела и все показания"
            aria-label="Досье"
          >
            <svg
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 4h10l4 4v12H5z" />
              <path d="M15 4v4h4" />
              <line x1="8.5" y1="12" x2="15.5" y2="12" />
              <line x1="8.5" y1="15.5" x2="13.5" y2="15.5" />
            </svg>
          </button>
          <span className="bar-caption">Досье</span>
        </div>

        <div className="bar-slot">
          <button
            type="button"
            className={`brass-round-btn ${activeHint ? 'active' : ''}`}
            onClick={handleSmartHint}
            title="Умная лупа — следующий логический шаг"
            aria-label={`Умная лупа, осталось ${hintsLeft}`}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <line x1="15.5" y1="15.5" x2="21" y2="21" strokeLinecap="round" />
            </svg>
            <span className="round-count-badge">{hintsLeft}</span>
          </button>
          <span className="bar-caption">Лупа</span>
        </div>

        <button
          type="button"
          className={`seal-btn ${allPlaced ? 'ready' : ''}`}
          onClick={handleOpenVerdict}
        >
          ВЕРДИКТ
        </button>

        <div className="bar-slot">
          <button
            type="button"
            className="brass-round-btn"
            disabled={board.history.length === 0}
            onClick={handleUndo}
            title="Отменить последний ход (Ctrl+Z)"
            aria-label="Назад"
          >
            <svg
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
            </svg>
          </button>
          <span className="bar-caption">Назад</span>
        </div>

        <div className="bar-slot">
          <button
            type="button"
            className="brass-round-btn"
            onClick={resetCase}
            title="Начать дело заново (R)"
            aria-label="Рестарт"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
          <span className="bar-caption">Рестарт</span>
        </div>
      </div>

      {/* Case Dossier Modal (Briefing Story + All Testimonies Checklist) */}
      {showBriefing && (
        <div className="stamp-overlay" onClick={() => setShowBriefing(false)}>
          <div className="briefing-card" onClick={(e) => e.stopPropagation()}>
            <div className="briefing-kicker">МАТЕРИАЛЫ ДЕЛА · ГРАНД-ОТЕЛЬ «МИРАЖ»</div>
            <h2 className="briefing-title">{currentCase.title}</h2>

            <div className="dossier-tabs">
              <button
                type="button"
                className={`dossier-tab ${dossierTab === 'story' ? 'active' : ''}`}
                onClick={() => setDossierTab('story')}
              >
                Сюжет дела
              </button>
              <button
                type="button"
                className={`dossier-tab ${dossierTab === 'clues' ? 'active' : ''}`}
                onClick={() => setDossierTab('clues')}
              >
                Все показания ({placedCount}/{totalSuspects})
              </button>
            </div>

            {dossierTab === 'story' ? (
              <>
                <p className="briefing-body">{currentCase.intro}</p>
                <div className="briefing-rules">
                  <span>• По 1 человеку в каждом ряду и столбце</span>
                  <span>• На кресло и диван встать можно, на стол и растение — нет</span>
                  <span>• Расставь всех, нажми «ВЕРДИКТ» и сам назови убийцу</span>
                </div>
              </>
            ) : (
              <div className="dossier-clues-list">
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
                          setCardOpen(true);
                          setShowBriefing(false);
                        }}
                      >
                        <b style={{ color: s.ringColor }}>
                          [{s.initial}] {s.name}
                          {s.isVictim ? ' (ЖЕРТВА)' : ''}:
                        </b>{' '}
                        {renderNarrativeClue(s.clue)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              className="briefing-start-btn"
              onClick={() => {
                setShowBriefing(false);
                playSound('select');
              }}
            >
              {board.moves > 0 ? 'Вернуться к плану' : 'Начать расследование →'}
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
            <div className="accusation-rows">
              {splitSymmetricalRows(livingSuspects).map((row, rowIdx) => (
                <div key={rowIdx} className="accusation-row">
                  {row.map((s) => {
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
              ))}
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
