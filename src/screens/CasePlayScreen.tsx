import { useEffect, useMemo, useRef, useState } from 'react';
import { playSound, soundEngine } from '../core/audio';
import type { ActiveCaseProgress, GameSettings } from '../core/save';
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
import type { CaseDef, EverydayDifficulty, FloorEvidenceNote } from '../systems/grid/types';
import { investigationState } from '../systems/story/investigation';
import { computeSmartHint, type SmartHint } from '../systems/solver/smartHint';
import {
  evaluateAccusation,
  splitSymmetricalRows,
  type VerdictEvaluation,
} from '../systems/verdict/verdict';
import { EvidenceSvg } from '../view/EvidenceSvg';
import { FloorplanView, type SuspectView } from '../view/FloorplanView';
import { CaseDossierModal } from './CaseDossierModal';
import { CaseAccusationModal, CaseVerdictOutcomeModal } from './CaseVerdictModal';
import { renderNarrativeClue } from './clueText';
import { SettingsModal } from './SettingsCreditsModal';

function formatRoomPillName(raw: string): string {
  // Preserve mixed-case proper nouns like "Кабинет Кромвеля"; only normalize ALL CAPS strings like "ГОСТИНАЯ"
  if (raw === raw.toUpperCase()) {
    const lower = raw.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }
  return raw;
}

function formatElapsedClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function defaultEvidenceLabel(kind: string): string {
  switch (kind) {
    case 'champagne':
      return 'Бокал';
    case 'monocle':
      return 'Монокль';
    case 'key':
      return 'Ключ';
    case 'rose':
      return 'Роза';
    case 'opera_glasses':
      return 'Бинокль';
    case 'latte':
      return 'Латте';
    case 'glasses':
      return 'Очки';
    case 'letter':
      return 'Письмо';
    case 'necklace':
      return 'Ожерелье';
    case 'ticket':
      return 'Билет';
    case 'vial':
      return 'Флакон';
    case 'pocket_watch':
      return 'Часы';
    case 'glove':
      return 'Перчатка';
    case 'notebook':
      return 'Тетрадь';
    case 'dagger':
      return 'Нож';
    case 'badge':
      return 'Жетон';
    case 'mask':
      return 'Маска';
    case 'sheet_music':
      return 'Партитура';
    case 'compass':
      return 'Компас';
    case 'signet_ring':
      return 'Перстень';
    default:
      return 'Улика';
  }
}

interface CasePlayScreenProps {
  caseDef: CaseDef;
  mode: 'campaign' | 'daily' | 'ordinary';
  dailyMeta?: { dateKey: string; templateName: string };
  ordinaryMeta?: { difficulty: EverydayDifficulty; difficultyLabel: string; seed: number };
  initialProgress?: ActiveCaseProgress | null;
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
  onNextCase?: () => void;
  onPlayAnotherOrdinary?: () => void;
  onOpenBoard?: () => void;
  onExitToMenu: () => void;
}

