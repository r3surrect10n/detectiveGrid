import { describe, expect, it } from 'vitest';
import { M01_CASES } from '../src/content/campaigns/s01-mirage/m01_cases';
import { OPERA_CASES } from '../src/content/campaigns/s01-mirage/s03_opera_cases';
import { VILLA_CASES } from '../src/content/campaigns/s01-mirage/s04_villa_cases';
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

  it('guides player to inspect uninspected Story floor clue before locked deduction', () => {
    const case1 = M01_CASES[0];
    // On Case #01, Clara's exact cell requires inspecting her champagne glass at (1,0)
    const hint = computeSmartHint(case1, {}, {});
    expect(hint.kind).toBe('inspect_clue');
    expect(hint.cell).toEqual({ r: 1, c: 0 });
    expect(hint.suspectId).toBe('clara');
  });

  it('explains hidden single by row/column and 2-step pointing propagation cleanly', () => {
    // Minimal synthetic 3x3 board where:
    // - A can stand on (0,0) or (0,1) [locks row 0!]
    // - B can stand on (0,0) or (1,2) [after A locks row 0 -> B MUST be at (1,2)!]
    // - C is victim at (2,0) or (2,1) [row 2]
    const syntheticCase = {
      ...M01_CASES[0],
      id: 'test_pointing_2step',
      floorplan: {
        size: 3,
        rooms: {
          r1: { id: 'r1', name: 'Зал', theme: Object.values(M01_CASES[0].floorplan.rooms)[0].theme },
          r2: { id: 'r2', name: 'Бар', theme: Object.values(M01_CASES[0].floorplan.rooms)[1].theme },
        },
        roomGrid: [
          ['r1', 'r1', 'r2'],
          ['r1', 'r1', 'r2'],
          ['r1', 'r2', 'r2'],
        ],
        furniture: [
          { r: 0, c: 0, kind: 'chair' as const },
          { r: 0, c: 1, kind: 'chair' as const },
          { r: 1, c: 2, kind: 'chair' as const },
          { r: 2, c: 0, kind: 'sofa' as const },
          { r: 2, c: 1, kind: 'sofa' as const },
        ],
        doors: [],
        windows: [],
        evidence: [],
      },
      evidenceNotes: undefined,
      suspects: [
        {
          ...M01_CASES[0].suspects[0],
          id: 'a',
          name: 'Анна',
          isVictim: false,
          constraints: [
            { type: 'on_furniture' as const, kind: 'chair' as const },
            { type: 'in_room' as const, roomId: 'r1' },
          ],
        },
        {
          ...M01_CASES[0].suspects[1],
          id: 'b',
          name: 'Борис',
          isVictim: false,
          constraints: [
            { type: 'on_furniture' as const, kind: 'chair' as const },
            { type: 'not_in_room' as const, roomId: 'none' },
          ],
        },
        {
          ...M01_CASES[0].suspects[4],
          id: 'v',
          name: 'Виктор',
          isVictim: true,
          constraints: [{ type: 'on_furniture' as const, kind: 'sofa' as const }],
        },
      ],
    };

    // Wait: B can be on (0,0), (0,1), (1,2) -> row 1 has ONLY B -> Hidden single by row 1!
    const hiddenRowHint = computeSmartHint(syntheticCase, {});
    expect(hiddenRowHint.kind).toBe('cross_deduce');
    expect(hiddenRowHint.suspectId).toBe('b');
    expect(hiddenRowHint.cell).toEqual({ r: 1, c: 2 });
    expect(hiddenRowHint.title).toContain('Исключение по ряду');

    // 4x4 synthetic board where every row & col has >= 2 suspects,
    // so step 4b cannot fire, and step 4c (2-step pointing: A locks Row 0 -> B forced to D2) fires!
    const pointingCase = {
      ...M01_CASES[0],
      id: 'test_pointing_4x4',
      floorplan: {
        size: 4,
        rooms: {
          r1: { id: 'r1', name: 'Зал', theme: Object.values(M01_CASES[0].floorplan.rooms)[0].theme },
          r2: { id: 'r2', name: 'Бар', theme: Object.values(M01_CASES[0].floorplan.rooms)[1].theme },
        },
        roomGrid: [
          ['r1', 'r1', 'r1', 'r1'],
          ['r1', 'r1', 'r1', 'r1'],
          ['r1', 'r2', 'r2', 'r1'],
          ['r1', 'r2', 'r2', 'r1'],
        ],
        furniture: [
          { r: 0, c: 0, kind: 'chair' as const },
          { r: 0, c: 1, kind: 'chair' as const },
          { r: 0, c: 2, kind: 'armchair' as const },
          { r: 1, c: 3, kind: 'armchair' as const },
          { r: 1, c: 0, kind: 'sofa' as const },
          { r: 2, c: 0, kind: 'sofa' as const },
          { r: 2, c: 2, kind: 'sofa' as const },
          { r: 3, c: 2, kind: 'sofa' as const },
          { r: 1, c: 1, kind: 'rug' as const },
          { r: 2, c: 1, kind: 'rug' as const },
          { r: 3, c: 1, kind: 'rug' as const },
          { r: 3, c: 3, kind: 'rug' as const },
        ],
        doors: [],
        windows: [],
        evidence: [],
      },
      evidenceNotes: undefined,
      suspects: [
        {
          ...M01_CASES[0].suspects[0],
          id: 'a',
          name: 'Анна',
          isVictim: false,
          constraints: [{ type: 'on_furniture' as const, kind: 'chair' as const }],
        },
        {
          ...M01_CASES[0].suspects[1],
          id: 'b',
          name: 'Борис',
          isVictim: false,
          constraints: [{ type: 'on_furniture' as const, kind: 'armchair' as const }],
        },
        {
          ...M01_CASES[0].suspects[2],
          id: 'c',
          name: 'Вера',
          isVictim: false,
          constraints: [{ type: 'on_furniture' as const, kind: 'sofa' as const }],
        },
        {
          ...M01_CASES[0].suspects[4],
          id: 'v',
          name: 'Виктор',
          isVictim: true,
          constraints: [{ type: 'on_furniture' as const, kind: 'rug' as const }],
        },
      ],
    };

    const pointingHint = computeSmartHint(pointingCase, {});
    expect(pointingHint.kind).toBe('cross_deduce');
    expect(pointingHint.suspectId).toBe('b');
    expect(pointingHint.cell).toEqual({ r: 1, c: 3 });
    expect(pointingHint.title).toContain('Связка в 2 шага');
  });

  it('never leaks locked testimony before the floor clue is inspected', () => {
    const case1 = M01_CASES[0];
    // Place Clara on a walkable open-floor cell (2,2) BEFORE inspecting her champagne glass at (1,0)
    const hint = computeSmartHint(case1, { '2,2': 'clara' }, {});
    expect(hint.kind).toBe('inspect_clue');
    expect(hint.cell).toEqual({ r: 1, c: 0 });
  });

  it('guides M06 killerLies cases cleanly (Opera #09 and Villa 8x8 Finale #16)', () => {
    const opera1 = OPERA_CASES[0];
    // Before inspecting floor clues -> asks to inspect
    const h0 = computeSmartHint(opera1, {}, {});
    expect(h0.kind).toBe('inspect_clue');

    // After inspecting all clues -> gives an actionable honest witness or liar deduction
    const allOperaClues: Record<string, true> = {};
    for (const n of opera1.evidenceNotes ?? []) allOperaClues[`${n.r},${n.c}`] = true;
    const h1 = computeSmartHint(opera1, {}, allOperaClues);
    expect(['deduce_next', 'cross_deduce']).toContain(h1.kind);
    expect(h1.cell).toBeTruthy();

    // 8x8 Finale: when fully solved -> ready_for_verdict
    const finale = VILLA_CASES[3];
    const sol = solveCase(finale, 1).solutions[0];
    const tokens: Record<string, string> = {};
    for (const [id, pos] of Object.entries(sol)) tokens[`${pos.r},${pos.c}`] = id;
    const allFinaleClues: Record<string, true> = {};
    for (const n of finale.evidenceNotes ?? []) allFinaleClues[`${n.r},${n.c}`] = true;
    expect(computeSmartHint(finale, tokens, allFinaleClues).kind).toBe('ready_for_verdict');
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
