import { useRef, type PointerEvent as ReactPointerEvent } from 'react';
import palette from '../data/palette.json';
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
  onCellClick,
  onCellRightClick,
  onCellPointerDown,
  onCellPointerEnter,
  onBoardPointerUp,
}: FloorplanViewProps) {
  const { size, rooms, roomGrid, furniture, doors, windows, evidence } = spec;
  const padLeft = 36;
  const padTop = 36;
  const padRight = 16;
  const padBottom = 16;
  const cell = 100;
  const boardPx = size * cell;
  const viewW = padLeft + boardPx + padRight;
  const viewH = padTop + boardPx + padBottom;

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
        wallJoints.push({ vx, vy, src: './assets/sprites/wall_joint_x.webp', rot: 0 });
      } else if (mask === 14) {
        wallJoints.push({ vx, vy, src: './assets/sprites/wall_joint_t.webp', rot: 0 });
      } else if (mask === 13) {
        wallJoints.push({ vx, vy, src: './assets/sprites/wall_joint_t.webp', rot: 90 });
      } else if (mask === 11) {
        wallJoints.push({ vx, vy, src: './assets/sprites/wall_joint_t.webp', rot: 180 });
      } else if (mask === 7) {
        wallJoints.push({ vx, vy, src: './assets/sprites/wall_joint_t.webp', rot: 270 });
      } else if (mask === 6) {
        wallJoints.push({ vx, vy, src: './assets/sprites/wall_joint_l.webp', rot: 0 });
      } else if (mask === 12) {
        wallJoints.push({ vx, vy, src: './assets/sprites/wall_joint_l.webp', rot: 90 });
      } else if (mask === 9) {
        wallJoints.push({ vx, vy, src: './assets/sprites/wall_joint_l.webp', rot: 180 });
      } else if (mask === 3) {
        wallJoints.push({ vx, vy, src: './assets/sprites/wall_joint_l.webp', rot: 270 });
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

      {/* Column & row coordinates */}
      {Array.from({ length: size }, (_, c) => (
        <text
          key={`col-${c}`}
          x={padLeft + c * cell + cell / 2}
          y={22}
          textAnchor="middle"
          fill={palette.brass}
          fontSize={size >= 8 ? 20 : 22}
          fontFamily="var(--font-display)"
          fontWeight={700}
          opacity={0.92}
        >
          {COLS[c]}
        </text>
      ))}
      {Array.from({ length: size }, (_, r) => (
        <text
          key={`row-${r}`}
          x={16}
          y={padTop + r * cell + cell / 2 + 7}
          textAnchor="middle"
          fill={palette.brass}
          fontSize={size >= 8 ? 20 : 22}
          fontFamily="var(--font-display)"
          fontWeight={700}
          opacity={0.92}
        >
          {r + 1}
        </text>
      ))}

      {/* Outer recessed shadow backing behind painted carved walnut walls */}
      <rect
        x={padLeft - 6}
        y={padTop - 6}
        width={boardPx + 12}
        height={boardPx + 12}
        rx={3}
        fill="#1E1510"
        filter="url(#softShadow)"
      />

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
              href="./assets/sprites/wall_straight.webp"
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
              href="./assets/sprites/wall_window.webp"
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
                href="./assets/sprites/wall_door.webp"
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
