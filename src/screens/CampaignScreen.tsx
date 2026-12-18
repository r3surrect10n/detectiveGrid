import { useState } from 'react';
import {
  expressComplete,
  mirageComplete,
  operaComplete,
  villaComplete,
} from '../content/campaigns/s01-mirage/evidence_board';
import { M01_CASES } from '../content/campaigns/s01-mirage/m01_cases';
import { EXPRESS_CASES } from '../content/campaigns/s01-mirage/s02_express_cases';
import { OPERA_CASES } from '../content/campaigns/s01-mirage/s03_opera_cases';
import { VILLA_CASES } from '../content/campaigns/s01-mirage/s04_villa_cases';
import { playSound } from '../core/audio';
import type { SaveData } from '../core/save';

export type Season1Chapter = 1 | 2 | 3 | 4;
export type Season1CutsceneId = 'CS01' | 'CS02' | 'CS03' | 'CS04' | 'CS05';

interface CampaignScreenProps {
  save: SaveData;
  initialChapter?: Season1Chapter;
  onBack: () => void;
  onPlayIntro: (cutsceneId: Season1CutsceneId) => void;
  onSelectCase: (caseIdx: number) => void;
  onOpenBoard: (chapter: Season1Chapter) => void;
}

const CHAPTER_META: Record<
  Season1Chapter,
  {
    shortTab: string;
    brandSub: string;
    kickerActive: string;
    title: string;
    cutsceneId: Season1CutsceneId;
    baseIdx: number;
    doneText: string;
    boardPrompt: string;
  }
> = {
  1: {
    shortTab: 'Гл. 1 · Мираж',
    brandSub: 'Гранд-Отель «Мираж» · 1928',
    kickerActive: 'ЗАВЯЗКА',
    title: 'Убийства в отеле «Мираж»',
    cutsceneId: 'CS01',
    baseIdx: 0,
    doneText: 'В архиве Блэквелла хранится билет на Ночной экспресс — Глава 2 открыта.',
    boardPrompt: 'Кто свёл этих людей в отеле? Найди три связи между четырьмя уликами на доске.',
  },
  2: {
    shortTab: 'Гл. 2 · Экспресс',
    brandSub: 'Ночной экспресс · 23:00',
    kickerActive: 'ОБЗОР ЧЕРЕЗ ДВЕРИ',
    title: 'Ночной экспресс',
    cutsceneId: 'CS02',
    baseIdx: M01_CASES.length,
    doneText: 'Все нити поезда сходятся в ложе № 7 Оперного театра — Глава 3 открыта.',
    boardPrompt: 'Собери три связи между уликами «Ночного экспресса» на Доске улик.',
  },
  3: {
    shortTab: 'Гл. 3 · Опера',
    brandSub: 'Оперный театр · 20:00',
    kickerActive: 'УБИЙЦА ЛЖЁТ ВО ВСЁМ',
    title: 'Оперный театр',
    cutsceneId: 'CS03',
    baseIdx: M01_CASES.length + EXPRESS_CASES.length,
    doneText: 'Приглашение из кармана Леона ведёт на Островную виллу Кромвеля — Глава 4 открыта.',
    boardPrompt: 'Соедини три связи из оперных улик, чтобы узнать, где скрывается «Дирижёр».',
  },
  4: {
    shortTab: 'Гл. 4 · Вилла',
    brandSub: 'Островная вилла · 00:30',
    kickerActive: 'ФИНАЛ СЕЗОНА 1 · 7×7 – 8×8',
    title: 'Островная вилла',
    cutsceneId: 'CS04',
    baseIdx: M01_CASES.length + EXPRESS_CASES.length + OPERA_CASES.length,
    doneText: 'Консорциум «Миража» полностью раскрыт! Открой Доску улик или пересмотри Эпилог Сезона 1.',
    boardPrompt: 'Собери три финальные связи на Доске улик и открой Эпилог Сезона 1.',
  },
};

export function CampaignScreen({
  save,
  initialChapter,
  onBack,
  onPlayIntro,
  onSelectCase,
  onOpenBoard,
}: CampaignScreenProps) {
  const chSolved: Record<Season1Chapter, boolean> = {
    1: M01_CASES.every((c) => Boolean(save.solvedCases[c.id])),
    2: EXPRESS_CASES.every((c) => Boolean(save.solvedCases[c.id])),
    3: OPERA_CASES.every((c) => Boolean(save.solvedCases[c.id])),
    4: VILLA_CASES.every((c) => Boolean(save.solvedCases[c.id])),
  };
  const chComplete: Record<Season1Chapter, boolean> = {
    1: mirageComplete(save),
    2: expressComplete(save),
    3: operaComplete(save),
    4: villaComplete(save),
  };

  const defaultChapter: Season1Chapter = !chComplete[1]
    ? 1
    : !chComplete[2]
      ? 2
      : !chComplete[3]
        ? 3
        : 4;

  const [chapter, setChapter] = useState<Season1Chapter>(initialChapter ?? defaultChapter);

  const casesByChapter: Record<Season1Chapter, typeof M01_CASES> = {
    1: M01_CASES,
    2: EXPRESS_CASES,
    3: OPERA_CASES,
    4: VILLA_CASES,
  };

  const meta = CHAPTER_META[chapter];
  const cases = casesByChapter[chapter];
  const allSolved = chSolved[chapter];
  const complete = chComplete[chapter];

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
          <p className="brand-sub">{meta.brandSub}</p>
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
        <div className="hub-tabs four-ch" role="tablist" aria-label="Выбор главы">
          {([1, 2, 3, 4] as Season1Chapter[]).map((ch) => (
            <button
              key={ch}
              type="button"
              role="tab"
              aria-selected={chapter === ch}
              className={`hub-tab-btn ${chapter === ch ? 'active' : ''}`}
              onClick={() => {
                playSound('select');
                setChapter(ch);
              }}
            >
              {CHAPTER_META[ch].shortTab} {chComplete[ch] ? '✓' : ''}
            </button>
          ))}
        </div>

        <div className="chapter-header-card">
          <span className="chapter-kicker">
            ГЛАВА {chapter} · {complete ? 'ЗАВЕРШЕНА' : meta.kickerActive}
          </span>
          <h2 className="chapter-title">{meta.title}</h2>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              className="mini-tab"
              onClick={() => {
                playSound('select');
                onPlayIntro(meta.cutsceneId);
              }}
            >
              ▶ Вступление
            </button>
            {chapter === 4 && chComplete[4] && (
              <button
                type="button"
                className="mini-tab"
                onClick={() => {
                  playSound('verdict');
                  onPlayIntro('CS05');
                }}
              >
                ★ Эпилог Сезона 1
              </button>
            )}
          </div>
        </div>

        {cases.map((c, localIdx) => {
          const globalIdx = meta.baseIdx + localIdx;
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
                  {c.killerLies && <span className="case-progress-pill">🎭 Лжец</span>}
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
              {complete ? `ГЛАВА ${chapter} · ДЕЛО ЗАКРЫТО` : 'ЧЕТЫРЕ ДЕЛА РАСКРЫТЫ'}
            </div>
            <p>{complete ? meta.doneText : meta.boardPrompt}</p>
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
      </section>
    </main>
  );
}
