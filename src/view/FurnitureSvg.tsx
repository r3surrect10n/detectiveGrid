import type { FurnitureKind } from './furnitureMeta';

export interface FurnitureProps {
  kind: FurnitureKind;
  x: number;
  y: number;
  rot?: number;
}

// Unified architectural scale (1 tile = 1.4m):
// Class S (compact): chair 54%, armchair 66%, round_table 66%, plant 70%
// Class M (medium):  desk 86%, sofa 88%, bookshelf 88%, dining_table 92%
// Class L (anchors): bar_counter 96%, billiard_table 96%, bed 96%, piano 98%
const DIORAMA_SPRITES: Partial<Record<FurnitureKind, { src: string; inset: number }>> = {
  chair: { src: './assets/sprites/furn_chair.webp', inset: 23 },
  armchair: { src: './assets/sprites/furn_armchair.webp', inset: 17 },
  round_table: { src: './assets/sprites/furn_round_table.webp', inset: 17 },
  plant: { src: './assets/sprites/furn_plant.webp', inset: 15 },
  desk: { src: './assets/sprites/furn_desk.webp', inset: 7 },
  sofa: { src: './assets/sprites/furn_sofa.webp', inset: 6 },
  bookshelf: { src: './assets/sprites/furn_bookshelf.webp', inset: 6 },
  dining_table: { src: './assets/sprites/furn_dining_table.webp', inset: 4 },
  bar_counter: { src: './assets/sprites/furn_bar_counter.webp', inset: 2 },
  billiard_table: { src: './assets/sprites/furn_billiard_table.webp', inset: 2 },
  bed: { src: './assets/sprites/furn_bed.webp', inset: 2 },
  piano: { src: './assets/sprites/furn_piano.webp', inset: 1 },
  cafe_counter: { src: './assets/sprites/furn_cafe_counter.webp', inset: 3 },
  pedestal: { src: './assets/sprites/furn_pedestal.webp', inset: 11 },
  fireplace: { src: './assets/sprites/furn_fireplace.webp', inset: 4 },
  wardrobe_vanity: { src: './assets/sprites/furn_wardrobe_vanity.webp', inset: 6 },
  train_seat: { src: './assets/sprites/furn_train_seat.webp', inset: 8 },
  luggage_rack: { src: './assets/sprites/furn_luggage_rack.webp', inset: 9 },
  opera_seat: { src: './assets/sprites/furn_opera_seat.webp', inset: 16 },
  rug: { src: './assets/sprites/furn_rug.webp', inset: 4 },
  serving_trolley: { src: './assets/sprites/furn_serving_trolley.webp', inset: 10 },
  brake_console: { src: './assets/sprites/furn_brake_console.webp', inset: 11 },
  music_stand: { src: './assets/sprites/furn_music_stand.webp', inset: 14 },
  fountain: { src: './assets/sprites/furn_fountain.webp', inset: 4 },
};

