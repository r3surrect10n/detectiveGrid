import {
  DAILY_VICTIM,
  DIFFICULTY_META,
  EVERYDAY_ACTORS,
  EVERYDAY_TEMPLATES,
  type EverydayActor,
  type EverydayTemplate,
} from '../../content/daily/everydayTemplates';
import { createRng, type SeededRng } from '../../core/rng';
import dailyTuning from '../../data/tuning/daily.json';
import type { EvidenceKind } from '../../view/EvidenceSvg';
import { isBlockingFurniture } from '../../view/furnitureMeta';
import { areCellsConnected, solveCase, type CellPos } from '../grid/caseVerify';
import type {
  CaseDef,
  CaseSuspect,
  ClueConstraint,
  EverydayDifficulty,
} from '../grid/types';

export { DIFFICULTY_META };

export interface DailyCaseResult {
  dateKey: string;
  seed: number;
  difficulty: EverydayDifficulty;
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

function v(gender: 'm' | 'f', male: string, female: string): string {
  return gender === 'f' ? female : male;
}

function evidenceLabelGenitive(kind: EvidenceKind): string {
  switch (kind) {
    case 'latte':
    case 'champagne':
      return '**пролитой чашки**';
    case 'monocle':
      return '**золотого монокля**';
    case 'glasses':
      return '**забытых очков**';
    case 'key':
      return '**латунного ключа**';
    case 'rose':
      return '**алой розы**';
    case 'opera_glasses':
      return '**театрального бинокля**';
    case 'letter':
      return '**письма с печатью**';
    case 'necklace':
      return '**жемчужного ожерелья**';
    case 'ticket':
      return '**золотого билета**';
    case 'vial':
      return '**стеклянного флакона**';
    case 'pocket_watch':
      return '**карманных часов**';
    case 'glove':
      return '**белой перчатки**';
    case 'notebook':
      return '**тетради рецептов**';
    case 'dagger':
      return '**ножа для писем**';
    case 'badge':
      return '**визитной карточки**';
    case 'mask':
      return '**венецианской маски**';
    case 'sheet_music':
      return '**нотной партитуры**';
    case 'compass':
      return '**морского компаса**';
    case 'signet_ring':
      return '**золотого перстня**';
  }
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
  kindTag: 'room' | 'seat' | 'window' | 'evidence' | 'alone' | 'person' | 'not_room';
}

function buildTrueCandidates(
  template: EverydayTemplate,
  actor: EverydayActor,
  pos: CellPos,
  allPlaced: Record<string, CellPos>,
  actorsById: Record<string, EverydayActor>,
  rng: SeededRng,
): CandidateClue[] {
  const { roomGrid, furniture, windows, evidence } = template.floorplan;
  const roomId = roomGrid[pos.r][pos.c];
  const roomPrep = template.roomLabelsPrepositional[roomId] ?? roomId;
  const roomAcc = template.roomLabelsAccusative[roomId] ?? roomPrep;
  const windowSet = new Set(windows.map((w) => `${w.r},${w.c}`));
  const g = actor.gender;

  const out: CandidateClue[] = [];

  // 1. Room (in_room)
  const roomVariants = [
    `${v(g, 'находился', 'находилась')} в **${roomPrep}**`,
    `${v(g, 'задержался', 'задержалась')} в **${roomPrep}**`,
    `как раз ${v(g, 'вошёл', 'вошла')} в **${roomAcc}**`,
  ];
  out.push({
    constraint: { type: 'in_room', roomId },
    phrase: rng.pick(roomVariants),
    priority: 1,
    kindTag: 'room',
  });

  // 2. Walkable furniture
  const furn = furniture.find((f) => f.r === pos.r && f.c === pos.c);
  if (furn && !isBlockingFurniture(furn.kind)) {
    const fPhrase =
      furn.kind === 'armchair'
        ? `${v(g, 'устроился', 'устроилась')} **в кресле**`
        : furn.kind === 'sofa'
          ? `${v(g, 'присел', 'присела')} **на диване**`
          : `${v(g, 'сидел', 'сидела')} на **стуле**`;
    out.push({
      constraint: { type: 'on_furniture', kind: furn.kind },
      phrase: fPhrase,
      priority: 1,
      kindTag: 'seat',
    });
  }

  // 3. Window proximity
  if (windowSet.has(`${pos.r},${pos.c}`)) {
    const winVariants = [
      `${v(g, 'стоял', 'стояла')} **у самого окна**`,
      `${v(g, 'смотрел', 'смотрела')} в **окно**`,
    ];
    out.push({
      constraint: { type: 'adjacent_to_window' },
      phrase: rng.pick(winVariants),
      priority: 2,
      kindTag: 'window',
    });
  } else {
    const noWinVariants = [
      `${v(g, 'держался', 'держалась')} **подальше от окон**`,
      `не ${v(g, 'подходил', 'подходила')} к **окнам**`,
    ];
    out.push({
      constraint: { type: 'not_adjacent_to_window' },
      phrase: rng.pick(noWinVariants),
      priority: 4,
      kindTag: 'window',
    });
  }

  // 4. Alone in room
  const inSameRoom = Object.entries(allPlaced).filter(
    ([id, p]) => id !== actor.id && roomGrid[p.r][p.c] === roomId,
  );
  if (inSameRoom.length === 0) {
    out.push({
      constraint: { type: 'alone_in_room' },
      phrase: `${v(g, 'был', 'была')} там **совсем ${v(g, 'один', 'одна')}**`,
      priority: 2,
      kindTag: 'alone',
    });
  }

  // 5. Evidence proximity — strictly WALL-SAFE (on same cell OR connected across open/doorway!)
  for (const ev of evidence) {
    const sameCell = ev.r === pos.r && ev.c === pos.c;
    const connected = sameCell || areCellsConnected(template.floorplan, pos, ev);
    if (connected) {
      const evLabel = evidenceLabelGenitive(ev.kind);
      out.push({
        constraint: { type: 'on_or_adjacent_evidence', kind: ev.kind },
        phrase: sameCell
          ? `${v(g, 'стоял', 'стояла')} прямо у ${evLabel}`
          : `${v(g, 'оказался', 'оказалась')} в шаге от ${evLabel}`,
        priority: 1,
        kindTag: 'evidence',
      });
    }
  }

  // 6. Relative constraints to other actors
  for (const [otherId, otherPos] of Object.entries(allPlaced)) {
    if (otherId === actor.id) continue;
    const other = actorsById[otherId];
    if (!other) continue;

    // Wall-safe orthogonal adjacency
    if (areCellsConnected(template.floorplan, pos, otherPos)) {
      out.push({
        constraint: { type: 'adjacent_to_person', targetId: otherId },
        phrase: `${v(g, 'стоял', 'стояла')} **вплотную к ${other.nameInstrumental}**`,
        priority: 2,
        kindTag: 'person',
      });
    }

    // Same room as another non-victim actor
    if (otherId !== DAILY_VICTIM.id && roomGrid[otherPos.r][otherPos.c] === roomId) {
      out.push({
        constraint: { type: 'same_room_as', targetId: otherId },
        phrase: `${v(g, 'пересёкся', 'пересеклась')} **в одной комнате с ${other.nameInstrumental}**`,
        priority: 3,
        kindTag: 'person',
      });
    }

    if (pos.r < otherPos.r) {
      out.push({
        constraint: { type: 'north_of', targetId: otherId },
        phrase: `${v(g, 'находился', 'находилась')} **выше по плану**, чем **${other.nameNominative}**`,
        priority: 4,
        kindTag: 'person',
      });
    } else if (pos.r > otherPos.r) {
      out.push({
        constraint: { type: 'south_of', targetId: otherId },
        phrase: `${v(g, 'находился', 'находилась')} **ниже по плану**, чем **${other.nameNominative}**`,
        priority: 4,
        kindTag: 'person',
      });
    }

    if (pos.c < otherPos.c) {
      out.push({
        constraint: { type: 'west_of', targetId: otherId },
        phrase: `${v(g, 'стоял', 'стояла')} **левее по плану**, чем **${other.nameNominative}**`,
        priority: 4,
        kindTag: 'person',
      });
    } else if (pos.c > otherPos.c) {
      out.push({
        constraint: { type: 'east_of', targetId: otherId },
        phrase: `${v(g, 'стоял', 'стояла')} **правее по плану**, чем **${other.nameNominative}**`,
        priority: 4,
        kindTag: 'person',
      });
    }
  }

  // 7. Negative room exclusion (especially clean on 6x6–8x8)
  for (const rid of Object.keys(template.floorplan.rooms)) {
    if (rid === roomId) continue;
    const gen = template.roomLabelsGenitive[rid] ?? rid;
    out.push({
      constraint: { type: 'not_in_room', roomId: rid },
      phrase: `точно не ${v(g, 'заходил', 'заходила')} в **${template.roomLabelsAccusative[rid] ?? gen}**`,
      priority: 5,
      kindTag: 'not_room',
    });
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
        (ev) =>
          ev.kind === constraint.kind &&
          ((ev.r === pos.r && ev.c === pos.c) || areCellsConnected(caseDef.floorplan, pos, ev)),
      );
    case 'alone_in_room':
      return Object.entries(sol).some(
        ([id, p]) => id !== suspectId && roomGrid[p.r][p.c] === roomId,
      );
    case 'adjacent_to_person': {
      const t = sol[constraint.targetId];
      return !areCellsConnected(caseDef.floorplan, pos, t);
    }
    case 'same_room_as': {
      const t = sol[constraint.targetId];
      return roomGrid[t.r][t.c] !== roomId;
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

const VOICE_OPENERS: Record<EverydayActor['voiceTone'], string[]> = {
  casual: [
    'Когда поднялся шум, я',
    'Всё было как на ладони — я',
    'В тот самый момент я',
  ],
  formal: [
    'Могу подтвердить абсолютно точно: я',
    'В момент происшествия я',
    'Зафиксируйте в протоколе: я',
  ],
  hurried: [
    'Всё случилось за секунду — я',
    'Успел заметить одно: я',
    'Едва погас свет, я',
  ],
  observant: [
    'Отлично помню ту минуту — я',
    'Могу поклясться: я',
    'Если сопоставить детали, я',
  ],
};

function openerFor(actor: EverydayActor, rng: SeededRng): string {
  if (actor.voiceTone === 'hurried' && actor.gender === 'f') {
    return rng.pick([
      'Всё случилось за секунду — я',
      'На секунду замерла, но точно помню: я',
      'Едва началась суматоха, я',
    ]);
  }
  if (actor.voiceTone === 'observant' && actor.gender === 'f') {
    return rng.pick([
      'Отлично запомнила ту минуту — я',
      'Могу поклясться: я',
      'Если восстановить события, я',
    ]);
  }
  return rng.pick(VOICE_OPENERS[actor.voiceTone]);
}

function capFirst(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatNaturalTestimony(
  actor: EverydayActor,
  phrases: string[],
  isVictim: boolean,
  roomPrep: string,
  rng: SeededRng,
): string {
  if (isVictim) {
    return `ОСМОТР МЕСТА: ${actor.name} найден без сознания в **${roomPrep}**. В тот миг **наедине с ним** находился ровно один человек.`;
  }

  const unique = Array.from(new Set(phrases));
  if (unique.length === 0) {
    return `«Я ${v(actor.gender, 'зашёл', 'зашла')} буквально на пару минут и ничего странного не ${v(actor.gender, 'видел', 'видела')}.»`;
  }

  const opener = openerFor(actor, rng);
  if (unique.length === 1) {
    return `«${opener} ${unique[0]}.»`;
  }
  if (unique.length === 2) {
    const joiner = rng.pick([' и ', ' — и ', ', а ещё ']);
    return `«${opener} ${unique[0]}${joiner}${unique[1]}.»`;
  }

  const first = unique[0];
  const second = unique[1];
  const rest = unique.slice(2).join(', а к тому же ');
  const midJoiner = rng.pick([' и ', ' — ']);
  return `«${opener} ${first}${midJoiner}${second}. ${capFirst(rest)}.»`;
}

function isRedundantCandidate(existing: CandidateClue[], cand: CandidateClue): boolean {
  if (existing.some((c) => c.phrase === cand.phrase)) return true;
  if (
    cand.kindTag === 'not_room' &&
    existing.some((c) => c.kindTag === 'room')
  ) {
    return true;
  }
  return false;
}

export function generateFromTemplatePool(
  templates: EverydayTemplate[],
  dateKey: string,
  seed: number,
  subtitle: string,
  titlePrefix: string,
): DailyCaseResult {
  const rng = createRng(seed);

  for (let attempt = 0; attempt < dailyTuning.maxGenerationAttempts; attempt++) {
    const baseTemplate = templates[(seed + attempt) % templates.length];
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

    const actors = shuffleInPlace([...EVERYDAY_ACTORS], rng).slice(
      0,
      baseTemplate.floorplan.size - 1,
    );
    const killerActor = actors[0];
    const witnessActors = actors.slice(1);

    const truthMap: Record<string, CellPos> = {
      [DAILY_VICTIM.id]: victimPos,
      [killerActor.id]: killerPos,
    };
    witnessActors.forEach((a, idx) => {
      truthMap[a.id] = otherPositions[idx];
    });

    const actorsById: Record<string, EverydayActor> = {
      [DAILY_VICTIM.id]: DAILY_VICTIM,
      [killerActor.id]: killerActor,
    };
    for (const w of witnessActors) actorsById[w.id] = w;

    // Place 1 evidence prop on 5x5/6x6, and 2 distinct props on 7x7/8x8
    const targetEvCount = baseTemplate.floorplan.size >= 7 ? 2 : 1;
    const evOwners = shuffleInPlace([...witnessActors], rng).slice(0, targetEvCount);
    const evKinds = shuffleInPlace([...baseTemplate.evidenceKinds], rng);
    const placedEvidence = evOwners.map((owner, idx) => ({
      r: truthMap[owner.id].r,
      c: truthMap[owner.id].c,
      kind: evKinds[idx % evKinds.length],
      ownerId: owner.id,
    }));

    const template: EverydayTemplate = {
      ...baseTemplate,
      floorplan: {
        ...baseTemplate.floorplan,
        evidence: placedEvidence,
      },
    };

    const allOrderedActors = shuffleInPlace([killerActor, ...witnessActors], rng);
    const candidatePools: Record<string, CandidateClue[]> = {};
    const selectedClues: Record<string, CandidateClue[]> = {};

    for (const actor of allOrderedActors) {
      const pool = buildTrueCandidates(
        template,
        actor,
        truthMap[actor.id],
        truthMap,
        actorsById,
        rng,
      );
      pool.sort((a, b) => a.priority - b.priority || rng.next() - 0.5);
      candidatePools[actor.id] = pool;

      const initial: CandidateClue[] = pool.length > 0 ? [pool[0]] : [];
      // On 7x7 / 8x8, start each actor with a complementary second clue to keep solver fast & crisp
      if (template.floorplan.size >= 7 && pool.length > 1) {
        const second = pool.find(
          (c) =>
            c !== pool[0] &&
            c.kindTag !== pool[0].kindTag &&
            !isRedundantCandidate(initial, c),
        );
        if (second) initial.push(second);
      }
      selectedClues[actor.id] = initial;
    }

    // Freeze opening phrases deterministically so adding a clue preserves wording stability
    const actorSpeechSeed = new Map<string, number>();
    for (const actor of allOrderedActors) {
      actorSpeechSeed.set(actor.id, rng.int(1, 999_999));
    }

    const buildCaseDef = (): CaseDef => {
      const suspects: CaseSuspect[] = [
        ...allOrderedActors.map((actor) => {
          const picked = selectedClues[actor.id];
          const speechRng = createRng(actorSpeechSeed.get(actor.id) ?? seed);
          return {
            id: actor.id,
            name: actor.name,
            initial: actor.initial,
            portrait: actor.portrait,
            accent: actor.accent,
            ringColor: actor.ringColor,
            confession: actor.id === killerActor.id ? actor.confession : undefined,
            clue: formatNaturalTestimony(
              actor,
              picked.map((c) => c.phrase),
              false,
              '',
              speechRng,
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
          clue: formatNaturalTestimony(
            DAILY_VICTIM,
            [],
            true,
            template.roomLabelsPrepositional[crimeRoomId] ?? crimeRoomId,
            rng,
          ),
          constraints: [
            { type: 'in_room', roomId: crimeRoomId },
            { type: 'alone_with_killer' },
          ],
        },
      ];

      return {
        id: `${template.difficulty}_${dateKey}_${seed}`,
        title: `${titlePrefix} · ${template.name}`,
        subtitle: `${template.floorplan.size}×${template.floorplan.size} · ${subtitle}`,
        intro: template.introTemplate,
        floorplan: template.floorplan,
        suspects,
      };
    };

    // Counterexample-guided minimal clue synthesis until solutionCount === 1
    let caseDef = buildCaseDef();
    let solved = solveCase(caseDef, 2);
    let guard = 0;

    while (solved.solutionCount > 1 && guard < 36) {
      guard++;
      const alt = solved.solutions.find((sol) =>
        Object.entries(truthMap).some(([id, p]) => sol[id].r !== p.r || sol[id].c !== p.c),
      );
      if (!alt) break;

      let added = false;
      const sortedIds = [...allOrderedActors.map((a) => a.id)].sort(
        (a, b) => selectedClues[a].length - selectedClues[b].length,
      );

      for (const sid of sortedIds) {
        const current = selectedClues[sid];
        if (current.length >= 3) continue;
        const nextClue = candidatePools[sid].find(
          (cand) =>
            !isRedundantCandidate(current, cand) &&
            violatesInSolution(caseDef, sid, cand.constraint, alt),
        );
        if (nextClue) {
          current.push(nextClue);
          added = true;
          break;
        }
      }

      // Fallback allowing 4th clue only if every suspect already has 3
      if (!added) {
        for (const sid of sortedIds) {
          const current = selectedClues[sid];
          const nextClue = candidatePools[sid].find(
            (cand) =>
              !isRedundantCandidate(current, cand) &&
              violatesInSolution(caseDef, sid, cand.constraint, alt),
          );
          if (nextClue) {
            current.push(nextClue);
            added = true;
            break;
          }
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
        difficulty: template.difficulty,
        templateId: template.id,
        templateName: template.name,
        caseDef,
      };
    }
  }

  throw new Error(`Failed to generate unique case for ${dateKey} (seed=${seed})`);
}

export function generateOrdinaryCase(
  difficulty: EverydayDifficulty,
  seed: number,
): DailyCaseResult {
  const pool = EVERYDAY_TEMPLATES.filter((t) => t.difficulty === difficulty);
  const meta = DIFFICULTY_META[difficulty];
  return generateFromTemplatePool(
    pool.length > 0 ? pool : EVERYDAY_TEMPLATES,
    `ordinary-${difficulty}-${seed}`,
    seed,
    `${meta.label} уровень`,
    meta.label,
  );
}

export function generateDailyCase(dateKey: string, overrideSeed?: number): DailyCaseResult {
  const seed = overrideSeed ?? dateToSeed(dateKey);
  // Daily rotates cleanly across 5x5, 6x6, and 7x7 templates (never overly long 8x8 on workdays)
  const dailyPool = EVERYDAY_TEMPLATES.filter((t) => t.difficulty !== 'expert');
  return generateFromTemplatePool(
    dailyPool,
    dateKey,
    seed,
    'Бытовое дело дня',
    `Daily ${dateKey}`,
  );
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
  const gridIcons = '🟩'.repeat(Math.max(1, params.gridSize - 1)) + '🟥';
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
