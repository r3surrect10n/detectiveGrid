import { M01_CASES } from '../content/campaigns/s01-mirage/m01_cases';
import { playSound } from '../core/audio';
import type { SaveData } from '../core/save';

interface CampaignScreenProps {
  save: SaveData;
  onBack: () => void;
  onPlayIntro: () => void;
  onSelectCase: (caseIdx: number) => void;
  onOpenBoard: () => void;
}

export function CampaignScreen({
  save,
  onBack,
  onPlayIntro,
  onSelectCase,
  onOpenBoard,
}: CampaignScreenProps) {
  const allSliceSolved = M01_CASES.every((c) => Boolean(save.solvedCases[c.id]));

  return (
    <main className="lookdev-shell campaign-shell">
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
          <h1 className="brand-title">СЕЗОН 1</h1>
          <p className="brand-sub">Гранд-Отель «Мираж» · 1928</p>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            playSound('select');
            onOpenBoard();
          }}
        >
          Доска
        </button>
      </header>

      <section className="campaign-list">
        <div className="chapter-header-card">
          <span className="chapter-kicker">ГЛАВА 1 · ЗАВЯЗКА</span>
          <h2 className="chapter-title">Убийства в отеле «Мираж»</h2>
          <button
            type="button"
            className="mini-tab"
            onClick={() => {
              playSound('select');
              onPlayIntro();
            }}
          >
            ▶ Пересмотреть комикс-вступление (CS01)
          </button>
        </div>

        {M01_CASES.map((c, idx) => {
          const solved = save.solvedCases[c.id];
          const choice = save.storyChoices[c.id];
          const isInProgress = save.activeCaseProgress?.caseId === c.id;
          return (
            <button
              key={c.id}
              type="button"
              className={`case-row-card ${solved ? 'solved' : ''}`}
              onClick={() => {
                playSound('select');
                onSelectCase(idx);
              }}
            >
              <div className="case-row-main">
                <div className="case-row-top">
                  <span className="case-grid-pill">
                    {c.floorplan.size}×{c.floorplan.size}
                  </span>
                  {isInProgress && <span className="case-progress-pill">В процессе</span>}
                  {choice && (
                    <span className={`case-choice-pill ${choice.tag}`}>
                      {choice.tag === 'order' ? 'По закону' : 'Хитрость'}
                    </span>
                  )}
                </div>
                <div className="case-row-title">{c.title}</div>
                <div className="case-row-sub">
                  {solved
                    ? `Раскрыто · лучший счёт: ${solved.bestMoves} ходов`
                    : c.subtitle}
                </div>
              </div>
              <div className="case-row-stars">
                {solved ? (
                  <span className="case-stars-lit">
                    {'★'.repeat(solved.stars)}
                    <span className="case-stars-dim">{'★'.repeat(3 - solved.stars)}</span>
                  </span>
                ) : (
                  <span className="case-play-arrow">→</span>
                )}
              </div>
            </button>
          );
        })}

        {allSliceSolved && (
          <div className="slice-complete-banner">
            <div className="ev-breakthrough-tag">ДЕЛА ВЕРТИКАЛЬНОГО СРЕЗА РАСКРЫТЫ!</div>
            <p>
              Отличная работа, детектив! На <b>Доске улик</b> уже приколоты обе зацепки — соедини
              их алой нитью, чтобы выйти на след «Дирижёра».
            </p>
            <button
              type="button"
              className="briefing-start-btn"
              onClick={() => {
                playSound('clue_ping');
                onOpenBoard();
              }}
            >
              Открыть Доску улик →
            </button>
          </div>
        )}

        <div className="upcoming-chapters">
          <div className="upcoming-card">
            <span className="upcoming-lock">🔒 Глава 2 · Скоро</span>
            <b>Ночной экспресс</b>
            <small>Новое правило: обзор через двери и окна (6×6–7×7)</small>
          </div>
          <div className="upcoming-card">
            <span className="upcoming-lock">🔒 Глава 3 · Скоро</span>
            <b>Оперный театр</b>
            <small>Поворот сезона: «Убийца лжёт» (7×7–8×8)</small>
          </div>
        </div>
      </section>
    </main>
  );
}
