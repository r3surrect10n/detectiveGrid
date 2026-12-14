import { useState } from 'react';
import type { ComicArtKey, CutsceneDef } from '../content/campaigns/s01-mirage/cutscenes';
import { playSound } from '../core/audio';

interface ComicCutsceneProps {
  cutscene: CutsceneDef;
  onFinish: () => void;
}

function ComicPanelArt({ art }: { art: ComicArtKey }) {
  if (art === 'mirage_rain') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <defs>
          <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0B1517" />
            <stop offset="65%" stopColor="#173032" />
            <stop offset="100%" stopColor="#244340" />
          </linearGradient>
          <radialGradient id="lobbyGlow" cx="50%" cy="85%" r="55%">
            <stop offset="0%" stopColor="#F5C96B" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#F5C96B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="360" height="220" fill="url(#skyNight)" />
        {/* Moon & Art Deco Sunburst rays */}
        <circle cx="290" cy="44" r="22" fill="#EFE4CE" opacity="0.88" />
        <g stroke="#C9A462" strokeWidth="1" opacity="0.22">
          <line x1="180" y1="220" x2="20" y2="10" />
          <line x1="180" y1="220" x2="90" y2="0" />
          <line x1="180" y1="220" x2="270" y2="0" />
          <line x1="180" y1="220" x2="340" y2="10" />
        </g>
        {/* Grand Hotel Mirage stepped Art Deco silhouette */}
        <path
          d="M78,220 L78,94 L106,94 L106,66 L140,66 L140,42 L180,26 L220,42 L220,66 L254,66 L254,94 L282,94 L282,220 Z"
          fill="#101E20"
          stroke="#C9A462"
          strokeWidth="2"
        />
        {/* Glowing amber hotel windows */}
        {[118, 146, 174, 202, 230].map((wx) => (
          <g key={wx}>
            <rect x={wx} y="106" width="12" height="18" fill="#E8B95B" opacity="0.85" />
            <rect x={wx} y="136" width="12" height="18" fill="#E8B95B" opacity="0.7" />
          </g>
        ))}
        {[148, 174, 200].map((wx) => (
          <rect key={`top-${wx}`} x={wx} y="74" width="12" height="16" fill="#F2D28B" opacity="0.9" />
        ))}
        {/* Brass marquee canopy */}
        <rect x="128" y="168" width="104" height="20" fill="#5E4332" stroke="#E2C382" strokeWidth="1.5" />
        <text
          x="180"
          y="182"
          textAnchor="middle"
          fill="#EFE4CE"
          fontSize="11"
          fontFamily="var(--font-display)"
          fontWeight="700"
          letterSpacing="3"
        >
          МИРАЖ
        </text>
        <ellipse cx="180" cy="212" rx="125" ry="30" fill="url(#lobbyGlow)" />
        {/* Detective Blackwell silhouette in foreground */}
        <path d="M52,220 L58,176 Q74,168 88,176 L94,220 Z" fill="#0B1214" />
        <ellipse cx="73" cy="158" rx="12" ry="13" fill="#0B1214" />
        <ellipse cx="73" cy="151" rx="22" ry="5" fill="#0B1214" stroke="#C9A462" strokeWidth="1" />
        {/* Slanted rain */}
        <g stroke="#9BC4C6" strokeWidth="1" opacity="0.32">
          {[28, 62, 114, 152, 210, 258, 304, 336].map((rx) => (
            <line key={rx} x1={rx} y1="10" x2={rx - 18} y2="100" />
          ))}
          {[42, 92, 138, 194, 240, 290, 326].map((rx) => (
            <line key={`b-${rx}`} x1={rx} y1="95" x2={rx - 20} y2="195" />
          ))}
        </g>
      </svg>
    );
  }

  if (art === 'blackout_bar') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <defs>
          <radialGradient id="flashGlow" cx="52%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#C8323F" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#6B2732" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0D1718" stopOpacity="1" />
          </radialGradient>
        </defs>
        <rect width="360" height="220" fill="#0D1718" />
        <rect width="360" height="220" fill="url(#flashGlow)" />
        {/* Dramatic Art Deco sunburst */}
        <polygon
          points="180,104 196,30 210,92 276,58 220,108 292,132 214,128 242,196 180,142 126,196 148,128 74,132 142,108 88,58 154,92 166,30"
          fill="#E2C382"
          opacity="0.16"
        />
        {/* Shattered champagne glass silhouette */}
        <g transform="translate(180 112) rotate(-24)">
          <path d="M-24,-18 Q0,8 24,-18 Z" fill="#EFE4CE" stroke="#1B2022" strokeWidth="2.5" />
          <line x1="0" y1="-4" x2="0" y2="28" stroke="#EFE4CE" strokeWidth="3" />
          <ellipse cx="0" cy="30" rx="16" ry="5" fill="#EFE4CE" stroke="#1B2022" strokeWidth="2" />
        </g>
        {/* Spilled crimson & amber splash */}
        <ellipse cx="195" cy="146" rx="54" ry="12" fill="#C8323F" opacity="0.82" />
        <circle cx="145" cy="138" r="5" fill="#E2C382" />
        <circle cx="240" cy="132" r="4" fill="#EFE4CE" />
        <polygon points="150,115 160,104 156,120" fill="#EFE4CE" opacity="0.85" />
        <polygon points="214,96 226,88 222,104" fill="#EFE4CE" opacity="0.85" />
        {/* Subtle timestamp badge */}
        <rect x="20" y="18" width="76" height="24" fill="#132122" stroke="#C9A462" strokeWidth="1.2" />
        <text
          x="58"
          y="34"
          textAnchor="middle"
          fill="#E2C382"
          fontSize="12"
          fontFamily="var(--font-display)"
          fontWeight="700"
        >
          22 : 15
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
      <rect width="360" height="220" fill="#132122" />
      {/* Subtle architectural floorplan lines in background */}
      <g stroke="#C9A462" strokeWidth="1" opacity="0.18">
        <rect x="22" y="20" width="316" height="180" fill="none" />
        <line x1="22" y1="110" x2="338" y2="110" />
        <line x1="180" y1="20" x2="180" y2="200" />
      </g>
      {/* Black & gold calling card of "The Conductor" */}
      <g transform="translate(180 110) rotate(-6)">
        <rect
          x="-106"
          y="-62"
          width="212"
          height="124"
          rx="3"
          fill="#0D1416"
          stroke="#E2C382"
          strokeWidth="2.5"
        />
        <rect
          x="-98"
          y="-54"
          width="196"
          height="108"
          fill="none"
          stroke="#C9A462"
          strokeWidth="1"
          opacity="0.7"
        />
        {/* Golden conductor baton emblem */}
        <line x1="-54" y1="22" x2="56" y2="-28" stroke="#E2C382" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="-54" cy="22" r="6" fill="#C9A462" />
        <circle cx="58" cy="-29" r="3" fill="#EFE4CE" />
        <text
          x="0"
          y="42"
          textAnchor="middle"
          fill="#E2C382"
          fontSize="14"
          fontFamily="var(--font-display)"
          fontWeight="700"
          letterSpacing="4"
        >
          ДИРИЖЁР
        </text>
        {/* Crimson wax seal on corner of card */}
        <circle cx="76" cy="36" r="21" fill="#C8323F" stroke="#F08A93" strokeWidth="1.5" />
        <circle cx="76" cy="36" r="15" fill="none" stroke="#EFE4CE" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
        <text
          x="76"
          y="40"
          textAnchor="middle"
          fill="#EFE4CE"
          fontSize="13"
          fontFamily="var(--font-display)"
          fontWeight="700"
        >
          М.В.
        </text>
      </g>
    </svg>
  );
}

