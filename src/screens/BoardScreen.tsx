import { SEASON1_CH1_BOARD } from '../content/campaigns/s01-mirage/evidence_board';
import { playSound } from '../core/audio';
import type { SaveData } from '../core/save';
import { EvidenceBoard } from '../view/EvidenceBoard';

interface BoardScreenProps {
  save: SaveData;
  onBack: () => void;
  onOpenCampaign: () => void;
  onLinkFound: (linkId: string) => void;
}

export function BoardScreen({
  save,
  onBack,
  onOpenCampaign,
  onLinkFound,
}: BoardScreenProps) {
  const unlockedSet = new Set(save.unlockedEvidenceIds);
  const foundSet = new Set(save.foundBoardLinks);

  return (
    <main className="lookdev-shell board-shell">
      <div className="deco-corners" aria-hidden="true" />

      <header className="deco-header">
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            playSound('clear');
            onBack();
          }}
        >
          ← Меню
        </button>
        <div className="header-center">
          <h1 className="brand-title">ДОСКА УЛИК</h1>
          <p className="brand-sub">След «Дирижёра» · Глава 1</p>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            playSound('select');
            onOpenCampaign();
          }}
        >
          Дела
        </button>
      </header>

      <EvidenceBoard
        spec={SEASON1_CH1_BOARD}
        unlockedIds={unlockedSet}
        foundLinks={foundSet}
        onLinkFound={onLinkFound}
      />
    </main>
  );
}
