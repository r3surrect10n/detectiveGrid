import { useEffect, useState } from 'react';
import { playSound, soundEngine } from '../core/audio';
import type { PlatformBridge } from '../platform/bridge';
import { EvidenceSvg } from '../view/EvidenceSvg';
import { FloorplanView, type FloorplanSpec, type SuspectView } from '../view/FloorplanView';
import { isBlockingFurniture } from '../view/furnitureMeta';

const HOTEL_6X6: FloorplanSpec = {
  size: 6,
  rooms: {
    lounge: { id: 'lounge', name: 'Изумрудный лаундж', theme: 'emerald' },
    bar: { id: 'bar', name: 'Винный бар', theme: 'burgundy' },
    dining: { id: 'dining', name: 'Обеденный зал', theme: 'ochre' },
    hall: { id: 'hall', name: 'Мраморный холл', theme: 'cream' },
  },
  roomGrid: [
    ['lounge', 'lounge', 'lounge', 'bar', 'bar', 'bar'],
    ['lounge', 'lounge', 'lounge', 'bar', 'bar', 'bar'],
    ['lounge', 'lounge', 'lounge', 'hall', 'bar', 'bar'],
    ['dining', 'dining', 'lounge', 'hall', 'hall', 'hall'],
    ['dining', 'dining', 'dining', 'hall', 'hall', 'hall'],
    ['dining', 'dining', 'dining', 'hall', 'hall', 'hall'],
  ],
  furniture: [
    { r: 0, c: 0, kind: 'armchair', rot: 135 },
    { r: 0, c: 1, kind: 'armchair', rot: 215 },
    { r: 1, c: 0, kind: 'armchair', rot: 75 },
    { r: 1, c: 1, kind: 'round_table' },
    { r: 2, c: 0, kind: 'plant' },
    { r: 2, c: 1, kind: 'sofa' },
    { r: 0, c: 3, kind: 'bar_counter' },
    { r: 1, c: 3, kind: 'bar_counter' },
    { r: 0, c: 5, kind: 'piano' },
    { r: 3, c: 0, kind: 'dining_table' },
    { r: 5, c: 0, kind: 'dining_table' },
    { r: 5, c: 2, kind: 'dining_table' },
    { r: 3, c: 5, kind: 'plant' },
    { r: 5, c: 3, kind: 'plant' },
    { r: 5, c: 5, kind: 'plant' },
  ],
  doors: [
    { r: 2, c: 2, side: 'right' },
    { r: 2, c: 3, side: 'right' },
    { r: 3, c: 2, side: 'bottom' },
    { r: 4, c: 2, side: 'right' },
    { r: 5, c: 4, side: 'bottom' },
  ],
  windows: [
    { r: 0, c: 1, side: 'top' },
    { r: 0, c: 4, side: 'top' },
    { r: 1, c: 0, side: 'left' },
    { r: 1, c: 5, side: 'right' },
    { r: 4, c: 0, side: 'left' },
    { r: 5, c: 1, side: 'bottom' },
  ],
  evidence: [
    { r: 1, c: 2, kind: 'champagne', ownerId: 'clara' },
    { r: 2, c: 4, kind: 'monocle', ownerId: 'beatrice' },
  ],
};

