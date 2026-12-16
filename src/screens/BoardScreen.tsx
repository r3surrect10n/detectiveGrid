import { useState } from 'react';
import {
  expressComplete,
  mirageComplete,
  SEASON1_CH1_BOARD,
  SEASON1_CH2_BOARD,
} from '../content/campaigns/s01-mirage/evidence_board';
import { playSound } from '../core/audio';
import type { SaveData } from '../core/save';
import { EvidenceBoard } from '../view/EvidenceBoard';

interface BoardScreenProps {
  save: SaveData;
  initialChapter?: 1 | 2;
  onBack: () => void;
  onOpenCampaign: (chapter: 1 | 2) => void;
  onStartChapter2: () => void;
  onLinkFound: (linkId: string) => void;
}

export function BoardScreen({
  save,
  initialChapter,
  onBack,
  onOpenCampaign,
  onStartChapter2,
  onLinkFound,
}: BoardScreenProps) {
  const ch1Complete = mirageComplete(save);
  const ch2Complete = expressComplete(save);
  const [chapter, setChapter] = useState<1 | 2>(
    initialChapter ?? (ch1Complete && !ch2Complete ? 2 : 1),
  );

  const complete = chapter === 1 ? ch1Complete : ch2Complete;
  const spec = chapter === 1 ? SEASON1_CH1_BOARD : SEASON1_CH2_BOARD;
  const [reading, setReading] = useState(complete);
  const unlockedSet = new Set(save.unlockedEvidenceIds);
  const foundSet = new Set(save.foundBoardLinks);

  const switchChapter = (next: 1 | 2) => {
    playSound('select');
    setChapter(next);
    setReading(next === 1 ? ch1Complete : ch2Complete);
  };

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
          <p className="brand-sub">След «Дирижёра» · Глава {chapter}</p>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            playSound('select');
            onOpenCampaign(chapter);
          }}
        >
          Дела
        </button>
      </header>

      <div className="hub-tabs" role="tablist" aria-label="Доска главы" style={{ margin: '0 auto 10px', width: 'min(100%, 440px)' }}>
        <button
          type="button"
          role="tab"
          aria-selected={chapter === 1}
          className={`hub-tab-btn ${chapter === 1 ? 'active' : ''}`}
          onClick={() => switchChapter(1)}
        >
          Глава 1 · Мираж {ch1Complete ? '✓' : ''}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={chapter === 2}
          className={`hub-tab-btn ${chapter === 2 ? 'active' : ''}`}
          onClick={() => switchChapter(2)}
        >
          Глава 2 · Экспресс {ch2Complete ? '✓' : ''}
        </button>
      </div>

      {reading && complete ? (
        chapter === 1 ? (
          <section className="mirage-ending">
            <div className="chapter-kicker">ГЛАВА 1 · РАССЛЕДОВАНИЕ ЗАВЕРШЕНО</div>
            <h2>Последняя подпись</h2>
            <p>
              Гроувз поднёс обгоревший патент к лампе. Под печатью консорциума проступили четыре
              подписи. И все четверо погибли этой ночью. Инспектор обвёл пятое имя.
            </p>
            <p>— Марта Вэнс. Архитектор. Вот у кого они украли «Мираж».</p>
            <p>
              Я разложил ленты по времени. Кто-то знал, кому и в какую минуту вручить старые
              бумаги. На пятой ленте, вокруг моего билета, стояло «23:00».
            </p>
            <blockquote>
              «Четыре письма вы уже прочли, мистер Блэквелл. Пятое я вручу вам лично.
              В поезде я сижу напротив».
              <cite>Дирижёр</cite>
            </blockquote>
            <div className="express-ticket">
              <div>
                <small>СЛЕДУЮЩАЯ ГЛАВА · ДОСТУПНА</small>
                <b>Ночной экспресс</b>
              </div>
              <strong>23:00</strong>
            </div>
            <button
              type="button"
              className="briefing-start-btn"
              onClick={() => {
                playSound('clue_ping');
                onStartChapter2();
              }}
            >
              Сесть на «Ночной экспресс» →
            </button>
            <button type="button" className="mini-btn" onClick={() => setReading(false)}>
              К доске улик
            </button>
          </section>
        ) : (
          <section className="mirage-ending">
            <div className="chapter-kicker">ГЛАВА 2 · НОЧНОЙ ЭКСПРЕСС ЗАВЕРШЁН</div>
            <h2>Билет в ложу № 7</h2>
            <p>
              Перед мостом поезд остановился, а на сиденье напротив меня осталась только
              афиша завтрашней премьеры. На обороте знакомый угловатый почерк Марты Вэнс.
            </p>
            <blockquote>
              «В поезде вы научились смотреть сквозь двери, мистер Блэквелл. Но в Оперном
              театре маски носят все — отныне убийца будет лгать вам прямо в глаза».
              <cite>Дирижёр</cite>
            </blockquote>
            <div className="express-ticket">
              <div>
                <small>ГЛАВА 3 · СКОРО</small>
                <b>Оперный театр · Ложа № 7</b>
              </div>
              <strong>20:00</strong>
            </div>
            <button type="button" className="briefing-start-btn" onClick={onBack}>
              В главное меню
            </button>
            <button type="button" className="mini-btn" onClick={() => setReading(false)}>
              К доске улик
            </button>
          </section>
        )
      ) : (
        <>
          <EvidenceBoard
            key={chapter}
            spec={spec}
            unlockedIds={unlockedSet}
            foundLinks={foundSet}
            onLinkFound={onLinkFound}
          />
          {complete && (
            <button
              type="button"
              className="briefing-start-btn chapter-letter"
              onClick={() => {
                playSound('verdict');
                setReading(true);
              }}
            >
              Вскрыть конверт «Дирижёра» →
            </button>
          )}
        </>
      )}
    </main>
  );
}
