import type { EverydayDifficulty } from '../systems/grid/types';

export const SAVE_SCHEMA_VERSION = 1;
const STORAGE_KEY = 'murdoku_save_v1';

export interface SolvedCaseRecord {
  stars: number;
  bestMoves: number;
  solvedAt: string;
}

export interface DailySaveRecord {
  dateKey: string;
  templateName: string;
  stars: number;
  elapsedSeconds: number;
  hintsUsed: number;
  wrongVerdicts: number;
}

export interface ActiveCaseProgress {
  caseId: string;
  mode: 'campaign' | 'daily' | 'ordinary';
  dailyDateKey?: string;
  ordinaryDifficulty?: EverydayDifficulty;
  ordinarySeed?: number;
  placedTokens: Record<string, string>;
  manualX: Record<string, boolean>;
  inspectedEvidence?: Record<string, boolean>;
  moves: number;
  hintsUsed: number;
  wrongVerdicts: number;
}

export type ClueHighlightMode = 'auto' | 'always' | 'off';

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  autoCrossRowCol: boolean;
  dragPaintX: boolean;
  highlightConflicts: boolean;
  clueHighlightMode: ClueHighlightMode;
}

export interface StoryChoiceRecord {
  caseId: string;
  optionId: string;
  title: string;
  tag: 'order' | 'cunning';
}

export interface SaveData {
  schemaVersion: number;
  introSeen: boolean;
  tutorialSeen: boolean;
  solvedCases: Record<string, SolvedCaseRecord>;
  unlockedEvidenceIds: string[];
  foundBoardLinks: string[];
  storyChoices: Record<string, StoryChoiceRecord>;
  dailyRecords: DailySaveRecord[];
  dailyStreak: number;
  ordinarySolvedByTier: Record<EverydayDifficulty, number>;
  settings: GameSettings;
  activeCaseProgress: ActiveCaseProgress | null;
}

const CASE_TO_EVIDENCE: Record<string, string> = {
  s01_c01_lobby: 'ev_baton_card',
  s01_c02_dinner: 'ev_blueprint',
  s01_c03_suite: 'ev_patent',
  s01_c04_roof: 'ev_ticket',
  s02_c01_carriage: 'ev_exp_ticket',
  s02_c02_dining: 'ev_exp_vial',
  s02_c03_sleeper: 'ev_exp_watch',
  s02_c04_engine: 'ev_exp_poster',
  s03_c01_box7: 'ev_op_mask',
  s03_c02_backstage: 'ev_op_score',
  s03_c03_orchestra: 'ev_op_contract',
  s03_c04_curtain: 'ev_op_invite',
  s04_c01_pier: 'ev_vl_compass',
  s04_c02_cellar: 'ev_vl_claim',
  s04_c03_terrace: 'ev_vl_book',
  s04_c04_finale: 'ev_vl_ring',
};

export function createDefaultSave(): SaveData {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    introSeen: false,
    tutorialSeen: false,
    solvedCases: {},
    unlockedEvidenceIds: [],
    foundBoardLinks: [],
    storyChoices: {},
    dailyRecords: [],
    dailyStreak: 0,
    ordinarySolvedByTier: {
      easy: 0,
      medium: 0,
      hard: 0,
      expert: 0,
    },
    settings: {
      musicVolume: 0.55,
      sfxVolume: 0.85,
      autoCrossRowCol: true,
      dragPaintX: true,
      highlightConflicts: true,
      clueHighlightMode: 'auto',
    },
    activeCaseProgress: null,
  };
}

function clamp01(v: unknown, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(0, Math.min(1, v));
}

// Chapter 1 recast two witnesses and gave the victims their own token IDs.
function restoreProgress(progress: ActiveCaseProgress | null | undefined): ActiveCaseProgress | null {
  if (!progress || typeof progress !== 'object') return null;
  if (progress.mode !== 'campaign') return progress;
  const renamed: Record<string, Record<string, string>> = {
    s01_c02_dinner: { henri: 'ned', baron: 'finch' },
    s01_c04_roof: { henri: 'alice', walter: 'sterling' },
  };
  const ids = renamed[progress.caseId];
  if (!ids) return progress;
  return {
    ...progress,
    placedTokens: Object.fromEntries(
      Object.entries(progress.placedTokens ?? {}).map(([cell, id]) => [cell, ids[id] ?? id]),
    ),
  };
}

