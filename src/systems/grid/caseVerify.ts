import { isBlockingFurniture } from '../../view/furnitureMeta';
import type { FloorplanSpec } from '../../view/FloorplanView';
import type { CaseDef, CaseSuspect, ClueConstraint } from './types';

export interface CellPos {
  r: number;
  c: number;
}

export type PlacementMap = Record<string, CellPos>;

export interface SolveResult {
  solutionCount: number;
  solutions: PlacementMap[];
  killerId: string | null;
}

const ORTHO_DIRS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
] as const;

export function getBlockedCells(caseDef: CaseDef): Set<string> {
  const set = new Set<string>();
  for (const f of caseDef.floorplan.furniture) {
    if (isBlockingFurniture(f.kind)) {
      set.add(`${f.r},${f.c}`);
    }
  }
  return set;
}

function isOrthogonalAdjacent(a: CellPos, b: CellPos): boolean {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
}

/**
 * Checks whether two orthogonally adjacent cells are connected directly
 * (same room OR separated by an explicit doorway, NEVER across a solid wall).
 */
export function areCellsConnected(floorplan: FloorplanSpec, a: CellPos, b: CellPos): boolean {
  if (!isOrthogonalAdjacent(a, b)) return false;
  if (floorplan.roomGrid[a.r][a.c] === floorplan.roomGrid[b.r][b.c]) return true;

  const hasDoor = (r: number, c: number, side: 'top' | 'right' | 'bottom' | 'left') =>
    floorplan.doors.some((d) => d.r === r && d.c === c && d.side === side);

  if (b.r === a.r && b.c === a.c + 1) return hasDoor(a.r, a.c, 'right') || hasDoor(b.r, b.c, 'left');
  if (b.r === a.r && b.c === a.c - 1) return hasDoor(a.r, a.c, 'left') || hasDoor(b.r, b.c, 'right');
  if (b.r === a.r + 1 && b.c === a.c) return hasDoor(a.r, a.c, 'bottom') || hasDoor(b.r, b.c, 'top');
  if (b.r === a.r - 1 && b.c === a.c) return hasDoor(a.r, a.c, 'top') || hasDoor(b.r, b.c, 'bottom');
  return false;
}

/**
 * M05 Line of Sight (common-sense doorway rule):
 * - Inside the SAME room, a witness naturally sees every other cell in that room.
 * - Across DIFFERENT rooms, a witness can see `target` ONLY along a straight
 *   orthogonal line (same row or same column) passing through open doorways
 *   with no solid walls in between.
 */
export function canSeeCell(floorplan: FloorplanSpec, from: CellPos, target: CellPos): boolean {
  if (from.r === target.r && from.c === target.c) return false;
  if (floorplan.roomGrid[from.r][from.c] === floorplan.roomGrid[target.r][target.c]) {
    return true;
  }
  if (from.r !== target.r && from.c !== target.c) return false;

  const dr = Math.sign(target.r - from.r);
  const dc = Math.sign(target.c - from.c);
  let cur: CellPos = { r: from.r, c: from.c };

  while (cur.r !== target.r || cur.c !== target.c) {
    const next: CellPos = { r: cur.r + dr, c: cur.c + dc };
    if (!areCellsConnected(floorplan, cur, next)) return false;
    cur = next;
  }
  return true;
}

export interface SightlineRay {
  from: CellPos;
  to: CellPos;
  cells: CellPos[];
  passesDoor: boolean;
}

/**
 * Computes the 4 orthogonal sightline rays radiating from `origin` until each hits
 * a solid wall or board edge. Used to render the golden sightline beam in Chapter 2
 * when the player taps an evidence prop.
 */
export function getSightlineRays(floorplan: FloorplanSpec, origin: CellPos): SightlineRay[] {
  const rays: SightlineRay[] = [];
  const originRoom = floorplan.roomGrid[origin.r][origin.c];
  for (const [dr, dc] of ORTHO_DIRS) {
    const cells: CellPos[] = [];
    let cur: CellPos = { r: origin.r, c: origin.c };
    let passesDoor = false;
    while (true) {
      const next: CellPos = { r: cur.r + dr, c: cur.c + dc };
      if (
        next.r < 0 ||
        next.c < 0 ||
        next.r >= floorplan.size ||
        next.c >= floorplan.size
      ) {
        break;
      }
      if (!areCellsConnected(floorplan, cur, next)) break;
      if (floorplan.roomGrid[next.r][next.c] !== originRoom) {
        passesDoor = true;
      }
      cells.push(next);
      cur = next;
    }
    if (cells.length > 0) {
      rays.push({
        from: origin,
        to: cells[cells.length - 1],
        cells,
        passesDoor,
      });
    }
  }
  return rays;
}

