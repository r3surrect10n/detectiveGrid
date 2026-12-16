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

  if (art === 'express_station') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <defs>
          <linearGradient id="trainSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#091318" />
            <stop offset="65%" stopColor="#162936" />
            <stop offset="100%" stopColor="#263B40" />
          </linearGradient>
          <radialGradient id="lampHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5C96B" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F5C96B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="360" height="220" fill="url(#trainSky)" />
        {/* Steam clouds */}
        <g fill="#D9E2E2" opacity="0.16">
          <circle cx="90" cy="64" r="32" />
          <circle cx="132" cy="52" r="28" />
          <circle cx="176" cy="46" r="24" />
          <circle cx="222" cy="42" r="20" />
        </g>
        {/* Art Deco locomotive & sleeping car silhouette */}
        <path d="M18,176 L18,118 Q18,96 46,96 L124,96 L124,176 Z" fill="#101B20" stroke="#C9A462" strokeWidth="2" />
        <rect x="44" y="76" width="16" height="22" fill="#101B20" stroke="#C9A462" strokeWidth="1.5" />
        <rect x="130" y="98" width="218" height="78" fill="#14232A" stroke="#C9A462" strokeWidth="2" />
        <line x1="130" y1="152" x2="348" y2="152" stroke="#C9A462" strokeWidth="2" />
        {/* Glowing amber carriage windows */}
        {[148, 184, 220, 256, 292, 322].map((wx) => (
          <rect key={wx} x={wx} y="112" width="22" height="26" rx="2" fill="#F2C86A" opacity="0.88" />
        ))}
        {/* Headlight & platform */}
        <circle cx="24" cy="134" r="28" fill="url(#lampHalo)" />
        <circle cx="20" cy="134" r="6" fill="#FFF4C8" />
        <rect x="0" y="176" width="360" height="44" fill="#0B1316" />
        <line x1="0" y1="176" x2="360" y2="176" stroke="#C9A462" strokeWidth="1.5" opacity="0.7" />
        {/* Station clock 23:00 */}
        <rect x="256" y="16" width="84" height="24" fill="#101C20" stroke="#C9A462" strokeWidth="1.2" />
        <text x="298" y="32" textAnchor="middle" fill="#E2C382" fontSize="12" fontFamily="var(--font-display)" fontWeight="700">
          23 : 00
        </text>
      </svg>
    );
  }

  if (art === 'express_corridor') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#121D20" />
        {/* Perspective train corridor */}
        <polygon points="0,0 132,58 132,168 0,220" fill="#2A1D19" stroke="#C9A462" strokeWidth="1.5" />
        <polygon points="360,0 228,58 228,168 360,220" fill="#1B3034" stroke="#C9A462" strokeWidth="1.5" />
        <polygon points="132,168 228,168 360,220 0,220" fill="#5A2431" />
        <line x1="158" y1="168" x2="112" y2="220" stroke="#E2C382" strokeWidth="1.5" opacity="0.7" />
        <line x1="202" y1="168" x2="248" y2="220" stroke="#E2C382" strokeWidth="1.5" opacity="0.7" />
        {/* Open compartment doorway casting warm amber trapezoid light */}
        <polygon points="44,32 104,54 104,178 44,198" fill="#10181A" stroke="#E2C382" strokeWidth="2" />
        <polygon points="64,42 102,56 102,174 64,188" fill="#F2C86A" opacity="0.28" />
        <polygon points="104,174 226,184 196,214 64,190" fill="#F2C86A" opacity="0.2" />
        {/* End carriage door */}
        <rect x="148" y="64" width="64" height="104" fill="#0E1719" stroke="#C9A462" strokeWidth="2" />
        <rect x="162" y="78" width="36" height="40" fill="#214663" stroke="#E2C382" strokeWidth="1.2" />
        {/* Fallen punched ticket on corridor carpet */}
        <g transform="translate(174 192) rotate(-12)">
          <rect x="-18" y="-8" width="36" height="16" rx="2" fill="#EFE4CE" stroke="#C8323F" strokeWidth="1.8" />
          <line x1="-6" y1="-7" x2="-6" y2="7" stroke="#5E4332" strokeWidth="1.2" strokeDasharray="2 2" />
        </g>
      </svg>
    );
  }

  if (art === 'express_sightline') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#0F1B1D" />
        {/* Top-down architectural diagram of sightline through open train door */}
        <rect x="44" y="34" width="272" height="152" fill="#172A2D" stroke="#C9A462" strokeWidth="2.5" />
        {/* Partition wall with open doorway in center */}
        <line x1="174" y1="34" x2="174" y2="86" stroke="#8F6741" strokeWidth="8" />
        <line x1="174" y1="134" x2="174" y2="186" stroke="#8F6741" strokeWidth="8" />
        <rect x="168" y="86" width="12" height="48" fill="#C9A462" opacity="0.35" stroke="#E2C382" strokeWidth="1.2" />
        {/* Clear golden sightline ray passing through open doorway */}
        <line x1="94" y1="110" x2="262" y2="110" stroke="#F2D28B" strokeWidth="3" strokeDasharray="7 5" />
        <circle cx="94" cy="110" r="14" fill="#214663" stroke="#90C2FF" strokeWidth="2.5" />
        <text x="94" y="114" textAnchor="middle" fill="#EFE4CE" fontSize="11" fontWeight="700">М</text>
        <circle cx="264" cy="110" r="14" fill="#C8323F" stroke="#F2D28B" strokeWidth="2" />
        <text x="264" y="114" textAnchor="middle" fill="#EFE4CE" fontSize="11" fontWeight="700">!</text>
        {/* Blocked sightline ray hitting solid wall */}
        <line x1="94" y1="62" x2="168" y2="62" stroke="#C8323F" strokeWidth="2.2" strokeDasharray="4 4" opacity="0.85" />
        <path d="M161,55 L173,69 M173,55 L161,69" stroke="#F0606D" strokeWidth="2.5" />
        <text x="180" y="206" textAnchor="middle" fill="#E2C382" fontSize="11" fontFamily="var(--font-display)" letterSpacing="2">
          ПРЯМОЙ ВЗГЛЯД СКВОЗЬ ПРОЁМ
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
