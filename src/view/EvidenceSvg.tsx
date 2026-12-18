import { useId } from 'react';

export type EvidenceKind =
  | 'champagne'
  | 'monocle'
  | 'key'
  | 'rose'
  | 'opera_glasses'
  | 'latte'
  | 'glasses'
  | 'letter'
  | 'necklace'
  | 'ticket'
  | 'vial'
  | 'pocket_watch'
  | 'glove'
  | 'notebook'
  | 'dagger'
  | 'badge'
  | 'mask'
  | 'sheet_music'
  | 'compass'
  | 'signet_ring';

interface EvidenceSvgProps {
  kind: EvidenceKind;
  x: number;
  y: number;
  size?: number;
  ring?: boolean;
  /** Subtle glint for undiscovered Story hidden-object clues lying naturally on the floor */
  glint?: boolean;
}

const DIORAMA_CLUE_SPRITES: Partial<Record<EvidenceKind, string>> = {
  champagne: './assets/sprites/clue_champagne.webp',
  monocle: './assets/sprites/clue_monocle.webp',
  key: './assets/sprites/clue_key.webp',
  rose: './assets/sprites/clue_rose.webp',
  opera_glasses: './assets/sprites/clue_opera_glasses.webp',
  latte: './assets/sprites/clue_latte.webp',
  glasses: './assets/sprites/clue_glasses.webp',
  letter: './assets/sprites/clue_letter.webp',
  necklace: './assets/sprites/clue_necklace.webp',
  ticket: './assets/sprites/clue_ticket.webp',
  vial: './assets/sprites/clue_vial.webp',
  pocket_watch: './assets/sprites/clue_pocket_watch.webp',
  glove: './assets/sprites/clue_glove.webp',
  notebook: './assets/sprites/clue_notebook.webp',
  dagger: './assets/sprites/clue_dagger.webp',
  badge: './assets/sprites/clue_badge.webp',
  mask: './assets/sprites/clue_mask.webp',
  sheet_music: './assets/sprites/clue_sheet_music.webp',
  compass: './assets/sprites/clue_compass.webp',
  signet_ring: './assets/sprites/clue_signet_ring.webp',
};