export function satisfiesUnaryConstraint(
  caseDef: CaseDef,
  pos: CellPos,
  constraint: ClueConstraint,
): boolean {
  const { floorplan } = caseDef;
  const { r, c } = pos;
  const roomId = floorplan.roomGrid[r][c];

  switch (constraint.type) {
    case 'in_room':
      return roomId === constraint.roomId;
    case 'not_in_room':
      return roomId !== constraint.roomId;
    case 'on_furniture':
      return floorplan.furniture.some((f) => f.r === r && f.c === c && f.kind === constraint.kind);
    case 'empty_floor':
      return !floorplan.furniture.some((f) => f.r === r && f.c === c);
    case 'adjacent_to_furniture':
      return ORTHO_DIRS.some(([dr, dc]) => {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= floorplan.size || nc >= floorplan.size) return false;
        return floorplan.furniture.some(
          (f) => f.r === nr && f.c === nc && f.kind === constraint.kind,
        );
      });
    case 'adjacent_to_window':
      return floorplan.windows.some((w) => w.r === r && w.c === c);
    case 'not_adjacent_to_window':
      return !floorplan.windows.some((w) => w.r === r && w.c === c);
    case 'on_or_adjacent_evidence':
      return floorplan.evidence.some(
        (ev) =>
          ev.kind === constraint.kind &&
          ((ev.r === r && ev.c === c) || areCellsConnected(floorplan, pos, ev)),
      );
    case 'sees_evidence':
      return floorplan.evidence.some(
        (ev) => ev.kind === constraint.kind && canSeeCell(floorplan, pos, ev),
      );
    case 'not_sees_evidence':
      return floorplan.evidence.every(
        (ev) => ev.kind !== constraint.kind || !canSeeCell(floorplan, pos, ev),
      );
    case 'sees_furniture':
      return floorplan.furniture.some(
        (f) => f.kind === constraint.kind && canSeeCell(floorplan, pos, f),
      );
    case 'in_row':
      return r === constraint.row;
    case 'in_col':
      return c === constraint.col;
    default:
      return true;
  }
}

function satisfiesRelationalConstraint(
  caseDef: CaseDef,
  pos: CellPos,
  constraint: ClueConstraint,
  placed: PlacementMap,
): boolean {
  const { floorplan } = caseDef;
  const roomId = floorplan.roomGrid[pos.r][pos.c];

  switch (constraint.type) {
    case 'north_of': {
      const t = placed[constraint.targetId];
      return !t || pos.r < t.r;
    }
    case 'south_of': {
      const t = placed[constraint.targetId];
      return !t || pos.r > t.r;
    }
    case 'west_of': {
      const t = placed[constraint.targetId];
      return !t || pos.c < t.c;
    }
    case 'east_of': {
      const t = placed[constraint.targetId];
      return !t || pos.c > t.c;
    }
    case 'adjacent_to_person': {
      const t = placed[constraint.targetId];
      return !t || areCellsConnected(floorplan, pos, t);
    }
    case 'same_room_as': {
      const t = placed[constraint.targetId];
      return !t || floorplan.roomGrid[t.r][t.c] === roomId;
    }
    case 'not_same_room_as': {
      const t = placed[constraint.targetId];
      return !t || floorplan.roomGrid[t.r][t.c] !== roomId;
    }
    default:
      return true;
  }
}

function checkGlobalRoomRules(caseDef: CaseDef, placed: PlacementMap): string | null {
  const { floorplan, suspects } = caseDef;
  const byRoom = new Map<string, string[]>();
  for (const s of suspects) {
    const p = placed[s.id];
    if (!p) return null;
    const roomId = floorplan.roomGrid[p.r][p.c];
    const list = byRoom.get(roomId) ?? [];
    list.push(s.id);
    byRoom.set(roomId, list);
  }

  for (const s of suspects) {
    const p = placed[s.id];
    const roomId = floorplan.roomGrid[p.r][p.c];
    const occupants = byRoom.get(roomId) ?? [];
    for (const c of s.constraints) {
      if (c.type === 'alone_in_room' && occupants.length !== 1) {
        return null;
      }
      if (c.type === 'alone_with_killer' && occupants.length !== 2) {
        return null;
      }
    }
  }

  const victim = suspects.find((s) => s.isVictim);
  if (!victim) return 'no-victim';
  const vp = placed[victim.id];
  const vRoom = floorplan.roomGrid[vp.r][vp.c];
  const occupants = byRoom.get(vRoom) ?? [];
  if (occupants.length !== 2) return null;
  const killer = occupants.find((id) => id !== victim.id) ?? null;
  return killer;
}

export function getCandidateCells(
  caseDef: CaseDef,
  suspect: CaseSuspect,
  invertForLiar = false,
): CellPos[] {
  const blocked = getBlockedCells(caseDef);
  const { size } = caseDef.floorplan;
  const cells: CellPos[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (blocked.has(`${r},${c}`)) continue;
      const pos = { r, c };
      const ok = invertForLiar
        ? suspect.constraints.every((con) => {
            // Only unary constraints are negated here; relational constraints are negated during placement check
            const isUnary =
              con.type === 'in_room' ||
              con.type === 'not_in_room' ||
              con.type === 'on_furniture' ||
              con.type === 'empty_floor' ||
              con.type === 'adjacent_to_furniture' ||
              con.type === 'adjacent_to_window' ||
              con.type === 'not_adjacent_to_window' ||
              con.type === 'on_or_adjacent_evidence' ||
              con.type === 'sees_evidence' ||
              con.type === 'not_sees_evidence' ||
              con.type === 'sees_furniture' ||
              con.type === 'in_row' ||
              con.type === 'in_col';
            return isUnary ? !satisfiesUnaryConstraint(caseDef, pos, con) : true;
          })
        : suspect.constraints.every((con) => satisfiesUnaryConstraint(caseDef, pos, con));
      if (ok) cells.push(pos);
    }
  }
  return cells;
}

