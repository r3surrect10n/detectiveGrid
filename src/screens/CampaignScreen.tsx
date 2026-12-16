import { useState } from 'react';
import { expressComplete, mirageComplete } from '../content/campaigns/s01-mirage/evidence_board';
import { M01_CASES } from '../content/campaigns/s01-mirage/m01_cases';
import { EXPRESS_CASES } from '../content/campaigns/s01-mirage/s02_express_cases';
import { playSound } from '../core/audio';
import type { SaveData } from '../core/save';

interface CampaignScreenProps {
  save: SaveData;
  initialChapter?: 1 | 2;
  onBack: () => void;
  onPlayIntro: (cutsceneId: 'CS01' | 'CS02') => void;
  onSelectCase: (caseIdx: number) => void;
  onOpenBoard: (chapter: 1 | 2) => void;
}

export function CampaignScreen({
  save,
  initialChapter,
  onBack,
  onPlayIntro,
  onSelectCase,
  onOpenBoard,
}: CampaignScreenProps) {
  const ch1AllSolved = M01_CASES.every((c) => Boolean(save.solvedCases[c.id]));
  const ch2AllSolved = EXPRESS_CASES.every((c) => Boolean(save.solvedCases[c.id]));
  const ch1Complete = mirageComplete(save);
  const ch2Complete = expressComplete(save);

  const [chapter, setChapter] = useState<1 | 2>(
    initialChapter ?? (ch1Complete ? 2 : 1),
  );

  const cases = chapter === 1 ? M01_CASES : EXPRESS_CASES;
  const baseIdx = chapter === 1 ? 0 : M01_CASES.length;
  const allSolved = chapter === 1 ? ch1AllSolved : ch2AllSolved;
  const complete = chapter === 1 ? ch1Complete : ch2Complete;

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
          <p className="brand-sub">
            {chapter === 1 ? 'Гранд-Отель «Мираж» · 1928' : 'Ночной экспресс · 23:00'}
          </p>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            playSound('select');
            onOpenBoard(chapter);
          }}
        >
          Доска
        </button>
      </header>

      <section className="campaign-list">
        <div className="hub-tabs" role="tablist" aria-label="Выбор главы">
          <button
            type="button"
            role="tab"
            aria-selected={chapter === 1}
            className={`hub-tab-btn ${chapter === 1 ? 'active' : ''}`}
            onClick={() => {
              playSound('select');
              setChapter(1);
            }}
          >
            Глава 1 · Мираж {ch1Complete ? '✓' : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={chapter === 2}
            className={`hub-tab-btn ${chapter === 2 ? 'active' : ''}`}
            onClick={() => {
              playSound('select');
              setChapter(2);
            }}
          >
            Глава 2 · Экспресс {ch2Complete ? '✓' : 'NEW'}
          </button>
        </div>

        <div className="chapter-header-card">
          <span className="chapter-kicker">
            {chapter === 1
              ? `ГЛАВА 1 · ${complete ? 'ЗАВЕРШЕНА' : 'ЗАВЯЗКА'}`
              : `ГЛАВА 2 · ${complete ? 'ЗАВЕРШЕНА' : 'НОВОЕ ПРАВИЛО · ОБЗОР ЧЕРЕЗ ДВЕРИ'}`}
          </span>
          <h2 className="chapter-title">
            {chapter === 1 ? 'Убийства в отеле «Мираж»' : 'Ночной экспресс'}
          </h2>
          <button
            type="button"
            className="mini-tab"
            onClick={() => {
              playSound('select');
              onPlayIntro(chapter === 1 ? 'CS01' : 'CS02');
            }}
          >
            ▶ Вступление
          </button>
        </div>

        {cases.map((c, localIdx) => {
          const globalIdx = baseIdx + localIdx;
          const solved = save.solvedCases[c.id];
          const isInProgress = save.activeCaseProgress?.caseId === c.id;
          return (
            <button
              key={c.id}
              type="button"
              className={`case-row-card ${solved ? 'solved' : ''}`}
              onClick={() => {
                playSound('select');
                onSelectCase(globalIdx);
              }}
            >
              <div className="case-row-main">
                <div className="case-row-top">
                  <span className="case-grid-pill">
                    {c.floorplan.size}×{c.floorplan.size}
                  </span>
                  {isInProgress && <span className="case-progress-pill">В процессе</span>}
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

        {allSolved && (
          <div className="slice-complete-banner">
            <div className="ev-breakthrough-tag">
              {complete
                ? `ГЛАВА ${chapter} · ДЕЛО ЗАКРЫТО`
                : 'ЧЕТЫРЕ ДЕЛА РАСКРЫТЫ'}
            </div>
            <p>
              {chapter === 1
                ? complete
                  ? 'В архиве Блэквелла хранится последнее письмо из «Миража» — билет на Ночной экспресс.'
                  : 'Кто свёл этих людей в отеле? Найди три связи между четырьмя уликами на доске.'
                : complete
                  ? 'Все нити поезда сходятся в ложе № 7 Оперного театра.'
                  : 'Собери три связи между уликами «Ночного экспресса» на Доске улик.'}
            </p>
            <button
              type="button"
              className="briefing-start-btn"
              onClick={() => {
                playSound('clue_ping');
                onOpenBoard(chapter);
              }}
            >
              {complete ? 'К финалу главы →' : 'Открыть доску улик →'}
            </button>
          </div>
        )}

        <div className="upcoming-chapters">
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
