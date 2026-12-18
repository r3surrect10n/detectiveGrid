import { useState } from 'react';
import {
  expressComplete,
  mirageComplete,
  operaComplete,
  SEASON1_CH1_BOARD,
  SEASON1_CH2_BOARD,
  SEASON1_CH3_BOARD,
  SEASON1_CH4_BOARD,
  villaComplete,
} from '../content/campaigns/s01-mirage/evidence_board';
import { playSound } from '../core/audio';
import type { SaveData } from '../core/save';
import { EvidenceBoard } from '../view/EvidenceBoard';
import type { Season1Chapter } from './CampaignScreen';

interface BoardScreenProps {
  save: SaveData;
  initialChapter?: Season1Chapter;
  onBack: () => void;
  onOpenCampaign: (chapter: Season1Chapter) => void;
  onStartChapter: (chapter: 2 | 3 | 4) => void;
  onWatchEpilogue: () => void;
  onLinkFound: (linkId: string) => void;
}

const BOARD_SPECS = {
  1: SEASON1_CH1_BOARD,
  2: SEASON1_CH2_BOARD,
  3: SEASON1_CH3_BOARD,
  4: SEASON1_CH4_BOARD,
};

const TAB_LABELS: Record<Season1Chapter, string> = {
  1: 'Гл. 1 · Мираж',
  2: 'Гл. 2 · Экспресс',
  3: 'Гл. 3 · Опера',
  4: 'Гл. 4 · Вилла',
};

export function BoardScreen({
  save,
  initialChapter,
  onBack,
  onOpenCampaign,
  onStartChapter,
  onWatchEpilogue,
  onLinkFound,
}: BoardScreenProps) {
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

  const complete = chComplete[chapter];
  const spec = BOARD_SPECS[chapter];
  const [reading, setReading] = useState(complete);
  const unlockedSet = new Set(save.unlockedEvidenceIds);
  const foundSet = new Set(save.foundBoardLinks);

  const switchChapter = (next: Season1Chapter) => {
    playSound('select');
    setChapter(next);
    setReading(chComplete[next]);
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

      <div
        className="hub-tabs four-ch"
        role="tablist"
        aria-label="Доска главы"
        style={{ margin: '0 auto 10px', width: 'min(100%, 640px)' }}
      >
        {([1, 2, 3, 4] as Season1Chapter[]).map((ch) => (
          <button
            key={ch}
            type="button"
            role="tab"
            aria-selected={chapter === ch}
            className={`hub-tab-btn ${chapter === ch ? 'active' : ''}`}
            onClick={() => switchChapter(ch)}
          >
            {TAB_LABELS[ch]} {chComplete[ch] ? '✓' : ''}
          </button>
        ))}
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
                onStartChapter(2);
              }}
            >
              Сесть на «Ночной экспресс» →
            </button>
            <button type="button" className="mini-btn" onClick={() => setReading(false)}>
              К доске улик
            </button>
          </section>
        ) : chapter === 2 ? (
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
                <small>СЛЕДУЮЩАЯ ГЛАВА · ДОСТУПНА</small>
                <b>Оперный театр · Ложа № 7</b>
              </div>
              <strong>20:00</strong>
            </div>
            <button
              type="button"
              className="briefing-start-btn"
              onClick={() => {
                playSound('clue_ping');
                onStartChapter(3);
              }}
            >
              Отправиться в Оперный театр →
            </button>
            <button type="button" className="mini-btn" onClick={() => setReading(false)}>
              К доске улик
            </button>
          </section>
        ) : chapter === 3 ? (
          <section className="mirage-ending">
            <div className="chapter-kicker">ГЛАВА 3 · ОПЕРНЫЙ ТЕАТР ЗАВЕРШЁН</div>
            <h2>Приглашение на остров</h2>
            <p>
              Занавес опустился, но в кармане Леона нашлось приглашение с печатью лорда Кромвеля.
              Все нити консорциума и похищенных чертежей ведут на закрытую островную виллу.
            </p>
            <blockquote>
              «Двенадцать дел позади, мистер Блэквелл. Катер у пристани ждёт нас обоих —
              на острове прозвучит последний акт моей партитуры».
              <cite>Марта Вэнс</cite>
            </blockquote>
            <div className="express-ticket">
              <div>
                <small>ФИНАЛЬНАЯ ГЛАВА · ДОСТУПНА</small>
                <b>Островная вилла Кромвеля</b>
              </div>
              <strong>00:30</strong>
            </div>
            <button
              type="button"
              className="briefing-start-btn"
              onClick={() => {
                playSound('clue_ping');
                onStartChapter(4);
              }}
            >
              Отплыть на Островную виллу →
            </button>
            <button type="button" className="mini-btn" onClick={() => setReading(false)}>
              К доске улик
            </button>
          </section>
        ) : (
          <section className="mirage-ending">
            <div className="chapter-kicker">СЕЗОН 1 · ВСЕ 16 ДЕЛ РАСКРЫТЫ</div>
            <h2>Тайна «Миража» раскрыта</h2>
            <p>
              Перстень Кромвеля и расписка раздела акций замкнули цепь: тайным финансистом кражи
              чертежей с самой первой ночи в отеле был лорд Эшби. Все двенадцать нитей на доске
              Блэквелла сошлись в одну точку.
            </p>
            <blockquote>
              «Вы прошли весь путь без единого выстрела, мистер Блэквелл. Пора встретиться на
              причале на рассвете».
              <cite>Марта Вэнс</cite>
            </blockquote>
            <div className="express-ticket">
              <div>
                <small>ФИНАЛ СЕЗОНА 1 · ЭПИЛОГ</small>
                <b>Последний аккорд «Дирижёра»</b>
              </div>
              <strong>04:30</strong>
            </div>
            <button
              type="button"
              className="briefing-start-btn"
              onClick={() => {
                playSound('verdict');
                onWatchEpilogue();
              }}
            >
              Смотреть Эпилог Сезона 1 →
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