type RelationalConstraint = Extract<
  ClueConstraint,
  {
    type:
      | 'north_of'
      | 'south_of'
      | 'west_of'
      | 'east_of'
      | 'adjacent_to_person'
      | 'same_room_as'
      | 'not_same_room_as';
  }
>;

function isRelationalType(con: ClueConstraint): con is RelationalConstraint {
  return (
    con.type === 'north_of' ||
    con.type === 'south_of' ||
    con.type === 'west_of' ||
    con.type === 'east_of' ||
    con.type === 'adjacent_to_person' ||
    con.type === 'same_room_as' ||
    con.type === 'not_same_room_as'
  );
}

function satisfiesRelationalForSuspect(
  caseDef: CaseDef,
  pos: CellPos,
  suspect: CaseSuspect,
  placed: PlacementMap,
  isLiar: boolean,
): boolean {
  return suspect.constraints.every((con) => {
    if (!isRelationalType(con)) return true;
    const t = placed[con.targetId];
    if (!t) return true;
    const holds = satisfiesRelationalConstraint(caseDef, pos, con, placed);
    return isLiar ? !holds : holds;
  });
}

function solveWithOptionalLiar(
  caseDef: CaseDef,
  liarId: string | null,
  maxSolutions: number,
  solutions: PlacementMap[],
  onFirstKiller: (killer: string | null) => void,
): void {
  const { size } = caseDef.floorplan;
  const suspectsWithCandidates = caseDef.suspects
    .map((s) => ({
      suspect: s,
      isLiar: liarId !== null && s.id === liarId,
      candidates: getCandidateCells(caseDef, s, liarId !== null && s.id === liarId),
    }))
    .sort((a, b) => a.candidates.length - b.candidates.length);

  const usedRows = new Array<boolean>(size).fill(false);
  const usedCols = new Array<boolean>(size).fill(false);
  const placed: PlacementMap = {};

  function backtrack(idx: number): void {
    if (solutions.length >= maxSolutions) return;
    if (idx === suspectsWithCandidates.length) {
      const killer = checkGlobalRoomRules(caseDef, placed);
      if (killer !== null) {
        if (liarId !== null && killer !== liarId) return;
        solutions.push({ ...placed });
        if (solutions.length === 1) {
          onFirstKiller(killer === 'no-victim' ? null : killer);
        }
      }
      return;
    }

    const { suspect, isLiar, candidates } = suspectsWithCandidates[idx];
    for (const pos of candidates) {
      if (usedRows[pos.r] || usedCols[pos.c]) continue;

      let ok = satisfiesRelationalForSuspect(caseDef, pos, suspect, placed, isLiar);
      if (ok) {
        placed[suspect.id] = pos;
        for (let prev = 0; prev < idx; prev++) {
          const prevEntry = suspectsWithCandidates[prev];
          const prevPos = placed[prevEntry.suspect.id];
          if (
            !satisfiesRelationalForSuspect(
              caseDef,
              prevPos,
              prevEntry.suspect,
              placed,
              prevEntry.isLiar,
            )
          ) {
            ok = false;
            break;
          }
        }
        delete placed[suspect.id];
      }
      if (!ok) continue;

      usedRows[pos.r] = true;
      usedCols[pos.c] = true;
      placed[suspect.id] = pos;
      backtrack(idx + 1);
      delete placed[suspect.id];
      usedRows[pos.r] = false;
      usedCols[pos.c] = false;
      if (solutions.length >= maxSolutions) return;
    }
  }

  backtrack(0);
}

export function solveCase(caseDef: CaseDef, maxSolutions = 2): SolveResult {
  const solutions: PlacementMap[] = [];
  let killerId: string | null = null;
  const setFirstKiller = (k: string | null) => {
    if (killerId === null) killerId = k;
  };

  if (caseDef.killerLies) {
    // M06: Exactly one living suspect (the killer) violates ALL of their placement constraints,
    // while every innocent suspect satisfies all of theirs.
    for (const candidate of caseDef.suspects) {
      if (candidate.isVictim) continue;
      // Liar must have at least one active placement constraint to lie about (unless unlocked yet)
      if (candidate.constraints.length === 0) {
        solveWithOptionalLiar(caseDef, candidate.id, maxSolutions, solutions, setFirstKiller);
      } else {
        solveWithOptionalLiar(caseDef, candidate.id, maxSolutions, solutions, setFirstKiller);
      }
      if (solutions.length >= maxSolutions) break;
    }
  } else {
    solveWithOptionalLiar(caseDef, null, maxSolutions, solutions, setFirstKiller);
  }

  return {
    solutionCount: solutions.length,
    solutions,
    killerId,
  };
}