export function FurnitureSvg({ kind, x, y, rot = 0 }: FurnitureProps) {
  const cx = x + 50;
  const cy = y + 50;
  const transform = rot ? `rotate(${rot} ${cx} ${cy})` : undefined;

  const sprite = DIORAMA_SPRITES[kind];
  if (sprite) {
    const pad = sprite.inset;
    const dim = 100 - pad * 2;
    return (
      <g filter="url(#softShadow)">
        <image
          href={sprite.src}
          x={x + pad}
          y={y + pad}
          width={dim}
          height={dim}
          transform={transform}
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
    );
  }

  return (
    <g filter="url(#softShadow)">
      <g transform={transform}>
      {kind === 'armchair' && (
        <g>
          <rect
            x={x + 18}
            y={y + 20}
            width={64}
            height={58}
            rx={14}
            fill="#28635A"
            stroke="#162D29"
            strokeWidth={3}
          />
          <rect
            x={x + 26}
            y={y + 30}
            width={48}
            height={42}
            rx={9}
            fill="#347A6F"
            stroke="#1D443E"
            strokeWidth={2}
          />
          <rect x={x + 15} y={y + 26} width={11} height={46} rx={5} fill="#23544D" stroke="#162D29" strokeWidth={2} />
          <rect x={x + 74} y={y + 26} width={11} height={46} rx={5} fill="#23544D" stroke="#162D29" strokeWidth={2} />
          <rect x={x + 22} y={y + 15} width={56} height={15} rx={7} fill="#214E47" stroke="#162D29" strokeWidth={2.5} />
        </g>
      )}

      {kind === 'sofa' && (
        <g>
          <rect
            x={x + 8}
            y={y + 24}
            width={84}
            height={52}
            rx={12}
            fill="#7D303C"
            stroke="#36131A"
            strokeWidth={3}
          />
          <rect x={x + 16} y={y + 32} width={32} height={36} rx={7} fill="#963D4B" stroke="#4D1C24" strokeWidth={2} />
          <rect x={x + 52} y={y + 32} width={32} height={36} rx={7} fill="#963D4B" stroke="#4D1C24" strokeWidth={2} />
          <rect x={x + 10} y={y + 18} width={80} height={14} rx={7} fill="#5E212B" stroke="#36131A" strokeWidth={2.5} />
        </g>
      )}

      {kind === 'chair' && (
        <g>
          <rect
            x={x + 24}
            y={y + 24}
            width={52}
            height={52}
            rx={10}
            fill="#8D633A"
            stroke="#3B281D"
            strokeWidth={3}
          />
          <rect x={x + 30} y={y + 32} width={40} height={36} rx={6} fill="#C9A462" opacity={0.85} />
          <rect x={x + 22} y={y + 18} width={56} height={12} rx={5} fill="#5E4332" stroke="#3B281D" strokeWidth={2.5} />
        </g>
      )}

      {kind === 'round_table' && (
        <g>
          <circle cx={cx} cy={cy} r={34} fill="#7B5233" stroke="#3B281D" strokeWidth={3.5} />
          <circle cx={cx} cy={cy} r={26} fill="#956742" stroke="#C9A462" strokeWidth={1.5} opacity={0.9} />
          <circle cx={cx - 8} cy={cy - 6} r={5} fill="#EFE4CE" opacity={0.85} />
          <circle cx={cx + 9} cy={cy + 7} r={4} fill="#EFE4CE" opacity={0.7} />
        </g>
      )}

      {kind === 'dining_table' && (
        <g>
          <rect x={x + 40} y={y + 8} width={20} height={12} rx={4} fill="#6F4A30" stroke="#3B281D" strokeWidth={2} />
          <rect x={x + 40} y={y + 80} width={20} height={12} rx={4} fill="#6F4A30" stroke="#3B281D" strokeWidth={2} />
          <rect x={x + 8} y={y + 40} width={12} height={20} rx={4} fill="#6F4A30" stroke="#3B281D" strokeWidth={2} />
          <rect x={x + 80} y={y + 40} width={12} height={20} rx={4} fill="#6F4A30" stroke="#3B281D" strokeWidth={2} />
          <circle cx={cx} cy={cy} r={28} fill="#EFE4CE" stroke="#5E4332" strokeWidth={3} />
          <circle cx={cx} cy={cy} r={22} fill="none" stroke="#C9A462" strokeWidth={1.5} />
          <circle cx={cx} cy={cy - 12} r={5} fill="#D9C7A7" />
          <circle cx={cx} cy={cy + 12} r={5} fill="#D9C7A7" />
        </g>
      )}

      {kind === 'plant' && (
        <g>
          <circle cx={cx} cy={cy} r={24} fill="#734A32" stroke="#3B281D" strokeWidth={3} />
          <circle cx={cx} cy={cy} r={17} fill="#462F22" />
          {[0, 50, 105, 160, 215, 270, 320].map((angle) => (
            <ellipse
              key={angle}
              cx={cx}
              cy={cy - 18}
              rx={7}
              ry={18}
              fill={angle % 2 === 0 ? '#4E8F5B' : '#3A7448'}
              stroke="#1C3D25"
              strokeWidth={1.6}
              transform={`rotate(${angle} ${cx} ${cy})`}
            />
          ))}
          <circle cx={cx} cy={cy} r={6} fill="#6CB373" />
        </g>
      )}

      {kind === 'piano' && (
        <g>
          <path
            d={`M ${x + 16} ${y + 18} L ${x + 82} ${y + 18} L ${x + 82} ${y + 56} C ${x + 82} ${y + 82}, ${x + 48} ${y + 84}, ${x + 44} ${y + 68} L ${x + 16} ${y + 68} Z`}
            fill="#1D191B"
            stroke="#C9A462"
            strokeWidth={2.5}
          />
          <rect x={x + 20} y={y + 62} width={34} height={11} rx={2} fill="#EFE4CE" stroke="#3B281D" strokeWidth={1.5} />
          {[24, 30, 36, 42, 48].map((kx) => (
            <rect key={kx} x={x + kx} y={y + 62} width={3} height={6} fill="#1B2022" />
          ))}
          <rect x={x + 26} y={y + 78} width={22} height={10} rx={3} fill="#6F4A30" stroke="#3B281D" strokeWidth={2} />
        </g>
      )}

      {kind === 'bar_counter' && (
        <g>
          <rect
            x={x + 24}
            y={y + 8}
            width={34}
            height={84}
            rx={6}
            fill="#6E4730"
            stroke="#3B281D"
            strokeWidth={3}
          />
          <rect x={x + 30} y={y + 14} width={22} height={72} rx={3} fill="#8D5D3F" stroke="#C9A462" strokeWidth={1.2} />
          {[24, 50, 76].map((sy) => (
            <circle key={sy} cx={x + 74} cy={y + sy} r={10} fill="#9D6F47" stroke="#3B281D" strokeWidth={2.5} />
          ))}
        </g>
      )}

      {kind === 'desk' && (
        <g>
          <rect x={x + 14} y={y + 22} width={72} height={44} rx={5} fill="#6B442B" stroke="#3B281D" strokeWidth={3} />
          <rect x={x + 22} y={y + 30} width={30} height={24} rx={2} fill="#EFE4CE" opacity={0.9} />
          <circle cx={x + 70} cy={y + 38} r={8} fill="#C9A462" stroke="#3B281D" strokeWidth={2} />
        </g>
      )}

      {kind === 'rug' && (
        <g opacity={0.9}>
          <rect
            x={x + 10}
            y={y + 10}
            width={80}
            height={80}
            rx={4}
            fill="#2E6B62"
            stroke="#C9A462"
            strokeWidth={2.5}
          />
          <rect
            x={x + 18}
            y={y + 18}
            width={64}
            height={64}
            fill="none"
            stroke="#EFE4CE"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
          <polygon points={`${cx},${y + 28} ${x + 72},${cy} ${cx},${y + 72} ${x + 28},${cy}`} fill="#C9A462" opacity={0.35} />
        </g>
      )}
      </g>
    </g>
  );
}