export function parseSaveData(raw: string | null | undefined): SaveData {
  const def = createDefaultSave();
  if (!raw) return def;
  try {
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object') return def;

    const settingsRaw = parsed.settings ?? ({} as Partial<GameSettings>);
    const tiersRaw = parsed.ordinarySolvedByTier ?? ({} as Partial<Record<EverydayDifficulty, number>>);
    const nonNegInt = (v: unknown) =>
      typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;

    return {
      schemaVersion: SAVE_SCHEMA_VERSION,
      introSeen: Boolean(parsed.introSeen),
      tutorialSeen: Boolean(parsed.tutorialSeen),
      solvedCases:
        parsed.solvedCases && typeof parsed.solvedCases === 'object' ? parsed.solvedCases : {},
      unlockedEvidenceIds: Array.isArray(parsed.unlockedEvidenceIds)
        ? parsed.unlockedEvidenceIds.filter((x): x is string => typeof x === 'string')
        : [],
      foundBoardLinks: Array.isArray(parsed.foundBoardLinks)
        ? parsed.foundBoardLinks.filter((x): x is string => typeof x === 'string')
        : [],
      storyChoices:
        parsed.storyChoices && typeof parsed.storyChoices === 'object' ? parsed.storyChoices : {},
      dailyRecords: Array.isArray(parsed.dailyRecords) ? parsed.dailyRecords.slice(0, 14) : [],
      dailyStreak:
        typeof parsed.dailyStreak === 'number' && parsed.dailyStreak >= 0
          ? Math.floor(parsed.dailyStreak)
          : 0,
      ordinarySolvedByTier: {
        easy: nonNegInt(tiersRaw.easy),
        medium: nonNegInt(tiersRaw.medium),
        hard: nonNegInt(tiersRaw.hard),
        expert: nonNegInt(tiersRaw.expert),
      },
      settings: {
        musicVolume: clamp01(settingsRaw.musicVolume, def.settings.musicVolume),
        sfxVolume: clamp01(settingsRaw.sfxVolume, def.settings.sfxVolume),
        autoCrossRowCol:
          typeof settingsRaw.autoCrossRowCol === 'boolean'
            ? settingsRaw.autoCrossRowCol
            : def.settings.autoCrossRowCol,
        dragPaintX:
          typeof settingsRaw.dragPaintX === 'boolean'
            ? settingsRaw.dragPaintX
            : def.settings.dragPaintX,
        highlightConflicts:
          typeof settingsRaw.highlightConflicts === 'boolean'
            ? settingsRaw.highlightConflicts
            : def.settings.highlightConflicts,
        clueHighlightMode:
          settingsRaw.clueHighlightMode === 'always' ||
          settingsRaw.clueHighlightMode === 'off' ||
          settingsRaw.clueHighlightMode === 'auto'
            ? settingsRaw.clueHighlightMode
            : def.settings.clueHighlightMode,
      },
      activeCaseProgress: restoreProgress(parsed.activeCaseProgress),
    };
  } catch {
    return def;
  }
}

export function loadSave(): SaveData {
  if (typeof window === 'undefined') return createDefaultSave();
  try {
    return parseSaveData(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(save: SaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    /* ignore quota errors */
  }
}

export function recordCampaignCaseSolved(
  save: SaveData,
  caseId: string,
  stars: number,
  moves: number,
  nowIso: string = new Date().toISOString(),
): SaveData {
  const prev = save.solvedCases[caseId];
  const nextRecord: SolvedCaseRecord = {
    stars: Math.max(prev?.stars ?? 0, stars),
    bestMoves: prev ? Math.min(prev.bestMoves, moves) : moves,
    solvedAt: nowIso,
  };

  const evidenceToUnlock = CASE_TO_EVIDENCE[caseId];
  const unlockedEvidenceIds =
    evidenceToUnlock && !save.unlockedEvidenceIds.includes(evidenceToUnlock)
      ? [...save.unlockedEvidenceIds, evidenceToUnlock]
      : save.unlockedEvidenceIds;

  return {
    ...save,
    solvedCases: { ...save.solvedCases, [caseId]: nextRecord },
    unlockedEvidenceIds,
    activeCaseProgress:
      save.activeCaseProgress?.caseId === caseId ? null : save.activeCaseProgress,
  };
}

function parseCalendarDayNumber(dateKey: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!m) return null;
  const ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isFinite(ms) ? Math.floor(ms / 86_400_000) : null;
}

export function recordDailyCaseSolved(save: SaveData, rec: DailySaveRecord): SaveData {
  const alreadySolvedDate = save.dailyRecords.some((r) => r.dateKey === rec.dateKey);
  const curDay = parseCalendarDayNumber(rec.dateKey);
  let nextStreak = save.dailyStreak;

  if (curDay !== null) {
    if (alreadySolvedDate) {
      nextStreak = Math.max(1, save.dailyStreak);
    } else {
      const prevDays = save.dailyRecords
        .map((r) => parseCalendarDayNumber(r.dateKey))
        .filter((d): d is number => d !== null);
      if (prevDays.length === 0) {
        nextStreak = 1;
      } else {
        const latestPrevDay = Math.max(...prevDays);
        if (curDay === latestPrevDay + 1) {
          nextStreak = save.dailyStreak + 1;
        } else if (curDay > latestPrevDay + 1) {
          nextStreak = 1;
        }
        // If curDay < latestPrevDay (solved an older archive date), keep streak unchanged.
      }
    }
  }

  const filtered = save.dailyRecords.filter((r) => r.dateKey !== rec.dateKey);
  const nextRecords = [rec, ...filtered].slice(0, 14);

  return {
    ...save,
    dailyRecords: nextRecords,
    dailyStreak: nextStreak,
    activeCaseProgress:
      save.activeCaseProgress?.mode === 'daily' ? null : save.activeCaseProgress,
  };
}

export function recordOrdinaryCaseSolved(
  save: SaveData,
  difficulty: EverydayDifficulty,
): SaveData {
  return {
    ...save,
    ordinarySolvedByTier: {
      ...save.ordinarySolvedByTier,
      [difficulty]: (save.ordinarySolvedByTier[difficulty] ?? 0) + 1,
    },
    activeCaseProgress:
      save.activeCaseProgress?.mode === 'ordinary' ? null : save.activeCaseProgress,
  };
}

export function getTotalStars(save: SaveData): number {
  const campaignStars = Object.values(save.solvedCases).reduce((sum, r) => sum + r.stars, 0);
  const dailyStars = save.dailyRecords.reduce((sum, r) => sum + r.stars, 0);
  return campaignStars + dailyStars;
}

export function getDetectiveRank(totalStars: number): string {
  if (totalStars >= 36) return 'Легенда дедукции';
  if (totalStars >= 24) return 'Главный инспектор';
  if (totalStars >= 12) return 'Маэстро дедукции';
  if (totalStars >= 6) return 'Старший инспектор';
  if (totalStars >= 3) return 'Частный сыщик';
  return 'Стажёр Скотленд-Ярда';
}