const OPERA_9X9: FloorplanSpec = {
  size: 9,
  rooms: {
    foyer: { id: 'foyer', name: 'Фойе', theme: 'emerald' },
    boxes: { id: 'boxes', name: 'Ложи', theme: 'ochre' },
    lounge: { id: 'lounge', name: 'Буфет', theme: 'burgundy' },
    corridor: { id: 'corridor', name: 'Коридор', theme: 'cream' },
    pit: { id: 'pit', name: 'Оркестр', theme: 'navy' },
    dressing: { id: 'dressing', name: 'Гримёрная', theme: 'parquet' },
  },
  roomGrid: [
    ['foyer', 'foyer', 'foyer', 'foyer', 'corridor', 'boxes', 'boxes', 'boxes', 'boxes'],
    ['foyer', 'foyer', 'foyer', 'foyer', 'corridor', 'boxes', 'boxes', 'boxes', 'boxes'],
    ['foyer', 'foyer', 'foyer', 'corridor', 'corridor', 'boxes', 'boxes', 'boxes', 'boxes'],
    ['lounge', 'lounge', 'lounge', 'corridor', 'corridor', 'boxes', 'boxes', 'boxes', 'boxes'],
    ['lounge', 'lounge', 'lounge', 'corridor', 'corridor', 'corridor', 'corridor', 'corridor', 'corridor'],
    ['lounge', 'lounge', 'lounge', 'corridor', 'corridor', 'dressing', 'dressing', 'dressing', 'dressing'],
    ['pit', 'pit', 'pit', 'pit', 'corridor', 'dressing', 'dressing', 'dressing', 'dressing'],
    ['pit', 'pit', 'pit', 'pit', 'corridor', 'dressing', 'dressing', 'dressing', 'dressing'],
    ['pit', 'pit', 'pit', 'pit', 'corridor', 'dressing', 'dressing', 'dressing', 'dressing'],
  ],
  furniture: [
    { r: 0, c: 0, kind: 'plant' },
    { r: 0, c: 3, kind: 'plant' },
    { r: 1, c: 2, kind: 'rug' },
    { r: 3, c: 1, kind: 'sofa' },
    { r: 4, c: 0, kind: 'sofa', rot: 90 },
    { r: 4, c: 1, kind: 'round_table' },
    { r: 5, c: 1, kind: 'sofa', rot: 180 },
    { r: 7, c: 1, kind: 'piano' },
    { r: 1, c: 7, kind: 'chair' },
    { r: 1, c: 8, kind: 'chair' },
    { r: 2, c: 7, kind: 'chair' },
    { r: 2, c: 8, kind: 'chair' },
    { r: 6, c: 5, kind: 'desk', rot: 90 },
    { r: 6, c: 8, kind: 'desk', rot: -90 },
    { r: 8, c: 6, kind: 'chair' },
  ],
  doors: [
    { r: 1, c: 3, side: 'right' },
    { r: 4, c: 2, side: 'right' },
    { r: 3, c: 5, side: 'bottom' },
    { r: 5, c: 6, side: 'top' },
    { r: 7, c: 3, side: 'right' },
  ],
  windows: [
    { r: 0, c: 1, side: 'top' },
    { r: 0, c: 6, side: 'top' },
    { r: 8, c: 2, side: 'bottom' },
    { r: 8, c: 7, side: 'bottom' },
  ],
  evidence: [
    { r: 2, c: 5, kind: 'opera_glasses', ownerId: 'ashby' },
    { r: 5, c: 3, kind: 'rose', ownerId: 'clara' },
  ],
};

const SUSPECTS: Record<string, SuspectView> = {
  clara: {
    id: 'clara',
    name: 'Клара',
    initial: 'К',
    portrait: './assets/portraits/clara.webp',
    accent: '#1F4E46',
    ringColor: '#67D5B5',
    evidenceKind: 'champagne',
    clue: '«Я оставила свой бокал в Изумрудном лаундже и стояла рядом с ним.»',
  },
  ashby: {
    id: 'ashby',
    name: 'Эшби',
    initial: 'Э',
    portrait: './assets/portraits/lord_ashby.webp',
    accent: '#9E7840',
    ringColor: '#F3C969',
    clue: '«Я ужинал в Обеденном зале рядом с круглым столом, никого не видел.»',
  },
  beatrice: {
    id: 'beatrice',
    name: 'Беатрис',
    initial: 'Б',
    portrait: './assets/portraits/lady_beatrice.webp',
    accent: '#5A2431',
    ringColor: '#E88DA4',
    evidenceKind: 'monocle',
    clue: '«Мой монокль выпал у самого бара — я зашла в Мраморный холл рядом с ним.»',
  },
};

const INITIAL_HOTEL_X: Record<string, boolean> = {
  '0,2': true,
  '2,2': true,
  '1,5': true,
  '2,5': true,
  '3,1': true,
  '3,3': true,
  '4,2': true,
  '4,3': true,
  '4,5': true,
};

const INITIAL_HOTEL_TOKENS: Record<string, string> = {
  '2,3': 'beatrice',
  '4,1': 'ashby',
};

const INITIAL_OPERA_X: Record<string, boolean> = {
  '1,6': true,
  '2,6': true,
  '3,6': true,
  '4,3': true,
  '4,4': true,
  '4,5': true,
  '4,6': true,
  '4,7': true,
  '4,8': true,
  '5,6': true,
};

