import {
  DAILY_VICTIM,
  EVERYDAY_ACTORS,
  EVERYDAY_TEMPLATES,
  type EverydayTemplate,
} from '../../content/daily/everydayTemplates';
import { createRng, type SeededRng } from '../../core/rng';
import dailyTuning from '../../data/tuning/daily.json';
import { isBlockingFurniture } from '../../view/furnitureMeta';
import { solveCase, type CellPos } from '../grid/caseVerify';
import type { CaseDef, CaseSuspect, ClueConstraint } from '../grid/types';

export interface DailyCaseResult {
  dateKey: string;
  seed: number;
  templateId: string;
  templateName: string;
  caseDef: CaseDef;
}

/** Deterministic FNV-1a 32-bit hash of YYYY-MM-DD (or any string key). */
export function dateToSeed(dateKey: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) || 1;
}

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shuffleInPlace<T>(arr: T[], rng: SeededRng): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function findValidRookPlacement(
  template: EverydayTemplate,
  rng: SeededRng,
): CellPos[] | null {
  const { size, furniture, roomGrid } = template.floorplan;
  const blocked = new Set<string>();
  for (const f of furniture) {
    if (isBlockingFurniture(f.kind)) blocked.add(`${f.r},${f.c}`);
  }

  for (let attempt = 0; attempt < 60; attempt++) {
    const colsUsed = new Set<number>();
    const chosen: CellPos[] = [];

    const backtrack = (r: number): boolean => {
      if (r === size) return true;
      const cols = Array.from({ length: size }, (_, c) => c).filter(
        (c) => !colsUsed.has(c) && !blocked.has(`${r},${c}`),
      );
      shuffleInPlace(cols, rng);
      for (const c of cols) {
        colsUsed.add(c);
        chosen.push({ r, c });
        if (backtrack(r + 1)) return true;
        chosen.pop();
        colsUsed.delete(c);
      }
      return false;
    };

    if (!backtrack(0)) continue;

    // Require at least one room with EXACTLY 2 people (victim + killer)
    const roomCounts: Record<string, number> = {};
    for (const pos of chosen) {
      const rid = roomGrid[pos.r][pos.c];
      roomCounts[rid] = (roomCounts[rid] ?? 0) + 1;
    }
    const pairRooms = Object.keys(roomCounts).filter((rid) => roomCounts[rid] === 2);
    if (pairRooms.length > 0) return chosen;
  }

  return null;
}

interface CandidateClue {
  constraint: ClueConstraint;
  phrase: string;
  priority: number;
}

