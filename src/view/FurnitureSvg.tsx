import type { FurnitureKind } from './furnitureMeta';

export interface FurnitureProps {
  kind: FurnitureKind;
  x: number;
  y: number;
  rot?: number;
}

/**
 * Luxury 90-degree orthographic top-down furniture in Style B materials
 * (plush velvet, carved walnut, brushed brass, soft lighting, zero front legs).
 * Every piece rotates seamlessly to any angle (0°–315°) while keeping the
 * room's bottom-right lamp shadow locked on the outer unrotated group.
 */
export function FurnitureSvg({ kind, x, y, rot = 0 }: FurnitureProps) {
  const cx = x + 50;
  const cy = y + 50;
  const transform = rot ? `rotate(${rot} ${cx} ${cy})` : undefined;
  const uid = `f-${kind}-${x}-${y}`;

  return (
    <g filter={`url(#${uid}-sh)`}>
      <defs>
        <filter id={`${uid}-sh`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#091011" floodOpacity="0.45" />
        </filter>
        <radialGradient id={`${uid}-velvetEm`} cx="40%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#439684" />
          <stop offset="62%" stopColor="#266457" />
          <stop offset="100%" stopColor="#143932" />
        </radialGradient>
        <linearGradient id={`${uid}-velvetEmDark`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#357D6E" />
          <stop offset="100%" stopColor="#18433B" />
        </linearGradient>
        <radialGradient id={`${uid}-velvetBg`} cx="40%" cy="35%" r="68%">
          <stop offset="0%" stopColor="#B14456" />
          <stop offset="65%" stopColor="#7E2938" />
          <stop offset="100%" stopColor="#49141E" />
        </radialGradient>
        <linearGradient id={`${uid}-velvetBgDark`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#933243" />
          <stop offset="100%" stopColor="#521822" />
        </linearGradient>
        <linearGradient id={`${uid}-walnut`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8F613E" />
          <stop offset="52%" stopColor="#694327" />
          <stop offset="100%" stopColor="#422815" />
        </linearGradient>
        <radialGradient id={`${uid}-walnutRad`} cx="38%" cy="34%" r="66%">
          <stop offset="0%" stopColor="#9A6B46" />
          <stop offset="65%" stopColor="#6E4629" />
          <stop offset="100%" stopColor="#432916" />
        </radialGradient>
        <linearGradient id={`${uid}-brass`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5DC9B" />
          <stop offset="52%" stopColor="#C9A462" />
          <stop offset="100%" stopColor="#84622A" />
        </linearGradient>
        <radialGradient id={`${uid}-cloth`} cx="38%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#FAF4E6" />
          <stop offset="72%" stopColor="#E6DAC2" />
          <stop offset="100%" stopColor="#C4B294" />
        </radialGradient>
        <radialGradient id={`${uid}-felt`} cx="42%" cy="38%" r="66%">
          <stop offset="0%" stopColor="#3F935E" />
          <stop offset="70%" stopColor="#266E43" />
          <stop offset="100%" stopColor="#194B2D" />
        </radialGradient>
        <linearGradient id={`${uid}-mahogany`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6B3726" />
          <stop offset="55%" stopColor="#472116" />
          <stop offset="100%" stopColor="#27110B" />
        </linearGradient>
      </defs>

      <g transform={transform}>
        {/* 1. Plush Emerald Velvet Club Armchair (90° overhead, faces South at 0°) */}
        {kind === 'armchair' && (
          <g>
            {/* Outer carved walnut base silhouette */}
            <path
              d={`M ${x + 16} ${y + 15} C ${x + 16} ${y + 10}, ${x + 84} ${y + 10}, ${x + 84} ${y + 15} L ${x + 88} ${y + 78} C ${x + 88} ${y + 87}, ${x + 78} ${y + 89}, ${x + 70} ${y + 87} L ${x + 30} ${y + 87} C ${x + 22} ${y + 89}, ${x + 12} ${y + 87}, ${x + 12} ${y + 78} Z`}
              fill="#462B19"
            />
            {/* Sculpted curved backrest bolster */}
            <rect
              x={x + 15}
              y={y + 12}
              width={70}
              height={24}
              rx={12}
              fill={`url(#${uid}-velvetEmDark)`}
              stroke="#122F29"
              strokeWidth={1.5}
            />
            {/* Backrest tufted sheen */}
            <path
              d={`M ${x + 25} ${y + 20} Q ${x + 50} ${y + 16} ${x + 75} ${y + 20}`}
              fill="none"
              stroke="#78C8B7"
              strokeWidth={2}
              strokeLinecap="round"
              opacity={0.42}
            />
            {/* Deep seat cushion */}
            <rect
              x={x + 24}
              y={y + 33}
              width={52}
              height={48}
              rx={11}
              fill={`url(#${uid}-velvetEm)`}
              stroke="#143730"
              strokeWidth={1.4}
            />
            {/* Cushion inner welt & plush sheen */}
            <rect
              x={x + 29}
              y={y + 38}
              width={42}
              height={37}
              rx={8}
              fill="none"
              stroke="#7AD0BE"
              strokeWidth={1}
              opacity={0.28}
            />
            {/* Rolled velvet armrests + polished walnut inlays */}
            <rect
              x={x + 10}
              y={y + 23}
              width={16}
              height={60}
              rx={8}
              fill={`url(#${uid}-velvetEmDark)`}
              stroke="#122F29"
              strokeWidth={1.4}
            />
            <rect
              x={x + 74}
              y={y + 23}
              width={16}
              height={60}
              rx={8}
              fill={`url(#${uid}-velvetEmDark)`}
              stroke="#122F29"
              strokeWidth={1.4}
            />
            <rect x={x + 13} y={y + 30} width={8} height={46} rx={4} fill={`url(#${uid}-walnut)`} />
            <rect x={x + 79} y={y + 30} width={8} height={46} rx={4} fill={`url(#${uid}-walnut)`} />
          </g>
        )}

        {/* 2. Plush Burgundy Velvet Two-Seater Sofa (90° overhead, faces South at 0°) */}
        {kind === 'sofa' && (
          <g>
            {/* Walnut frame silhouette */}
            <rect x={x + 5} y={y + 17} width={90} height={66} rx={15} fill="#442917" />
            {/* Scalloped velvet backrest bolster */}
            <rect
              x={x + 9}
              y={y + 17}
              width={82}
              height={21}
              rx={10.5}
              fill={`url(#${uid}-velvetBgDark)`}
              stroke="#360F16"
              strokeWidth={1.5}
            />
            <path
              d={`M ${x + 20} ${y + 24} Q ${x + 50} ${y + 20} ${x + 80} ${y + 24}`}
              fill="none"
              stroke="#E28B9A"
              strokeWidth={1.8}
              strokeLinecap="round"
              opacity={0.42}
            />
            {/* Two plush stitched seat cushions */}
            <rect
              x={x + 17}
              y={y + 36}
              width={32}
              height={43}
              rx={8}
              fill={`url(#${uid}-velvetBg)`}
              stroke="#3E111A"
              strokeWidth={1.4}
            />
            <rect
              x={x + 51}
              y={y + 36}
              width={32}
              height={43}
              rx={8}
              fill={`url(#${uid}-velvetBg)`}
              stroke="#3E111A"
              strokeWidth={1.4}
            />
            {/* Subtle center tuft buttons */}
            <circle cx={x + 33} cy={y + 56} r={2} fill="#46131D" opacity={0.55} />
            <circle cx={x + 67} cy={y + 56} r={2} fill="#46131D" opacity={0.55} />
            {/* Rolled armrests with walnut trim */}
            <rect
              x={x + 5}
              y={y + 26}
              width={13}
              height={54}
              rx={6.5}
              fill={`url(#${uid}-velvetBgDark)`}
              stroke="#360F16"
              strokeWidth={1.4}
            />
            <rect
              x={x + 82}
              y={y + 26}
              width={13}
              height={54}
              rx={6.5}
              fill={`url(#${uid}-velvetBgDark)`}
              stroke="#360F16"
              strokeWidth={1.4}
            />
            <rect x={x + 8} y={y + 32} width={6} height={42} rx={3} fill={`url(#${uid}-walnut)`} opacity={0.85} />
            <rect x={x + 86} y={y + 32} width={6} height={42} rx={3} fill={`url(#${uid}-walnut)`} opacity={0.85} />
          </g>
        )}

        {/* 3. Side Chair (90° overhead) */}
        {kind === 'chair' && (
          <g>
            <rect
              x={x + 22}
              y={y + 20}
              width={56}
              height={58}
              rx={11}
              fill={`url(#${uid}-walnut)`}
              stroke="#311D10"
              strokeWidth={1.8}
            />
            <rect
              x={x + 28}
              y={y + 32}
              width={44}
              height={40}
              rx={7}
              fill={`url(#${uid}-brass)`}
              opacity={0.92}
            />
            <rect
              x={x + 20}
              y={y + 17}
              width={60}
              height={13}
              rx={6}
              fill="#5A3921"
              stroke="#2C1A0E"
              strokeWidth={1.6}
            />
          </g>
        )}

        {/* 4. Polished Walnut Round Parlor Table (90° overhead) */}
        {kind === 'round_table' && (
          <g>
            <circle cx={cx} cy={cy} r={35} fill={`url(#${uid}-walnutRad)`} stroke="#311D10" strokeWidth={2.2} />
            <circle cx={cx} cy={cy} r={28} fill="none" stroke={`url(#${uid}-brass)`} strokeWidth={1.6} opacity={0.88} />
            <circle cx={cx} cy={cy} r={22} fill="none" stroke="#3D2413" strokeWidth={0.9} opacity={0.5} />
            {/* Tiny porcelain teacup & glass coaster */}
            <circle cx={cx - 10} cy={cy - 8} r={7.5} fill="#EFE4CE" stroke="#9D886A" strokeWidth={1} />
            <circle cx={cx - 10} cy={cy - 8} r={4.2} fill="#5C3820" />
            <circle cx={cx + 11} cy={cy + 9} r={5.5} fill="#D8ECEA" stroke="#85A4A1" strokeWidth={1} opacity={0.86} />
          </g>
        )}

        {/* 5. White-Cloth Set Dining Table with Overhead Chairs (90° overhead) */}
        {kind === 'dining_table' && (
          <g>
            {/* Left & right tucked overhead dining chairs */}
            <g>
              <rect x={x + 6} y={y + 33} width={16} height={34} rx={5} fill={`url(#${uid}-walnut)`} stroke="#2E1B0F" strokeWidth={1.5} />
              <rect x={x + 12} y={y + 37} width={11} height={26} rx={3} fill="#D9C7A7" />
              <rect x={x + 78} y={y + 33} width={16} height={34} rx={5} fill={`url(#${uid}-walnut)`} stroke="#2E1B0F" strokeWidth={1.5} />
              <rect x={x + 77} y={y + 37} width={11} height={26} rx={3} fill="#D9C7A7" />
            </g>
            {/* Draped ivory tablecloth */}
            <circle cx={cx} cy={cy} r={31} fill={`url(#${uid}-cloth)`} stroke="#8B7658" strokeWidth={1.8} />
            <circle cx={cx} cy={cy} r={26} fill="none" stroke={`url(#${uid}-brass)`} strokeWidth={1.2} opacity={0.75} />
            {/* Two gold charger plates + miniature silverware */}
            <circle cx={cx - 13} cy={cy} r={8} fill={`url(#${uid}-brass)`} stroke="#7A5B25" strokeWidth={1} />
            <circle cx={cx - 13} cy={cy} r={5.2} fill="#FAF4E6" />
            <circle cx={cx + 13} cy={cy} r={8} fill={`url(#${uid}-brass)`} stroke="#7A5B25" strokeWidth={1} />
            <circle cx={cx + 13} cy={cy} r={5.2} fill="#FAF4E6" />
            {/* Center crystal vase / candle dot */}
            <circle cx={cx} cy={cy} r={3.6} fill={`url(#${uid}-brass)`} />
            <circle cx={cx} cy={cy} r={1.8} fill="#FFF7D6" />
          </g>
        )}

        {/* 6. Layered Overhead Parlor Palm (strict 90° overhead, 0% side pot!) */}
        {kind === 'plant' && (
          <g>
            {/* Brass-rimmed terracotta pot rim seen from straight above */}
            <circle cx={cx} cy={cy} r={21} fill="#8E4E2E" stroke={`url(#${uid}-brass)`} strokeWidth={2.5} />
            <circle cx={cx} cy={cy} r={15} fill="#3F2719" />
            {/* Lower dark palm frond ring (7 fronds) */}
            {[15, 67, 118, 170, 222, 274, 325].map((ang) => (
              <g key={`low-${ang}`} transform={`rotate(${ang} ${cx} ${cy})`}>
                <path
                  d={`M ${cx} ${cy} Q ${cx - 8} ${cy - 20} ${cx} ${cy - 40} Q ${cx + 8} ${cy - 20} ${cx} ${cy} Z`}
                  fill="#265E39"
                  stroke="#153721"
                  strokeWidth={1.1}
                />
                <line x1={cx} y1={cy - 4} x2={cx} y2={cy - 35} stroke="#4C8E5E" strokeWidth={0.9} opacity={0.6} />
              </g>
            ))}
            {/* Upper sunlit emerald palm frond ring (7 fronds) */}
            {[40, 92, 144, 196, 248, 300, 352].map((ang) => (
              <g key={`hi-${ang}`} transform={`rotate(${ang} ${cx} ${cy})`}>
                <path
                  d={`M ${cx} ${cy} Q ${cx - 6.5} ${cy - 17} ${cx} ${cy - 34} Q ${cx + 6.5} ${cy - 17} ${cx} ${cy} Z`}
                  fill="#448E57"
                  stroke="#1F4D2D"
                  strokeWidth={1}
                />
                <line x1={cx} y1={cy - 3} x2={cx} y2={cy - 29} stroke="#8CD19A" strokeWidth={0.9} opacity={0.65} />
              </g>
            ))}
            <circle cx={cx} cy={cy} r={5.5} fill="#6AB87A" stroke="#225232" strokeWidth={1.2} />
          </g>
        )}

        {/* 7. Glossy Mahogany Grand Piano (strict 90° overhead, keyboard faces South at 0°) */}
        {kind === 'piano' && (
          <g>
            {/* Piano bench (top-down) */}
            <rect
              x={x + 26}
              y={y + 82}
              width={32}
              height={11}
              rx={3}
              fill={`url(#${uid}-velvetBgDark)`}
              stroke="#3B2113"
              strokeWidth={1.8}
            />
            {/* Curved mahogany grand piano body */}
            <path
              d={`M ${x + 14} ${y + 10} C ${x + 14} ${y + 8}, ${x + 62} ${y + 8}, ${x + 74} ${y + 18} C ${x + 86} ${y + 28}, ${x + 88} ${y + 44}, ${x + 80} ${y + 54} C ${x + 74} ${y + 62}, ${x + 72} ${y + 66}, ${x + 72} ${y + 74} L ${x + 14} ${y + 74} Z`}
              fill={`url(#${uid}-mahogany)`}
              stroke={`url(#${uid}-brass)`}
              strokeWidth={2}
            />
            {/* Inner open soundboard golden harp & strings */}
            <path
              d={`M ${x + 22} ${y + 17} C ${x + 48} ${y + 17}, ${x + 68} ${y + 24}, ${x + 72} ${y + 38} C ${x + 74} ${y + 48}, ${x + 64} ${y + 54}, ${x + 56} ${y + 58} L ${x + 22} ${y + 58} Z`}
              fill="#B38742"
              opacity={0.34}
            />
            {[27, 34, 41, 48, 55].map((sx) => (
              <line
                key={sx}
                x1={x + sx}
                y1={y + 19}
                x2={x + sx + 4}
                y2={y + 56}
                stroke="#E9C97E"
                strokeWidth={0.9}
                opacity={0.55}
              />
            ))}
            {/* Ivory keyboard + black keys */}
            <rect
              x={x + 18}
              y={y + 64}
              width={50}
              height={11}
              rx={1.5}
              fill="#FAF3E2"
              stroke="#2C170F"
              strokeWidth={1.4}
            />
            {[22, 27, 35, 40, 45, 53, 58, 63].map((kx) => (
              <rect key={kx} x={x + kx} y={y + 64} width={2.8} height={6.5} fill="#1B1919" />
            ))}
          </g>
        )}

        {/* 8. Walnut & Brass Bar Counter + 3 Overhead Leather Stools (faces South at 0°) */}
        {kind === 'bar_counter' && (
          <g>
            {/* Main walnut bar countertop */}
            <rect
              x={x + 7}
              y={y + 12}
              width={86}
              height={39}
              rx={7}
              fill={`url(#${uid}-walnut)`}
              stroke="#2E1B0F"
              strokeWidth={2}
            />
            {/* Brushed brass inlay frame */}
            <rect
              x={x + 12}
              y={y + 17}
              width={76}
              height={29}
              rx={4}
              fill="none"
              stroke={`url(#${uid}-brass)`}
              strokeWidth={1.8}
            />
            {/* Top-down spirit bottles & crystal cocktail glasses */}
            <circle cx={x + 24} cy={y + 26} r={5} fill="#2A6D49" stroke="#F0D58F" strokeWidth={1.1} />
            <circle cx={x + 35} cy={y + 27} r={4.5} fill="#963D25" stroke="#F0D58F" strokeWidth={1.1} />
            <circle cx={x + 45} cy={y + 25} r={4} fill="#C9A462" stroke="#533714" strokeWidth={1} />
            <circle cx={x + 73} cy={y + 33} r={5.5} fill="#E2F1EF" opacity={0.82} />
            <circle cx={x + 61} cy={y + 31} r={4.2} fill="#F5DC9B" opacity={0.85} />
            {/* Brass foot rail */}
            <line
              x1={x + 11}
              y1={y + 57}
              x2={x + 89}
              y2={y + 57}
              stroke={`url(#${uid}-brass)`}
              strokeWidth={3}
              strokeLinecap="round"
            />
            {/* 3 round brass-rimmed burgundy barstools (pure top-down!) */}
            {[23, 50, 77].map((sx) => (
              <g key={sx}>
                <circle cx={x + sx} cy={y + 75} r={11.5} fill={`url(#${uid}-brass)`} stroke="#2E1B0F" strokeWidth={1.8} />
                <circle cx={x + sx} cy={y + 75} r={8} fill={`url(#${uid}-velvetBg)`} />
                <circle cx={x + sx - 2} cy={y + 73} r={2} fill="#EA95A3" opacity={0.35} />
              </g>
            ))}
          </g>
        )}

        {/* 9. Library Bookshelf (strict 90° overhead with visible colorful book spines along open front shelf!) */}
        {kind === 'bookshelf' && (
          <g>
            {/* Walnut cabinet top */}
            <rect
              x={x + 9}
              y={y + 14}
              width={82}
              height={46}
              rx={4}
              fill={`url(#${uid}-walnut)`}
              stroke="#2C1A0E"
              strokeWidth={2}
            />
            {/* Crown bevel molding */}
            <rect
              x={x + 14}
              y={y + 19}
              width={72}
              height={24}
              rx={2}
              fill="#7A5031"
              stroke={`url(#${uid}-brass)`}
              strokeWidth={1.1}
              opacity={0.85}
            />
            {/* Tiny brass medallion / lamp base on top center */}
            <circle cx={cx} cy={y + 31} r={4.5} fill={`url(#${uid}-brass)`} opacity={0.85} />
            {/* Row of colorful leather-bound books protruding from front shelf edge */}
            {[
              { bx: 14, bw: 8, bh: 17, col: '#A32E3E' },
              { bx: 23, bw: 7, bh: 15, col: '#286C5D' },
              { bx: 31, bw: 9, bh: 18, col: '#D4AC5D' },
              { bx: 41, bw: 7, bh: 16, col: '#2A4E75' },
              { bx: 49, bw: 8, bh: 17, col: '#923D2B' },
              { bx: 58, bw: 9, bh: 15, col: '#3B704B' },
              { bx: 68, bw: 7, bh: 17, col: '#BD843D' },
              { bx: 76, bw: 9, bh: 16, col: '#712E48' },
            ].map((b) => (
              <g key={b.bx}>
                <rect
                  x={x + b.bx}
                  y={y + 44}
                  width={b.bw}
                  height={b.bh}
                  rx={1.5}
                  fill={b.col}
                  stroke="#21120B"
                  strokeWidth={1.1}
                />
                <line
                  x1={x + b.bx + 1.5}
                  y1={y + 48}
                  x2={x + b.bx + b.bw - 1.5}
                  y2={y + 48}
                  stroke="#F5DC9B"
                  strokeWidth={1}
                  opacity={0.65}
                />
              </g>
            ))}
          </g>
        )}

        {/* 10. Classic Green-Felt Billiard Table (strict 90° overhead, rotates 0° or 90°) */}
        {kind === 'billiard_table' && (
          <g>
            {/* Carved walnut outer rail */}
            <rect
              x={x + 6}
              y={y + 19}
              width={88}
              height={62}
              rx={7}
              fill={`url(#${uid}-walnut)`}
              stroke="#2C1A0E"
              strokeWidth={2}
            />
            {/* Brass corner inlays */}
            <rect x={x + 7} y={y + 20} width={10} height={10} rx={3} fill={`url(#${uid}-brass)`} />
            <rect x={x + 83} y={y + 20} width={10} height={10} rx={3} fill={`url(#${uid}-brass)`} />
            <rect x={x + 7} y={y + 70} width={10} height={10} rx={3} fill={`url(#${uid}-brass)`} />
            <rect x={x + 83} y={y + 70} width={10} height={10} rx={3} fill={`url(#${uid}-brass)`} />
            {/* Emerald baize playing felt */}
            <rect
              x={x + 14}
              y={y + 27}
              width={72}
              height={46}
              rx={3}
              fill={`url(#${uid}-felt)`}
              stroke="#123822"
              strokeWidth={1.4}
            />
            {/* 6 dark leather pockets */}
            {[
              [14, 27],
              [50, 26],
              [86, 27],
              [14, 73],
              [50, 74],
              [86, 73],
            ].map(([px, py], i) => (
              <circle key={i} cx={x + px} cy={y + py} r={4.2} fill="#121414" stroke="#C9A462" strokeWidth={1} />
            ))}
            {/* Triangle rack of colorful pool balls */}
            {[
              [30, 50, '#F3C969'],
              [35, 47, '#C8323F'],
              [35, 53, '#3B78B8'],
              [40, 44, '#8A4FB8'],
              [40, 50, '#1B2022'],
              [40, 56, '#E57A3D'],
            ].map(([bx, by, col], i) => (
              <circle key={i} cx={x + Number(bx)} cy={y + Number(by)} r={2.8} fill={String(col)} stroke="#0E1512" strokeWidth={0.7} />
            ))}
            {/* White cue ball */}
            <circle cx={x + 66} cy={y + 46} r={3} fill="#FAF4E6" stroke="#364C3F" strokeWidth={0.7} />
            {/* Two crossed wooden cue sticks resting on rail */}
            <line x1={x + 54} y1={y + 67} x2={x + 90} y2={y + 59} stroke="#E4C185" strokeWidth={2.2} strokeLinecap="round" />
            <line x1={x + 58} y1={y + 62} x2={x + 91} y2={y + 68} stroke="#C69354" strokeWidth={2} strokeLinecap="round" />
          </g>
        )}

        {/* 11. Executive Writing / Reception Desk (strict 90° overhead) */}
        {kind === 'desk' && (
          <g>
            <rect
              x={x + 11}
              y={y + 20}
              width={78}
              height={48}
              rx={5}
              fill={`url(#${uid}-walnut)`}
              stroke="#2C1A0E"
              strokeWidth={2}
            />
            <rect
              x={x + 15}
              y={y + 24}
              width={70}
              height={40}
              rx={3}
              fill="none"
              stroke={`url(#${uid}-brass)`}
              strokeWidth={1.2}
              opacity={0.75}
            />
            {/* Emerald leather desk blotter */}
            <rect x={x + 21} y={y + 29} width={38} height={29} rx={2} fill="#1E5249" stroke="#C9A462" strokeWidth={1} />
            {/* Open cream ledger */}
            <rect x={x + 26} y={y + 33} width={28} height={21} rx={1.5} fill="#F4EAD5" />
            <line x1={x + 40} y1={y + 33} x2={x + 40} y2={y + 54} stroke="#B8A382" strokeWidth={1} />
            {/* Brass banker's lamp dome */}
            <circle cx={x + 72} cy={y + 36} r={8.5} fill={`url(#${uid}-brass)`} stroke="#3B2610" strokeWidth={1.4} />
            <circle cx={x + 70} cy={y + 34} r={3} fill="#FFF6D6" opacity={0.75} />
            {/* Inkwell */}
            <circle cx={x + 69} cy={y + 53} r={3.8} fill="#1D2C38" stroke="#C9A462" strokeWidth={1} />
          </g>
        )}

        {/* 12. Art Deco Rug (90° overhead, walkable) */}
        {kind === 'rug' && (
          <g opacity={0.92}>
            <rect
              x={x + 10}
              y={y + 10}
              width={80}
              height={80}
              rx={4}
              fill="#265F56"
              stroke={`url(#${uid}-brass)`}
              strokeWidth={2.4}
            />
            <rect
              x={x + 18}
              y={y + 18}
              width={64}
              height={64}
              fill="none"
              stroke="#EFE4CE"
              strokeWidth={1.4}
              strokeDasharray="4 3"
            />
            <polygon
              points={`${cx},${y + 28} ${x + 72},${cy} ${cx},${y + 72} ${x + 28},${cy}`}
              fill="#C9A462"
              opacity={0.38}
            />
          </g>
        )}
      </g>
    </g>
  );
}
