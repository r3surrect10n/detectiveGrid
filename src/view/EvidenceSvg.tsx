export type EvidenceKind =
  | 'champagne'
  | 'monocle'
  | 'key'
  | 'rose'
  | 'opera_glasses'
  | 'latte'
  | 'glasses';

interface EvidenceSvgProps {
  kind: EvidenceKind;
  x: number;
  y: number;
  size?: number;
  ring?: boolean;
}

export function EvidenceSvg({ kind, x, y, size = 100, ring = true }: EvidenceSvgProps) {
  const scale = size / 100;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {ring && (
        <g filter="url(#crimsonGlow)">
          <circle cx={50} cy={50} r={37} fill="rgba(200, 50, 63, 0.2)" stroke="#C8323F" strokeWidth={4.5} />
          <circle cx={50} cy={50} r={30} fill="rgba(19, 33, 34, 0.55)" stroke="#E67680" strokeWidth={1.5} />
        </g>
      )}

      {kind === 'champagne' && (
        <g stroke="#EFE4CE" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx={42} cy={62} rx={15} ry={7} fill="#E6C26E" stroke="none" opacity={0.75} />
          <path d="M 38 46 L 62 32 L 70 44 L 46 56 Z" fill="#EFE4CE" fillOpacity={0.85} />
          <line x1={66} y1={38} x2={75} y2={33} />
          <line x1={72} y1={28} x2={78} y2={38} />
        </g>
      )}

      {kind === 'monocle' && (
        <g strokeLinecap="round">
          <circle cx={46} cy={46} r={16} fill="rgba(239,228,206,0.28)" stroke="#E2C382" strokeWidth={4.5} />
          <path d="M 39 39 Q 44 35 50 37" fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.75} />
          <path d="M 59 55 Q 68 62 64 72 Q 60 78 52 75" fill="none" stroke="#C9A462" strokeWidth={3} strokeDasharray="3 3" />
        </g>
      )}

      {kind === 'key' && (
        <g stroke="#EFE4CE" strokeWidth={3} strokeLinecap="round">
          <circle cx={38} cy={42} r={11} fill="none" stroke="#E2C382" strokeWidth={4} />
          <line x1={46} y1={50} x2={68} y2={70} stroke="#E2C382" strokeWidth={4.5} />
          <line x1={60} y1={62} x2={66} y2={56} stroke="#E2C382" strokeWidth={3.5} />
          <line x1={65} y1={67} x2={71} y2={61} stroke="#E2C382" strokeWidth={3.5} />
        </g>
      )}

      {kind === 'rose' && (
        <g>
          <path d="M 48 54 L 38 74" stroke="#5FA86B" strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={46} cy={65} rx={7} ry={4} fill="#5FA86B" transform="rotate(-25 46 65)" />
          <circle cx={53} cy={44} r={14} fill="#E04856" stroke="#EFE4CE" strokeWidth={2} />
          <path d="M 46 43 Q 53 34 60 43 Q 53 52 46 43" fill="none" stroke="#8E1E29" strokeWidth={2.5} />
        </g>
      )}

      {kind === 'opera_glasses' && (
        <g>
          <circle cx={38} cy={52} r={12} fill="#25393B" stroke="#E2C382" strokeWidth={4} />
          <circle cx={62} cy={52} r={12} fill="#25393B" stroke="#E2C382" strokeWidth={4} />
          <line x1={48} y1={48} x2={52} y2={48} stroke="#E2C382" strokeWidth={4} />
          <circle cx={35} cy={49} r={3.5} fill="#EFE4CE" opacity={0.7} />
          <circle cx={59} cy={49} r={3.5} fill="#EFE4CE" opacity={0.7} />
        </g>
      )}

      {kind === 'latte' && (
        <g>
          <ellipse cx={44} cy={62} rx={16} ry={7} fill="#8D5836" opacity={0.85} />
          <path d="M 38 36 L 66 42 L 60 64 L 34 58 Z" fill="#EFE4CE" stroke="#5E4332" strokeWidth={2.5} />
          <rect x={37} y={44} width={26} height={11} rx={2} fill="#C9A462" transform="rotate(12 50 50)" />
        </g>
      )}

      {kind === 'glasses' && (
        <g fill="rgba(239,228,206,0.22)" stroke="#EFE4CE" strokeWidth={3.5}>
          <circle cx={36} cy={52} r={12} />
          <circle cx={64} cy={52} r={12} />
          <path d="M 48 51 Q 50 47 52 51" fill="none" />
        </g>
      )}
    </g>
  );
}
