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

export type HintKind =
  | 'fix_mistake'
  | 'inspect_clue'
  | 'deduce_next'
  | 'cross_deduce'
  | 'ready_for_verdict';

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
    else if (c.type === 'sees_evidence') hints.push('прямой обзор вещдока сквозь проём');
    else if (c.type === 'not_sees_evidence') hints.push('место вне линии обзора вещдока');
    else if (c.type === 'sees_furniture') hints.push('прямой обзор мебели без стен');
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
  inspectedEvidence?: Record<string, boolean>,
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

  // Identify suspects whose full testimony is still locked behind an uninspected Story floor clue
  const lockedByClue = new Map<string, { r: number; c: number; title: string }>();
  if (inspectedEvidence && caseDef.evidenceNotes) {
    for (const note of caseDef.evidenceNotes) {
      if (!inspectedEvidence[`${note.r},${note.c}`]) {
        lockedByClue.set(note.followUp.suspectId, {
          r: note.r,
          c: note.c,
          title: note.title,
        });
      }
    }
  }

  // 1. First flag any row/column conflict (always visible from basic rules)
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

  // Build the player's currently known case (locked suspects have no placement constraints yet!)
  const knownCaseDef: CaseDef =
    lockedByClue.size > 0
      ? {
          ...caseDef,
          suspects: caseDef.suspects.map((s) =>
            lockedByClue.has(s.id) ? { ...s, constraints: [] } : s,
          ),
        }
      : caseDef;

  // 2. Flag any suspect placed in direct violation of ALREADY-KNOWN constraints
  // (In M06 killerLies cases, skip single-suspect constraint checks while clues are locked
  // so we never falsely flag the killer's true position as a mistake!)
  if (!caseDef.killerLies) {
    for (const s of knownCaseDef.suspects) {
      const current = placedMap[s.id];
      if (!current) continue;
      const validForKnown = getCandidateCells(knownCaseDef, s).some(
        (pos) =>
          pos.r === current.r &&
          pos.c === current.c &&
          s.constraints.every((con) => fitsRelativeToPlaced(knownCaseDef, pos, con, placedMap)),
      );
      if (!validForKnown) {
        return {
          kind: 'fix_mistake',
          suspectId: s.id,
          cell: current,
          title: `Перепроверь «${s.name}»`,
          explanation: `Позиция ${formatCoord(current)} противоречит уже открытому показанию «${s.name}». Сними фишку и перечитай показание.`,
        };
      }
    }
  }

  // If all clues are inspected, also flag any subtle deduction error against the unique solution
  if (lockedByClue.size === 0) {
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
  }

  // 3. All placed correctly (and all clues inspected)!
  if (Object.keys(placedMap).length === caseDef.suspects.length && lockedByClue.size === 0) {
    return {
      kind: 'ready_for_verdict',
      suspectId: null,
      cell: null,
      title: 'План полностью верен!',
      explanation: caseDef.killerLies
        ? 'Все персонажи на местах! Проверь, кто остался наедине с жертвой и чьё показание полностью ложно — и жми «ВЕРДИКТ».'
        : 'Все персонажи стоят на своих местах! Посмотри, кто остался наедине с жертвой в одной комнате, и нажми «ВЕРДИКТ», чтобы вынести обвинение.',
    };
  }

  // 4. Compute valid candidate cells using ONLY ALREADY-KNOWN constraints (never leak locked testimonies!)
  const usedRows = new Set<number>(Object.values(placedMap).map((p) => p.r));
  const usedCols = new Set<number>(Object.values(placedMap).map((p) => p.c));
  const blocked = getBlockedCells(knownCaseDef);
  const unplaced = knownCaseDef.suspects.filter((s) => !placedMap[s.id]);

  // For M06 killerLies cases: if clues are still uninspected, guide to inspect them first!
  if (caseDef.killerLies && lockedByClue.size > 0) {
    const [lockedSuspectId, pendingClue] = Array.from(lockedByClue.entries())[0];
    const lockedSuspect = caseDef.suspects.find((s) => s.id === lockedSuspectId);
    return {
      kind: 'inspect_clue',
      suspectId: lockedSuspectId,
      cell: { r: pendingClue.r, c: pendingClue.c },
      title: `Осмотри улику на полу: ${formatCoord(pendingClue)}`,
      explanation: `Нажми на предмет в клетке ${formatCoord(pendingClue)} — в деле с лжецом без осмотра показания «${lockedSuspect?.name ?? 'свидетеля'}» нельзя поймать противоречие. Лупа не потрачена.`,
    };
  }

  // For M06 killerLies cases (all clues open): guide toward innocent witnesses with 1 valid cell,
  // or reveal the caught liar if only liar/victim remain!
  if (caseDef.killerLies) {
    for (const s of unplaced) {
      if (s.isVictim || s.id === solved.killerId) continue;
      const validNow = getCandidateCells(knownCaseDef, s).filter((pos) => {
        if (usedRows.has(pos.r) || usedCols.has(pos.c)) return false;
        if (blocked.has(`${pos.r},${pos.c}`)) return false;
        return s.constraints.every((con) => fitsRelativeToPlaced(knownCaseDef, pos, con, placedMap));
      });
      if (validNow.length === 1) {
        const target = validNow[0];
        return {
          kind: 'deduce_next',
          suspectId: s.id,
          cell: target,
          title: `Правдивый свидетель: ${s.name}`,
          explanation: `${explainConstraints(knownCaseDef, s, target)} Его показание не противоречит остальным.`,
        };
      }
    }
    const targetSuspect =
      unplaced.find((s) => s.id === solved.killerId) ?? unplaced[0];
    const expectedCell = solution[targetSuspect.id];
    const isLiar = targetSuspect.id === solved.killerId;
    return {
      kind: 'cross_deduce',
      suspectId: targetSuspect.id,
      cell: expectedCell,
      title: isLiar
        ? `Пойман на лжи: ${targetSuspect.name}`
        : `Сопоставь показания: ${targetSuspect.name}`,
      explanation: isLiar
        ? `Показание «${targetSuspect.name}» противоречит честным свидетелям — значит он(а) и есть лжец-убийца! С учётом свободных рядов и столбцов его место — ${formatCoord(expectedCell)}.`
        : `Если сравнить честные показания и исключить противоречие лжеца, для «${targetSuspect.name}» остаётся клетка ${formatCoord(expectedCell)}.`,
    };
  }

  const candidatesById = new Map<string, CellPos[]>();
  let bestFallback: { suspect: CaseSuspect; count: number } | null = null;

  for (const s of unplaced) {
    const validNow = getCandidateCells(knownCaseDef, s).filter((pos) => {
      if (usedRows.has(pos.r) || usedCols.has(pos.c)) return false;
      if (blocked.has(`${pos.r},${pos.c}`)) return false;
      return s.constraints.every((con) => fitsRelativeToPlaced(knownCaseDef, pos, con, placedMap));
    });
    candidatesById.set(s.id, validNow);

    // 4a. Direct 1-step naked single from ALREADY-UNLOCKED testimonies only
    if (!lockedByClue.has(s.id) && validNow.length === 1) {
      const target = validNow[0];
      return {
        kind: 'deduce_next',
        suspectId: s.id,
        cell: target,
        title: `Логический шаг: ${s.name}`,
        explanation: explainConstraints(knownCaseDef, s, target),
      };
    }

    if (!bestFallback || validNow.length < bestFallback.count) {
      bestFallback = { suspect: s, count: validNow.length };
    }
  }

  // If player has uninspected Story floor clues and no immediate unlocked 1-step move, guide to inspect a clue!
  if (lockedByClue.size > 0) {
    const [lockedSuspectId, pendingClue] = Array.from(lockedByClue.entries())[0];
    const lockedSuspect = caseDef.suspects.find((s) => s.id === lockedSuspectId);
    return {
      kind: 'inspect_clue',
      suspectId: lockedSuspectId,
      cell: { r: pendingClue.r, c: pendingClue.c },
      title: `Осмотри улику на полу: ${formatCoord(pendingClue)}`,
      explanation: `Нажми на предмет в клетке ${formatCoord(pendingClue)} — без осмотра этой улики «${lockedSuspect?.name ?? 'свидетель'}» ещё не раскрыл(а) главную деталь. Лупа не потрачена.`,
    };
  }

  // 4b. Hidden Single by Row or Column (only ONE unplaced suspect can occupy an empty row or column)
  const size = caseDef.floorplan.size;
  for (let r = 0; r < size; r++) {
    if (usedRows.has(r)) continue;
    const capable = unplaced.filter((s) =>
      (candidatesById.get(s.id) ?? []).some((pos) => pos.r === r),
    );
    if (capable.length === 1) {
      const s = capable[0];
      const inRow = (candidatesById.get(s.id) ?? []).filter((pos) => pos.r === r);
      if (inRow.length === 1) {
        return {
          kind: 'cross_deduce',
          suspectId: s.id,
          cell: inRow[0],
          title: `Исключение по ряду: ${s.name}`,
          explanation: `В ряду ${r + 1} никто из остальных гостей не может встать по своим показаниям — значит этот ряд точно за «${s.name}», единственная клетка ${formatCoord(inRow[0])}.`,
        };
      }
    }
  }

  for (let c = 0; c < size; c++) {
    if (usedCols.has(c)) continue;
    const capable = unplaced.filter((s) =>
      (candidatesById.get(s.id) ?? []).some((pos) => pos.c === c),
    );
    if (capable.length === 1) {
      const s = capable[0];
      const inCol = (candidatesById.get(s.id) ?? []).filter((pos) => pos.c === c);
      if (inCol.length === 1) {
        return {
          kind: 'cross_deduce',
          suspectId: s.id,
          cell: inCol[0],
          title: `Исключение по столбцу: ${s.name}`,
          explanation: `В столбце ${COLS[c]} никто из остальных гостей не может встать — значит этот столбец принадлежит «${s.name}», единственная клетка ${formatCoord(inCol[0])}.`,
        };
      }
    }
  }

  // 4c. 2-Step Row/Column Pointing Propagation (Suspect A locks a row/col -> leaves Suspect B with 1 cell!)
  for (const locker of unplaced) {
    const lockerCells = candidatesById.get(locker.id) ?? [];
    if (lockerCells.length < 2) continue;
    const rows = new Set(lockerCells.map((p) => p.r));
    const cols = new Set(lockerCells.map((p) => p.c));

    if (rows.size === 1) {
      const lockedRow = lockerCells[0].r;
      for (const other of unplaced) {
        if (other.id === locker.id) continue;
        const remaining = (candidatesById.get(other.id) ?? []).filter((p) => p.r !== lockedRow);
        if (remaining.length === 1) {
          return {
            kind: 'cross_deduce',
            suspectId: other.id,
            cell: remaining[0],
            title: `Связка в 2 шага: ${locker.name} → ${other.name}`,
            explanation: `Все возможные места «${locker.name}» лежат в ряду ${lockedRow + 1}, значит этот ряд уже занят. Если вычеркнуть ряд ${lockedRow + 1}, для «${other.name}» остаётся ровно одна клетка — ${formatCoord(remaining[0])}.`,
          };
        }
      }
    }

    if (cols.size === 1) {
      const lockedCol = lockerCells[0].c;
      for (const other of unplaced) {
        if (other.id === locker.id) continue;
        const remaining = (candidatesById.get(other.id) ?? []).filter((p) => p.c !== lockedCol);
        if (remaining.length === 1) {
          return {
            kind: 'cross_deduce',
            suspectId: other.id,
            cell: remaining[0],
            title: `Связка в 2 шага: ${locker.name} → ${other.name}`,
            explanation: `Все возможные места «${locker.name}» находятся в столбце ${COLS[lockedCol]}, значит этот столбец точно занят. Без столбца ${COLS[lockedCol]} для «${other.name}» остаётся ровно одна клетка — ${formatCoord(remaining[0])}.`,
          };
        }
      }
    }
  }

  // 4d. Victim Room Exclusivity (victim already placed in room R -> only 1 unplaced living suspect can enter R)
  const victim = caseDef.suspects.find((s) => s.isVictim);
  if (victim && placedMap[victim.id]) {
    const vPos = placedMap[victim.id];
    const vRoomId = caseDef.floorplan.roomGrid[vPos.r][vPos.c];
    const vRoom = caseDef.floorplan.rooms[vRoomId];
    const canJoinVictim = unplaced.filter((s) =>
      (candidatesById.get(s.id) ?? []).some(
        (pos) => caseDef.floorplan.roomGrid[pos.r][pos.c] === vRoomId,
      ),
    );
    if (canJoinVictim.length === 1) {
      const killerCand = canJoinVictim[0];
      const inRoom = (candidatesById.get(killerCand.id) ?? []).filter(
        (pos) => caseDef.floorplan.roomGrid[pos.r][pos.c] === vRoomId,
      );
      if (inRoom.length === 1) {
        return {
          kind: 'cross_deduce',
          suspectId: killerCand.id,
          cell: inRoom[0],
          title: `Комната жертвы: ${killerCand.name}`,
          explanation: `С «${victim.name}» в комнате «${vRoom.name}» обязан быть ровно один человек — по показаниям туда может попасть только «${killerCand.name}» (${formatCoord(inRoom[0])}).`,
        };
      }
    }
  }

  // 5. Fallback for deeper 3+ step cross-deduction (still guides without auto-placing)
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
