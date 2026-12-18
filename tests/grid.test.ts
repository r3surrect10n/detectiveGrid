import { describe, expect, it } from 'vitest';
import { M01_CASES } from '../src/content/campaigns/s01-mirage/m01_cases';
import { EXPRESS_CASES } from '../src/content/campaigns/s01-mirage/s02_express_cases';
import { OPERA_CASES } from '../src/content/campaigns/s01-mirage/s03_opera_cases';
import { VILLA_CASES } from '../src/content/campaigns/s01-mirage/s04_villa_cases';
import { areCellsConnected, canSeeCell, getBlockedCells, solveCase } from '../src/systems/grid/caseVerify';
import {
  computeAutoCrosses,
  createBoardState,
  findRowColConflicts,
  placeSuspectAt,
  setManualXAt,
  undoBoard,
} from '../src/systems/grid/gridState';

describe('M01 cases uniqueness (0% guessing pillar)', () => {
  for (const c of [...M01_CASES, ...EXPRESS_CASES, ...OPERA_CASES, ...VILLA_CASES]) {
    it(`test_case_${c.id}_has_exact_unique_solution_and_killer`, () => {
      const result = solveCase(c, 5);
      expect(result.solutionCount).toBe(1);
      expect(result.killerId).not.toBeNull();
      const killerSuspect = c.suspects.find((s) => s.id === result.killerId);
      expect(killerSuspect?.confession).toBeTruthy();
    });

    it(`${c.id} needs each follow-up to identify the killer`, () => {
      const victim = c.suspects.find((s) => s.isVictim)!;
      expect(victim.constraints).toEqual([{ type: 'alone_with_killer' }]);
      for (const note of c.evidenceNotes!) {
        // The first account contains no placement clue until the item is inspected.
        const suspects = c.suspects.map((s) =>
          s.id === note.followUp.suspectId ? { ...s, constraints: [] } : s,
        );
        const alternatives = solveCase({ ...c, suspects }, 100).solutions;
        const killers = alternatives.map((positions) => {
          const room = (id: string) => c.floorplan.roomGrid[positions[id].r][positions[id].c];
          return suspects.find((s) => !s.isVictim && room(s.id) === room(victim.id))!.id;
        });
        expect(new Set(killers).size).toBeGreaterThan(1);
      }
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

  it('test_are_cells_connected_respects_solid_walls_and_doors', () => {
    const case2 = M01_CASES[1];
    // E3 (2,4 Bar) and D3 (2,3 Hall): separated by solid wall (door was moved to E3-E4)
    expect(areCellsConnected(case2.floorplan, { r: 2, c: 4 }, { r: 2, c: 3 })).toBe(false);
    // E3 (2,4 Bar) and E4 (3,4 Hall): connected via doorway {r:2,c:4,side:'bottom'}
    expect(areCellsConnected(case2.floorplan, { r: 2, c: 4 }, { r: 3, c: 4 })).toBe(true);
    // Same room cells (A1 and A2 in Lounge)
    expect(areCellsConnected(case2.floorplan, { r: 0, c: 0 }, { r: 1, c: 0 })).toBe(true);
  });

  it('test_m05_can_see_cell_passes_doors_and_stops_at_solid_walls', () => {
    const case2 = M01_CASES[1];
    // Same column E: E1 (0,4 Bar) sees E4 (3,4 Hall) straight through doorway E3-E4!
    expect(canSeeCell(case2.floorplan, { r: 0, c: 4 }, { r: 3, c: 4 })).toBe(true);
    // Same row 3: E3 (2,4 Bar) CANNOT see C3 (2,2 Hall) because solid wall between D3 and E3!
    expect(canSeeCell(case2.floorplan, { r: 2, c: 4 }, { r: 2, c: 2 })).toBe(false);
    // Common sense: inside the SAME open room, diagonal visibility IS true!
    expect(canSeeCell(case2.floorplan, { r: 0, c: 4 }, { r: 1, c: 5 })).toBe(true);
    // Across DIFFERENT rooms diagonally is blocked (no direct doorway line)
    expect(canSeeCell(case2.floorplan, { r: 0, c: 4 }, { r: 3, c: 5 })).toBe(false);
    // Same cell is never a sightline
    expect(canSeeCell(case2.floorplan, { r: 0, c: 4 }, { r: 0, c: 4 })).toBe(false);
  });

  it('test_season1_never_uses_not_sees_evidence_in_same_room_as_clue', () => {
    for (const c of [...M01_CASES, ...EXPRESS_CASES, ...OPERA_CASES, ...VILLA_CASES]) {
      const sol = solveCase(c, 1).solutions[0];
      expect(sol).toBeTruthy();
      for (const s of c.suspects) {
        const pos = sol[s.id];
        const suspectRoom = c.floorplan.roomGrid[pos.r][pos.c];
        for (const con of s.constraints) {
          if (con.type === 'not_sees_evidence') {
            const ev = c.floorplan.evidence.find((e) => e.kind === con.kind)!;
            const evRoom = c.floorplan.roomGrid[ev.r][ev.c];
            expect(suspectRoom).not.toBe(evRoom);
          }
        }
      }
    }
  });

  it('test_season1_character_continuity_zero_resurrected_victims_or_freed_killers', () => {
    const allCases = [...M01_CASES, ...EXPRESS_CASES, ...OPERA_CASES, ...VILLA_CASES];
    expect(allCases).toHaveLength(16);
    const deadOrArrested = new Set<string>();
    for (const c of allCases) {
      for (const s of c.suspects) {
        expect(s.portrait).toMatch(/^\.\/assets\/portraits\/[a-z0-9_]+\.webp$/);
        expect(
          deadOrArrested.has(s.id),
          `Continuity violation: ${s.id} (${s.name}) reappeared in ${c.id} after being killed or arrested earlier!`,
        ).toBe(false);
      }
      const res = solveCase(c, 1);
      expect(res.killerId).toBeTruthy();
      const victim = c.suspects.find((s) => s.isVictim)!;
      deadOrArrested.add(victim.id);
      deadOrArrested.add(res.killerId!);

      // Motive prompt must exist, have exactly 1 correct answer, and never leak killer's name
      expect(c.motiveQuestion).toBeTruthy();
      const correctCount = c.motiveQuestion!.options.filter((o) => o.correct).length;
      expect(correctCount).toBe(1);
      const killerSuspect = c.suspects.find((s) => s.id === res.killerId)!;
      const killerToken = killerSuspect.name.split(' ').pop()!.toLowerCase();
      expect(c.motiveQuestion!.prompt.toLowerCase()).not.toContain(killerToken);
    }
  });
});