export function ComicCutscene({ cutscene, onFinish }: ComicCutsceneProps) {
  const [step, setStep] = useState(0);
  const panel = cutscene.panels[step];
  const isLast = step === cutscene.panels.length - 1;

  const advance = () => {
    playSound(isLast ? 'clue_ping' : 'select');
    if (isLast) {
      onFinish();
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <section className="comic-shell" aria-label={cutscene.title}>
      <div className="comic-top">
        <div className="comic-pips" aria-label={`Кадр ${step + 1} из ${cutscene.panels.length}`}>
          {cutscene.panels.map((p, idx) => (
            <span
              key={p.id}
              className={`comic-pip ${idx === step ? 'active' : idx < step ? 'done' : ''}`}
            />
          ))}
        </div>
        <button
          type="button"
          className="comic-skip-btn"
          onClick={() => {
            playSound('clear');
            onFinish();
          }}
        >
          Пропустить →
        </button>
      </div>

      <div className="comic-kicker">{cutscene.kicker}</div>
      <h2 className="comic-title">{cutscene.title}</h2>

      <div className="comic-frame" key={panel.id} onClick={advance}>
        <ComicPanelArt art={panel.art} />
      </div>

      <div className="comic-caption-card" key={`cap-${panel.id}`}>
        <div className="comic-speaker-row">
          <span className="comic-speaker" style={{ color: panel.speakerColor }}>
            {panel.speaker}
          </span>
          <span className="comic-role">{panel.speakerRole}</span>
        </div>
        <p className="comic-dialogue">{panel.text}</p>
      </div>

      <button type="button" className="briefing-start-btn comic-next-btn" onClick={advance}>
        {isLast ? 'К расследованию →' : 'Далее →'}
      </button>
    </section>
  );
}
