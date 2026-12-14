export interface BoardSnapshot {
  manualX: Record<string, boolean>;
  placedTokens: Record<string, string>; // "r,c" -> suspectId
}

export interface BoardState extends BoardSnapshot {
  history: BoardSnapshot[];
  moves: number;
}

export function createBoardState(): BoardState {
  return {
    manualX: {},
    placedTokens: {},
    history: [],
    moves: 0,
  };
}

function pushHistory(state: BoardState, maxUndo: number): BoardSnapshot[] {
  const snap: BoardSnapshot = {
    manualX: { ...state.manualX },
    placedTokens: { ...state.placedTokens },
  };
  const next = [...state.history, snap];
  return next.length > maxUndo ? next.slice(next.length - maxUndo) : next;
}

export function setManualXAt(
  state: BoardState,
  r: number,
  c: number,
  value: boolean,
  maxUndo = 100,
): BoardState {
  const key = `${r},${c}`;
  if (state.placedTokens[key]) return state;
  if (Boolean(state.manualX[key]) === value) return state;

  const manualX = { ...state.manualX };
  if (value) manualX[key] = true;
  else delete manualX[key];

  return {
    manualX,
    placedTokens: state.placedTokens,
    history: pushHistory(state, maxUndo),
    moves: state.moves + 1,
  };
}

export function toggleManualXAt(
  state: BoardState,
  r: number,
  c: number,
  maxUndo = 100,
): BoardState {
  const key = `${r},${c}`;
  if (state.placedTokens[key]) {
    return removeSuspectAt(state, r, c, maxUndo);
  }
  return setManualXAt(state, r, c, !state.manualX[key], maxUndo);
}

export function placeSuspectAt(
  state: BoardState,
  r: number,
  c: number,
  suspectId: string,
  maxUndo = 100,
): BoardState {
  const key = `${r},${c}`;
  const placedTokens = { ...state.placedTokens };
  const manualX = { ...state.manualX };

  // Tapping the same suspect already on this cell removes it
  if (placedTokens[key] === suspectId) {
    delete placedTokens[key];
    return {
      manualX,
      placedTokens,
      history: pushHistory(state, maxUndo),
      moves: state.moves + 1,
    };
  }

  // Move suspect from previous cell if already placed elsewhere
  for (const [k, v] of Object.entries(placedTokens)) {
    if (v === suspectId) delete placedTokens[k];
  }
  placedTokens[key] = suspectId;
  delete manualX[key];

  return {
    manualX,
    placedTokens,
    history: pushHistory(state, maxUndo),
    moves: state.moves + 1,
  };
}

export function removeSuspectAt(
  state: BoardState,
  r: number,
  c: number,
  maxUndo = 100,
): BoardState {
  const key = `${r},${c}`;
  if (!state.placedTokens[key]) return state;
  const placedTokens = { ...state.placedTokens };
  delete placedTokens[key];
  return {
    manualX: state.manualX,
    placedTokens,
    history: pushHistory(state, maxUndo),
    moves: state.moves + 1,
  };
}

export function undoBoard(state: BoardState): BoardState {
  if (state.history.length === 0) return state;
  const prev = state.history[state.history.length - 1];
  return {
    manualX: { ...prev.manualX },
    placedTokens: { ...prev.placedTokens },
    history: state.history.slice(0, -1),
    moves: state.moves + 1,
  };
}

export function computeAutoCrosses(
  size: number,
  placedTokens: Record<string, string>,
  blockedCells: Set<string>,
): Record<string, boolean> {
  const rows = new Set<number>();
  const cols = new Set<number>();
  for (const key of Object.keys(placedTokens)) {
    const [r, c] = key.split(',').map(Number);
    rows.add(r);
    cols.add(c);
  }
  const autoX: Record<string, boolean> = {};
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const key = `${r},${c}`;
      if (placedTokens[key] || blockedCells.has(key)) continue;
      if (rows.has(r) || cols.has(c)) {
        autoX[key] = true;
      }
    }
  }
  return autoX;
}

export function findRowColConflicts(placedTokens: Record<string, string>): Record<string, boolean> {
  const byRow = new Map<number, string[]>();
  const byCol = new Map<number, string[]>();

  for (const key of Object.keys(placedTokens)) {
    const [r, c] = key.split(',').map(Number);
    byRow.set(r, [...(byRow.get(r) ?? []), key]);
    byCol.set(c, [...(byCol.get(c) ?? []), key]);
  }

  const conflicts: Record<string, boolean> = {};
  for (const keys of byRow.values()) {
    if (keys.length > 1) {
      for (const k of keys) conflicts[k] = true;
    }
  }
  for (const keys of byCol.values()) {
    if (keys.length > 1) {
      for (const k of keys) conflicts[k] = true;
    }
  }
  return conflicts;
}