function buildTrueCandidates(
  template: EverydayTemplate,
  suspectId: string,
  pos: CellPos,
  allPlaced: Record<string, CellPos>,
  namesById: Record<string, string>,
): CandidateClue[] {
  const { roomGrid, furniture, windows, evidence } = template.floorplan;
  const roomId = roomGrid[pos.r][pos.c];
  const roomPrep = template.roomLabelsPrepositional[roomId] ?? roomId;
  const windowSet = new Set(windows.map((w) => `${w.r},${w.c}`));

  const out: CandidateClue[] = [];

  // 1. Room
  out.push({
    constraint: { type: 'in_room', roomId },
    phrase: `находился в **${roomPrep}**`,
    priority: 1,
  });

  // 2. Walkable furniture
  const furn = furniture.find((f) => f.r === pos.r && f.c === pos.c);
  if (furn && !isBlockingFurniture(furn.kind)) {
    const fLabel = furn.kind === 'armchair' ? 'в **кресле**' : 'на **диване**';
    out.push({
      constraint: { type: 'on_furniture', kind: furn.kind },
      phrase: `сидел ${fLabel}`,
      priority: 1,
    });
  }

  // 3. Window proximity
  if (windowSet.has(`${pos.r},${pos.c}`)) {
    out.push({
      constraint: { type: 'adjacent_to_window' },
      phrase: 'стоял **у окна**',
      priority: 2,
    });
  } else {
    out.push({
      constraint: { type: 'not_adjacent_to_window' },
      phrase: 'держался **подальше от окон**',
      priority: 3,
    });
  }

  // 4. Alone in room
  const inSameRoom = Object.entries(allPlaced).filter(
    ([id, p]) => id !== suspectId && roomGrid[p.r][p.c] === roomId,
  );
  if (inSameRoom.length === 0) {
    out.push({
      constraint: { type: 'alone_in_room' },
      phrase: 'был там **в полном одиночестве**',
      priority: 2,
    });
  }

  // 5. Evidence proximity
  for (const ev of evidence) {
    const dist = Math.abs(ev.r - pos.r) + Math.abs(ev.c - pos.c);
    if (dist <= 1) {
      const evWord =
        ev.kind === 'latte' || ev.kind === 'champagne'
          ? '**пролитой чашки**'
          : ev.kind === 'monocle'
            ? '**монокля**'
            : ev.kind === 'glasses'
              ? '**забытых очков**'
              : ev.kind === 'key'
                ? '**латунного ключа**'
                : '**забытой улики**';
      out.push({
        constraint: { type: 'on_or_adjacent_evidence', kind: ev.kind },
        phrase: `был прямо рядом у ${evWord}`,
        priority: 1,
      });
    }
  }

  // 6. Relative constraints to other witnesses (clean cardinal directions)
  for (const [otherId, otherPos] of Object.entries(allPlaced)) {
    if (otherId === suspectId) continue;
    const otherName = namesById[otherId];
    if (Math.abs(pos.r - otherPos.r) + Math.abs(pos.c - otherPos.c) === 1) {
      out.push({
        constraint: { type: 'adjacent_to_person', targetId: otherId },
        phrase: `стоял **вплотную к ${otherName}**`,
        priority: 2,
      });
    }
    if (pos.r < otherPos.r) {
      out.push({
        constraint: { type: 'north_of', targetId: otherId },
        phrase: `был **выше по плану**, чем **${otherName}**`,
        priority: 4,
      });
    } else if (pos.r > otherPos.r) {
      out.push({
        constraint: { type: 'south_of', targetId: otherId },
        phrase: `был **ниже по плану**, чем **${otherName}**`,
        priority: 4,
      });
    }
    if (pos.c < otherPos.c) {
      out.push({
        constraint: { type: 'west_of', targetId: otherId },
        phrase: `был **левее по плану**, чем **${otherName}**`,
        priority: 4,
      });
    } else if (pos.c > otherPos.c) {
      out.push({
        constraint: { type: 'east_of', targetId: otherId },
        phrase: `был **правее по плану**, чем **${otherName}**`,
        priority: 4,
      });
    }
  }

  return out;
}

function violatesInSolution(
  caseDef: CaseDef,
  suspectId: string,
  constraint: ClueConstraint,
  sol: Record<string, CellPos>,
): boolean {
  const pos = sol[suspectId];
  const { roomGrid, furniture, windows, evidence } = caseDef.floorplan;
  const roomId = roomGrid[pos.r][pos.c];

  switch (constraint.type) {
    case 'in_room':
      return roomId !== constraint.roomId;
    case 'not_in_room':
      return roomId === constraint.roomId;
    case 'on_furniture':
      return !furniture.some((f) => f.r === pos.r && f.c === pos.c && f.kind === constraint.kind);
    case 'adjacent_to_window':
      return !windows.some((w) => w.r === pos.r && w.c === pos.c);
    case 'not_adjacent_to_window':
      return windows.some((w) => w.r === pos.r && w.c === pos.c);
    case 'on_or_adjacent_evidence':
      return !evidence.some(
        (ev) => ev.kind === constraint.kind && Math.abs(ev.r - pos.r) + Math.abs(ev.c - pos.c) <= 1,
      );
    case 'alone_in_room':
      return Object.entries(sol).some(
        ([id, p]) => id !== suspectId && roomGrid[p.r][p.c] === roomId,
      );
    case 'adjacent_to_person': {
      const t = sol[constraint.targetId];
      return Math.abs(pos.r - t.r) + Math.abs(pos.c - t.c) !== 1;
    }
    case 'north_of':
      return !(pos.r < sol[constraint.targetId].r);
    case 'south_of':
      return !(pos.r > sol[constraint.targetId].r);
    case 'west_of':
      return !(pos.c < sol[constraint.targetId].c);
    case 'east_of':
      return !(pos.c > sol[constraint.targetId].c);
    default:
      return false;
  }
}

