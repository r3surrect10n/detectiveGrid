import { useEffect, useMemo, useState } from 'react';
import { parseDebugArgs } from './core/debugArgs';
import { createRng } from './core/rng';
import { initPlatformBridge } from './platform/bridge';

type CellMark = 'empty' | 'x' | 'token';

interface RoomDef {
  id: string;
  fill: string;
  label: string;
}

const ROOMS: Record<string, RoomDef> = {
  lounge: { id: 'lounge', fill: '#1F534C', label: 'Лаундж' },
  bar: { id: 'bar', fill: '#6B2732', label: 'Бар' },
  dining: { id: 'dining', fill: '#BA8E4E', label: 'Зал' },
  hall: { id: 'hall', fill: '#E6D9BE', label: 'Холл' },
};

const ROOM_MAP = [
  ['lounge', 'lounge', 'bar', 'bar'],
  ['lounge', 'lounge', 'bar', 'bar'],
  ['dining', 'dining', 'hall', 'hall'],
  ['dining', 'dining', 'hall', 'hall'],
];

const EVIDENCE_CELL = { r: 0, c: 1 };

export function App() {
  const args = useMemo(() => parseDebugArgs(), []);
  const platform = useMemo(() => initPlatformBridge(), []);
  const rng = useMemo(() => createRng(args.seed), [args.seed]);

  const [cursor, setCursor] = useState(() => ({
    r: rng.int(0, 3),
    c: rng.int(0, 3),
  }));
  const [marks, setMarks] = useState<CellMark[][]>(() =>
    Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => 'empty' as CellMark)),
  );
  const [moves, setMoves] = useState(0);
  const [verdictCount, setVerdictCount] = useState(0);

  const cycleCell = (r: number, c: number) => {
    setMarks((prev) =>
      prev.map((row, ri) =>
        row.map((cell, ci) => {
          if (ri !== r || ci !== c) return cell;
          return cell === 'empty' ? 'x' : cell === 'x' ? 'token' : 'empty';
        }),
      ),
    );
    setCursor({ r, c });
    setMoves((m) => m + 1);
    platform.haptic('light');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        setCursor((p) => ({ r: (p.r + 3) % 4, c: p.c }));
        setMoves((m) => m + 1);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        setCursor((p) => ({ r: (p.r + 1) % 4, c: p.c }));
        setMoves((m) => m + 1);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        setCursor((p) => ({ r: p.r, c: (p.c + 3) % 4 }));
        setMoves((m) => m + 1);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        setCursor((p) => ({ r: p.r, c: (p.c + 1) % 4 }));
        setMoves((m) => m + 1);
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        cycleCell(cursor.r, cursor.c);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  useEffect(() => {
    const xCount = marks.flat().filter((m) => m === 'x').length;
    const tokenCount = marks.flat().filter((m) => m === 'token').length;
    window.__GAME__ = { ready: true };
    window.__metrics = {
      completed: true,
      seed: args.seed,
      platform: platform.kind,
      moves,
      xCount,
      tokenCount,
      verdictCount,
    };
  }, [args.seed, marks, moves, platform.kind, verdictCount]);

  return (
    <main className="shell">
      <header className="deco-frame">
        <h1 className="brand-title">MURDOKU</h1>
        <p className="brand-sub">Проверка среды · Гранд-Отель «Мираж» · {platform.kind}</p>
      </header>

      <section className="board-wrap" aria-label="План помещения">
        <svg className="board-svg" viewBox="0 0 400 400" role="grid">
          {ROOM_MAP.map((row, r) =>
            row.map((roomId, c) => {
              const room = ROOMS[roomId];
              const x = c * 100;
              const y = r * 100;
              const isSelected = cursor.r === r && cursor.c === c;
              const mark = marks[r][c];
              const hasEvidence = r === EVIDENCE_CELL.r && c === EVIDENCE_CELL.c;

              return (
                <g
                  key={`${r}-${c}`}
                  onClick={() => cycleCell(r, c)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={100}
                    height={100}
                    fill={room.fill}
                    stroke="rgba(255,245,225,0.22)"
                    strokeWidth={1.5}
                  />
                  {hasEvidence && (
                    <g>
                      <circle
                        cx={x + 50}
                        cy={y + 50}
                        r={30}
                        fill="rgba(200,50,63,0.18)"
                        stroke="#C8323F"
                        strokeWidth={3.5}
                      />
                      <circle
                        cx={x + 50}
                        cy={y + 50}
                        r={12}
                        fill="none"
                        stroke="#EFE4CE"
                        strokeWidth={3}
                      />
                      <line
                        x1={x + 59}
                        y1={y + 59}
                        x2={x + 68}
                        y2={y + 68}
                        stroke="#C9A462"
                        strokeWidth={3}
                        strokeLinecap="round"
                      />
                    </g>
                  )}
                  {mark === 'x' && (
                    <g stroke="#C8323F" strokeWidth={9} strokeLinecap="round">
                      <line x1={x + 28} y1={y + 28} x2={x + 72} y2={y + 72} />
                      <line x1={x + 72} y1={y + 28} x2={x + 28} y2={y + 72} />
                    </g>
                  )}
                  {mark === 'token' && (
                    <g>
                      <circle
                        cx={x + 50}
                        cy={y + 50}
                        r={31}
                        fill="#EFE4CE"
                        stroke="#C9A462"
                        strokeWidth={5}
                      />
                      <circle cx={x + 50} cy={y + 42} r={11} fill="#3A2A24" />
                      <path
                        d={`M ${x + 32} ${y + 72} C ${x + 35} ${y + 56}, ${x + 65} ${y + 56}, ${x + 68} ${y + 72}`}
                        fill="#2A4448"
                      />
                    </g>
                  )}
                  {isSelected && (
                    <rect
                      x={x + 4}
                      y={y + 4}
                      width={92}
                      height={92}
                      fill="none"
                      stroke="#C9A462"
                      strokeWidth={4}
                    />
                  )}
                </g>
              );
            }),
          )}
          {/* Thick walnut-brass cutaway walls between the 4 rooms */}
          <line x1={200} y1={0} x2={200} y2={400} stroke="#5E4332" strokeWidth={10} />
          <line x1={0} y1={200} x2={400} y2={200} stroke="#5E4332" strokeWidth={10} />
          <line x1={200} y1={0} x2={200} y2={400} stroke="#C9A462" strokeWidth={1.5} />
          <line x1={0} y1={200} x2={400} y2={200} stroke="#C9A462" strokeWidth={1.5} />
        </svg>
      </section>

      <div className="hint-strip">
        Нажми на клетку (или стрелки + Пробел), чтобы поставить крестик <b>X</b> или жетон гостя ·
        Ходов: <b>{moves}</b>
      </div>

      <button
        type="button"
        className="seal-btn"
        onClick={() => {
          setVerdictCount((v) => v + 1);
          platform.haptic('heavy');
        }}
      >
        ВЕРДИКТ
      </button>
    </main>
  );
}
