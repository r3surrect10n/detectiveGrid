import { describe, expect, it } from 'vitest';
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
