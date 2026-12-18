import { describe, expect, it } from 'vitest';
import {
  expressComplete,
  mirageComplete,
  operaComplete,
  SEASON1_CH1_BOARD,
  SEASON1_CH2_BOARD,
  SEASON1_CH3_BOARD,
  SEASON1_CH4_BOARD,
  villaComplete,
} from '../src/content/campaigns/s01-mirage/evidence_board';
import { M01_CASES } from '../src/content/campaigns/s01-mirage/m01_cases';
import { EXPRESS_CASES } from '../src/content/campaigns/s01-mirage/s02_express_cases';
import { OPERA_CASES } from '../src/content/campaigns/s01-mirage/s03_opera_cases';
import { VILLA_CASES } from '../src/content/campaigns/s01-mirage/s04_villa_cases';
import { getBlockedCells } from '../src/systems/grid/caseVerify';
import { investigationState } from '../src/systems/story/investigation';
import {
  createDefaultSave,
  getDetectiveRank,
  getTotalStars,
  parseSaveData,
  recordCampaignCaseSolved,
  recordDailyCaseSolved,
  recordOrdinaryCaseSolved,
  SAVE_SCHEMA_VERSION,
} from '../src/core/save';

describe('SaveData schema & progression', () => {
  it('keeps positions and inspected clues when resuming the old hotel cast', () => {
    for (const [index, victim, guest, replacement] of [
      [1, 'baron', 'ned', 'finch'],
      [3, 'walter', 'alice', 'sterling'],
    ] as const) {
      const progress = {
        caseId: M01_CASES[index].id, mode: 'campaign', moves: 8,
        placedTokens: { '1,5': 'henri', '4,3': victim, '0,0': 'moreau' },
        inspectedEvidence: { '2,4': true },
      };
      const saved = parseSaveData(JSON.stringify({ activeCaseProgress: progress }));
      expect(saved.activeCaseProgress).toEqual({
        ...progress, placedTokens: { '1,5': guest, '4,3': replacement, '0,0': 'moreau' },
      });
      expect(parseSaveData(JSON.stringify(saved))).toEqual(saved);
    }
  });

  it('restores only the testimony unlocked by reachable floor evidence across all 16 Season 1 cases', () => {
    for (const c of [...M01_CASES, ...EXPRESS_CASES, ...OPERA_CASES, ...VILLA_CASES]) {
      const inspected: Record<string, boolean> = { '99,99': true };
      for (const note of c.evidenceNotes!) {
        const key = `${note.r},${note.c}`;
        expect(getBlockedCells(c).has(key)).toBe(false);
        expect(c.floorplan.evidence).toContainEqual(expect.objectContaining({
          r: note.r, c: note.c, kind: note.kind,
        }));
        const { suspectId, initialClue } = note.followUp;
        const before = investigationState(c, inspected);
        expect(before.testimony[suspectId]).toBe(initialClue);
        expect(before.missing).toContain(note);
        inspected[key] = true;
        const after = investigationState(c, inspected);
        expect(after.testimony[suspectId]).toBe(c.suspects.find((s) => s.id === suspectId)?.clue);
        expect(after.count).toBe(before.count + 1);
      }
      expect(investigationState(c, inspected).missing).toHaveLength(0);
      expect(c.motiveQuestion?.options.filter((o) => o.correct)).toHaveLength(1);
    }
  });

  it('requires all four solved cases and each real thread to restore the chapter ending', () => {
    let save = createDefaultSave();
    for (const c of M01_CASES) save = recordCampaignCaseSolved(save, c.id, 3, 10);
    const links = SEASON1_CH1_BOARD.links.map((link) => link.id);
    save.foundBoardLinks = [links[0], links[0], 'obsolete'];
    expect(mirageComplete(save)).toBe(false);
    save.foundBoardLinks = links;
    expect(mirageComplete(parseSaveData(JSON.stringify(save)))).toBe(true);
    delete save.solvedCases[M01_CASES[1].id];
    expect(mirageComplete(save)).toBe(false);
  });

  it('round-trips valid save JSON and handles corrupt data gracefully', () => {
    const def = createDefaultSave();
    expect(def.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    expect(parseSaveData('{broken-json')).toEqual(def);
    expect(parseSaveData(null)).toEqual(def);

    const custom = {
      ...def,
      introSeen: true,
      settings: { ...def.settings, musicVolume: 0.3, sfxVolume: 0.9 },
    };
    const parsed = parseSaveData(JSON.stringify(custom));
    expect(parsed.introSeen).toBe(true);
    expect(parsed.settings.musicVolume).toBe(0.3);
    expect(parsed.settings.sfxVolume).toBe(0.9);
  });

  it('unlocks Season 1 Evidence Board clues and keeps best stars/moves on replay', () => {
    let save = createDefaultSave();
    save = recordCampaignCaseSolved(save, 's01_c01_lobby', 2, 12, '2026-12-14T10:00:00Z');
    expect(save.unlockedEvidenceIds).toContain('ev_baton_card');
    expect(save.solvedCases.s01_c01_lobby.stars).toBe(2);

    // Replay with better score keeps highest stars & lowest moves
    save = recordCampaignCaseSolved(save, 's01_c01_lobby', 3, 7, '2026-12-14T10:05:00Z');
    expect(save.solvedCases.s01_c01_lobby.stars).toBe(3);
    expect(save.solvedCases.s01_c01_lobby.bestMoves).toBe(7);

    // Case 2 unlocks blueprint corner
    save = recordCampaignCaseSolved(save, 's01_c02_dinner', 3, 9, '2026-12-14T10:15:00Z');
    expect(save.unlockedEvidenceIds).toEqual(['ev_baton_card', 'ev_blueprint']);
    expect(getTotalStars(save)).toBe(6);
    expect(getDetectiveRank(getTotalStars(save))).toBe('Старший инспектор');
  });

  it('completes all 4 Season 1 chapters without duplicating evidence unlocks', () => {
    let save = createDefaultSave();
    const allCases = [...M01_CASES, ...EXPRESS_CASES, ...OPERA_CASES, ...VILLA_CASES];
    for (const c of allCases) {
      save = recordCampaignCaseSolved(save, c.id, 3, 10);
      // Replay must not duplicate unlockedEvidenceIds
      save = recordCampaignCaseSolved(save, c.id, 2, 12);
    }
    expect(save.unlockedEvidenceIds).toHaveLength(16);
    expect(new Set(save.unlockedEvidenceIds).size).toBe(16);
    expect(getTotalStars(save)).toBe(48);
    expect(getDetectiveRank(getTotalStars(save))).toBe('Легенда дедукции');

    save.foundBoardLinks = [
      ...SEASON1_CH1_BOARD.links.map((l) => l.id),
      ...SEASON1_CH2_BOARD.links.map((l) => l.id),
      ...SEASON1_CH3_BOARD.links.map((l) => l.id),
      ...SEASON1_CH4_BOARD.links.map((l) => l.id),
    ];
    const roundTripped = parseSaveData(JSON.stringify(save));
    expect(mirageComplete(roundTripped)).toBe(true);
    expect(expressComplete(roundTripped)).toBe(true);
    expect(operaComplete(roundTripped)).toBe(true);
    expect(villaComplete(roundTripped)).toBe(true);
  });

  it('tracks Daily calendar streak strictly (+1 only on consecutive day) and Ordinary counters separately', () => {
    let save = createDefaultSave();
    save = recordDailyCaseSolved(save, {
      dateKey: '2026-12-14',
      templateName: 'Кофейня «Зерно»',
      stars: 3,
      elapsedSeconds: 85,
      hintsUsed: 0,
      wrongVerdicts: 0,
    });
    expect(save.dailyStreak).toBe(1);

    // Replaying same date updates record without inflating streak
    save = recordDailyCaseSolved(save, {
      dateKey: '2026-12-14',
      templateName: 'Кофейня «Зерно»',
      stars: 3,
      elapsedSeconds: 61,
      hintsUsed: 0,
      wrongVerdicts: 0,
    });
    expect(save.dailyStreak).toBe(1);
    expect(save.dailyRecords[0].elapsedSeconds).toBe(61);

    // Next consecutive calendar day increments streak to 2
    save = recordDailyCaseSolved(save, {
      dateKey: '2026-12-15',
      templateName: 'Пекарня «Круассан»',
      stars: 3,
      elapsedSeconds: 90,
      hintsUsed: 0,
      wrongVerdicts: 0,
    });
    expect(save.dailyStreak).toBe(2);

    // Solving an older archive date must NOT inflate dailyStreak
    save = recordDailyCaseSolved(save, {
      dateKey: '2026-12-10',
      templateName: 'Кофейня «Зерно»',
      stars: 3,
      elapsedSeconds: 70,
      hintsUsed: 0,
      wrongVerdicts: 0,
    });
    expect(save.dailyStreak).toBe(2);

    // Solving after a gap resets streak to 1
    save = recordDailyCaseSolved(save, {
      dateKey: '2026-12-18',
      templateName: 'Редакция «Вестник»',
      stars: 3,
      elapsedSeconds: 100,
      hintsUsed: 0,
      wrongVerdicts: 0,
    });
    expect(save.dailyStreak).toBe(1);

    // Ordinary mode increments its own tier counter without touching dailyStreak
    save = recordOrdinaryCaseSolved(save, 'expert');
    expect(save.ordinarySolvedByTier.expert).toBe(1);
    expect(save.dailyStreak).toBe(1);

    // inspectedEvidence inside activeCaseProgress round-trips through parseSaveData
    const withProgress = parseSaveData(
      JSON.stringify({
        ...save,
        activeCaseProgress: {
          caseId: 's01_c01_lobby',
          mode: 'campaign',
          placedTokens: {},
          manualX: {},
          inspectedEvidence: { '1,0': true },
          moves: 1,
          hintsUsed: 0,
          wrongVerdicts: 0,
        },
      }),
    );
    expect(withProgress.activeCaseProgress?.inspectedEvidence).toEqual({ '1,0': true });
  });
});
