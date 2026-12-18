import { M01_CASES } from '../content/campaigns/s01-mirage/m01_cases';
import { EXPRESS_CASES } from '../content/campaigns/s01-mirage/s02_express_cases';
import { OPERA_CASES } from '../content/campaigns/s01-mirage/s03_opera_cases';
import { VILLA_CASES } from '../content/campaigns/s01-mirage/s04_villa_cases';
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
import { playSound, soundEngine } from '../core/audio';
import { getDetectiveRank, getTotalStars, type SaveData } from '../core/save';

interface MainMenuScreenProps {
  save: SaveData;
  todayDailyName: string;
  todayDailySolved: boolean;
  onStartOrContinue: () => void;
  onOpenCampaign: () => void;
  onOpenOrdinary: () => void;
  onOpenDaily: () => void;
  onOpenBoard: () => void;
  onOpenTutorial: () => void;
  onOpenSettings: () => void;
  onOpenCredits: () => void;
}

export function MainMenuScreen({
  save,
  todayDailyName,
  todayDailySolved,
  onStartOrContinue,
  onOpenCampaign,
  onOpenOrdinary,
  onOpenDaily,
  onOpenBoard,
  onOpenTutorial,
  onOpenSettings,
  onOpenCredits,
}: MainMenuScreenProps) {
  const totalStars = getTotalStars(save);
  const rank = getDetectiveRank(totalStars);
  const allCampaignCases = [...M01_CASES, ...EXPRESS_CASES, ...OPERA_CASES, ...VILLA_CASES];
  const solvedCount = allCampaignCases.filter((c) => Boolean(save.solvedCases[c.id])).length;
  const totalOrdinarySolved = Object.values(save.ordinarySolvedByTier).reduce((a, b) => a + b, 0);
  const allDone =
    mirageComplete(save) &&
    expressComplete(save) &&
    operaComplete(save) &&
    villaComplete(save);
  const totalBoardLinks =
    SEASON1_CH1_BOARD.links.length +
    SEASON1_CH2_BOARD.links.length +
    SEASON1_CH3_BOARD.links.length +
    SEASON1_CH4_BOARD.links.length;
  const hasProgress = save.introSeen || solvedCount > 0 || Boolean(save.activeCaseProgress);
  const hasNewLinkHint =
    save.unlockedEvidenceIds.length >= 2 && save.foundBoardLinks.length === 0;

  const ensureAudioAndGo = (fn: () => void) => {
    soundEngine.startAmbience();
    playSound('select');
    fn();
  };

  return (
    <main className="lookdev-shell menu-shell">
      <div className="deco-corners" aria-hidden="true" />

      <div className="menu-top-bar">
        <div className="rank-chip">
          <span className="rank-star">★ {totalStars}</span>
          <span className="rank-title">{rank}</span>
        </div>
        {save.dailyStreak > 0 && <span className="streak-chip">🔥 {save.dailyStreak} дн.</span>}
      </div>

      <div className="menu-desktop-grid">
        <section className="menu-hero compact">
          <div className="menu-kicker">АРХИВ СЫЩИКА · АНТОЛОГИЯ</div>
          <h1 className="menu-logo">MURDOKU</h1>
          <p className="menu-tagline">Детективная головоломка · 0% угадывания</p>

          <div className="menu-crest-cast" aria-hidden="true">
            <span className="crest-tok" style={{ borderColor: '#67D5B5', background: '#1F4E46' }}>
              <img src="./assets/portraits/martha_vance.webp" alt="" />
            </span>
            <span className="crest-tok center" style={{ borderColor: '#90C2FF', background: '#214663' }}>
              <img src="./assets/portraits/baron_viktor.webp" alt="" />
            </span>
            <span className="crest-tok" style={{ borderColor: '#E88DA4', background: '#5A2431' }}>
              <img src="./assets/portraits/lady_beatrice.webp" alt="" />
            </span>
          </div>

          <button
            type="button"
            className="briefing-start-btn menu-primary-cta"
            onClick={() => ensureAudioAndGo(onStartOrContinue)}
          >
            {save.activeCaseProgress
              ? 'Продолжить дело →'
              : solvedCount === allCampaignCases.length
                ? allDone
                  ? 'Смотреть Эпилог →'
                  : 'Завершить Сезон 1 →'
                : hasProgress
                  ? 'Продолжить Сезон 1 →'
                  : 'Начать расследование →'}
          </button>
        </section>

        <nav className="menu-cards four" aria-label="Режимы игры">
          <button
            type="button"
            className="menu-card"
            onClick={() => ensureAudioAndGo(onOpenCampaign)}
          >
            <div className="menu-card-left">
              <span className="menu-card-kicker">СЮЖЕТ · СЕЗОН 1 (4 ГЛАВЫ)</span>
              <span className="menu-card-title">Мираж · Экспресс · Опера · Вилла</span>
            </div>
            <span className="menu-card-badge">
              {allDone ? 'Сезон 1 ✓' : `${solvedCount}/${allCampaignCases.length} дел`}
            </span>
          </button>

          <button
            type="button"
            className="menu-card"
            onClick={() => ensureAudioAndGo(onOpenOrdinary)}
          >
            <div className="menu-card-left">
              <span className="menu-card-kicker">ОБЫЧНАЯ ИГРА · 5×5 – 8×8</span>
              <span className="menu-card-title">4 уровня сложности</span>
            </div>
            <span className="menu-card-badge">
              {totalOrdinarySolved > 0 ? `✓ ${totalOrdinarySolved}` : 'Играть'}
            </span>
          </button>

          <button
            type="button"
            className="menu-card"
            onClick={() => ensureAudioAndGo(onOpenDaily)}
          >
            <div className="menu-card-left">
              <span className="menu-card-kicker">ДЕЛО ДНЯ · ЕДИНЫЙ СИД</span>
              <span className="menu-card-title">{todayDailyName}</span>
            </div>
            <span className={`menu-card-badge ${todayDailySolved ? 'done' : 'live'}`}>
              {todayDailySolved ? 'Раскрыто ✓' : 'Играть'}
            </span>
          </button>

          <button
            type="button"
            className="menu-card"
            onClick={() => ensureAudioAndGo(onOpenBoard)}
          >
            <div className="menu-card-left">
              <span className="menu-card-kicker">РАССЛЕДОВАНИЕ</span>
              <span className="menu-card-title">Доска улик Блэквелла</span>
            </div>
            <span className={`menu-card-badge ${hasNewLinkHint ? 'alert' : ''}`}>
              Нити {save.foundBoardLinks.length}/{totalBoardLinks}
            </span>
          </button>
        </nav>
      </div>

      <footer className="menu-footer">
        <button
          type="button"
          className="mini-btn"
          onClick={() => {
            playSound('select');
            onOpenTutorial();
          }}
        >
          ? Правила
        </button>
        <button
          type="button"
          className="mini-btn"
          onClick={() => {
            playSound('select');
            onOpenSettings();
          }}
        >
          ⚙ Настройки
        </button>
        <button
          type="button"
          className="mini-btn"
          onClick={() => {
            playSound('select');
            onOpenCredits();
          }}
        >
          Титры
        </button>
      </footer>
    </main>
  );
}
