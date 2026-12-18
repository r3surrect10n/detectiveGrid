import { useRef, type PointerEvent as ReactPointerEvent } from 'react';
import palette from '../data/palette.json';
import { getSightlineRays } from '../systems/grid/caseVerify';
import { EvidenceSvg, type EvidenceKind } from './EvidenceSvg';
import { FurnitureSvg } from './FurnitureSvg';
import { isBlockingFurniture, type FurnitureKind } from './furnitureMeta';

export type RoomTheme = keyof typeof palette.rooms;

export interface FloorRoom {
  id: string;
  name: string;
  theme: RoomTheme;
}

export interface FloorFurniture {
  r: number;
  c: number;
  kind: FurnitureKind;
  rot?: number;
}

export interface FloorEvidence {
  r: number;
  c: number;
  kind: EvidenceKind;
  ownerId?: string;
}

export interface WallOpening {
  r: number;
  c: number;
  side: 'top' | 'bottom' | 'left' | 'right';
}

export interface SuspectView {
  id: string;
  name: string;
  initial: string;
  portrait: string;
  accent: string;
  ringColor: string;
  evidenceKind?: EvidenceKind;
  clue: string;
}

export interface FloorplanSpec {
  size: number;
  environment?: 'hotel' | 'train' | 'opera' | 'villa';
  trainAxis?: 'horizontal' | 'vertical';
  rooms: Record<string, FloorRoom>;
  roomGrid: string[][];
  furniture: FloorFurniture[];
  doors: WallOpening[];
  windows: WallOpening[];
  evidence: FloorEvidence[];
}

export interface FloorplanViewProps {
  spec: FloorplanSpec;
  suspects: Record<string, SuspectView>;
  xMarks: Record<string, boolean>;
  autoX?: Record<string, boolean>;
  autoCrossOpacity?: number;
  placedTokens: Record<string, string>;
  conflictCells?: Record<string, boolean>;
  activeTool: 'x' | 'place';
  showTargetDots?: boolean;
  selectedCell?: { r: number; c: number } | null;
  highlightCells?: Record<string, boolean>;
  highlightRoomId?: string | null;
  inspectedEvidenceKeys?: Record<string, boolean>;
  sightlineOrigin?: { r: number; c: number } | null;
  onCellClick?: (r: number, c: number) => void;
  onCellRightClick?: (r: number, c: number) => void;
  onCellPointerDown?: (r: number, c: number, button: number) => void;
  onCellPointerEnter?: (r: number, c: number) => void;
  onBoardPointerUp?: () => void;
}

const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

function openingKey(r: number, c: number, side: WallOpening['side']): string {
  return `${r}:${c}:${side}`;
}

