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

  if (art === 'opera_box') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <defs>
          <radialGradient id="operaGlow" cx="50%" cy="62%" r="60%">
            <stop offset="0%" stopColor="#F2C86A" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#6B1B2B" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#12090D" stopOpacity="1" />
          </radialGradient>
        </defs>
        <rect width="360" height="220" fill="#12090D" />
        <rect width="360" height="220" fill="url(#operaGlow)" />
        {/* Velvet stage curtains */}
        <path d="M0,0 L118,0 Q94,92 64,178 L0,220 Z" fill="#5A1424" stroke="#E2C382" strokeWidth="2" />
        <path d="M360,0 L242,0 Q266,92 296,178 L360,220 Z" fill="#5A1424" stroke="#E2C382" strokeWidth="2" />
        <path d="M0,0 Q180,52 360,0 L360,26 Q180,74 0,26 Z" fill="#741B2F" stroke="#E2C382" strokeWidth="1.8" />
        {/* Golden chandelier silhouette */}
        <line x1="180" y1="0" x2="180" y2="54" stroke="#E2C382" strokeWidth="2" />
        <ellipse cx="180" cy="64" rx="46" ry="12" fill="none" stroke="#E2C382" strokeWidth="2" />
        {[144, 162, 180, 198, 216].map((cx) => (
          <circle key={cx} cx={cx} cy={62} r="3.5" fill="#FFF2C2" />
        ))}
        {/* Stage floor & footlights */}
        <rect x="64" y="176" width="232" height="44" fill="#2A1812" stroke="#C9A462" strokeWidth="1.5" />
        {[92, 136, 180, 224, 268].map((fx) => (
          <circle key={fx} cx={fx} cy="176" r="5" fill="#F2C86A" opacity="0.9" />
        ))}
        <rect x="20" y="18" width="76" height="24" fill="#1A0C12" stroke="#C9A462" strokeWidth="1.2" />
        <text x="58" y="34" textAnchor="middle" fill="#E2C382" fontSize="12" fontFamily="var(--font-display)" fontWeight="700">
          20 : 00
        </text>
      </svg>
    );
  }

  if (art === 'opera_mask') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#160B10" />
        <g stroke="#E2C382" strokeWidth="1" opacity="0.22">
          <line x1="0" y1="110" x2="360" y2="110" />
          <circle cx="180" cy="110" r="82" fill="none" />
          <circle cx="180" cy="110" r="62" fill="none" />
        </g>
        {/* Split golden/crimson masquerade mask */}
        <g transform="translate(180 106)">
          <path d="M-76,-22 Q-38,-48 0,-26 Q38,-48 76,-22 Q72,26 32,34 Q10,20 0,6 Q-10,20 -32,34 Q-72,26 -76,-22 Z" fill="#EFE4CE" stroke="#E2C382" strokeWidth="3" />
          <path d="M0,-26 Q38,-48 76,-22 Q72,26 32,34 Q10,20 0,6 Z" fill="#C8323F" opacity="0.88" />
          <ellipse cx="-32" cy="-4" rx="16" ry="9" fill="#12090D" />
          <ellipse cx="32" cy="-4" rx="16" ry="9" fill="#12090D" />
          <path d="M-76,-12 L-112,-28" stroke="#E2C382" strokeWidth="3" strokeLinecap="round" />
        </g>
        <text x="180" y="196" textAnchor="middle" fill="#E2C382" fontSize="11" fontFamily="var(--font-display)" letterSpacing="3">
          ЛОЖА № 7 · КОРОЛЕВСКАЯ ОПЕРА
        </text>
      </svg>
    );
  }

  if (art === 'liar_rule') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#130A0E" />
        {/* Left card: Innocent = Truth */}
        <rect x="26" y="34" width="136" height="128" rx="4" fill="#152B28" stroke="#67D5B5" strokeWidth="2" />
        <text x="94" y="64" textAnchor="middle" fill="#67D5B5" fontSize="12" fontFamily="var(--font-display)" fontWeight="700">
          НЕВИНОВНЫЕ
        </text>
        <circle cx="94" cy="102" r="22" fill="#1F4E46" stroke="#67D5B5" strokeWidth="2" />
        <path d="M84,102 L91,110 L106,94" fill="none" stroke="#EFE4CE" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <text x="94" y="144" textAnchor="middle" fill="#EFE4CE" fontSize="11">100% ПРАВДА</text>
        {/* Right card: Killer = Lies */}
        <rect x="198" y="34" width="136" height="128" rx="4" fill="#2E1118" stroke="#F0606D" strokeWidth="2.5" />
        <text x="266" y="64" textAnchor="middle" fill="#F0606D" fontSize="12" fontFamily="var(--font-display)" fontWeight="700">
          УБИЙЦА
        </text>
        <circle cx="266" cy="102" r="22" fill="#6B1B2B" stroke="#F0606D" strokeWidth="2" />
        <path d="M256,92 L276,112 M276,92 L256,112" stroke="#EFE4CE" strokeWidth="3" strokeLinecap="round" />
        <text x="266" y="144" textAnchor="middle" fill="#FFE2E5" fontSize="11">ЛЖЁТ ВО ВСЁМ</text>
        <text x="180" y="196" textAnchor="middle" fill="#E2C382" fontSize="11" fontFamily="var(--font-display)" letterSpacing="2">
          ДВОЕ В ОДНОМ МЕСТЕ = ОДИН ЛЖЕЦ
        </text>
      </svg>
    );
  }

  if (art === 'villa_yacht') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <defs>
          <linearGradient id="seaSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#081421" />
            <stop offset="60%" stopColor="#132C44" />
            <stop offset="100%" stopColor="#0B2235" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="url(#seaSky)" />
        {/* Full moon & moonlit reflection */}
        <circle cx="288" cy="46" r="24" fill="#EFE4CE" opacity="0.92" />
        <g fill="#E2C382" opacity="0.28">
          <rect x="264" y="148" width="48" height="3" rx="1.5" />
          <rect x="272" y="160" width="32" height="3" rx="1.5" />
          <rect x="260" y="174" width="56" height="3" rx="1.5" />
        </g>
        {/* Rocky island cliff & Villa silhouette */}
        <path d="M120,144 L158,92 L244,86 L278,144 Z" fill="#0B1824" stroke="#4D7896" strokeWidth="1.5" />
        <rect x="170" y="64" width="66" height="30" fill="#122334" stroke="#C9A462" strokeWidth="1.8" />
        <polygon points="164,64 203,46 242,64" fill="#182D40" stroke="#C9A462" strokeWidth="1.5" />
        {[180, 198, 216].map((wx) => (
          <rect key={wx} x={wx} y="73" width="10" height="14" fill="#F2C86A" opacity="0.9" />
        ))}
        {/* Sea surface & wooden motor launch */}
        <rect x="0" y="144" width="360" height="76" fill="#0A1E30" />
        <path d="M28,162 L116,162 L104,180 L38,180 Z" fill="#1B3042" stroke="#E2C382" strokeWidth="1.8" />
        <rect x="52" y="148" width="32" height="14" fill="#0E1B28" stroke="#E2C382" strokeWidth="1.2" />
        <circle cx="114" cy="166" r="4" fill="#F2D28B" />
      </svg>
    );
  }

  if (art === 'villa_terrace') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#0C1C2B" />
        {/* Moonlit arched colonnade */}
        {[38, 128, 218, 308].map((x) => (
          <rect key={x} x={x} y="26" width="14" height="146" fill="#D5C8AE" opacity="0.8" />
        ))}
        <rect x="0" y="172" width="360" height="48" fill="#1A2E3F" stroke="#C9A462" strokeWidth="1.8" />
        {/* Marble fountain center */}
        <ellipse cx="180" cy="148" rx="44" ry="12" fill="#2A5878" stroke="#E2C382" strokeWidth="2" />
        <rect x="172" y="110" width="16" height="36" fill="#D5C8AE" />
        <ellipse cx="180" cy="110" rx="22" ry="7" fill="#5D9AC2" stroke="#EFE4CE" strokeWidth="1.5" />
        {/* Compass lying on stone tiles */}
        <g transform="translate(264 192)">
          <circle cx="0" cy="0" r="14" fill="#C9A462" stroke="#1B2022" strokeWidth="2" />
          <circle cx="0" cy="0" r="10" fill="#EFE4CE" />
          <polygon points="0,-8 3,0 0,8 -3,0" fill="#C8323F" />
        </g>
      </svg>
    );
  }

  if (art === 'martha_silhouette') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#0C181C" />
        {/* Tall arched library window with moonlight */}
        <path d="M112,220 L112,68 A68,68 0 0 1 248,68 L248,220 Z" fill="#1B3C52" stroke="#E2C382" strokeWidth="2.5" />
        <line x1="180" y1="0" x2="180" y2="220" stroke="#0C181C" strokeWidth="5" />
        <line x1="112" y1="120" x2="248" y2="120" stroke="#0C181C" strokeWidth="5" />
        {/* Martha Vance poised silhouette with conductor baton */}
        <circle cx="180" cy="96" r="22" fill="#091114" />
        <path d="M138,220 Q144,142 180,132 Q216,142 222,220 Z" fill="#091114" />
        <line x1="214" y1="158" x2="274" y2="108" stroke="#E2C382" strokeWidth="3" strokeLinecap="round" />
        <circle cx="276" cy="106" r="4" fill="#FFF2C2" />
      </svg>
    );
  }

  if (art === 'martha_confrontation') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <defs>
          <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#142938" />
            <stop offset="60%" stopColor="#3B4958" />
            <stop offset="100%" stopColor="#C98D5B" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="url(#dawnSky)" />
        {/* Unrolled Mirage 1924 blueprint on table */}
        <rect x="48" y="42" width="264" height="132" rx="3" fill="#183F3C" stroke="#E2C382" strokeWidth="2.5" />
        <g stroke="#EFE4CE" strokeWidth="1.2" opacity="0.72">
          <rect x="70" y="60" width="220" height="96" fill="none" />
          <line x1="180" y1="60" x2="180" y2="156" />
          <line x1="70" y1="108" x2="290" y2="108" />
        </g>
        <text x="180" y="96" textAnchor="middle" fill="#E2C382" fontSize="14" fontFamily="var(--font-display)" fontWeight="700" letterSpacing="3">
          МИРАЖ · 1924
        </text>
        <text x="180" y="138" textAnchor="middle" fill="#EFE4CE" fontSize="11" letterSpacing="2">
          МАРТА ВЭНС, АРХИТЕКТОР
        </text>
        {/* Golden baton resting across blueprint */}
        <line x1="88" y1="164" x2="274" y2="56" stroke="#E2C382" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (art === 'consortium_fall') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <rect width="360" height="220" fill="#101E28" />
        {/* Police searchlight beam across dawn harbor */}
        <polygon points="34,154 340,34 340,126" fill="#F2D28B" opacity="0.22" />
        <rect x="0" y="150" width="360" height="70" fill="#0B1B28" />
        {/* Police launch */}
        <path d="M18,162 L114,162 L102,182 L26,182 Z" fill="#1C3448" stroke="#90C2FF" strokeWidth="2" />
        <circle cx="96" cy="154" r="5" fill="#C8323F" />
        {/* Distant departing rowboat silhouette */}
        <path d="M262,166 L306,166 L298,176 L270,176 Z" fill="#091118" stroke="#E2C382" strokeWidth="1.5" />
        {/* Red stamp "ДЕЛО ЗАКРЫТО" */}
        <g transform="translate(180 78) rotate(-8)">
          <rect x="-86" y="-22" width="172" height="44" fill="none" stroke="#C8323F" strokeWidth="3" />
          <text x="0" y="6" textAnchor="middle" fill="#F0606D" fontSize="15" fontFamily="var(--font-display)" fontWeight="700" letterSpacing="3">
            КОНСОРЦИУМ РАСКРЫТ
          </text>
        </g>
      </svg>
    );
  }

  if (art === 'season2_teaser') {
    return (
      <svg viewBox="0 0 360 220" className="comic-svg" aria-hidden="true">
        <defs>
          <linearGradient id="s2Sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#091622" />
            <stop offset="100%" stopColor="#1A3548" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="url(#s2Sky)" />
        {/* Vintage postcard framing Art Deco ocean liner Olympia */}
        <rect x="34" y="24" width="292" height="172" rx="4" fill="#EFE4CE" stroke="#C9A462" strokeWidth="2.5" />
        <rect x="44" y="34" width="272" height="106" fill="#102536" />
        {/* Ocean liner silhouette with 3 smokestacks */}
        <path d="M72,120 L286,120 L272,138 L86,138 Z" fill="#13191D" stroke="#E2C382" strokeWidth="1.5" />
        <rect x="116" y="102" width="128" height="18" fill="#EFE4CE" />
        {[136, 174, 212].map((fx) => (
          <rect key={fx} x={fx} y="74" width="16" height="28" fill="#C8323F" stroke="#13191D" strokeWidth="1.5" />
        ))}
        <text x="180" y="164" textAnchor="middle" fill="#1B2022" fontSize="12.5" fontFamily="var(--font-display)" fontWeight="700" letterSpacing="2">
          СЕЗОН 2 · ЛАЙНЕР «ОЛИМПИЯ»
        </text>
        <text x="180" y="182" textAnchor="middle" fill="#5E4332" fontSize="11">
          До скорой встречи, детектив Блэквелл — М. В.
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
        {isLast ? (cutscene.finishLabel ?? 'К расследованию →') : 'Далее →'}
      </button>
    </section>
  );
}
