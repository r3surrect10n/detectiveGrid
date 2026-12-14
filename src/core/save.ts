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
  mode: 'campaign' | 'daily';
  dailyDateKey?: string;
  placedTokens: Record<string, string>;
  manualX: Record<string, boolean>;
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
  settings: GameSettings;
  activeCaseProgress: ActiveCaseProgress | null;
}

const CASE_TO_EVIDENCE: Record<string, string> = {
  s01_c01_lobby: 'ev_baton_card',
  s01_c02_dinner: 'ev_blueprint',
  s01_c03_suite: 'ev_patent',
  s01_c04_roof: 'ev_ticket',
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

export function parseSaveData(raw: string | null | undefined): SaveData {
  const def = createDefaultSave();
  if (!raw) return def;
  try {
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed !== 'object') return def;

    const settingsRaw = parsed.settings ?? ({} as Partial<GameSettings>);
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
      activeCaseProgress:
        parsed.activeCaseProgress && typeof parsed.activeCaseProgress === 'object'
          ? parsed.activeCaseProgress
          : null,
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

export function recordDailyCaseSolved(save: SaveData, rec: DailySaveRecord): SaveData {
  const alreadySolvedDate = save.dailyRecords.some((r) => r.dateKey === rec.dateKey);
  const filtered = save.dailyRecords.filter((r) => r.dateKey !== rec.dateKey);
  const nextRecords = [rec, ...filtered].slice(0, 14);
  const nextStreak = alreadySolvedDate ? Math.max(1, save.dailyStreak) : save.dailyStreak + 1;

  return {
    ...save,
    dailyRecords: nextRecords,
    dailyStreak: nextStreak,
    activeCaseProgress:
      save.activeCaseProgress?.mode === 'daily' ? null : save.activeCaseProgress,
  };
}

export function getTotalStars(save: SaveData): number {
  const campaignStars = Object.values(save.solvedCases).reduce((sum, r) => sum + r.stars, 0);
  const dailyStars = save.dailyRecords.reduce((sum, r) => sum + r.stars, 0);
  return campaignStars + dailyStars;
}

export function getDetectiveRank(totalStars: number): string {
  if (totalStars >= 12) return 'Маэстро дедукции';
  if (totalStars >= 6) return 'Старший инспектор';
  if (totalStars >= 3) return 'Частный сыщик';
  return 'Стажёр Скотленд-Ярда';
}
