import {
  areCellsConnected,
  getBlockedCells,
  getCandidateCells,
  solveCase,
  type CellPos,
  type PlacementMap,
} from '../grid/caseVerify';
import { findRowColConflicts } from '../grid/gridState';
import type { CaseDef, CaseSuspect, ClueConstraint } from '../grid/types';

export type HintKind = 'fix_mistake' | 'deduce_next' | 'cross_deduce' | 'ready_for_verdict';

export interface SmartHint {
  kind: HintKind;
  suspectId: string | null;
  cell: CellPos | null;
  title: string;
  explanation: string;
}

const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export function formatCoord(pos: CellPos): string {
  return `${COLS[pos.c]}${pos.r + 1}`;
}

function parsePlacedToMap(placedTokens: Record<string, string>): PlacementMap {
  const map: PlacementMap = {};
  for (const [key, id] of Object.entries(placedTokens)) {
    const [r, c] = key.split(',').map(Number);
    map[id] = { r, c };
  }
  return map;
}

function fitsRelativeToPlaced(
  caseDef: CaseDef,
  pos: CellPos,
  constraint: ClueConstraint,
  placed: PlacementMap,
): boolean {
  const roomId = caseDef.floorplan.roomGrid[pos.r][pos.c];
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
      return !t || areCellsConnected(caseDef.floorplan, pos, t);
    }
    case 'same_room_as': {
      const t = placed[constraint.targetId];
      return !t || caseDef.floorplan.roomGrid[t.r][t.c] === roomId;
    }
    case 'not_same_room_as': {
      const t = placed[constraint.targetId];
      return !t || caseDef.floorplan.roomGrid[t.r][t.c] !== roomId;
    }
    default:
      return true;
  }
}

function explainConstraints(caseDef: CaseDef, suspect: CaseSuspect, cell: CellPos): string {
  const coord = formatCoord(cell);
  const room = caseDef.floorplan.rooms[caseDef.floorplan.roomGrid[cell.r][cell.c]];
  const hints: string[] = [];

  for (const c of suspect.constraints) {
    if (c.type === 'on_furniture') {
      hints.push(c.kind === 'chair' ? 'места со стульями' : 'подходящую мебель');
    } else if (c.type === 'adjacent_to_furniture') {
      hints.push(c.kind === 'piano' ? 'места вплотную к роялю' : 'места рядом с мебелью');
    } else if (c.type === 'adjacent_to_window') hints.push('клетку у окна');
    else if (c.type === 'not_adjacent_to_window') hints.push('место вдали от окна');
    else if (c.type === 'on_or_adjacent_evidence') hints.push('вещдок на полу');
    else if (c.type === 'in_room' || c.type === 'not_in_room') hints.push(`комнату «${room.name}»`);
    else if (c.type === 'same_room_as' || c.type === 'south_of' || c.type === 'north_of') {
      hints.push('связь с другим гостем');
    }
  }

  const uniqueReasons = Array.from(new Set(hints)).slice(0, 2);
  const reasonStr =
    uniqueReasons.length > 0
      ? `Если учесть ${uniqueReasons.join(' и ')} вместе с уже занятыми рядами/столбцами`
      : 'С учётом уже занятых рядов и столбцов';

  return `${reasonStr}, для «${suspect.name}» остаётся ровно одна клетка — ${coord}.`;
}

export function computeSmartHint(
  caseDef: CaseDef,
  placedTokens: Record<string, string>,
): SmartHint {
  const solved = solveCase(caseDef, 1);
  const solution = solved.solutions[0];
  if (!solution) {
    return {
      kind: 'ready_for_verdict',
      suspectId: null,
      cell: null,
      title: 'Не удалось проверить дело',
      explanation: 'У этого дела нет валидного решения.',
    };
  }

  const placedMap = parsePlacedToMap(placedTokens);
  const conflicts = findRowColConflicts(placedTokens);

  // 1. First flag any row/column conflict
  const conflictKeys = Object.keys(conflicts);
  if (conflictKeys.length > 0) {
    const key = conflictKeys[0];
    const suspectId = placedTokens[key];
    const suspect = caseDef.suspects.find((s) => s.id === suspectId);
    const [r, c] = key.split(',').map(Number);
    return {
      kind: 'fix_mistake',
      suspectId,
      cell: { r, c },
      title: `Конфликт на клетке ${formatCoord({ r, c })}`,
      explanation: `«${suspect?.name ?? suspectId}» делит строку или столбец с другим персонажем — по правилам Murdoku в каждом ряду и столбце ровно один человек.`,
    };
  }

  // 2. Flag any suspect currently placed on the wrong cell
  for (const s of caseDef.suspects) {
    const current = placedMap[s.id];
    const expected = solution[s.id];
    if (current && (current.r !== expected.r || current.c !== expected.c)) {
      return {
        kind: 'fix_mistake',
        suspectId: s.id,
        cell: current,
        title: `Перепроверь «${s.name}»`,
        explanation: `Позиция ${formatCoord(current)} не сходится с показаниями «${s.name}» или других гостей. Сними фишку и перечитай показание.`,
      };
    }
  }

  // 3. All placed correctly!
  if (Object.keys(placedMap).length === caseDef.suspects.length) {
    return {
      kind: 'ready_for_verdict',
      suspectId: null,
      cell: null,
      title: 'План полностью верен!',
      explanation:
        'Все персонажи стоят на своих местах! Посмотри, кто остался наедине с жертвой в одной комнате, и нажми «ВЕРДИКТ», чтобы вынести обвинение.',
    };
  }

  // 4. Find an unplaced suspect with EXACTLY 1 remaining valid cell (pure logical deduction!)
  const usedRows = new Set<number>(Object.values(placedMap).map((p) => p.r));
  const usedCols = new Set<number>(Object.values(placedMap).map((p) => p.c));
  const blocked = getBlockedCells(caseDef);

  const unplaced = caseDef.suspects.filter((s) => !placedMap[s.id]);
  let bestFallback: { suspect: CaseSuspect; count: number } | null = null;

  for (const s of unplaced) {
    const validNow = getCandidateCells(caseDef, s).filter((pos) => {
      if (usedRows.has(pos.r) || usedCols.has(pos.c)) return false;
      if (blocked.has(`${pos.r},${pos.c}`)) return false;
      return s.constraints.every((con) => fitsRelativeToPlaced(caseDef, pos, con, placedMap));
    });

    if (validNow.length === 1) {
      const target = validNow[0];
      return {
        kind: 'deduce_next',
        suspectId: s.id,
        cell: target,
        title: `Логический шаг: ${s.name}`,
        explanation: explainConstraints(caseDef, s, target),
      };
    }

    if (!bestFallback || validNow.length < bestFallback.count) {
      bestFallback = { suspect: s, count: validNow.length };
    }
  }

  // 5. Fallback for multi-step cross-deduction (still guides without auto-placing)
  const targetSuspect = bestFallback?.suspect ?? unplaced[0];
  const expectedCell = solution[targetSuspect.id];
  return {
    kind: 'cross_deduce',
    suspectId: targetSuspect.id,
    cell: expectedCell,
    title: `Сопоставь показания: ${targetSuspect.name}`,
    explanation: `Если объединить показание «${targetSuspect.name}» с ограничениями комнат и остальных гостей, единственное непротиворечивое место — ${formatCoord(expectedCell)}.`,
  };
}
