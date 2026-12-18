import { describe, expect, it } from 'vitest';
import {
  dateToSeed,
  formatSpoilerFreeShare,
  generateDailyCase,
  generateOrdinaryCase,
} from '../src/systems/generator/dailyGenerator';
import { areCellsConnected, solveCase } from '../src/systems/grid/caseVerify';
import type { EverydayDifficulty } from '../src/systems/grid/types';

describe('M07 Daily & 4-Tier Ordinary procedural generator', () => {
  it('is 100% deterministic for the same calendar date', () => {
    const a = generateDailyCase('2026-12-14');
    const b = generateDailyCase('2026-12-14');
    expect(a.seed).toBe(dateToSeed('2026-12-14'));
    expect(a.templateId).toBe(b.templateId);
    expect(a.caseDef.suspects.map((s) => s.clue)).toEqual(b.caseDef.suspects.map((s) => s.clue));
  });

  it('guarantees solutionCount === 1 (0% guessing) across 30 consecutive calendar dates', () => {
    for (let day = 1; day <= 30; day++) {
      const dateKey = `2026-11-${String(day).padStart(2, '0')}`;
      const result = generateDailyCase(dateKey);
      const solved = solveCase(result.caseDef, 2);
      expect(solved.solutionCount, `date ${dateKey} must have exactly 1 solution`).toBe(1);
      expect(solved.killerId).toBeTruthy();
      for (const s of result.caseDef.suspects) {
        expect(s.clue).not.toContain('при этом');
      }
    }
  });

  it('generates valid unique cases with natural gendered speech and wall-safe clues across all 4 difficulty tiers', () => {
    const expectedSizes: Record<EverydayDifficulty, number> = {
      easy: 5,
      medium: 6,
      hard: 7,
      expert: 8,
    };
    const femaleIds = new Set(['polina', 'elena', 'nina']);
    const maleOnlyVerbs = /\b(находился|стоял|сидел|был|оказался|задержался|держался|заходил|пересёкся|устроился|присел|смотрел)\b/;

    for (const tier of ['easy', 'medium', 'hard', 'expert'] as EverydayDifficulty[]) {
      for (let idx = 0; idx < 6; idx++) {
        const res = generateOrdinaryCase(tier, 10000 + idx * 733 + expectedSizes[tier]);
        expect(res.caseDef.floorplan.size).toBe(expectedSizes[tier]);
        const solved = solveCase(res.caseDef, 2);
        expect(solved.solutionCount, `${tier} seed ${idx} must be unique`).toBe(1);
        expect(solved.killerId).toBeTruthy();

        const sol = solved.solutions[0];
        for (const s of res.caseDef.suspects) {
          expect(s.portrait).toMatch(/^\.\/assets\/portraits\/[a-z0-9_]+\.webp$/);
          expect(s.clue).not.toContain('при этом');
          if (femaleIds.has(s.id)) {
            expect(s.clue, `Female actor ${s.id} must not use masculine verb: ${s.clue}`).not.toMatch(
              maleOnlyVerbs,
            );
          }
          // Every adjacency constraint must respect walls/doors
          for (const con of s.constraints) {
            if (con.type === 'adjacent_to_person') {
              expect(
                areCellsConnected(res.caseDef.floorplan, sol[s.id], sol[con.targetId]),
              ).toBe(true);
            }
          }
        }
      }
    }
  });

  it('formats spoiler-free share card without leaking killer names or cell coordinates', () => {
    const text = formatSpoilerFreeShare({
      dateKey: '2026-12-14',
      templateName: 'Кофейня «Зерно»',
      gridSize: 5,
      stars: 3,
      elapsedSeconds: 87,
      hintsUsed: 0,
      wrongVerdicts: 0,
    });
    expect(text).toContain('MURDOKU Daily · 2026-12-14');
    expect(text).toContain('★★★ · 01:27');
    expect(text).not.toMatch(/\b[A-F][1-6]\b/);
    expect(text).not.toContain('Макс');
    expect(text).not.toContain('Полина');
  });
});