export function EvidenceSvg({
  kind,
  x,
  y,
  size = 100,
  ring = true,
  glint = false,
}: EvidenceSvgProps) {
  const scale = size / 100;
  const reactId = useId().replace(/:/g, '');
  const uid = `ev-${kind}-${reactId}`;
  const spriteSrc = DIORAMA_CLUE_SPRITES[kind];

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="45%" stopColor="#D7AE5A" />
          <stop offset="100%" stopColor="#855E22" />
        </linearGradient>
        <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
          <stop offset="45%" stopColor="#D8ECEA" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#9AB8B6" stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id={`${uid}-spill`} cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FFE58F" stopOpacity="0.95" />
          <stop offset="65%" stopColor="#D9A03C" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#9E6A1C" stopOpacity="0.4" />
        </radialGradient>
        <radialGradient id={`${uid}-medallion`} cx="40%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#263B3D" stopOpacity="0.86" />
          <stop offset="100%" stopColor="#0E191A" stopOpacity="0.92" />
        </radialGradient>
        <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="1.5" dy="3" stdDeviation="2.5" floodColor="#091011" floodOpacity="0.52" />
        </filter>
        <filter id={`${uid}-glow`} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#E04856" floodOpacity="0.65" />
        </filter>
      </defs>

      {ring && (
        <g filter={`url(#${uid}-glow)`}>
          <circle cx={50} cy={50} r={39} fill={`url(#${uid}-medallion)`} stroke="#C8323F" strokeWidth={4.5} />
          <circle cx={50} cy={50} r={33} fill="none" stroke="#F07A84" strokeWidth={1.3} opacity={0.85} />
        </g>
      )}

      {spriteSrc ? (
        <g filter={ring ? undefined : `url(#${uid}-shadow)`}>
          <image
            href={spriteSrc}
            x={ring ? 18 : 11}
            y={ring ? 18 : 11}
            width={ring ? 64 : 78}
            height={ring ? 64 : 78}
            preserveAspectRatio="xMidYMid meet"
          />
          {glint && !ring && (
            <g className="clue-glint-star" transform="translate(68 30)">
              <path
                d="M 0 -10 L 2.2 -2.2 L 10 0 L 2.2 2.2 L 0 10 L -2.2 2.2 L -10 0 L -2.2 -2.2 Z"
                fill="#FFF4C8"
              />
            </g>
          )}
        </g>
      ) : (
        <>

      {kind === 'champagne' && (
        <g>
          {/* Golden spilled champagne puddle with bubbles */}
          <path
            d="M 24 62 C 22 54, 34 51, 46 54 C 55 56, 59 64, 48 69 C 38 73, 25 70, 24 62 Z"
            fill={`url(#${uid}-spill)`}
            stroke="#734C15"
            strokeWidth={1.4}
          />
          <circle cx={34} cy={61} r={2.2} fill="#FFF7D6" opacity={0.85} />
          <circle cx={43} cy={64} r={1.6} fill="#FFF7D6" opacity={0.8} />
          <circle cx={29} cy={58} r={1.3} fill="#FFF7D6" opacity={0.7} />

          {/* Tilted Art Deco crystal coupe glass */}
          <g transform="rotate(-28 54 46)">
            {/* Foot & stem */}
            <ellipse cx={74} cy={46} rx={3.5} ry={10} fill={`url(#${uid}-glass)`} stroke="#1B2022" strokeWidth={2} />
            <line x1={57} y1={46} x2={72} y2={46} stroke="#EFE4CE" strokeWidth={3.5} strokeLinecap="round" />
            <line x1={57} y1={46} x2={72} y2={46} stroke="#1B2022" strokeWidth={1} strokeLinecap="round" />
            {/* Crystal bowl */}
            <path
              d="M 38 32 C 51 32, 58 37, 58 46 C 58 55, 51 60, 38 60 Z"
              fill={`url(#${uid}-glass)`}
              stroke="#1B2022"
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            {/* Liquid remaining inside glass */}
            <path
              d="M 41 44 C 49 44, 54 47, 54 51 C 54 56, 48 58, 41 58 Z"
              fill="#F3C969"
              opacity={0.85}
            />
            {/* Rim & specular glint */}
            <ellipse cx={38} cy={46} rx={3.5} ry={14} fill="#E7F3F2" fillOpacity={0.55} stroke="#1B2022" strokeWidth={2} />
            <path d="M 44 37 Q 50 38 53 42" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" opacity={0.9} />
          </g>
        </g>
      )}

      {kind === 'monocle' && (
        <g>
          {/* Draped delicate gold chain */}
          <path
            d="M 60 55 C 70 60, 74 71, 64 76 C 55 80, 44 76, 36 79"
            fill="none"
            stroke="#1B2022"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
          <path
            d="M 60 55 C 70 60, 74 71, 64 76 C 55 80, 44 76, 36 79"
            fill="none"
            stroke={`url(#${uid}-gold)`}
            strokeWidth={2.6}
            strokeDasharray="3.2 2.4"
            strokeLinecap="round"
          />
          {/* Ornate brass clasp & lug */}
          <circle cx={60} cy={55} r={4.5} fill={`url(#${uid}-gold)`} stroke="#1B2022" strokeWidth={1.8} />
          {/* Outer brass bezel */}
          <circle cx={46} cy={44} r={19} fill={`url(#${uid}-gold)`} stroke="#1B2022" strokeWidth={2.4} />
          {/* Tinted glass lens */}
          <circle cx={46} cy={44} r={14.5} fill={`url(#${uid}-glass)`} stroke="#5E4332" strokeWidth={1.6} />
          {/* Curved lens glints */}
          <path d="M 37 38 A 11 11 0 0 1 49 33" fill="none" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round" opacity={0.92} />
          <path d="M 52 52 A 10 10 0 0 1 43 55" fill="none" stroke="#FFF2CC" strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
        </g>
      )}

      {kind === 'key' && (
        <g transform="rotate(-40 50 50)">
          <circle cx={32} cy={50} r={12} fill="none" stroke="#1B2022" strokeWidth={7} />
          <circle cx={32} cy={50} r={12} fill="none" stroke={`url(#${uid}-gold)`} strokeWidth={4.2} />
          <circle cx={32} cy={50} r={5} fill="none" stroke="#FFF0B8" strokeWidth={1.4} opacity={0.8} />
          <rect x={43} y={47} width={32} height={6} rx={3} fill={`url(#${uid}-gold)`} stroke="#1B2022" strokeWidth={2} />
          <rect x={59} y={53} width={5} height={10} rx={1.5} fill={`url(#${uid}-gold)`} stroke="#1B2022" strokeWidth={1.8} />
          <rect x={67} y={53} width={5} height={13} rx={1.5} fill={`url(#${uid}-gold)`} stroke="#1B2022" strokeWidth={1.8} />
        </g>
      )}

      {kind === 'rose' && (
        <g>
          <path d="M 48 54 C 44 64, 38 72, 34 77" fill="none" stroke="#1B2022" strokeWidth={6} strokeLinecap="round" />
          <path d="M 48 54 C 44 64, 38 72, 34 77" fill="none" stroke="#5EA96A" strokeWidth={3.2} strokeLinecap="round" />
          <path d="M 44 64 C 52 60, 58 63, 56 69 C 51 70, 45 68, 44 64 Z" fill="#4C9157" stroke="#1B2022" strokeWidth={1.8} />
          <circle cx={54} cy={42} r={16} fill="#B82332" stroke="#1B2022" strokeWidth={2.2} />
          <circle cx={53} cy={41} r={11.5} fill="#E03E4E" stroke="#7A141E" strokeWidth={1.6} />
          <path d="M 47 41 C 48 34, 59 34, 59 41 C 59 46, 51 47, 50 42 C 50 39, 55 39, 55 42" fill="none" stroke="#FFD6DB" strokeWidth={2} strokeLinecap="round" opacity={0.85} />
        </g>
      )}

      {kind === 'opera_glasses' && (
        <g>
          <rect x={44} y={44} width={12} height={8} rx={2} fill={`url(#${uid}-gold)`} stroke="#1B2022" strokeWidth={2} />
          <circle cx={35} cy={50} r={15} fill={`url(#${uid}-gold)`} stroke="#1B2022" strokeWidth={2.4} />
          <circle cx={65} cy={50} r={15} fill={`url(#${uid}-gold)`} stroke="#1B2022" strokeWidth={2.4} />
          <circle cx={35} cy={50} r={10.5} fill="#20373A" stroke="#5E4332" strokeWidth={1.6} />
          <circle cx={65} cy={50} r={10.5} fill="#20373A" stroke="#5E4332" strokeWidth={1.6} />
          <path d="M 29 46 A 7 7 0 0 1 38 43" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" opacity={0.85} />
          <path d="M 59 46 A 7 7 0 0 1 68 43" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" opacity={0.85} />
          <line x1={77} y1={58} x2={84} y2={76} stroke={`url(#${uid}-gold)`} strokeWidth={4} strokeLinecap="round" />
        </g>
      )}

      {kind === 'latte' && (
        <g>
          <ellipse cx={42} cy={63} rx={18} ry={8} fill="#7B4B2A" stroke="#3B2010" strokeWidth={1.5} opacity={0.9} />
          <g transform="rotate(14 52 48)">
            <path d="M 38 32 L 66 32 L 62 64 L 42 64 Z" fill="#F4EAD5" stroke="#1B2022" strokeWidth={2.2} strokeLinejoin="round" />
            <rect x={40} y={42} width={24} height={13} rx={2} fill="#C9A462" stroke="#5E4332" strokeWidth={1.4} />
            <ellipse cx={52} cy={32} rx={15} ry={4.5} fill="#D9C7A7" stroke="#1B2022" strokeWidth={2} />
          </g>
        </g>
      )}

      {kind === 'glasses' && (
        <g>
          <path d="M 46 50 Q 50 45 54 50" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth={3} />
          <circle cx={35} cy={51} r={12.5} fill={`url(#${uid}-glass)`} stroke={`url(#${uid}-gold)`} strokeWidth={3.5} />
          <circle cx={65} cy={51} r={12.5} fill={`url(#${uid}-glass)`} stroke={`url(#${uid}-gold)`} strokeWidth={3.5} />
          <path d="M 29 47 A 7 7 0 0 1 37 44" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
          <path d="M 59 47 A 7 7 0 0 1 67 44" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
        </g>
      )}
          {glint && !ring && (
            <g className="clue-glint-star" transform="translate(68 30)">
              <path
                d="M 0 -10 L 2.2 -2.2 L 10 0 L 2.2 2.2 L 0 10 L -2.2 2.2 L -10 0 L -2.2 -2.2 Z"
                fill="#FFF4C8"
              />
            </g>
          )}
        </>
      )}
    </g>
  );
}
