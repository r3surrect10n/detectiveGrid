import { useEffect, useState } from 'react';
import { SEASON1_CUTSCENES } from '../content/campaigns/s01-mirage/cutscenes';
import { SEASON1_CH1_BOARD } from '../content/campaigns/s01-mirage/evidence_board';
import { playSound } from '../core/audio';
import { ComicCutscene } from '../view/ComicCutscene';
import { EvidenceBoard } from '../view/EvidenceBoard';

interface M04StoryBoardGymProps {
  initialView?: 'comic' | 'board';
  onSwitchGym?: (gym: 'M02' | 'M04' | 'M07') => void;
}

export function M04StoryBoardGym({
  initialView = 'comic',
  onSwitchGym,
}: M04StoryBoardGymProps) {
  const [view, setView] = useState<'comic' | 'board'>(initialView);
  const [unlockAll, setUnlockAll] = useState(true);
  const [foundLinks, setFoundLinks] = useState<string[]>([]);

  const unlockedSet = new Set(
    unlockAll
      ? SEASON1_CH1_BOARD.nodes.map((n) => n.id)
      : SEASON1_CH1_BOARD.nodes.slice(0, 2).map((n) => n.id),
  );
  const foundSet = new Set(foundLinks);

  useEffect(() => {
    window.__GAME__ = { ready: true };
    window.__metrics = {
      completed: true,
      gym: 'M04',
      view,
      unlockedCount: unlockedSet.size,
      foundLinks: foundLinks.length,
    };
  }, [foundLinks.length, unlockedSet.size, view]);

  return (
    <main className="lookdev-shell">
      <div className="deco-corners" aria-hidden="true" />

      <header className="deco-header">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onSwitchGym?.('M02')}
          title="Вернуться к плану"
        >
          ← План
        </button>
        <div className="header-center">
          <h1 className="brand-title">MURDOKU</h1>
          <p className="brand-sub">M04 · Комикс CS01 и Доска улик</p>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            setView((v) => (v === 'comic' ? 'board' : 'comic'));
            playSound('select');
          }}
        >
          {view === 'comic' ? 'Доска' : 'Комикс'}
        </button>
      </header>

      {view === 'comic' ? (
        <ComicCutscene
          cutscene={SEASON1_CUTSCENES.CS01}
          onFinish={() => setView('board')}
        />
      ) : (
        <>
          <div className="m04-demo-bar">
            <button
              type="button"
              className={`mini-tab ${!unlockAll ? 'active' : ''}`}
              onClick={() => {
                setUnlockAll(false);
                setFoundLinks([]);
              }}
            >
              После Дела #02 (2/4)
            </button>
            <button
              type="button"
              className={`mini-tab ${unlockAll ? 'active' : ''}`}
              onClick={() => setUnlockAll(true)}
            >
              Конец Главы 1 (4/4)
            </button>
            <button
              type="button"
              className="mini-btn"
              onClick={() => setFoundLinks([])}
            >
              Сброс нитей
            </button>
          </div>
          <EvidenceBoard
            spec={SEASON1_CH1_BOARD}
            unlockedIds={unlockedSet}
            foundLinks={foundSet}
            onLinkFound={(id) =>
              setFoundLinks((prev) => (prev.includes(id) ? prev : [...prev, id]))
            }
          />
        </>
      )}
    </main>
  );
}
