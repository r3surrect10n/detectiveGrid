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
  const choices = Object.values(save.storyChoices);
  const orderCount = choices.filter((c) => c.tag === 'order').length;
  const cunningCount = choices.filter((c) => c.tag === 'cunning').length;

  return (
    <main className="lookdev-shell">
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

      {choices.length > 0 && (
        <div className="choices-ledger">
          <div className="choices-ledger-head">
            <span>Решения Блэквелла</span>
            <span>
              Закон: <b>{orderCount}</b> · Хитрость: <b>{cunningCount}</b>
            </span>
          </div>
          {choices.map((ch) => (
            <div key={ch.caseId} className="choice-ledger-row">
              <span className={`choice-dot ${ch.tag}`} />
              <span>{ch.title}</span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
