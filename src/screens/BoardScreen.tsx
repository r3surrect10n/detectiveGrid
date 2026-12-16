import { useState } from 'react';
import { mirageComplete, SEASON1_CH1_BOARD } from '../content/campaigns/s01-mirage/evidence_board';
import { playSound } from '../core/audio';
import type { SaveData } from '../core/save';
import { EvidenceBoard } from '../view/EvidenceBoard';

interface BoardScreenProps {
  save: SaveData;
  onBack: () => void;
  onOpenCampaign: () => void;
  onLinkFound: (linkId: string) => void;
}

export function BoardScreen({ save, onBack, onOpenCampaign, onLinkFound }: BoardScreenProps) {
  const complete = mirageComplete(save);
  const [reading, setReading] = useState(complete);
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

      {reading && complete ? (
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
              <small>СЛЕДУЮЩАЯ ГЛАВА</small>
              <b>Ночной экспресс</b>
            </div>
            <strong>23:00</strong>
          </div>
          <button type="button" className="briefing-start-btn" onClick={onBack}>
            В главное меню
          </button>
          <button type="button" className="mini-btn" onClick={() => setReading(false)}>
            К доске улик
          </button>
        </section>
      ) : (
        <>
          <EvidenceBoard
            spec={SEASON1_CH1_BOARD}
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