export function FloorplanView({
  spec,
  suspects,
  xMarks,
  autoX = {},
  autoCrossOpacity = 0.42,
  placedTokens,
  conflictCells = {},
  activeTool,
  showTargetDots = true,
  selectedCell,
  highlightCells,
  highlightRoomId = null,
  inspectedEvidenceKeys,
  sightlineOrigin = null,
  onCellClick,
  onCellRightClick,
  onCellPointerDown,
  onCellPointerEnter,
  onBoardPointerUp,
}: FloorplanViewProps) {
  const { size, rooms, roomGrid, furniture, doors, windows, evidence } = spec;
  const env = spec.environment ?? 'hotel';
  const isTrain = env === 'train';
  const isOpera = env === 'opera';
  const isVilla = env === 'villa';
  const hasThemedExterior = isTrain || isOpera || isVilla;
  const wallPrefix = isTrain ? 'train_wall' : 'wall';
  const trainAxis = spec.trainAxis ?? 'horizontal';
  const padLeft = isTrain ? 62 : hasThemedExterior ? 48 : 36;
  const padTop = isTrain ? 62 : isOpera ? 58 : isVilla ? 48 : 36;
  const padRight = isTrain ? 42 : hasThemedExterior ? 32 : 16;
  const padBottom = isTrain ? 42 : isVilla ? 46 : hasThemedExterior ? 28 : 16;
  const cell = 100;
  const boardPx = size * cell;
  const viewW = padLeft + boardPx + padRight;
  const viewH = padTop + boardPx + padBottom;
  const sightlineRays = sightlineOrigin ? getSightlineRays(spec, sightlineOrigin) : [];

  const blockedSet = new Set<string>(
    furniture.filter((f) => isBlockingFurniture(f.kind)).map((f) => `${f.r},${f.c}`),
  );

  const doorSet = new Set<string>();
  for (const d of doors) {
    doorSet.add(openingKey(d.r, d.c, d.side));
    if (d.side === 'right' && d.c + 1 < size) doorSet.add(openingKey(d.r, d.c + 1, 'left'));
    if (d.side === 'left' && d.c - 1 >= 0) doorSet.add(openingKey(d.r, d.c - 1, 'right'));
    if (d.side === 'bottom' && d.r + 1 < size) doorSet.add(openingKey(d.r + 1, d.c, 'top'));
    if (d.side === 'top' && d.r - 1 >= 0) doorSet.add(openingKey(d.r - 1, d.c, 'bottom'));
  }

  const windowSet = new Set<string>(windows.map((w) => openingKey(w.r, w.c, w.side)));

  const WALL_T = 14;
  const WALL_WIN_H = (72 * WALL_T) / 46;
  const WALL_DOOR_H = (60 * WALL_T) / 46;
  const WALL_JOINT_S = (84 * WALL_T) / 46;

  // Canonical edge maps for architectural walls/openings (horizontal & vertical grid edges)
  const hEdges = new Set<string>(); // "vr,vc" connects (vr, vc) -> (vr, vc+1)
  const vEdges = new Set<string>(); // "vr,vc" connects (vr, vc) -> (vr+1, vc)

  const wallSegments: Array<{ x1: number; y1: number; x2: number; y2: number; outer: boolean }> = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const roomId = roomGrid[r][c];
      const x = padLeft + c * cell;
      const y = padTop + r * cell;

      if (r === 0) {
        hEdges.add(`${r},${c}`);
        if (!doorSet.has(openingKey(r, c, 'top')) && !windowSet.has(openingKey(r, c, 'top'))) {
          wallSegments.push({ x1: x, y1: y, x2: x + cell, y2: y, outer: true });
        }
      }
      if (c === 0) {
        vEdges.add(`${r},${c}`);
        if (!doorSet.has(openingKey(r, c, 'left')) && !windowSet.has(openingKey(r, c, 'left'))) {
          wallSegments.push({ x1: x, y1: y, x2: x, y2: y + cell, outer: true });
        }
      }
      const rightDifferent = c === size - 1 || roomGrid[r][c + 1] !== roomId;
      if (rightDifferent) {
        vEdges.add(`${r},${c + 1}`);
        if (!doorSet.has(openingKey(r, c, 'right')) && !windowSet.has(openingKey(r, c, 'right'))) {
          wallSegments.push({
            x1: x + cell,
            y1: y,
            x2: x + cell,
            y2: y + cell,
            outer: c === size - 1,
          });
        }
      }
      const bottomDifferent = r === size - 1 || roomGrid[r + 1][c] !== roomId;
      if (bottomDifferent) {
        hEdges.add(`${r + 1},${c}`);
        if (!doorSet.has(openingKey(r, c, 'bottom')) && !windowSet.has(openingKey(r, c, 'bottom'))) {
          wallSegments.push({
            x1: x,
            y1: y + cell,
            x2: x + cell,
            y2: y + cell,
            outer: r === size - 1,
          });
        }
      }
    }
  }

  // Compute mitered L / T / Cross joints at every grid vertex where perpendicular wall edges meet
  const wallJoints: Array<{ vx: number; vy: number; src: string; rot: number }> = [];
  for (let vr = 0; vr <= size; vr++) {
    for (let vc = 0; vc <= size; vc++) {
      const hasN = vr > 0 && vEdges.has(`${vr - 1},${vc}`);
      const hasS = vr < size && vEdges.has(`${vr},${vc}`);
      const hasW = vc > 0 && hEdges.has(`${vr},${vc - 1}`);
      const hasE = vc < size && hEdges.has(`${vr},${vc}`);
      const mask = (hasN ? 1 : 0) | (hasE ? 2 : 0) | (hasS ? 4 : 0) | (hasW ? 8 : 0);
      const vx = padLeft + vc * cell;
      const vy = padTop + vr * cell;
      if (mask === 15) {
        wallJoints.push({ vx, vy, src: `./assets/sprites/${wallPrefix}_joint_x.webp`, rot: 0 });
      } else if (mask === 14) {
        wallJoints.push({ vx, vy, src: `./assets/sprites/${wallPrefix}_joint_t.webp`, rot: 0 });
      } else if (mask === 13) {
        wallJoints.push({ vx, vy, src: `./assets/sprites/${wallPrefix}_joint_t.webp`, rot: 90 });
      } else if (mask === 11) {
        wallJoints.push({ vx, vy, src: `./assets/sprites/${wallPrefix}_joint_t.webp`, rot: 180 });
      } else if (mask === 7) {
        wallJoints.push({ vx, vy, src: `./assets/sprites/${wallPrefix}_joint_t.webp`, rot: 270 });
      } else if (mask === 6) {
        wallJoints.push({ vx, vy, src: `./assets/sprites/${wallPrefix}_joint_l.webp`, rot: 0 });
      } else if (mask === 12) {
        wallJoints.push({ vx, vy, src: `./assets/sprites/${wallPrefix}_joint_l.webp`, rot: 90 });
      } else if (mask === 9) {
        wallJoints.push({ vx, vy, src: `./assets/sprites/${wallPrefix}_joint_l.webp`, rot: 180 });
      } else if (mask === 3) {
        wallJoints.push({ vx, vy, src: `./assets/sprites/${wallPrefix}_joint_l.webp`, rot: 270 });
      }
    }
  }

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);
  const lastCellRef = useRef<string | null>(null);

  const clientToCell = (clientX: number, clientY: number): { r: number; c: number } | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const local = pt.matrixTransform(ctm.inverse());
    const c = Math.floor((local.x - padLeft) / cell);
    const r = Math.floor((local.y - padTop) / cell);
    if (r < 0 || r >= size || c < 0 || c >= size) return null;
    return { r, c };
  };

  const handleSvgPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    const pos = clientToCell(e.clientX, e.clientY);
    if (!pos) return;
    const key = `${pos.r},${pos.c}`;
    draggingRef.current = true;
    lastCellRef.current = key;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    if (blockedSet.has(key)) return;
    if (onCellPointerDown) {
      e.preventDefault();
      onCellPointerDown(pos.r, pos.c, e.button);
    }
  };

  const handleSvgPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    const pos = clientToCell(e.clientX, e.clientY);
    if (!pos) return;
    const key = `${pos.r},${pos.c}`;
    if (key === lastCellRef.current) return;
    lastCellRef.current = key;
    if (!blockedSet.has(key)) {
      onCellPointerEnter?.(pos.r, pos.c);
    }
  };

  const endDrag = () => {
    draggingRef.current = false;
    lastCellRef.current = null;
    onBoardPointerUp?.();
  };

  return (
    <svg
      ref={svgRef}
      className="floorplan-svg"
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="grid"
      aria-label="План места преступления"
      style={{ touchAction: 'none' }}
      onPointerDown={handleSvgPointerDown}
      onPointerMove={handleSvgPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onContextMenu={(e) => e.preventDefault()}
    >
      <defs>
        <filter id="softShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#091011" floodOpacity="0.42" />
        </filter>
        <filter id="tokenShadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#050A0B" floodOpacity="0.78" />
        </filter>
        <filter id="crimsonGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#E04856" floodOpacity="0.65" />
        </filter>
        <radialGradient id="lampGlow" cx="50%" cy="48%" r="60%">
          <stop offset="0%" stopColor="#FFE7B3" stopOpacity="0.16" />
          <stop offset="70%" stopColor="#FFE7B3" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#091011" stopOpacity="0.22" />
        </radialGradient>

        <pattern id="pat-cream" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill={palette.rooms.cream.fill} />
          <polygon points="25,2 48,25 25,48 2,25" fill={palette.rooms.cream.pattern} opacity="0.42" />
        </pattern>
        <pattern id="pat-parquet" width="50" height="25" patternUnits="userSpaceOnUse">
          <rect width="50" height="25" fill={palette.rooms.parquet.fill} />
          <line x1="0" y1="12.5" x2="50" y2="12.5" stroke={palette.rooms.parquet.pattern} strokeWidth="1.5" />
          <line x1="25" y1="0" x2="25" y2="12.5" stroke={palette.rooms.parquet.pattern} strokeWidth="1.5" />
        </pattern>
        <pattern id="pat-emerald" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill={palette.rooms.emerald.fill} />
          <rect x="2" y="2" width="46" height="46" fill="none" stroke={palette.rooms.emerald.pattern} strokeWidth="1.5" />
        </pattern>
        <pattern id="pat-burgundy" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill={palette.rooms.burgundy.fill} />
          <path d="M0 20 L20 0 L40 20 L20 40 Z" fill="none" stroke={palette.rooms.burgundy.pattern} strokeWidth="1.5" opacity="0.7" />
        </pattern>
        <pattern id="pat-ochre" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill={palette.rooms.ochre.fill} />
          <circle cx="25" cy="25" r="3" fill={palette.rooms.ochre.pattern} opacity="0.55" />
        </pattern>
        <pattern id="pat-navy" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" fill={palette.rooms.navy.fill} />
          <line x1="0" y1="25" x2="50" y2="25" stroke={palette.rooms.navy.pattern} strokeWidth="1.5" />
        </pattern>

        {Object.entries(placedTokens).map(([key]) => {
          const [r, c] = key.split(',').map(Number);
          const cx = padLeft + c * cell + cell / 2;
          const cy = padTop + r * cell + cell / 2;
          const rad = size >= 8 ? 42 : 40;
          return (
            <clipPath key={`clip-${key}`} id={`cell-tok-clip-${r}-${c}`}>
              <circle cx={cx} cy={cy} r={rad} />
            </clipPath>
          );
        })}
      </defs>

      {/* Night Express exterior shell: drawn UNDER coordinate labels so A-G and 1-7 never get overlapped */}
      {isTrain && (
        <g className="train-exterior-shell" style={{ pointerEvents: 'none' }}>
          {trainAxis === 'horizontal' ? (
            <>
              {/* Dark gravel railway trackbed */}
              <rect x={padLeft - 42} y={padTop - 36} width={boardPx + 78} height={boardPx + 72} rx={8} fill="#070E17" opacity={0.86} />
              {/* Wooden sleepers (шпалы) */}
              {Array.from({ length: size * 3 + 3 }, (_, idx) => {
                const sx = padLeft - 32 + idx * 32;
                return (
                  <g key={`sl-h-${idx}`} opacity={0.82}>
                    <rect x={sx} y={padTop - 33} width={12} height={22} rx={1.5} fill="#4A3628" />
                    <rect x={sx} y={padTop + boardPx + 11} width={12} height={22} rx={1.5} fill="#4A3628" />
                  </g>
                );
              })}
              {/* Gleaming steel rails along top & bottom */}
              <line x1={padLeft - 42} y1={padTop - 22} x2={padLeft + boardPx + 36} y2={padTop - 22} stroke="#8FAAC0" strokeWidth={4.5} opacity={0.92} />
              <line x1={padLeft - 42} y1={padTop - 22} x2={padLeft + boardPx + 36} y2={padTop - 22} stroke="#EBF4FC" strokeWidth={1.3} opacity={0.75} />
              <line x1={padLeft - 42} y1={padTop + boardPx + 22} x2={padLeft + boardPx + 36} y2={padTop + boardPx + 22} stroke="#8FAAC0" strokeWidth={4.5} opacity={0.92} />
              <line x1={padLeft - 42} y1={padTop + boardPx + 22} x2={padLeft + boardPx + 36} y2={padTop + boardPx + 22} stroke="#EBF4FC" strokeWidth={1.3} opacity={0.75} />

              {/* Left & right accordion gangway couplers + brass buffers */}
              {[padLeft - 34, padLeft + boardPx + 10].map((gx, gi) => (
                <g key={`gangway-h-${gi}`}>
                  <rect x={gx} y={padTop + boardPx / 2 - 72} width={24} height={144} rx={3} fill="#18222D" stroke="#859DB3" strokeWidth={2.2} />
                  {[0, 1, 2, 3, 4, 5, 6].map((rib) => (
                    <line
                      key={rib}
                      x1={gx + 2}
                      y1={padTop + boardPx / 2 - 60 + rib * 20}
                      x2={gx + 22}
                      y2={padTop + boardPx / 2 - 60 + rib * 20}
                      stroke="#394B5C"
                      strokeWidth={3.2}
                    />
                  ))}
                  <rect x={gi === 0 ? gx - 6 : gx + 23} y={padTop + 42} width={7} height={28} rx={2} fill="#E2C382" stroke="#1B2022" strokeWidth={1} />
                  <rect x={gi === 0 ? gx - 6 : gx + 23} y={padTop + boardPx - 70} width={7} height={28} rx={2} fill="#E2C382" stroke="#1B2022" strokeWidth={1} />
                </g>
              ))}
            </>
          ) : (
            <>
              <rect x={padLeft - 36} y={padTop - 42} width={boardPx + 72} height={boardPx + 78} rx={8} fill="#070E17" opacity={0.86} />
              {Array.from({ length: size * 3 + 3 }, (_, idx) => {
                const sy = padTop - 32 + idx * 32;
                return (
                  <g key={`sl-v-${idx}`} opacity={0.82}>
                    <rect x={padLeft - 33} y={sy} width={22} height={12} rx={1.5} fill="#4A3628" />
                    <rect x={padLeft + boardPx + 11} y={sy} width={22} height={12} rx={1.5} fill="#4A3628" />
                  </g>
                );
              })}
              <line x1={padLeft - 22} y1={padTop - 42} x2={padLeft - 22} y2={padTop + boardPx + 36} stroke="#8FAAC0" strokeWidth={4.5} opacity={0.92} />
              <line x1={padLeft - 22} y1={padTop - 42} x2={padLeft - 22} y2={padTop + boardPx + 36} stroke="#EBF4FC" strokeWidth={1.3} opacity={0.75} />
              <line x1={padLeft + boardPx + 22} y1={padTop - 42} x2={padLeft + boardPx + 22} y2={padTop + boardPx + 36} stroke="#8FAAC0" strokeWidth={4.5} opacity={0.92} />
              <line x1={padLeft + boardPx + 22} y1={padTop - 42} x2={padLeft + boardPx + 22} y2={padTop + boardPx + 36} stroke="#EBF4FC" strokeWidth={1.3} opacity={0.75} />

              {[padTop - 34, padTop + boardPx + 10].map((gy, gi) => (
                <g key={`gangway-v-${gi}`}>
                  <rect x={padLeft + boardPx / 2 - 72} y={gy} width={144} height={24} rx={3} fill="#18222D" stroke="#859DB3" strokeWidth={2.2} />
                  {[0, 1, 2, 3, 4, 5, 6].map((rib) => (
                    <line
                      key={rib}
                      x1={padLeft + boardPx / 2 - 60 + rib * 20}
                      y1={gy + 2}
                      x2={padLeft + boardPx / 2 - 60 + rib * 20}
                      y2={gy + 22}
                      stroke="#394B5C"
                      strokeWidth={3.2}
                    />
                  ))}
                  <rect x={padLeft + 42} y={gi === 0 ? gy - 6 : gy + 23} width={28} height={7} rx={2} fill="#E2C382" stroke="#1B2022" strokeWidth={1} />
                  <rect x={padLeft + boardPx - 70} y={gi === 0 ? gy - 6 : gy + 23} width={28} height={7} rx={2} fill="#E2C382" stroke="#1B2022" strokeWidth={1} />
                </g>
              ))}
            </>
          )}

          {/* Riveted midnight-steel carriage body with golden Orient-Express pinstripe */}
          <rect
            x={padLeft - 14}
            y={padTop - 14}
            width={boardPx + 28}
            height={boardPx + 28}
            rx={16}
            fill="#142436"
            stroke="#E2C382"
            strokeWidth={2.8}
            filter="url(#softShadow)"
          />
          <rect
            x={padLeft - 10}
            y={padTop - 10}
            width={boardPx + 20}
            height={boardPx + 20}
            rx={11}
            fill="#0F1B28"
            stroke="#506F8B"
            strokeWidth={1.6}
          />
          {[
            [padLeft - 8, padTop - 8],
            [padLeft + boardPx + 8, padTop - 8],
            [padLeft - 8, padTop + boardPx + 8],
            [padLeft + boardPx + 8, padTop + boardPx + 8],
          ].map(([rx, ry], ri) => (
            <circle key={`rv-${ri}`} cx={rx} cy={ry} r={2.6} fill="#F2D28B" opacity={0.92} />
          ))}

          {/* Warm amber night-window light spilling outward onto the railway sleepers */}
          {windows.map((w, wi) => {
            const wx = padLeft + w.c * cell + cell / 2;
            const wy = padTop + w.r * cell + cell / 2;
            const gx = w.side === 'left' ? padLeft - 28 : w.side === 'right' ? padLeft + boardPx + 28 : wx;
            const gy = w.side === 'top' ? padTop - 28 : w.side === 'bottom' ? padTop + boardPx + 28 : wy;
            return (
              <ellipse
                key={`wglow-${wi}`}
                cx={gx}
                cy={gy}
                rx={w.side === 'top' || w.side === 'bottom' ? 42 : 18}
                ry={w.side === 'top' || w.side === 'bottom' ? 18 : 42}
                fill="#F7CC6B"
                opacity={0.28}
              />
            );
          })}
        </g>
      )}

      {/* Grand Opera Theater exterior shell (Chapter 3): gilded proscenium, crimson curtains, warm footlights */}
      {isOpera && (
        <g className="opera-exterior-shell" style={{ pointerEvents: 'none' }}>
          <rect
            x={padLeft - 18}
            y={padTop - 22}
            width={boardPx + 36}
            height={boardPx + 36}
            rx={10}
            fill="#280D14"
            stroke="#E2C382"
            strokeWidth={3}
            filter="url(#softShadow)"
          />
          {/* Crimson velvet proscenium drapery along top stage edge */}
          <path
            d={`M ${padLeft - 14} ${padTop - 18} Q ${padLeft + boardPx * 0.25} ${padTop - 4} ${padLeft + boardPx * 0.5} ${padTop - 16} Q ${padLeft + boardPx * 0.75} ${padTop - 4} ${padLeft + boardPx + 14} ${padTop - 18} L ${padLeft + boardPx + 14} ${padTop - 6} L ${padLeft - 14} ${padTop - 6} Z`}
            fill="#7A1A28"
            opacity={0.92}
          />
          {/* Glowing brass stage footlights along top edge */}
          {Array.from({ length: size }, (_, i) => {
            const lx = padLeft + i * cell + cell / 2;
            return (
              <g key={`fl-${i}`}>
                <ellipse cx={lx} cy={padTop - 12} rx={18} ry={8} fill="#FFD678" opacity={0.28} />
                <circle cx={lx} cy={padTop - 12} r={4} fill="#FFF2BA" stroke="#C9A462" strokeWidth={1.5} />
              </g>
            );
          })}
          {/* Gilded corner theater columns */}
          {[
            [padLeft - 12, padTop - 12],
            [padLeft + boardPx + 12, padTop - 12],
            [padLeft - 12, padTop + boardPx + 12],
            [padLeft + boardPx + 12, padTop + boardPx + 12],
          ].map(([cx, cy], i) => (
            <circle key={`op-col-${i}`} cx={cx} cy={cy} r={7} fill="#C9A462" stroke="#3B1A1F" strokeWidth={2} />
          ))}
        </g>
      )}

      {/* Moonlit Island Villa exterior shell (Chapter 4): dark Aegean sea ripples, limestone terrace balustrade & pier */}
      {isVilla && (
        <g className="villa-exterior-shell" style={{ pointerEvents: 'none' }}>
          {/* Moonlit dark sea surround */}
          <rect
            x={padLeft - 34}
            y={padTop - 32}
            width={boardPx + 64}
            height={boardPx + 72}
            rx={14}
            fill="#0A1B2A"
            opacity={0.9}
          />
          {/* Subtle silver sea ripples */}
          {Array.from({ length: 6 }, (_, i) => (
            <g key={`wave-${i}`} stroke="#6FA3C7" strokeWidth={1.6} opacity={0.28} fill="none">
              <path d={`M ${padLeft - 24} ${padTop + 36 + i * (boardPx / 6)} q 7 -4 14 0`} />
              <path d={`M ${padLeft + boardPx + 10} ${padTop + 56 + i * (boardPx / 6)} q 7 -4 14 0`} />
            </g>
          ))}
          {/* Wooden yacht pier jutting south from the villa terrace */}
          <rect
            x={padLeft + boardPx / 2 - 44}
            y={padTop + boardPx + 8}
            width={88}
            height={30}
            rx={3}
            fill="#5C402D"
            stroke="#C9A462"
            strokeWidth={1.6}
          />
          {[0, 1, 2, 3].map((p) => (
            <line
              key={`pl-${p}`}
              x1={padLeft + boardPx / 2 - 40}
              y1={padTop + boardPx + 14 + p * 7}
              x2={padLeft + boardPx / 2 + 40}
              y2={padTop + boardPx + 14 + p * 7}
              stroke="#3B271B"
              strokeWidth={1.5}
            />
          ))}
          {/* Pale limestone island terrace foundation & balustrade */}
          <rect
            x={padLeft - 14}
            y={padTop - 14}
            width={boardPx + 28}
            height={boardPx + 28}
            rx={8}
            fill="#273238"
            stroke="#D6C9B0"
            strokeWidth={3}
            filter="url(#softShadow)"
          />
          <rect
            x={padLeft - 9}
            y={padTop - 9}
            width={boardPx + 18}
            height={boardPx + 18}
            rx={5}
            fill="none"
            stroke="#988B72"
            strokeWidth={1.2}
            strokeDasharray="10 8"
          />
        </g>
      )}

      {/* Column & row coordinates */}
      {Array.from({ length: size }, (_, c) => (
        <text
          key={`col-${c}`}
          x={padLeft + c * cell + cell / 2}
          y={isTrain ? 19 : 22}
          textAnchor="middle"
          fill={palette.brassBright}
          stroke={isTrain ? '#070E17' : undefined}
          strokeWidth={isTrain ? 4 : undefined}
          paintOrder="stroke"
          fontSize={size >= 8 ? 20 : 22}
          fontFamily="var(--font-display)"
          fontWeight={700}
          opacity={0.95}
        >
          {COLS[c]}
        </text>
      ))}
      {Array.from({ length: size }, (_, r) => (
        <text
          key={`row-${r}`}
          x={isTrain ? 15 : 16}
          y={padTop + r * cell + cell / 2 + 7}
          textAnchor="middle"
          fill={palette.brassBright}
          stroke={isTrain ? '#070E17' : undefined}
          strokeWidth={isTrain ? 4 : undefined}
          paintOrder="stroke"
          fontSize={size >= 8 ? 20 : 22}
          fontFamily="var(--font-display)"
          fontWeight={700}
          opacity={0.95}
        >
          {r + 1}
        </text>
      ))}

      {/* Outer recessed shadow backing behind painted carved walnut walls */}
      {!hasThemedExterior && (
        <rect
          x={padLeft - 6}
          y={padTop - 6}
          width={boardPx + 12}
          height={boardPx + 12}
          rx={3}
          fill="#1E1510"
          filter="url(#softShadow)"
        />
      )}

      {/* Cells */}
      {roomGrid.map((row, r) =>
        row.map((roomId, c) => {
          const room = rooms[roomId];
          const themeColors = palette.rooms[room.theme];
          const x = padLeft + c * cell;
          const y = padTop + r * cell;
          const key = `${r},${c}`;
          const isBlocked = blockedSet.has(key);
          const isOccupied = Boolean(placedTokens[key]);
          const isMarkedX = Boolean(xMarks[key] || autoX[key]);
          const isHighlighted = highlightCells?.[key] || (highlightRoomId !== null && roomId === highlightRoomId);
          const showPlaceTarget =
            showTargetDots && activeTool === 'place' && !isBlocked && !isOccupied && !isMarkedX;

          return (
            <g
              key={key}
              className={isBlocked ? 'cell-blocked' : 'cell-interactive'}
              onClick={() => {
                if (!onCellPointerDown && !isBlocked) onCellClick?.(r, c);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                if (!onCellPointerDown && !isBlocked) onCellRightClick?.(r, c);
              }}
              style={{ cursor: isBlocked ? 'not-allowed' : 'pointer' }}
            >
              <rect
                x={x}
                y={y}
                width={cell}
                height={cell}
                fill={`url(#pat-${room.theme})`}
                stroke={themeColors.grid}
                strokeWidth={1.6}
              />
              {showPlaceTarget && (
                <circle
                  cx={x + 50}
                  cy={y + 50}
                  r={size >= 8 ? 6.5 : 5.5}
                  fill={palette.brassBright}
                  opacity={0.46}
                />
              )}
              {isHighlighted && (
                <rect
                  x={x + 2}
                  y={y + 2}
                  width={cell - 4}
                  height={cell - 4}
                  fill="rgba(226, 195, 130, 0.22)"
                  stroke={palette.brassBright}
                  strokeWidth={3}
                />
              )}
            </g>
          );
        }),
      )}

      {/* Furniture */}
      {furniture.map((f, idx) => (
        <g key={`furn-${idx}`} style={{ pointerEvents: 'none' }}>
          <FurnitureSvg kind={f.kind} x={padLeft + f.c * cell} y={padTop + f.r * cell} rot={f.rot} />
        </g>
      ))}

      {/* Warm lamp vignette */}
      <rect
        x={padLeft}
        y={padTop}
        width={boardPx}
        height={boardPx}
        fill="url(#lampGlow)"
        style={{ pointerEvents: 'none' }}
      />

      {/* Floor Evidence items (M09 + Story Hidden-Object Discovery) */}
      {evidence.map((ev, idx) => {
        const evKey = `${ev.r},${ev.c}`;
        const ex = padLeft + ev.c * cell;
        const ey = padTop + ev.r * cell;
        const isStoryDiscovery = Boolean(inspectedEvidenceKeys);
        const isInspected = Boolean(inspectedEvidenceKeys?.[evKey]);
        const showRing = !isStoryDiscovery || isInspected;
        return (
          <g
            key={`ev-${idx}-${showRing ? 'found' : 'raw'}`}
            className={isStoryDiscovery && isInspected ? 'clue-discovered-pop' : undefined}
            style={{ pointerEvents: 'none' }}
          >
            <EvidenceSvg
              kind={ev.kind}
              x={ex}
              y={ey}
              ring={showRing}
              glint={isStoryDiscovery && !isInspected}
            />
            {isStoryDiscovery && isInspected && (
              <g>
                <circle
                  cx={ex + 78}
                  cy={ey + 22}
                  r={11.5}
                  fill="#1F534C"
                  stroke="#EFE4CE"
                  strokeWidth={2}
                />
                <text
                  x={ex + 78}
                  y={ey + 22}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#EFE4CE"
                  fontSize={12}
                  fontWeight={800}
                  fontFamily="var(--font-ui)"
                >
                  ✓
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* Auto-crossed X marks (softer opacity so player distinguishes them from manual X) */}
      {Object.entries(autoX).map(([key, active]) => {
        if (!active || xMarks[key]) return null;
        const [r, c] = key.split(',').map(Number);
        const x = padLeft + c * cell;
        const y = padTop + r * cell;
        const inset = size >= 8 ? 30 : 31;
        return (
          <g
            key={`ax-${key}`}
            stroke={palette.crimson}
            strokeWidth={size >= 8 ? 8 : 8.5}
            strokeLinecap="round"
            opacity={autoCrossOpacity}
            style={{ pointerEvents: 'none' }}
          >
            <line x1={x + inset} y1={y + inset} x2={x + cell - inset} y2={y + cell - inset} />
            <line x1={x + cell - inset} y1={y + inset} x2={x + inset} y2={y + cell - inset} />
          </g>
        );
      })}

      {/* Manual crimson X marks */}
      {Object.entries(xMarks).map(([key, active]) => {
        if (!active) return null;
        const [r, c] = key.split(',').map(Number);
        const x = padLeft + c * cell;
        const y = padTop + r * cell;
        const inset = size >= 8 ? 27 : 28;
        return (
          <g
            key={`x-${key}`}
            stroke={palette.crimson}
            strokeWidth={size >= 8 ? 10.5 : 11}
            strokeLinecap="round"
            style={{ pointerEvents: 'none' }}
          >
            <line x1={x + inset} y1={y + inset} x2={x + cell - inset} y2={y + cell - inset} />
            <line x1={x + cell - inset} y1={y + inset} x2={x + inset} y2={y + cell - inset} />
          </g>
        );
      })}

      {/* Painted carved walnut cutaway walls, glowing windows, thresholds & mitered joints */}
      <g filter="url(#softShadow)" style={{ pointerEvents: 'none' }}>
        {wallSegments.map((w, i) => {
          const isHoriz = w.y1 === w.y2;
          const cx = (w.x1 + w.x2) / 2;
          const cy = (w.y1 + w.y2) / 2;
          return (
            <image
              key={`wall-${i}`}
              href={`./assets/sprites/${wallPrefix}_straight.webp`}
              x={cx - cell / 2}
              y={cy - WALL_T / 2}
              width={cell}
              height={WALL_T}
              transform={isHoriz ? undefined : `rotate(90 ${cx} ${cy})`}
              preserveAspectRatio="none"
            />
          );
        })}

        {/* Painted glowing windows */}
        {windows.map((win, idx) => {
          const x = padLeft + win.c * cell;
          const y = padTop + win.r * cell;
          const cx =
            win.side === 'top' || win.side === 'bottom'
              ? x + cell / 2
              : win.side === 'left'
                ? x
                : x + cell;
          const cy =
            win.side === 'left' || win.side === 'right'
              ? y + cell / 2
              : win.side === 'top'
                ? y
                : y + cell;
          const rot =
            win.side === 'top' ? 0 : win.side === 'right' ? 90 : win.side === 'bottom' ? 180 : 270;
          return (
            <image
              key={`win-${idx}`}
              href={`./assets/sprites/${wallPrefix}_window.webp`}
              x={cx - cell / 2}
              y={cy - WALL_WIN_H / 2}
              width={cell}
              height={WALL_WIN_H}
              transform={rot ? `rotate(${rot} ${cx} ${cy})` : undefined}
              preserveAspectRatio="none"
            />
          );
        })}

        {/* Painted doorway thresholds */}
        {doors.map((d, idx) => {
          const x = padLeft + d.c * cell;
          const y = padTop + d.r * cell;
          const isHoriz = d.side === 'top' || d.side === 'bottom';
          const cx = isHoriz ? x + cell / 2 : d.side === 'left' ? x : x + cell;
          const cy = isHoriz ? (d.side === 'top' ? y : y + cell) : y + cell / 2;
          const entrance =
            (d.side === 'left' && d.c === 0) || (d.side === 'right' && d.c === size - 1) ||
            (d.side === 'top' && d.r === 0) || (d.side === 'bottom' && d.r === size - 1);
          const angle = { bottom: 0, left: 90, top: 180, right: 270 }[d.side];
          return (
            <g key={`door-${idx}`} transform={`translate(${cx} ${cy}) rotate(${angle})`}>
              {entrance && (
                <g>
                  <title>Вход</title>
                  <rect x="-32" y="-35" width="64" height="46" rx="4" fill="#632132" stroke="#38221B" strokeWidth="3" />
                  <path d="M-26 7 V-29 H26 V7" fill="none" stroke="#DAB46A" strokeWidth="2" />
                  <path d="M-13 -13 L0 -23 L13 -13" stroke="#FFE4A0" strokeWidth="5" fill="none" />
                </g>
              )}
              <image
                href={`./assets/sprites/${wallPrefix}_door.webp`}
                x={-cell / 2}
                y={-WALL_DOOR_H / 2}
                width={cell}
                height={WALL_DOOR_H}
                preserveAspectRatio="none"
              />
            </g>
          );
        })}

        {/* Painted mitered corner / T / Cross joints */}
        {wallJoints.map((j, idx) => (
          <image
            key={`joint-${idx}`}
            href={j.src}
            x={j.vx - WALL_JOINT_S / 2}
            y={j.vy - WALL_JOINT_S / 2}
            width={WALL_JOINT_S}
            height={WALL_JOINT_S}
            transform={j.rot ? `rotate(${j.rot} ${j.vx} ${j.vy})` : undefined}
            preserveAspectRatio="none"
          />
        ))}
      </g>

      {/* M05 Golden Sightline Beam overlay (shows exactly which cells in neighboring compartments see an evidence prop through open doors) */}
      {sightlineOrigin && sightlineRays.length > 0 && (
        <g className="sightline-overlay" style={{ pointerEvents: 'none' }}>
          {sightlineRays
            .filter((ray) => ray.passesDoor)
            .map((ray, idx) => {
              const originRoom = roomGrid[sightlineOrigin.r][sightlineOrigin.c];
              const x1 = padLeft + ray.from.c * cell + cell / 2;
              const y1 = padTop + ray.from.r * cell + cell / 2;
              const x2 = padLeft + ray.to.c * cell + cell / 2;
              const y2 = padTop + ray.to.r * cell + cell / 2;
              return (
                <g key={`ray-${idx}`}>
                  {ray.cells
                    .filter((pos) => roomGrid[pos.r][pos.c] !== originRoom)
                    .map((pos) => (
                      <rect
                        key={`rc-${pos.r}-${pos.c}`}
                        x={padLeft + pos.c * cell + 5}
                        y={padTop + pos.r * cell + 5}
                        width={cell - 10}
                        height={cell - 10}
                        rx={5}
                        fill="#F7D57E"
                        fillOpacity={0.22}
                        stroke="#F7D57E"
                        strokeWidth={2.5}
                        strokeDasharray="8 6"
                      />
                    ))}
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#FFF0B8"
                    strokeWidth={4.5}
                    strokeDasharray="12 8"
                    strokeLinecap="round"
                    opacity={0.9}
                  />
                  <circle cx={x2} cy={y2} r={7} fill="#FFF0B8" stroke="#1B2022" strokeWidth={2} />
                </g>
              );
            })}
        </g>
      )}

      {/* Placed circular suspect portrait medallions */}
      {Object.entries(placedTokens).map(([key, suspectId]) => {
        const suspect = suspects[suspectId];
        if (!suspect) return null;
        const [r, c] = key.split(',').map(Number);
        const cx = padLeft + c * cell + cell / 2;
        const cy = padTop + r * cell + cell / 2;
        const rad = size >= 8 ? 42 : 40;
        const zoomW = rad * 2.55;
        const zoomH = rad * 3.15;
        const badgeR = size >= 8 ? 16 : 14;
        const isConflict = Boolean(conflictCells[key]);
        return (
          <g key={`tok-${key}`} filter="url(#tokenShadow)" style={{ pointerEvents: 'none' }}>
            {isConflict && (
              <circle
                cx={cx}
                cy={cy}
                r={rad + 10}
                fill="none"
                stroke="#FF4D5A"
                strokeWidth={5}
                strokeDasharray="10 6"
              />
            )}
            <circle cx={cx} cy={cy} r={rad + 6} fill="#0B1314" />
            <circle cx={cx} cy={cy} r={rad + 4} fill={isConflict ? '#FF4D5A' : suspect.ringColor} />
            <circle cx={cx} cy={cy} r={rad} fill={suspect.accent} />
            <image
              href={suspect.portrait}
              x={cx - zoomW / 2}
              y={cy - rad - rad * 0.24}
              width={zoomW}
              height={zoomH}
              preserveAspectRatio="xMidYMin slice"
              clipPath={`url(#cell-tok-clip-${r}-${c})`}
            />
            <circle cx={cx} cy={cy} r={rad} fill="none" stroke={palette.cream} strokeWidth={2.5} opacity={0.95} />
            <circle
              cx={cx + rad * 0.72}
              cy={cy + rad * 0.72}
              r={badgeR}
              fill={suspect.ringColor}
              stroke="#0B1314"
              strokeWidth={2.5}
            />
            <text
              x={cx + rad * 0.72}
              y={cy + rad * 0.72}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#0B1314"
              fontSize={size >= 8 ? 17 : 15}
              fontWeight={800}
              fontFamily="var(--font-ui)"
            >
              {suspect.initial}
            </text>
          </g>
        );
      })}

      {/* Active cursor highlight */}
      {selectedCell && (
        <rect
          x={padLeft + selectedCell.c * cell + 3}
          y={padTop + selectedCell.r * cell + 3}
          width={cell - 6}
          height={cell - 6}
          fill="none"
          stroke={palette.brassBright}
          strokeWidth={4}
          rx={3}
          style={{ pointerEvents: 'none' }}
        />
      )}
    </svg>
  );
}
