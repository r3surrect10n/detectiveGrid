import { describe, expect, it } from 'vitest';
import { M01_CASES } from '../src/content/campaigns/s01-mirage/m01_cases';
import { solveCase } from '../src/systems/grid/caseVerify';
import { computeSmartHint } from '../src/systems/solver/smartHint';
import { calculateStars, evaluateAccusation, splitSymmetricalRows } from '../src/systems/verdict/verdict';

describe('M02 Smart Hint solver', () => {
  it('solves case 2 by successive single choices without revealing a cross-deduction', () => {
    const case2 = M01_CASES[1];
    const placed: Record<string, string> = {};
    for (const [id, r, c] of [
      ['moreau', 0, 0], ['ned', 1, 5], ['clara', 2, 2],
      ['beatrice', 3, 4], ['ashby', 5, 1], ['finch', 4, 3],
    ] as const) {
      expect(computeSmartHint(case2, placed)).toMatchObject({
        kind: 'deduce_next', suspectId: id, cell: { r, c },
      });
      placed[`${r},${c}`] = id;
    }
    expect(computeSmartHint(case2, placed).kind).toBe('ready_for_verdict');
  });

  it('test_smart_hint_detects_wrongly_placed_suspect', () => {
    const case2 = M01_CASES[1];
    const hint = computeSmartHint(case2, { '0,1': 'moreau' });
    expect(hint.kind).toBe('fix_mistake');
    expect(hint.suspectId).toBe('moreau');
  });

  it('test_smart_hint_reports_ready_when_board_is_solved', () => {
    const case1 = M01_CASES[0];
    const sol = solveCase(case1, 1).solutions[0];
    const tokens: Record<string, string> = {};
    for (const [id, pos] of Object.entries(sol)) {
      tokens[`${pos.r},${pos.c}`] = id;
    }
    const hint = computeSmartHint(case1, tokens);
    expect(hint.kind).toBe('ready_for_verdict');
  });
});

describe('M03 Verdict accusation and stars', () => {
  it('test_verdict_distinguishes_wrong_killer_on_correct_board', () => {
    const case2 = M01_CASES[1];
    const solved = solveCase(case2, 1);
    const tokens: Record<string, string> = {};
    for (const [id, pos] of Object.entries(solved.solutions[0])) {
      tokens[`${pos.r},${pos.c}`] = id;
    }
    // Accuse someone innocent (clara) instead of the true killer (beatrice)
    const wrong = evaluateAccusation(case2, tokens, 'clara', 0, 0);
    expect(wrong.ok).toBe(false);
    expect(wrong.reason).toBe('wrong_killer');

    // Accuse the real killer (beatrice)
    const right = evaluateAccusation(case2, tokens, 'beatrice', 0, 0);
    expect(right.ok).toBe(true);
    expect(right.reason).toBe('solved');
    expect(right.stars).toBe(3);
    expect(right.confession).toBeTruthy();
  });

  it('test_verdict_uses_actual_victim_name_for_non_baron_cases', () => {
    const case3 = M01_CASES[2]; // Victim is banker Walter (Вальтер), killer is Paul
    const solved = solveCase(case3, 1);
    const tokens: Record<string, string> = {};
    for (const [id, pos] of Object.entries(solved.solutions[0])) {
      tokens[`${pos.r},${pos.c}`] = id;
    }
    const wrong = evaluateAccusation(case3, tokens, 'clara', 0, 0);
    expect(wrong.ok).toBe(false);
    expect(wrong.message).toContain('Вальтер');
    expect(wrong.message).not.toContain('Барон');

    const right = evaluateAccusation(case3, tokens, 'paul', 0, 0);
    expect(right.ok).toBe(true);
    expect(right.message).toContain('Вальтер');
    expect(right.message).not.toContain('Барон');
  });

  it('test_stars_formula_respects_tuning_thresholds', () => {
    expect(calculateStars(0, 0)).toBe(3);
    expect(calculateStars(1, 0)).toBe(2);
    expect(calculateStars(0, 1)).toBe(2);
    expect(calculateStars(1, 1)).toBe(1);
    expect(calculateStars(3, 2)).toBe(1);
  });
});

describe('M03 Symmetrical verdict portrait rows', () => {
  it('test_symmetrical_rows_matches_exact_counts', () => {
    expect(splitSymmetricalRows([1, 2]).map((r) => r.length)).toEqual([2]);
    expect(splitSymmetricalRows([1, 2, 3]).map((r) => r.length)).toEqual([3]);
    expect(splitSymmetricalRows([1, 2, 3, 4]).map((r) => r.length)).toEqual([2, 2]);
    expect(splitSymmetricalRows([1, 2, 3, 4, 5]).map((r) => r.length)).toEqual([3, 2]);
    expect(splitSymmetricalRows([1, 2, 3, 4, 5, 6]).map((r) => r.length)).toEqual([3, 3]);
  });
});