export function CasePlayScreen({
  caseDef,
  mode,
  dailyMeta,
  ordinaryMeta,
  initialProgress,
  settings,
  platform,
  hasNextCampaignCase = false,
  unlockedClueNote = null,
  onOpenTutorial,
  onChangeSettings,
  onProgressChange,
  onCaseSolved,
  onNextCase,
  onPlayAnotherOrdinary,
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
  const [inspectedEvidence, setInspectedEvidence] = useState<Record<string, boolean>>(() =>
    resumed?.inspectedEvidence ? { ...resumed.inspectedEvidence } : {},
  );
  const [openEvidenceNote, setOpenEvidenceNote] = useState<FloorEvidenceNote | null>(null);
  const [highlightedRoomId, setHighlightedRoomId] = useState<string | null>(null);
  const [highlightedEvidenceKey, setHighlightedEvidenceKey] = useState<string | null>(null);
  const [sightlineOrigin, setSightlineOrigin] = useState<{ r: number; c: number } | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const roomHighlightTimerRef = useRef<number | null>(null);
  const evidenceHighlightTimerRef = useRef<number | null>(null);
  const sightlineTimerRef = useRef<number | null>(null);
  const isTrainCase = caseDef.floorplan.environment === 'train';
  const envClass = caseDef.floorplan.environment ? `env-${caseDef.floorplan.environment}` : '';

  const shouldHighlightClues = useMemo(() => {
    if (settings.clueHighlightMode === 'always') return true;
    if (settings.clueHighlightMode === 'off') return false;
    // Auto: highlight on intro/easy cases (#01, #02, #05 M05 intro, #09 M06 intro, 5x5); plain prose on harder cases
    if (
      caseDef.id === 's01_c01_lobby' ||
      caseDef.id === 's01_c02_dinner' ||
      caseDef.id === 's02_c01_carriage' ||
      caseDef.id === 's03_c01_box7'
    ) {
      return true;
    }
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

  const pulseEvidenceCell = (evKey: string) => {
    if (evidenceHighlightTimerRef.current !== null) {
      window.clearTimeout(evidenceHighlightTimerRef.current);
    }
    setHighlightedEvidenceKey(evKey);
    evidenceHighlightTimerRef.current = window.setTimeout(() => {
      setHighlightedEvidenceKey(null);
    }, 2400);

    if (isTrainCase) {
      const [er, ec] = evKey.split(',').map(Number);
      if (sightlineTimerRef.current !== null) {
        window.clearTimeout(sightlineTimerRef.current);
      }
      setSightlineOrigin({ r: er, c: ec });
      sightlineTimerRef.current = window.setTimeout(() => {
        setSightlineOrigin(null);
      }, 4000);
    }
  };

  // M02 Smart Hint
  const [hintsLeft, setHintsLeft] = useState(() =>
    Math.max(0, defaultVerdictTuning.maxSmartHintsPerCase - (resumed?.hintsUsed ?? 0)),
  );
  const [hintsUsed, setHintsUsed] = useState(resumed?.hintsUsed ?? 0);
  const [wrongVerdicts, setWrongVerdicts] = useState(resumed?.wrongVerdicts ?? 0);
  const [activeHint, setActiveHint] = useState<SmartHint | null>(null);

  // M03 2-Step Verdict
  const [showAccusation, setShowAccusation] = useState(false);
  const [verdictStep, setVerdictStep] = useState<'killer' | 'motive'>('killer');
  const [selectedAccused, setSelectedAccused] = useState<string | null>(null);
  const [selectedMotiveId, setSelectedMotiveId] = useState<string | null>(null);
  const [motiveError, setMotiveError] = useState<string | null>(null);
  const [verdictEval, setVerdictEval] = useState<VerdictEvaluation | null>(null);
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
  const { testimony, missing, count: inspectedEvidenceCount } = investigationState(caseDef, inspectedEvidence);
  const witness = openEvidenceNote && suspectsById[openEvidenceNote.followUp.suspectId];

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
    const map: Record<string, boolean> = {};
    if (activeHint?.cell && defaultVerdictTuning.highlightCellOnHint) {
      map[`${activeHint.cell.r},${activeHint.cell.c}`] = true;
    }
    if (highlightedEvidenceKey) {
      map[highlightedEvidenceKey] = true;
    }
    return Object.keys(map).length > 0 ? map : undefined;
  }, [activeHint, highlightedEvidenceKey]);

  const hintBelow = activeHint?.cell && activeHint.cell.r < caseDef.floorplan.size / 2;
  const placedCount = Object.keys(board.placedTokens).length;
  const totalSuspects = caseDef.suspects.length;
  const allPlaced = placedCount === totalSuspects;
  const inspectedSuspect = suspectsById[inspectedId] ?? caseDef.suspects[0];

  // Autosave mid-case state
  useEffect(() => {
    if (verdictEval?.ok) return;
    if (
      board.moves === 0 &&
      placedCount === 0 &&
      Object.keys(board.manualX).length === 0 &&
      inspectedEvidenceCount === 0
    ) {
      return;
    }
    onProgressChange({
      caseId: caseDef.id,
      mode,
      dailyDateKey: dailyMeta?.dateKey,
      ordinaryDifficulty: ordinaryMeta?.difficulty,
      ordinarySeed: ordinaryMeta?.seed,
      placedTokens: board.placedTokens,
      manualX: board.manualX,
      inspectedEvidence,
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
    inspectedEvidence,
    inspectedEvidenceCount,
    mode,
    onProgressChange,
    ordinaryMeta?.difficulty,
    ordinaryMeta?.seed,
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
    setActiveSlot('x');
    setCardOpen(false);
    setHighlightedEvidenceKey(null);
    setCheckedClues({});
    setInspectedEvidence({});
    setHintsLeft(defaultVerdictTuning.maxSmartHintsPerCase);
    setHintsUsed(0);
    setWrongVerdicts(0);
    startTimeRef.current = Date.now();
    setElapsedSec(0);
    setActiveHint(null);
    setShowAccusation(false);
    setVerdictStep('killer');
    setSelectedAccused(null);
    setSelectedMotiveId(null);
    setMotiveError(null);
    setVerdictEval(null);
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
    const hint = computeSmartHint(
      caseDef,
      board.placedTokens,
      totalEvidenceNotes > 0 ? inspectedEvidence : undefined,
    );
    const isFreeHint = hint.kind === 'ready_for_verdict' || hint.kind === 'inspect_clue';
    if (!isFreeHint && hintsLeft <= 0) {
      setActiveHint({
        kind: 'ready_for_verdict',
        suspectId: null,
        cell: null,
        title: 'Умные лупы закончились',
        explanation: 'На это дело запас луп исчерпан — перечитай показания и сопоставь ряды.',
      });
      return;
    }

    if (!isFreeHint) {
      setHintsLeft((h) => Math.max(0, h - 1));
      setHintsUsed((u) => u + 1);
    }
    setActiveHint(hint);
    if (hint.suspectId && hint.kind !== 'inspect_clue') {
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
    if (evNote && !inspectedEvidence[key] && button !== 2) {
      setInspectedEvidence((prev) => ({ ...prev, [key]: true }));
      setCheckedClues((prev) => ({ ...prev, [evNote.followUp.suspectId]: false }));
      setOpenEvidenceNote(evNote);
      if (isTrainCase) {
        pulseEvidenceCell(key);
      }
      playSound('clue_ping');
      platform.haptic('medium');
      return;
    }
    // On train cases, tapping an already-inspected floor evidence prop (when empty & X tool active) pulses its golden doorway sightline!
    if (evNote && inspectedEvidence[key] && isTrainCase && button !== 2 && activeSlot === 'x' && !board.placedTokens[key]) {
      pulseEvidenceCell(key);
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
    if (missing.length) {
      setDossierTab('evidence');
      setShowBriefing(true);
      return;
    }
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

  useEffect(() => {
    if (verdictEval?.ok) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [verdictEval?.ok]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (verdictEval) {
        if (e.code === 'Escape' && !verdictEval.ok) setVerdictEval(null);
        return;
      }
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
      } else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey || (!e.altKey && !showAccusation && !showBriefing && !showPause))) {
        e.preventDefault();
        setBoard((prev) => undoBoard(prev));
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey && !showAccusation && !showBriefing && !showPause && !openEvidenceNote) {
        if (e.code === 'KeyX') {
          setActiveSlot('x');
          setCardOpen(false);
          playSound('select');
        } else if (e.code === 'KeyH') {
          handleSmartHint();
        } else if (e.code === 'KeyD') {
          setDossierTab('story');
          setShowBriefing(true);
          playSound('select');
        } else if (e.code.startsWith('Digit')) {
          const idx = Number(e.code.replace('Digit', '')) - 1;
          const targetSuspect = caseDef.suspects[idx];
          if (targetSuspect) {
            setActiveSlot(targetSuspect.id);
            setInspectedId(targetSuspect.id);
            setCardOpen(true);
            playSound('select');
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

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
    <main className={`lookdev-shell case-play-shell ${envClass}`}>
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
          <span className="menu-btn-glyph">☰</span>
          <span className="desktop-only-label">Меню</span>
        </button>

        <div className="header-center">
          <h1 className="brand-title">MURDOKU</h1>
          <p className="brand-sub">{caseDef.title}</p>
        </div>

        <div className="header-right-cluster">
          <button
            type="button"
            className={`icon-btn ${!mutedQuick ? 'active' : ''}`}
            title="Звук"
            onClick={toggleQuickSound}
            aria-label="Звук"
          >
            {mutedQuick ? '♪ ✕' : '♪'}
          </button>
          <span className="desktop-header-clock" aria-label="Время расследования">
            {formatElapsedClock(elapsedSec)}
          </span>
        </div>
      </header>

      <div className="case-workspace">
        <div className="case-left-pane">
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
            {caseDef.killerLies && (
              <button
                type="button"
                className="room-legend-pill liar-rule-pill"
                title="В этом деле убийца лжёт в показании о своём месте — все невиновные говорят правду"
                onClick={() => {
                  setDossierTab('story');
                  setShowBriefing(true);
                  playSound('select');
                }}
              >
                🎭 Убийца лжёт
              </button>
            )}
          </div>

          <div className="board-with-evidence-row">
            <section className="floorplan-stage">
              {activeHint && (
                <aside className={`side-hint-toast ${activeHint.kind} ${hintBelow ? 'hint-below' : ''}`} role="status">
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
                sightlineOrigin={sightlineOrigin}
                onCellPointerDown={handleCellPointerDown}
                onCellPointerEnter={handleCellPointerEnter}
                onBoardPointerUp={() => {
                  dragModeRef.current = null;
                }}
              />
            </section>

            {/* Desktop-only vertical "УЛИКИ" rail docked right beside the floorplan */}
            {caseDef.floorplan.evidence.length > 0 && (
              <aside className="desktop-evidence-rail" aria-label="Улики на плане">
                <div className="evidence-rail-head">
                  УЛИКИ
                  {totalEvidenceNotes > 0 && (
                    <span className="evidence-rail-count">
                      {inspectedEvidenceCount}/{totalEvidenceNotes}
                    </span>
                  )}
                </div>
                <div className="evidence-rail-slots">
                  {caseDef.floorplan.evidence.map((ev, idx) => {
                    const evKey = `${ev.r},${ev.c}`;
                    const note = evidenceNotesByKey[evKey];
                    const isHidden = Boolean(note) && !inspectedEvidence[evKey];
                    const label = note ? note.title : defaultEvidenceLabel(ev.kind);
                    const isActiveCell = highlightedEvidenceKey === evKey;

                    if (isHidden) {
                      return (
                        <div
                          key={`rail-ev-${idx}`}
                          className="evidence-rail-slot unknown"
                          title="Неосмотренная улика — найди и нажми на предмет на полу плана"
                        >
                          <div className="evidence-rail-orb unknown">
                            <span>?</span>
                          </div>
                          <span className="evidence-rail-label">???</span>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={`rail-ev-${idx}`}
                        type="button"
                        className={`evidence-rail-slot found ${isActiveCell ? 'active' : ''}`}
                        onClick={() => {
                          playSound('clue_ping');
                          pulseEvidenceCell(evKey);
                          if (note) setOpenEvidenceNote(note);
                        }}
                        title={
                          note
                            ? `${label} — нажми, чтобы перечитать и подсветить на плане`
                            : `${label} — нажми, чтобы подсветить на плане`
                        }
                      >
                        <div className="evidence-rail-orb found">
                          <svg viewBox="0 0 100 100" width="52" height="52">
                            <EvidenceSvg kind={ev.kind} x={0} y={0} ring={false} />
                          </svg>
                        </div>
                        <span className="evidence-rail-label">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </aside>
            )}
          </div>

          <div className="desktop-board-hint">
            ЛКМ — поставить · ПКМ — крестик ✕ · клавиши X, Z, H, 1–{totalSuspects}
          </div>
        </div>

        <div className="case-right-pane">
          <section className="interrogation-dock" aria-live="polite">
            <div className="desktop-tray-frame">
              <div className="desktop-tray-heading">ПОДОЗРЕВАЕМЫЕ И ОТМЕТКИ</div>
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

                const renderItem = (item: DockItem, showMeta: boolean) => {
                  if (item.kind === 'x') {
                    return (
                      <div key={item.key} className="medallion-slot">
                        <button
                          type="button"
                          className={`medallion-btn x-medallion ${
                            activeSlot === 'x' ? 'selected' : ''
                          } ${cardOpen ? 'receded' : ''}`}
                          onClick={() => {
                            setActiveSlot('x');
                            setCardOpen(false);
                            playSound('select');
                          }}
                          title="Режим ✕ — вычеркнуть клетку (клавиша X или ПКМ)"
                          aria-label="Исключить клетку"
                        >
                          ✕
                        </button>
                        {showMeta && <span className="medallion-rmb-pill">ПКМ</span>}
                      </div>
                    );
                  }
                  const s = item.suspect;
                  const isFocused = cardOpen && inspectedId === s.id;
                  const isSelected = activeSlot === s.id;
                  const isReceded = cardOpen && !isFocused;
                  const isPlaced = Object.values(board.placedTokens).includes(s.id);
                  const isHinted = activeHint?.suspectId === s.id;
                  return (
                    <div key={item.key} className="medallion-slot">
                      <button
                        type="button"
                        className={`medallion-btn ${isFocused ? 'focused' : ''} ${
                          isSelected ? 'selected' : ''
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
                      {showMeta && <span className="medallion-name-label">{s.name}</span>}
                    </div>
                  );
                };

                const rows = splitSymmetricalRows(allItems);
                return (
                  <>
                    {cardOpen && (
                      <div className="medallion-row has-focus mobile-only-focus" data-count={allItems.length}>
                        {allItems.map((it) => renderItem(it, false))}
                      </div>
                    )}
                    <div
                      className={`medallion-grid-box ${cardOpen ? 'mobile-hidden' : ''}`}
                      data-count={allItems.length}
                    >
                      {rows.map((row, rIdx) => (
                        <div key={rIdx} className="medallion-grid-row">
                          {row.map((it) => renderItem(it, true))}
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>

            <div
              className={`witness-spotlight unfurl ${cardOpen ? '' : 'mobile-hidden'}`}
              key={inspectedSuspect.id}
            >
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
                  {Object.values(board.placedTokens).includes(inspectedSuspect.id) && (
                    <span className="witness-placed-tag">✓ На плане</span>
                  )}
                </div>
                <p className={`witness-quote ${checkedClues[inspectedSuspect.id] ? 'done' : ''}`}>
                  {renderNarrativeClue(testimony[inspectedSuspect.id], shouldHighlightClues)}
                </p>
              </div>
            </div>

            {!cardOpen && (
              <div className="dock-whisper-wrap">
                <p className="dock-whisper">
                  {totalEvidenceNotes > 0 && inspectedEvidenceCount < totalEvidenceNotes
                    ? `Осмотрено улик: ${inspectedEvidenceCount}/${totalEvidenceNotes} · ищи предметы на полу · На плане ${placedCount}/${totalSuspects}`
                    : activeSlot === 'x'
                      ? `Режим ✕ · проведи пальцем по пустым клеткам (${placedCount}/${totalSuspects})`
                      : `Выбери жетон персонажа для допроса (${placedCount}/${totalSuspects})`}
                </p>
                {totalEvidenceNotes > 0 && inspectedEvidenceCount > 0 && (
                  <div className="mobile-found-clues" aria-label="Осмотренные улики">
                    {(caseDef.evidenceNotes ?? [])
                      .filter((n) => inspectedEvidence[`${n.r},${n.c}`])
                      .map((n) => {
                        const evKey = `${n.r},${n.c}`;
                        return (
                          <button
                            key={evKey}
                            type="button"
                            className="mobile-clue-pill"
                            onClick={() => {
                              playSound('clue_ping');
                              pulseEvidenceCell(evKey);
                              setOpenEvidenceNote(n);
                            }}
                          >
                            🔍 {n.title}
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </section>

          <div className="verdict-bar-5">
            <div className="bar-slot bar-slot-dossier">
              <button
                type="button"
                className={`brass-round-btn ${showBriefing ? 'active' : ''}`}
                onClick={() => {
                  setDossierTab('story');
                  setShowBriefing(true);
                  playSound('select');
                }}
                title="Досье дела, улики и показания (D)"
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

            <div className="bar-slot bar-slot-hint">
              <button
                type="button"
                className={`brass-round-btn ${activeHint ? 'active' : ''}`}
                onClick={handleSmartHint}
                title="Умная лупа — следующий логический шаг (H)"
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
              className={`seal-btn bar-slot-verdict ${allPlaced && !missing.length ? 'ready' : ''}`}
              onClick={handleOpenVerdict}
            >
              ВЕРДИКТ
            </button>

            <div className="bar-slot bar-slot-undo">
              <button
                type="button"
                className="brass-round-btn"
                disabled={board.history.length === 0}
                onClick={handleUndo}
                title="Отменить последний ход (Z)"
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

            <div className="bar-slot bar-slot-restart">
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
            {witness && (
              <div className="follow-up">
                <img src={witness.portrait} alt="" />
                <div>
                  <b>{witness.name} · уточнение</b>
                  <p>{renderNarrativeClue(witness.clue, shouldHighlightClues)}</p>
                </div>
              </div>
            )}
            <button
              type="button"
              className="briefing-start-btn"
              onClick={() => {
                const closedKey = `${openEvidenceNote.r},${openEvidenceNote.c}`;
                setOpenEvidenceNote(null);
                if (isTrainCase) {
                  pulseEvidenceCell(closedKey);
                }
                if (witness) {
                  setActiveSlot(witness.id);
                  setInspectedId(witness.id);
                  setCardOpen(true);
                }
                playSound('select');
              }}
            >
              {witness ? `К плану · ${witness.name} →` : 'К плану →'}
            </button>
          </div>
        </div>
      )}

      {/* Case Dossier Modal (Story + Evidence Notes + All Testimonies) */}
      {showBriefing && (
        <CaseDossierModal
          caseDef={caseDef}
          mode={mode}
          dossierTab={dossierTab}
          inspectedEvidence={inspectedEvidence}
          testimony={testimony}
          inspectedEvidenceCount={inspectedEvidenceCount}
          checkedClues={checkedClues}
          placedCount={placedCount}
          shouldHighlightClues={shouldHighlightClues}
          moves={board.moves}
          onChangeTab={setDossierTab}
          onToggleCheckedClue={(sid) => setCheckedClues((p) => ({ ...p, [sid]: !p[sid] }))}
          onInspectSuspect={(sid) => {
            setActiveSlot(sid);
            setInspectedId(sid);
            setCardOpen(true);
            setShowBriefing(false);
          }}
          onOpenEvidenceNote={(note) => {
            setShowBriefing(false);
            setOpenEvidenceNote(note);
          }}
          onClose={() => setShowBriefing(false)}
        />
      )}

      {/* 2-Step Story Verdict Modal */}
      {showAccusation && (
        <CaseAccusationModal
          caseDef={caseDef}
          livingSuspects={livingSuspects}
          placedTokens={board.placedTokens}
          verdictStep={verdictStep}
          selectedAccused={selectedAccused}
          selectedMotiveId={selectedMotiveId}
          motiveError={motiveError}
          onSelectAccused={setSelectedAccused}
          onSelectMotive={(id) => {
            setSelectedMotiveId(id);
            setMotiveError(null);
          }}
          onBackToKiller={() => {
            setVerdictStep('killer');
            setSelectedMotiveId(null);
          }}
          onProceedFromKiller={handleProceedFromKiller}
          onSubmitFinal={handleSubmitFinalVerdict}
          onClose={() => setShowAccusation(false)}
        />
      )}

      {/* Verdict Outcome */}
      {verdictEval && (
        <CaseVerdictOutcomeModal
          verdictEval={verdictEval}
          mode={mode}
          suspectsById={suspectsById}
          unlockedClueNote={unlockedClueNote}
          moves={board.moves}
          hintsUsed={hintsUsed}
          wrongVerdicts={wrongVerdicts}
          dailyShareText={dailyShareText}
          shareCopied={shareCopied}
          hasNextCampaignCase={hasNextCampaignCase}
          ordinaryNextLabel={
            ordinaryMeta ? `Ещё (${ordinaryMeta.difficultyLabel}) →` : undefined
          }
          platform={platform}
          onShareCopied={() => setShareCopied(true)}
          onRetryKiller={() => {
            setVerdictEval(null);
            setVerdictStep('killer');
            setShowAccusation(true);
          }}
          onNextCase={onNextCase}
          onPlayAnotherOrdinary={onPlayAnotherOrdinary}
          onOpenBoard={onOpenBoard}
          onCloseOutcome={() => {
            if (!verdictEval.ok) setVerdictEval(null);
          }}
          onExitToMenu={onExitToMenu}
        />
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
