import { describe, expect, it } from 'vitest';
import {
  dateToSeed,
  formatSpoilerFreeShare,
  generateDailyCase,
} from '../src/systems/generator/dailyGenerator';
import { solveCase } from '../src/systems/grid/caseVerify';

describe('M07 Daily procedural everyday generator', () => {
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
    expect(text).not.toContain('Клара');
    expect(text).not.toContain('Анри');
  });
});
