import { useEffect, useMemo, useRef, useState } from 'react';
import { playSound, soundEngine } from '../core/audio';
import type { ActiveCaseProgress, GameSettings, StoryChoiceRecord } from '../core/save';
import palette from '../data/palette.json';
import defaultGridTuning from '../data/tuning/grid.json';
import defaultVerdictTuning from '../data/tuning/verdict.json';
import type { PlatformBridge } from '../platform/bridge';
import { formatSpoilerFreeShare } from '../systems/generator/dailyGenerator';
import { getBlockedCells } from '../systems/grid/caseVerify';
import {
  computeAutoCrosses,
  createBoardState,
  findRowColConflicts,
  placeSuspectAt,
  setManualXAt,
  toggleManualXAt,
  undoBoard,
} from '../systems/grid/gridState';
import type { CaseDef, DetectiveChoiceOption, FloorEvidenceNote } from '../systems/grid/types';
import { computeSmartHint, type SmartHint } from '../systems/solver/smartHint';
import {
  evaluateAccusation,
  splitSymmetricalRows,
  type VerdictEvaluation,
} from '../systems/verdict/verdict';
import { EvidenceSvg } from '../view/EvidenceSvg';
import { FloorplanView, type SuspectView } from '../view/FloorplanView';
import { SettingsModal } from './SettingsCreditsModal';