const INITIAL_OPERA_TOKENS: Record<string, string> = {
  '1,1': 'clara',
  '3,4': 'ashby',
  '7,7': 'beatrice',
};

interface LookDevSceneProps {
  platform: PlatformBridge;
  initialMode?: 'hotel6' | 'opera9';
}

export function LookDevScene({ platform, initialMode = 'hotel6' }: LookDevSceneProps) {
  const [mode, setMode] = useState<'hotel6' | 'opera9'>(initialMode);
  // Single unified active tool: either 'x' (place/remove X) or a suspect id (place that suspect!)
  const [activeSlot, setActiveSlot] = useState<'x' | string>('clara');
  const [inspectedSuspect, setInspectedSuspect] = useState<string>('clara');
  const [xMarks, setXMarks] = useState<Record<string, boolean>>(
    initialMode === 'opera9' ? INITIAL_OPERA_X : INITIAL_HOTEL_X,
  );
  const [placedTokens, setPlacedTokens] = useState<Record<string, string>>(
    initialMode === 'opera9' ? INITIAL_OPERA_TOKENS : INITIAL_HOTEL_TOKENS,
  );
  const [soundOn, setSoundOn] = useState(false);
  const [verdictBanner, setVerdictBanner] = useState(false);

  const spec = mode === 'hotel6' ? HOTEL_6X6 : OPERA_9X9;
  const activeTool: 'x' | 'place' = activeSlot === 'x' ? 'x' : 'place';
  const shownSuspect = SUSPECTS[inspectedSuspect];

  const switchMode = (next: 'hotel6' | 'opera9') => {
    setMode(next);
    setXMarks(next === 'opera9' ? INITIAL_OPERA_X : INITIAL_HOTEL_X);
    setPlacedTokens(next === 'opera9' ? INITIAL_OPERA_TOKENS : INITIAL_HOTEL_TOKENS);
    setVerdictBanner(false);
    playSound('select');
  };

  const toggleXAt = (r: number, c: number) => {
    const key = `${r},${c}`;
    if (placedTokens[key]) {
      const nextTok = { ...placedTokens };
      delete nextTok[key];
      setPlacedTokens(nextTok);
      playSound('clear');
    } else {
      setXMarks((prev) => {
        const nextVal = !prev[key];
        playSound(nextVal ? 'mark_x' : 'clear');
        return { ...prev, [key]: nextVal };
      });
    }
    platform.haptic('light');
  };

  const handleCellClick = (r: number, c: number) => {
    const blocked = spec.furniture.some((f) => f.r === r && f.c === c && isBlockingFurniture(f.kind));
    if (blocked) return;
    const key = `${r},${c}`;

    if (activeSlot === 'x') {
      toggleXAt(r, c);
      return;
    }

    // Placing the selected suspect directly with one tap (tap same cell again -> removes)
    setPlacedTokens((prev) => {
      const next = { ...prev };
      if (next[key] === activeSlot) {
        delete next[key];
        playSound('clear');
      } else {
        for (const [k, v] of Object.entries(next)) {
          if (v === activeSlot) delete next[k];
        }
        next[key] = activeSlot;
        playSound('place_token');
      }
      return next;
    });
    setXMarks((prev) => ({ ...prev, [key]: false }));
    platform.haptic('medium');
  };

  useEffect(() => {
    window.__GAME__ = { ready: true };
    window.__metrics = {
      completed: true,
      scene: 'lookdev',
      mode,
      activeSlot,
      xCount: Object.values(xMarks).filter(Boolean).length,
      tokenCount: Object.keys(placedTokens).length,
      verdictBanner,
    };
  }, [activeSlot, mode, placedTokens, verdictBanner, xMarks]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.setMuted(!next);
    if (next) {
      soundEngine.startAmbience();
      playSound('select');
    }
  };

  return (
    <main className="lookdev-shell">
      <div className="deco-corners" aria-hidden="true" />

      <header className="deco-header">
        <button
          type="button"
          className="icon-btn"
          title="Переключить масштаб 6×6 / 9×9"
          onClick={() => switchMode(mode === 'hotel6' ? 'opera9' : 'hotel6')}
        >
          {mode === 'hotel6' ? '9×9' : '6×6'}
        </button>

        <div className="header-center">
          <h1 className="brand-title">MURDOKU</h1>
          <p className="brand-sub">
            {mode === 'hotel6' ? 'ДЕЛО #04 · ГРАНД-ОТЕЛЬ «МИРАЖ»' : 'ДЕЛО #18 · БОЛЬШАЯ ОПЕРА (9×9)'}
          </p>
        </div>

        <button
          type="button"
          className={`icon-btn ${soundOn ? 'active' : ''}`}
          title="Джазовый рояль и звуки"
          onClick={toggleSound}
          aria-label="Звук"
        >
          {soundOn ? 'ДЖАЗ ✓' : 'ЗВУК'}
        </button>
      </header>

      <section className="floorplan-stage">
        <FloorplanView
          spec={spec}
          suspects={SUSPECTS}
          xMarks={xMarks}
          placedTokens={placedTokens}
          activeTool={activeTool}
          onCellClick={handleCellClick}
          onCellRightClick={toggleXAt}
        />
      </section>

      <section className="clue-strip" aria-live="polite">
        <div className="clue-line">
          <span className="clue-speaker" style={{ color: shownSuspect.ringColor }}>
            {shownSuspect.name}:
          </span>{' '}
          <span className="clue-text">{shownSuspect.clue}</span>
        </div>
        <div className="action-hint">
          {activeSlot === 'x'
            ? 'Режим ✕ — нажми на любую свободную клетку, чтобы вычеркнуть её'
            : `Выбрана фишка «${SUSPECTS[activeSlot].name}» — нажми на клетку с точкой (ПКМ = ✕)`}
        </div>
      </section>

      <section className="suspect-tray">
        <div className="tray-grid">
          {/* Unified X-marker tile right beside character cards */}
          <button
            type="button"
            className={`x-tool-card ${activeSlot === 'x' ? 'selected' : ''}`}
            onClick={() => {
              setActiveSlot('x');
              playSound('select');
            }}
          >
            <span className="x-glyph" aria-hidden="true">
              ✕
            </span>
            <span className="x-label">ИСКЛЮЧИТЬ</span>
          </button>

          {Object.values(SUSPECTS).map((s) => {
            const isSelected = activeSlot === s.id;
            const isPlaced = Object.values(placedTokens).includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                className={`suspect-card ${isSelected ? 'selected' : ''} ${isPlaced ? 'placed' : ''}`}
                style={isSelected ? { borderColor: s.ringColor } : undefined}
                onClick={() => {
                  setActiveSlot(s.id);
                  setInspectedSuspect(s.id);
                  playSound('select');
                }}
              >
                <div className="card-img-wrap" style={{ background: s.accent }}>
                  <img src={s.portrait} alt={s.name} className="card-portrait" />
                  <span
                    className="card-initial-badge"
                    style={{ background: s.ringColor }}
                    title={`Обозначение на карте: ${s.initial}`}
                  >
                    {s.initial}
                  </span>
                  {s.evidenceKind && (
                    <span className="card-ev-badge" title="Личный вещдок на плане">
                      <svg viewBox="0 0 100 100" width="22" height="22">
                        <EvidenceSvg kind={s.evidenceKind} x={0} y={0} ring={false} />
                      </svg>
                    </span>
                  )}
                  {isPlaced && <span className="placed-check">НА ПЛАНЕ</span>}
                </div>
                <span className="card-name">{s.name}</span>
              </button>
            );
          })}
        </div>

        <div className="verdict-wrap">
          <button
            type="button"
            className={`seal-btn ${verdictBanner ? 'stamped' : ''}`}
            onClick={() => {
              playSound('verdict');
              platform.haptic('heavy');
              setVerdictBanner((v) => !v);
            }}
          >
            ВЕРДИКТ
          </button>
        </div>
      </section>

      {verdictBanner && (
        <div className="stamp-overlay" onClick={() => setVerdictBanner(false)}>
          <div className="stamp-box">
            <div className="stamp-ring">ДЕЛО ЗАКРЫТО</div>
            <p className="stamp-sub">Look-dev v2: джазовый рояль, монета, чёткие жетоны 9×9 и единая панель</p>
          </div>
        </div>
      )}
    </main>
  );
}
