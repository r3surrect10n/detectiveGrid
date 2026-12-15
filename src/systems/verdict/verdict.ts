import verdictTuning from '../../data/tuning/verdict.json';
import { solveCase } from '../grid/caseVerify';
import { findRowColConflicts } from '../grid/gridState';
import type { CaseDef } from '../grid/types';

export type VerdictReason =
  | 'incomplete'
  | 'row_col_conflict'
  | 'wrong_placement'
  | 'wrong_killer'
  | 'solved';

export interface VerdictEvaluation {
  ok: boolean;
  reason: VerdictReason;
  stars: number;
  misplacedCount: number;
  killerId: string | null;
  killerName: string | null;
  killerRoomName: string | null;
  confession: string | null;
  message: string;
}

export function calculateStars(hintsUsed: number, wrongVerdicts: number): number {
  const totalMistakes = hintsUsed + wrongVerdicts;
  if (totalMistakes <= verdictTuning.stars3MaxMistakes) return 3;
  if (totalMistakes <= verdictTuning.stars2MaxMistakes) return 2;
  return 1;
}

export function splitSymmetricalRows<T>(items: readonly T[]): T[][] {
  const n = items.length;
  if (n <= 3) return [items.slice()];
  if (n === 4) return [items.slice(0, 2), items.slice(2, 4)];
  if (n === 5) return [items.slice(0, 3), items.slice(3, 5)];
  if (n === 6) return [items.slice(0, 3), items.slice(3, 6)];
  const topCount = Math.ceil(n / 2);
  return [items.slice(0, topCount), items.slice(topCount)];
}

export function evaluateAccusation(
  caseDef: CaseDef,
  placedTokens: Record<string, string>,
  accusedSuspectId: string,
  hintsUsed: number,
  wrongVerdicts: number,
): VerdictEvaluation {
  const totalSuspects = caseDef.suspects.length;
  const placedCount = Object.keys(placedTokens).length;

  if (placedCount < totalSuspects) {
    return {
      ok: false,
      reason: 'incomplete',
      stars: 0,
      misplacedCount: totalSuspects - placedCount,
      killerId: null,
      killerName: null,
      killerRoomName: null,
      confession: null,
      message: `Сначала расставь всех на плане: сейчас на карте ${placedCount} из ${totalSuspects}.`,
    };
  }

  if (Object.keys(findRowColConflicts(placedTokens)).length > 0) {
    return {
      ok: false,
      reason: 'row_col_conflict',
      stars: 0,
      misplacedCount: 0,
      killerId: null,
      killerName: null,
      killerRoomName: null,
      confession: null,
      message:
        'На плане нарушение: два человека стоят в одном ряду или столбце (подсвечены красным).',
    };
  }

  const solved = solveCase(caseDef, 1);
  const solution = solved.solutions[0];
  if (!solution || !solved.killerId) {
    return {
      ok: false,
      reason: 'wrong_placement',
      stars: 0,
      misplacedCount: totalSuspects,
      killerId: null,
      killerName: null,
      killerRoomName: null,
      confession: null,
      message: 'Ошибка проверки дела.',
    };
  }

  let misplacedCount = 0;
  for (const s of caseDef.suspects) {
    const target = solution[s.id];
    const placedKey = Object.entries(placedTokens).find(([, id]) => id === s.id)?.[0];
    if (placedKey !== `${target.r},${target.c}`) {
      misplacedCount++;
    }
  }

  if (misplacedCount > 0) {
    return {
      ok: false,
      reason: 'wrong_placement',
      stars: 0,
      misplacedCount,
      killerId: null,
      killerName: null,
      killerRoomName: null,
      confession: null,
      message: `Картина преступления ещё не сходится: ${misplacedCount} ${
        misplacedCount === 1 ? 'человек стоит' : 'человека стоят'
      } не на своих местах. Перепроверь показания (или нажми Лупу).`,
    };
  }

  const victim = caseDef.suspects.find((s) => s.isVictim);
  const victimLabel = victim?.name ?? 'жертвой';

  if (accusedSuspectId !== solved.killerId) {
    const accused = caseDef.suspects.find((s) => s.id === accusedSuspectId);
    return {
      ok: false,
      reason: 'wrong_killer',
      stars: 0,
      misplacedCount: 0,
      killerId: null,
      killerName: null,
      killerRoomName: null,
      confession: null,
      message: `Инспектор Гроувз: «План расставлен безупречно, но ${
        accused?.name ?? 'этот гость'
      } невиновен! Посмотри, кто именно остался в одной комнате с жертвой (${victimLabel}) наедине.»`,
    };
  }

  const killer = caseDef.suspects.find((s) => s.id === solved.killerId);
  const killerPos = solution[solved.killerId];
  const room = caseDef.floorplan.rooms[caseDef.floorplan.roomGrid[killerPos.r][killerPos.c]];
  const stars = calculateStars(hintsUsed, wrongVerdicts);

  return {
    ok: true,
    reason: 'solved',
    stars,
    misplacedCount: 0,
    killerId: solved.killerId,
    killerName: killer?.name ?? solved.killerId,
    killerRoomName: room?.name ?? '',
    confession: killer?.confession ?? null,
    message: `${killer?.name ?? ''} оказался наедине с жертвой (${victimLabel}) в комнате «${room?.name ?? ''}».`,
  };
}
