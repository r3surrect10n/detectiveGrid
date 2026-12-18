export interface EvidenceNode {
  id: string;
  caseId: string;
  title: string;
  caption: string;
  icon:
    | 'baton_card'
    | 'blueprint_corner'
    | 'train_ticket'
    | 'patent_letter'
    | 'punched_ticket'
    | 'sleep_vial'
    | 'stopped_watch'
    | 'opera_poster'
    | 'opera_mask'
    | 'torn_score'
    | 'stage_contract'
    | 'villa_invite'
    | 'broken_compass'
    | 'vineyard_claim'
    | 'judge_book'
    | 'consortium_ring';
  /** Normalized board coordinates (0..100) for responsive SVG threads */
  x: number;
  y: number;
  tiltDeg: number;
  unlockLabel: string;
}

export interface EvidenceLink {
  id: string;
  from: string;
  to: string;
  insightTitle: string;
  insightBody: string;
}

export interface EvidenceBoardSpec {
  seasonId: string;
  chapterTitle: string;
  nodes: EvidenceNode[];
  links: EvidenceLink[];
}

export interface ConnectResult {
  matched: boolean;
  alreadyLinked: boolean;
  link: EvidenceLink | null;
  message: string;
}

export function tryConnectClues(
  spec: EvidenceBoardSpec,
  unlockedIds: ReadonlySet<string>,
  foundLinkIds: ReadonlySet<string>,
  a: string,
  b: string,
): ConnectResult {
  if (a === b) {
    return {
      matched: false,
      alreadyLinked: false,
      link: null,
      message: 'Выбери вторую карточку, чтобы протянуть алую нить.',
    };
  }
  if (!unlockedIds.has(a) || !unlockedIds.has(b)) {
    return {
      matched: false,
      alreadyLinked: false,
      link: null,
      message: 'Сначала раскрой дело, чтобы открыть эту улику.',
    };
  }

  const found = spec.links.find(
    (l) => (l.from === a && l.to === b) || (l.from === b && l.to === a),
  );
  if (!found) {
    return {
      matched: false,
      alreadyLinked: false,
      link: null,
      message:
        'Гроувз: «Хм, эти две зацепки пока не стыкуются, Блэквелл — попробуй другую пару.»',
    };
  }

  if (foundLinkIds.has(found.id)) {
    return {
      matched: true,
      alreadyLinked: true,
      link: found,
      message: `Связь уже установлена: ${found.insightTitle}`,
    };
  }

  return {
    matched: true,
    alreadyLinked: false,
    link: found,
    message: found.insightBody,
  };
}