function formatTestimony(phrases: string[], isVictim: boolean, roomPrep: string): string {
  if (isVictim) {
    return `ОСМОТР МЕСТА: Виктор найден в **${roomPrep}**. В тот миг **наедине с ним** был ровно один человек.`;
  }
  if (phrases.length === 0) {
    return '«Я просто заглянул на пару минут и никому не мешал.»';
  }
  const unique = Array.from(new Set(phrases));
  const body = unique.join(', при этом ');
  const capitalized = body.charAt(0).toUpperCase() + body.slice(1);
  return `«Честно говорю, детектив: я ${capitalized}.»`;
}

export function generateDailyCase(dateKey: string, overrideSeed?: number): DailyCaseResult {
  const seed = overrideSeed ?? dateToSeed(dateKey);
  const rng = createRng(seed);

  for (let attempt = 0; attempt < dailyTuning.maxGenerationAttempts; attempt++) {
    const baseTemplate = EVERYDAY_TEMPLATES[(seed + attempt) % EVERYDAY_TEMPLATES.length];
    const placement = findValidRookPlacement(baseTemplate, rng);
    if (!placement) continue;

    const { roomGrid } = baseTemplate.floorplan;
    const byRoom: Record<string, CellPos[]> = {};
    for (const pos of placement) {
      const rid = roomGrid[pos.r][pos.c];
      byRoom[rid] = byRoom[rid] ?? [];
      byRoom[rid].push(pos);
    }

    const pairRooms = Object.keys(byRoom).filter((rid) => byRoom[rid].length === 2);
    const crimeRoomId = rng.pick(pairRooms);
    const [victimPos, killerPos] = byRoom[crimeRoomId];
    const otherPositions = placement.filter(
      (p) =>
        !(p.r === victimPos.r && p.c === victimPos.c) &&
        !(p.r === killerPos.r && p.c === killerPos.c),
    );

    const actors = shuffleInPlace([...EVERYDAY_ACTORS], rng).slice(0, baseTemplate.floorplan.size - 1);
    const killerActor = actors[0];
    const witnessActors = actors.slice(1);

    const truthMap: Record<string, CellPos> = {
      [DAILY_VICTIM.id]: victimPos,
      [killerActor.id]: killerPos,
    };
    witnessActors.forEach((a, idx) => {
      truthMap[a.id] = otherPositions[idx];
    });

    const namesById: Record<string, string> = {
      [DAILY_VICTIM.id]: DAILY_VICTIM.name,
      [killerActor.id]: killerActor.name,
    };
    for (const w of witnessActors) namesById[w.id] = w.name;

    // Place 1 evidence prop near a non-victim suspect
    const evOwner = witnessActors[0] ?? killerActor;
    const evPos = truthMap[evOwner.id];
    const evKind = rng.pick(baseTemplate.evidenceKinds);
    const template: EverydayTemplate = {
      ...baseTemplate,
      floorplan: {
        ...baseTemplate.floorplan,
        evidence: [{ r: evPos.r, c: evPos.c, kind: evKind, ownerId: evOwner.id }],
      },
    };

    const allOrderedActors = shuffleInPlace([killerActor, ...witnessActors], rng);
    const candidatePools: Record<string, CandidateClue[]> = {};
    const selectedClues: Record<string, CandidateClue[]> = {};

    for (const actor of allOrderedActors) {
      const pool = buildTrueCandidates(template, actor.id, truthMap[actor.id], truthMap, namesById);
      // Sort primarily by narrative richness (priority ascending), randomized within same priority
      pool.sort((a, b) => a.priority - b.priority || (rng.next() - 0.5));
      candidatePools[actor.id] = pool;
      selectedClues[actor.id] = pool.length > 0 ? [pool[0]] : [];
    }

    const buildCaseDef = (): CaseDef => {
      const suspects: CaseSuspect[] = [
        ...allOrderedActors.map((actor) => {
          const picked = selectedClues[actor.id];
          return {
            id: actor.id,
            name: actor.name,
            initial: actor.initial,
            portrait: actor.portrait,
            accent: actor.accent,
            ringColor: actor.ringColor,
            confession: actor.id === killerActor.id ? actor.confession : undefined,
            clue: formatTestimony(
              picked.map((c) => c.phrase),
              false,
              '',
            ),
            constraints: picked.map((c) => c.constraint),
          };
        }),
        {
          id: DAILY_VICTIM.id,
          name: DAILY_VICTIM.name,
          initial: DAILY_VICTIM.initial,
          isVictim: true,
          portrait: DAILY_VICTIM.portrait,
          accent: DAILY_VICTIM.accent,
          ringColor: DAILY_VICTIM.ringColor,
          clue: formatTestimony(
            [],
            true,
            template.roomLabelsPrepositional[crimeRoomId] ?? crimeRoomId,
          ),
          constraints: [
            { type: 'in_room', roomId: crimeRoomId },
            { type: 'alone_with_killer' },
          ],
        },
      ];

      return {
        id: `daily_${dateKey}_${seed}`,
        title: `Daily ${dateKey} · ${template.name}`,
        subtitle: `${template.floorplan.size}×${template.floorplan.size} · Бытовое дело дня`,
        intro: template.introTemplate,
        floorplan: template.floorplan,
        suspects,
      };
    };

    // Counterexample-guided minimal clue synthesis until solutionCount === 1
    let caseDef = buildCaseDef();
    let solved = solveCase(caseDef, 2);
    let guard = 0;

    while (solved.solutionCount > 1 && guard < 24) {
      guard++;
      const alt = solved.solutions.find((sol) =>
        Object.entries(truthMap).some(([id, p]) => sol[id].r !== p.r || sol[id].c !== p.c),
      );
      if (!alt) break;

      let added = false;
      // Prefer adding a clue to a suspect who currently has the fewest clues
      const sortedIds = [...allOrderedActors.map((a) => a.id)].sort(
        (a, b) => selectedClues[a].length - selectedClues[b].length,
      );

      for (const sid of sortedIds) {
        const current = selectedClues[sid];
        const nextClue = candidatePools[sid].find(
          (cand) =>
            !current.includes(cand) && violatesInSolution(caseDef, sid, cand.constraint, alt),
        );
        if (nextClue) {
          current.push(nextClue);
          added = true;
          break;
        }
      }

      if (!added) break;
      caseDef = buildCaseDef();
      solved = solveCase(caseDef, 2);
    }

    if (solved.solutionCount === 1 && solved.killerId === killerActor.id) {
      return {
        dateKey,
        seed,
        templateId: template.id,
        templateName: template.name,
        caseDef,
      };
    }
  }

  throw new Error(`Failed to generate unique daily case for ${dateKey} (seed=${seed})`);
}

export function formatSpoilerFreeShare(params: {
  dateKey: string;
  templateName: string;
  gridSize: number;
  stars: number;
  elapsedSeconds: number;
  hintsUsed: number;
  wrongVerdicts: number;
}): string {
  const mins = String(Math.floor(params.elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(params.elapsedSeconds % 60).padStart(2, '0');
  const starStr = '★'.repeat(params.stars) + '☆'.repeat(3 - params.stars);
  const gridIcons =
    '🟩'.repeat(Math.max(1, params.gridSize - 1)) + '🟥';
  const cleanNote =
    params.hintsUsed === 0 && params.wrongVerdicts === 0
      ? 'Без подсказок и промахов!'
      : `Луп: ${params.hintsUsed} · Промахов: ${params.wrongVerdicts}`;

  return [
    `🔍 MURDOKU Daily · ${params.dateKey}`,
    `«${params.templateName}» (${params.gridSize}×${params.gridSize})`,
    `${starStr} · ${mins}:${secs} · ${cleanNote}`,
    gridIcons,
    'Сможешь вычислить виновника быстрее?',
  ].join('\n');
}
