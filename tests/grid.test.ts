import { describe, expect, it } from 'vitest';
import { M01_CASES } from '../src/content/campaigns/s01-mirage/m01_cases';
import { getBlockedCells, solveCase } from '../src/systems/grid/caseVerify';
import {
  computeAutoCrosses,
  createBoardState,
  findRowColConflicts,
  placeSuspectAt,
  setManualXAt,
  undoBoard,
} from '../src/systems/grid/gridState';

describe('M01 cases uniqueness (0% guessing pillar)', () => {
  for (const c of M01_CASES) {
    it(`test_case_${c.id}_has_exact_unique_solution_and_killer`, () => {
      const result = solveCase(c, 5);
      expect(result.solutionCount).toBe(1);
      expect(result.killerId).not.toBeNull();
    });
  }
});

describe('M01 grid state pure logic', () => {
  it('test_auto_cross_eliminates_row_and_col_and_restores_on_remove', () => {
    const blocked = getBlockedCells(M01_CASES[0]);
    let board = createBoardState();
    board = setManualXAt(board, 2, 2, true);
    board = placeSuspectAt(board, 0, 1, 'clara');

    const auto1 = computeAutoCrosses(5, board.placedTokens, blocked);
    expect(auto1['0,0']).toBe(true);
    expect(auto1['1,1']).toBeUndefined(); // round_table is blocked
    expect(auto1['2,1']).toBe(true);
    expect(auto1['0,1']).toBeUndefined(); // occupied cell itself

    // Undo restores previous state without losing manual X
    board = undoBoard(board);
    expect(board.placedTokens['0,1']).toBeUndefined();
    expect(board.manualX['2,2']).toBe(true);
  });

  it('test_row_col_conflict_detects_shared_row_and_col', () => {
    let board = createBoardState();
    board = placeSuspectAt(board, 1, 2, 'clara');
    board = placeSuspectAt(board, 1, 4, 'henri');
    const conflicts = findRowColConflicts(board.placedTokens);
    expect(conflicts['1,2']).toBe(true);
    expect(conflicts['1,4']).toBe(true);
  });
});