function renderNarrativeClue(text: string, highlight = true) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      const inner = part.slice(2, -2);
      return highlight ? (
        <strong key={i} className="clue-key">
          {inner}
        </strong>
      ) : (
        <span key={i}>{inner}</span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function formatRoomPillName(raw: string): string {
  const lower = raw.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

interface CasePlayScreenProps {
  caseDef: CaseDef;
  mode: 'campaign' | 'daily';
  dailyMeta?: { dateKey: string; templateName: string };
  initialProgress?: ActiveCaseProgress | null;
  existingChoice?: StoryChoiceRecord | null;
  settings: GameSettings;
  platform: PlatformBridge;
  hasNextCampaignCase?: boolean;
  unlockedClueNote?: string | null;
  onOpenTutorial?: () => void;
  onChangeSettings: (next: GameSettings) => void;
  onProgressChange: (progress: ActiveCaseProgress | null) => void;
  onCaseSolved: (params: {
    stars: number;
    moves: number;
    elapsedSeconds: number;
    hintsUsed: number;
    wrongVerdicts: number;
  }) => void;
  onDecisionMade?: (choice: StoryChoiceRecord) => void;
  onNextCase?: () => void;
  onOpenBoard?: () => void;
  onExitToMenu: () => void;
}

export function CasePlayScreen({
  caseDef,
  mode,
  dailyMeta,
  initialProgress,
  existingChoice = null,
  settings,
  platform,
  hasNextCampaignCase = false,
  unlockedClueNote = null,
  onOpenTutorial,
  onChangeSettings,
  onProgressChange,
  onCaseSolved,
  onDecisionMade,
  onNextCase,
  onOpenBoard,
  onExitToMenu,
}: CasePlayScreenProps) {
  const resumed =
    initialProgress && initialProgress.caseId === caseDef.id ? initialProgress : null;

  const [board, setBoard] = useState(() =>
    resumed
      ? {
          placedTokens: { ...resumed.placedTokens },
          manualX: { ...resumed.manualX },
          history: [],
          moves: resumed.moves,
        }
      : createBoardState(),
  );
  const [showPause, setShowPause] = useState(false);
  const [dossierTab, setDossierTab] = useState<'story' | 'clues' | 'evidence'>('story');
  const [showBriefing, setShowBriefing] = useState(!resumed);
  const [activeSlot, setActiveSlot] = useState<'x' | string>('x');
  const [inspectedId, setInspectedId] = useState<string>(caseDef.suspects[0].id);
  const [cardOpen, setCardOpen] = useState(false);
  const [checkedClues, setCheckedClues] = useState<Record<string, boolean>>({});
  const [mutedQuick, setMutedQuick] = useState(() => soundEngine.isMuted());

  // Forensic floor evidence inspection state + interactive room legend highlight
  const [inspectedEvidence, setInspectedEvidence] = useState<Record<string, boolean>>({});
  const [openEvidenceNote, setOpenEvidenceNote] = useState<FloorEvidenceNote | null>(null);
  const [highlightedRoomId, setHighlightedRoomId] = useState<string | null>(null);
  const roomHighlightTimerRef = useRef<number | null>(null);

  const shouldHighlightClues = useMemo(() => {
    if (settings.clueHighlightMode === 'always') return true;
    if (settings.clueHighlightMode === 'off') return false;
    // Auto: highlight on intro/easy cases (#01, #02, 5x5); plain prose on harder cases (#03, #04, 7x7+)
    if (caseDef.id === 's01_c01_lobby' || caseDef.id === 's01_c02_dinner') return true;
    return caseDef.floorplan.size <= 5;
  }, [caseDef.floorplan.size, caseDef.id, settings.clueHighlightMode]);

  const pulseRoom = (roomId: string) => {
    playSound('select');
    if (roomHighlightTimerRef.current !== null) {
      window.clearTimeout(roomHighlightTimerRef.current);
    }
    setHighlightedRoomId((cur) => (cur === roomId ? null : roomId));
    roomHighlightTimerRef.current = window.setTimeout(() => {
      setHighlightedRoomId(null);
    }, 1800);
  };

  // M02 Smart Hint
  const [hintsLeft, setHintsLeft] = useState(() =>
    Math.max(0, defaultVerdictTuning.maxSmartHintsPerCase - (resumed?.hintsUsed ?? 0)),
  );
  const [hintsUsed, setHintsUsed] = useState(resumed?.hintsUsed ?? 0);
  const [wrongVerdicts, setWrongVerdicts] = useState(resumed?.wrongVerdicts ?? 0);
  const [activeHint, setActiveHint] = useState<SmartHint | null>(null);

  // M03 2-Step Verdict + Detective Decision
  const [showAccusation, setShowAccusation] = useState(false);
  const [verdictStep, setVerdictStep] = useState<'killer' | 'motive'>('killer');
  const [selectedAccused, setSelectedAccused] = useState<string | null>(null);
  const [selectedMotiveId, setSelectedMotiveId] = useState<string | null>(null);
  const [motiveError, setMotiveError] = useState<string | null>(null);
  const [verdictEval, setVerdictEval] = useState<VerdictEvaluation | null>(null);
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [chosenDecision, setChosenDecision] = useState<DetectiveChoiceOption | null>(() => {
    if (!existingChoice || !caseDef.decision) return null;
    return caseDef.decision.options.find((o) => o.id === existingChoice.optionId) ?? null;
  });
  const [shareCopied, setShareCopied] = useState(false);

  const startTimeRef = useRef<number>(Date.now());
  const solvedTimeRef = useRef<number>(0);
  const dragModeRef = useRef<null | boolean>(null);

  const blockedCells = useMemo(() => getBlockedCells(caseDef), [caseDef]);
  const suspectsById = useMemo(() => {
    const map: Record<string, SuspectView> = {};
    for (const s of caseDef.suspects) map[s.id] = s;
    return map;
  }, [caseDef]);

  const evidenceNotesByKey = useMemo(() => {
    const map: Record<string, FloorEvidenceNote> = {};
    for (const note of caseDef.evidenceNotes ?? []) {
      map[`${note.r},${note.c}`] = note;
    }
    return map;
  }, [caseDef.evidenceNotes]);

  const totalEvidenceNotes = caseDef.evidenceNotes?.length ?? 0;
  const inspectedEvidenceCount = Object.values(inspectedEvidence).filter(Boolean).length;

  const livingSuspects = useMemo(
    () => caseDef.suspects.filter((s) => !s.isVictim),
    [caseDef],
  );

  const autoX = useMemo(
    () =>
      settings.autoCrossRowCol
        ? computeAutoCrosses(caseDef.floorplan.size, board.placedTokens, blockedCells)
        : {},
    [blockedCells, board.placedTokens, caseDef.floorplan.size, settings.autoCrossRowCol],
  );

  const conflicts = useMemo(
    () => (settings.highlightConflicts ? findRowColConflicts(board.placedTokens) : {}),
    [board.placedTokens, settings.highlightConflicts],
  );

  const hintHighlight = useMemo(() => {
    if (!activeHint?.cell || !defaultVerdictTuning.highlightCellOnHint) return undefined;
    return { [`${activeHint.cell.r},${activeHint.cell.c}`]: true };
  }, [activeHint]);

  const placedCount = Object.keys(board.placedTokens).length;
  const totalSuspects = caseDef.suspects.length;
  const allPlaced = placedCount === totalSuspects;
  const inspectedSuspect = suspectsById[inspectedId] ?? caseDef.suspects[0];

  // Autosave mid-case state
  useEffect(() => {
    if (verdictEval?.ok) return;
    if (board.moves === 0 && placedCount === 0 && Object.keys(board.manualX).length === 0) return;
    onProgressChange({
      caseId: caseDef.id,
      mode,
      dailyDateKey: dailyMeta?.dateKey,
      placedTokens: board.placedTokens,
      manualX: board.manualX,
      moves: board.moves,
      hintsUsed,
      wrongVerdicts,
    });
  }, [
    board.manualX,
    board.moves,
    board.placedTokens,
    caseDef.id,
    dailyMeta?.dateKey,
    hintsUsed,
    mode,
    onProgressChange,
    placedCount,
    verdictEval?.ok,
    wrongVerdicts,
  ]);

  useEffect(() => {
    window.__GAME__ = { ready: true };
    window.__metrics = {
      completed: true,
      screen: 'play',
      caseId: caseDef.id,
      moves: board.moves,
      placedCount,
      totalSuspects,
      inspectedEvidenceCount,
      solved: Boolean(verdictEval?.ok),
    };
  }, [
    board.moves,
    caseDef.id,
    inspectedEvidenceCount,
    placedCount,
    totalSuspects,
    verdictEval?.ok,
  ]);

  const resetCase = () => {
    setBoard(createBoardState());
    setCheckedClues({});
    setActiveHint(null);
    setShowAccusation(false);
    setVerdictStep('killer');
    setSelectedAccused(null);
    setSelectedMotiveId(null);
    setMotiveError(null);
    setVerdictEval(null);
    setShowDecisionModal(false);
    onProgressChange(null);
    playSound('clear');
  };

  const handleUndo = () => {
    setBoard((prev) => undoBoard(prev));
    setActiveHint(null);
    setVerdictEval(null);
    playSound('clear');
  };

  const handleSmartHint = () => {
    const hint = computeSmartHint(caseDef, board.placedTokens);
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
    const key = `${r},${c}`;

    // First tap on an uninspected floor evidence prop opens its forensic inspection card!
    const evNote = evidenceNotesByKey[key];
    if (evNote && !inspectedEvidence[key] && !board.placedTokens[key] && button !== 2) {
      setInspectedEvidence((prev) => ({ ...prev, [key]: true }));
      setOpenEvidenceNote(evNote);
      playSound('clue_ping');
      platform.haptic('medium');
      return;
    }

    if (button === 2 || activeSlot === 'x') {
      if (board.placedTokens[key]) {
        setBoard((prev) => toggleManualXAt(prev, r, c, defaultGridTuning.maxUndoSteps));
        playSound('clear');
        platform.haptic('light');
        return;
      }
      const nextVal = !board.manualX[key];
      if (settings.dragPaintX) dragModeRef.current = nextVal;
      setBoard((prev) => setManualXAt(prev, r, c, nextVal, defaultGridTuning.maxUndoSteps));
      playSound(nextVal ? 'mark_x' : 'clear');
      platform.haptic('light');
      return;
    }

    const wasHere = board.placedTokens[key] === activeSlot;
    setBoard((prev) => placeSuspectAt(prev, r, c, activeSlot, defaultGridTuning.maxUndoSteps));
    playSound(wasHere ? 'clear' : 'place_token');
    platform.haptic(wasHere ? 'light' : 'medium');
  };

  const handleCellPointerEnter = (r: number, c: number) => {
    if (!settings.dragPaintX) return;
    const key = `${r},${c}`;
    if (dragModeRef.current === null) {
      if (activeSlot !== 'x') return;
      dragModeRef.current = !board.manualX[key];
    }
    const dragVal = dragModeRef.current;
    if (board.placedTokens[key]) return;
    if (Boolean(board.manualX[key]) === dragVal) return;
    setBoard((prev) => {
      if (prev.placedTokens[key] || Boolean(prev.manualX[key]) === dragVal) return prev;
      return setManualXAt(prev, r, c, dragVal, defaultGridTuning.maxUndoSteps);
    });
    playSound(dragVal ? 'mark_x' : 'clear');
    platform.haptic('light');
  };

  const handleOpenVerdict = () => {
    playSound('select');
    if (!allPlaced) {
      setVerdictEval(evaluateAccusation(caseDef, board.placedTokens, '', hintsUsed, wrongVerdicts));
      return;
    }
    setVerdictEval(null);
    setSelectedAccused(null);
    setSelectedMotiveId(null);
    setMotiveError(null);
    setVerdictStep('killer');
    setShowAccusation(true);
  };

  const handleProceedFromKiller = () => {
    if (!selectedAccused) return;
    if (caseDef.motiveQuestion && verdictStep === 'killer') {
      setVerdictStep('motive');
      setMotiveError(null);
      playSound('select');
      return;
    }
    handleSubmitFinalVerdict();
  };

  const handleSubmitFinalVerdict = () => {
    if (!selectedAccused) return;
    const result = evaluateAccusation(
      caseDef,
      board.placedTokens,
      selectedAccused,
      hintsUsed,
      wrongVerdicts,
    );

    if (!result.ok) {
      playSound('mark_x');
      platform.haptic('medium');
      setWrongVerdicts((w) => w + 1);
      setShowAccusation(false);
      setVerdictEval(result);
      return;
    }

    // Step 2 check: motive/evidence reconstruction
    if (caseDef.motiveQuestion) {
      const pickedOpt = caseDef.motiveQuestion.options.find((o) => o.id === selectedMotiveId);
      if (!pickedOpt || !pickedOpt.correct) {
        playSound('mark_x');
        platform.haptic('medium');
        setWrongVerdicts((w) => w + 1);
        setMotiveError(
          pickedOpt?.wrongFeedback ??
            'Выбери главную улику или мотив, который доказывает вину этого гостя.',
        );
        return;
      }
    }

    playSound('verdict');
    platform.haptic('heavy');
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    solvedTimeRef.current = elapsedSeconds;
    onCaseSolved({
      stars: result.stars,
      moves: board.moves,
      elapsedSeconds,
      hintsUsed,
      wrongVerdicts,
    });
    setShowAccusation(false);
    setVerdictEval(result);
  };

  const handlePickDecision = (opt: DetectiveChoiceOption) => {
    setChosenDecision(opt);
    playSound('clue_ping');
    platform.haptic('medium');
    onDecisionMade?.({
      caseId: caseDef.id,
      optionId: opt.id,
      title: opt.title,
      tag: opt.tag,
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (openEvidenceNote || showAccusation || showBriefing || activeHint || cardOpen) {
          setOpenEvidenceNote(null);
          setShowAccusation(false);
          setShowBriefing(false);
          setActiveHint(null);
          setCardOpen(false);
        } else {
          setShowPause((v) => !v);
        }
      } else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setBoard((prev) => undoBoard(prev));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeHint, cardOpen, openEvidenceNote, showAccusation, showBriefing]);

  const toggleQuickSound = () => {
    const nextMuted = !mutedQuick;
    setMutedQuick(nextMuted);
    soundEngine.setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.startAmbience();
      playSound('select');
    }
  };

  const dailyShareText =
    mode === 'daily' && dailyMeta && verdictEval?.ok
      ? formatSpoilerFreeShare({
          dateKey: dailyMeta.dateKey,
          templateName: dailyMeta.templateName,
          gridSize: caseDef.floorplan.size,
          stars: verdictEval.stars,
          elapsedSeconds: solvedTimeRef.current,
          hintsUsed,
          wrongVerdicts,
        })
      : null;

  return (
    <main className="lookdev-shell">
      <div className="deco-corners" aria-hidden="true" />

      <header className="deco-header">
        <button
          type="button"
          className={`icon-btn ${showPause ? 'active' : ''}`}
          title="Пауза и настройки (Esc)"
          onClick={() => {
            playSound('select');
            setShowPause(true);
          }}
        >
          ☰
        </button>

        <div className="header-center">
          <h1 className="brand-title">MURDOKU</h1>
          <p className="brand-sub">{caseDef.title}</p>
        </div>

        <button
          type="button"
          className={`icon-btn ${!mutedQuick ? 'active' : ''}`}
          title="Звук"
          onClick={toggleQuickSound}
          aria-label="Звук"
        >
          {mutedQuick ? '♪ ✕' : '♪'}
        </button>
      </header>

      {/* Compact color-coded Room Legend (tap a room pill to glow it on the map) */}
      <div className="room-legend-bar" aria-label="Комнаты на плане">
        {Object.values(caseDef.floorplan.rooms).map((room) => {
          const swatch = palette.rooms[room.theme].fill;
          const active = highlightedRoomId === room.id;
          return (
            <button
              key={room.id}
              type="button"
              className={`room-pill ${active ? 'active' : ''}`}
              onClick={() => pulseRoom(room.id)}
            >
              <span className="room-swatch" style={{ background: swatch }} />
              <span>{formatRoomPillName(room.name)}</span>
            </button>
          );
        })}
      </div>

      <section className="floorplan-stage">
        {activeHint && (
          <aside className={`side-hint-toast ${activeHint.kind}`} role="status">
            <div className="smart-hint-head">
              <span className="hint-badge-title">
                <svg
                  viewBox="0 0 24 24"
                  width="15"
                  height="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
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
          spec={caseDef.floorplan}
          suspects={suspectsById}
          xMarks={board.manualX}
          autoX={autoX}
          autoCrossOpacity={defaultGridTuning.autoCrossOpacity}
          placedTokens={board.placedTokens}
          conflictCells={conflicts}
          activeTool={activeSlot === 'x' ? 'x' : 'place'}
          showTargetDots={defaultGridTuning.showTargetDots}
          highlightCells={hintHighlight}
          highlightRoomId={highlightedRoomId}
          inspectedEvidenceKeys={totalEvidenceNotes > 0 ? inspectedEvidence : undefined}
          onCellPointerDown={handleCellPointerDown}
          onCellPointerEnter={handleCellPointerEnter}
          onBoardPointerUp={() => {
            dragModeRef.current = null;
          }}
        />
      </section>

      <section className="interrogation-dock" aria-live="polite">
        {(() => {
          type DockItem =
            | { kind: 'x'; key: string }
            | { kind: 'suspect'; key: string; suspect: (typeof caseDef.suspects)[number] };
          const allItems: DockItem[] = [
            { kind: 'x', key: 'x-tool' },
            ...caseDef.suspects.map((suspect) => ({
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
              {caseDef.suspects.find((x) => x.id === inspectedSuspect.id)?.isVictim && (
                <span className="victim-tag">ЖЕРТВА</span>
              )}
            </div>
            <div className="witness-body">
              <div className="witness-head">
                <span className="witness-name">{inspectedSuspect.name}</span>
              </div>
              <p className={`witness-quote ${checkedClues[inspectedSuspect.id] ? 'done' : ''}`}>
                {renderNarrativeClue(inspectedSuspect.clue, shouldHighlightClues)}
              </p>
            </div>
          </div>
        ) : (
          <p className="dock-whisper">
            {totalEvidenceNotes > 0 && inspectedEvidenceCount < totalEvidenceNotes
              ? `Осмотрено улик: ${inspectedEvidenceCount}/${totalEvidenceNotes} · ищи предметы на полу · На плане ${placedCount}/${totalSuspects}`
              : activeSlot === 'x'
                ? `Режим ✕ · проведи пальцем по пустым клеткам (${placedCount}/${totalSuspects})`
                : `Выбери жетон персонажа для допроса (${placedCount}/${totalSuspects})`}
          </p>
        )}
      </section>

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
            title="Досье дела, улики и показания"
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
            title="Отменить последний ход"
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
            title="Начать дело заново"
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

      {/* Forensic Floor Evidence Inspection Modal */}
      {openEvidenceNote && (
        <div className="stamp-overlay" onClick={() => setOpenEvidenceNote(null)}>
          <div className="briefing-card forensic-card" onClick={(e) => e.stopPropagation()}>
            <div className="briefing-kicker">ОСМОТР УЛИКИ НА МЕСТЕ ПРЕСТУПЛЕНИЯ</div>
            <div className="forensic-icon-wrap">
              <svg viewBox="0 0 100 100" width="76" height="76">
                <EvidenceSvg kind={openEvidenceNote.kind} x={0} y={0} />
              </svg>
            </div>
            <h2 className="briefing-title">{openEvidenceNote.title}</h2>
            <p className="forensic-note">{renderNarrativeClue(openEvidenceNote.inspectionNote)}</p>
            <button
              type="button"
              className="briefing-start-btn"
              onClick={() => {
                setOpenEvidenceNote(null);
                playSound('select');
              }}
            >
              Записать в блокнот дела ✓
            </button>
          </div>
        </div>
      )}

      {/* Case Dossier Modal (Story + Evidence Notes + All Testimonies) */}
      {showBriefing && (
        <div className="stamp-overlay" onClick={() => setShowBriefing(false)}>
          <div className="briefing-card" onClick={(e) => e.stopPropagation()}>
            <div className="briefing-kicker">
              {mode === 'daily' ? 'ДЕЛО ДНЯ · ЕДИНЫЙ СИД' : 'МАТЕРИАЛЫ ДЕЛА · ГРАНД-ОТЕЛЬ «МИРАЖ»'}
            </div>
            <h2 className="briefing-title">{caseDef.title}</h2>

            <div className={`dossier-tabs ${totalEvidenceNotes > 0 ? 'three' : ''}`}>
              <button
                type="button"
                className={`dossier-tab ${dossierTab === 'story' ? 'active' : ''}`}
                onClick={() => setDossierTab('story')}
              >
                Сюжет
              </button>
              {totalEvidenceNotes > 0 && (
                <button
                  type="button"
                  className={`dossier-tab ${dossierTab === 'evidence' ? 'active' : ''}`}
                  onClick={() => setDossierTab('evidence')}
                >
                  Улики ({inspectedEvidenceCount}/{totalEvidenceNotes})
                </button>
              )}
              <button
                type="button"
                className={`dossier-tab ${dossierTab === 'clues' ? 'active' : ''}`}
                onClick={() => setDossierTab('clues')}
              >
                Показания ({placedCount}/{totalSuspects})
              </button>
            </div>

            {dossierTab === 'story' && <p className="briefing-body">{caseDef.intro}</p>}

            {dossierTab === 'evidence' && (
              <div className="dossier-clues-list">
                {(caseDef.evidenceNotes ?? []).map((note) => {
                  const key = `${note.r},${note.c}`;
                  const seen = Boolean(inspectedEvidence[key]);
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`forensic-dossier-item ${seen ? 'seen' : ''}`}
                      onClick={() => {
                        if (!seen) {
                          setShowBriefing(false);
                          playSound('select');
                          return;
                        }
                        setShowBriefing(false);
                        setOpenEvidenceNote(note);
                        playSound('clue_ping');
                      }}
                    >
                      {seen ? (
                        <svg viewBox="0 0 100 100" width="42" height="42">
                          <EvidenceSvg kind={note.kind} x={0} y={0} ring={false} />
                        </svg>
                      ) : (
                        <span
                          style={{
                            width: 42,
                            height: 42,
                            borderRadius: '50%',
                            border: '1.5px dashed rgba(201,164,98,0.55)',
                            display: 'grid',
                            placeItems: 'center',
                            color: '#e2c382',
                            fontWeight: 800,
                            fontSize: 16,
                            flexShrink: 0,
                          }}
                        >
                          ?
                        </span>
                      )}
                      <div className="forensic-dossier-text">
                        <b>{seen ? note.title : 'Ненайденная улика'}</b>
                        <span>
                          {seen
                            ? renderNarrativeClue(note.inspectionNote)
                            : 'Найди предмет на полу плана и нажми на него, чтобы осмотреть'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {dossierTab === 'clues' && (
              <div className="dossier-clues-list">
                {caseDef.suspects.map((s) => {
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
                        {renderNarrativeClue(s.clue, shouldHighlightClues)}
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
                soundEngine.startAmbience();
                setShowBriefing(false);
                playSound('select');
              }}
            >
              {board.moves > 0 ? 'Вернуться к плану' : 'Начать расследование →'}
            </button>
          </div>
        </div>
      )}

      {/* 2-Step Story Verdict Modal (Step 1: Killer -> Step 2: Key Evidence / Motive) */}
      {showAccusation && (
        <div className="stamp-overlay" onClick={() => setShowAccusation(false)}>
          <div className="accusation-card" onClick={(e) => e.stopPropagation()}>
            {verdictStep === 'killer' ? (
              <>
                <div className="briefing-kicker">
                  {caseDef.motiveQuestion ? 'ВЕРДИКТ · ШАГ 1 ИЗ 2' : 'ВЕРДИКТ ДЕТЕКТИВА'}
                </div>
                <h2 className="briefing-title">Кто убийца?</h2>
                <p className="accusation-sub">
                  Вспомни свой план: виновник остался в одной комнате с жертвой наедине. Выбери его:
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
                              <span
                                className="card-initial-badge"
                                style={{ background: s.ringColor }}
                              >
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
                    ← К плану
                  </button>
                  <button
                    type="button"
                    className="briefing-start-btn accuse-submit"
                    disabled={!selectedAccused}
                    onClick={handleProceedFromKiller}
                  >
                    {caseDef.motiveQuestion ? 'ДАЛЕЕ: УЛИКА И МОТИВ →' : 'ОБВИНИТЬ'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="briefing-kicker">ВЕРДИКТ · ШАГ 2 ИЗ 2</div>
                <h2 className="briefing-title">Докажи обвинение</h2>
                <p className="accusation-sub">{caseDef.motiveQuestion?.prompt}</p>
                {caseDef.evidenceNotes && caseDef.evidenceNotes.length > 0 && (
                  <div className="verdict-clues-reminder">
                    <div className="reminder-kicker">УЛИКИ С МЕСТА ПРЕСТУПЛЕНИЯ:</div>
                    {caseDef.evidenceNotes.map((note) => {
                      const k = `${note.r},${note.c}`;
                      return (
                        <div key={k} className="reminder-line">
                          <b>{note.title}:</b> {renderNarrativeClue(note.inspectionNote, true)}
                        </div>
                      );
                    })}
                  </div>
                )}
                <div className="motive-options">
                  {caseDef.motiveQuestion?.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`motive-opt-btn ${selectedMotiveId === opt.id ? 'picked' : ''}`}
                      onClick={() => {
                        setSelectedMotiveId(opt.id);
                        setMotiveError(null);
                        playSound('select');
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {motiveError && <div className="motive-error-box">{motiveError}</div>}
                <div className="accusation-actions">
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => setVerdictStep('killer')}
                  >
                    ← Назад
                  </button>
                  <button
                    type="button"
                    className="briefing-start-btn accuse-submit"
                    disabled={!selectedMotiveId}
                    onClick={handleSubmitFinalVerdict}
                  >
                    ВЫНЕСТИ ВЕРДИКТ
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Verdict Outcome */}
      {verdictEval && !showDecisionModal && (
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
                {unlockedClueNote && (
                  <div className="unlock-reward-pill">
                    На Доске улик открыто: {unlockedClueNote}
                  </div>
                )}
                <div className="verdict-stats">
                  Ходов: <b>{board.moves}</b> · Луп: <b>{hintsUsed}</b> · Ошибок:{' '}
                  <b>{wrongVerdicts}</b>
                </div>
              </>
            )}

            {!verdictEval.ok && <p className="stamp-sub">{verdictEval.message}</p>}

            <div className="stamp-btns wrap">
              {verdictEval.reason === 'wrong_killer' && (
                <button
                  type="button"
                  className="mini-tab active"
                  onClick={() => {
                    setVerdictEval(null);
                    setVerdictStep('killer');
                    setShowAccusation(true);
                  }}
                >
                  Выбрать другого подозреваемого
                </button>
              )}

              {verdictEval.ok && caseDef.decision && !chosenDecision && (
                <button
                  type="button"
                  className="briefing-start-btn"
                  onClick={() => {
                    setShowDecisionModal(true);
                    playSound('clue_ping');
                  }}
                >
                  Принять решение детектива →
                </button>
              )}

              {verdictEval.ok && (!caseDef.decision || chosenDecision) && (
                <>
                  {dailyShareText && (
                    <button
                      type="button"
                      className="briefing-start-btn"
                      onClick={async () => {
                        await platform.shareText(dailyShareText);
                        setShareCopied(true);
                        playSound('clue_ping');
                      }}
                    >
                      {shareCopied ? 'Результат скопирован ✓' : 'Поделиться без спойлеров'}
                    </button>
                  )}

                  {hasNextCampaignCase && onNextCase && (
                    <button
                      type="button"
                      className="briefing-start-btn"
                      onClick={() => {
                        playSound('select');
                        onNextCase();
                      }}
                    >
                      Следующее дело →
                    </button>
                  )}

                  {!hasNextCampaignCase && mode === 'campaign' && onOpenBoard && (
                    <button
                      type="button"
                      className="briefing-start-btn"
                      onClick={() => {
                        playSound('clue_ping');
                        onOpenBoard();
                      }}
                    >
                      На Доску улик →
                    </button>
                  )}
                </>
              )}

              <button
                type="button"
                className="mini-btn"
                onClick={() => (verdictEval.ok ? onExitToMenu() : setVerdictEval(null))}
              >
                {verdictEval.ok ? 'В меню' : 'Исправить план'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post-Verdict Detective Decision Modal */}
      {showDecisionModal && caseDef.decision && (
        <div className="stamp-overlay">
          <div className="briefing-card decision-modal">
            <div className="briefing-kicker">{caseDef.decision.kicker}</div>
            <h2 className="briefing-title">Решение Блэквелла</h2>
            <p className="briefing-body">{caseDef.decision.prompt}</p>

            {!chosenDecision ? (
              <div className="decision-choices">
                {caseDef.decision.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`decision-choice-btn ${opt.tag}`}
                    onClick={() => handlePickDecision(opt)}
                  >
                    <span className="decision-tag">
                      {opt.tag === 'order' ? 'ПО ЗАКОНУ' : 'ХИТРОСТЬ СЫЩИКА'}
                    </span>
                    <b>{opt.title}</b>
                    <small>{opt.subtitle}</small>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className="decision-outcome">
                  <div className="decision-tag">
                    {chosenDecision.tag === 'order' ? 'ВЫБРАНО: ПО ЗАКОНУ' : 'ВЫБРАНО: ХИТРОСТЬ'}
                  </div>
                  <p>{chosenDecision.effectText}</p>
                </div>
                <div className="stamp-btns wrap">
                  {hasNextCampaignCase && onNextCase ? (
                    <button
                      type="button"
                      className="briefing-start-btn"
                      onClick={() => {
                        playSound('select');
                        onNextCase();
                      }}
                    >
                      К следующему делу →
                    </button>
                  ) : (
                    onOpenBoard && (
                      <button
                        type="button"
                        className="briefing-start-btn"
                        onClick={() => {
                          playSound('clue_ping');
                          onOpenBoard();
                        }}
                      >
                        На Доску улик →
                      </button>
                    )
                  )}
                  <button type="button" className="mini-btn" onClick={onExitToMenu}>
                    В меню
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {showPause && (
        <SettingsModal
          settings={settings}
          isInGame
          onChange={onChangeSettings}
          onClose={() => setShowPause(false)}
          onOpenTutorial={onOpenTutorial}
          onRestartCase={resetCase}
          onExitToMenu={onExitToMenu}
        />
      )}
    </main>
  );
}
