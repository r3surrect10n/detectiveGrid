import { useMemo, useState } from 'react';
import { playSound } from '../core/audio';
import type { SaveData } from '../core/save';
import type { PlatformBridge } from '../platform/bridge';
import {
  DIFFICULTY_META,
  formatSpoilerFreeShare,
  generateDailyCase,
  generateOrdinaryCase,
  getTodayDateKey,
  type DailyCaseResult,
} from '../systems/generator/dailyGenerator';
import type { EverydayDifficulty } from '../systems/grid/types';

interface DailyScreenProps {
  save: SaveData;
  platform: PlatformBridge;
  initialTab?: 'ordinary' | 'daily';
  onBack: () => void;
  onStartDailyCase: (daily: DailyCaseResult) => void;
  onStartOrdinaryCase: (result: DailyCaseResult, difficulty: EverydayDifficulty) => void;
}

const DIFF_ORDER: EverydayDifficulty[] = ['easy', 'medium', 'hard', 'expert'];

export function DailyScreen({
  save,
  platform,
  initialTab = 'daily',
  onBack,
  onStartDailyCase,
  onStartOrdinaryCase,
}: DailyScreenProps) {
  const [tab, setTab] = useState<'ordinary' | 'daily'>(initialTab);
  const today = useMemo(() => getTodayDateKey(), []);
  const [dateKey, setDateKey] = useState(today);
  const [difficulty, setDifficulty] = useState<EverydayDifficulty>('easy');
  const [ordinaryCounter, setOrdinaryCounter] = useState(1);
  const [copied, setCopied] = useState(false);

  const generatedDaily: DailyCaseResult = useMemo(
    () => generateDailyCase(dateKey),
    [dateKey],
  );

  const ordinarySeed = 50000 + ordinaryCounter * 193 + difficulty.charCodeAt(0) * 97;
  const generatedOrdinary: DailyCaseResult = useMemo(
    () => generateOrdinaryCase(difficulty, ordinarySeed),
    [difficulty, ordinarySeed],
  );

  const activeCase = tab === 'ordinary' ? generatedOrdinary : generatedDaily;
  const existingRec =
    tab === 'daily' ? save.dailyRecords.find((r) => r.dateKey === generatedDaily.dateKey) : undefined;

  const shareText = formatSpoilerFreeShare({
    dateKey: generatedDaily.dateKey,
    templateName: generatedDaily.templateName,
    gridSize: generatedDaily.caseDef.floorplan.size,
    stars: existingRec?.stars ?? 3,
    elapsedSeconds: existingRec?.elapsedSeconds ?? 90,
    hintsUsed: existingRec?.hintsUsed ?? 0,
    wrongVerdicts: existingRec?.wrongVerdicts ?? 0,
  });

  return (
    <main className="lookdev-shell daily-shell">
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
          <h1 className="brand-title">{tab === 'ordinary' ? 'ОБЫЧНАЯ' : 'DAILY'}</h1>
          <p className="brand-sub">
            {tab === 'ordinary'
              ? 'Бытовые дела · 4 сложности'
              : 'Дело дня · Единый сид'}
          </p>
        </div>
        <span className="streak-chip header-streak">🔥 {save.dailyStreak}</span>
      </header>

      <div className="hub-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'ordinary'}
          className={`hub-tab-btn ${tab === 'ordinary' ? 'active' : ''}`}
          onClick={() => {
            setTab('ordinary');
            playSound('select');
          }}
        >
          Обычная (5×5 – 8×8)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'daily'}
          className={`hub-tab-btn ${tab === 'daily' ? 'active' : ''}`}
          onClick={() => {
            setTab('daily');
            playSound('select');
          }}
        >
          Дело дня (Daily)
        </button>
      </div>

      <section className="daily-hub">
        {tab === 'ordinary' && (
          <div className="tier-grid" aria-label="Сложность обычной игры">
            {DIFF_ORDER.map((tierId) => {
              const meta = DIFFICULTY_META[tierId];
              const solved = save.ordinarySolvedByTier[tierId] ?? 0;
              const isSelected = difficulty === tierId;
              return (
                <button
                  key={tierId}
                  type="button"
                  className={`tier-btn ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    setDifficulty(tierId);
                    playSound('select');
                  }}
                >
                  <div className="tier-top">
                    <b>{meta.label}</b>
                    <span className="tier-size">{meta.size}×{meta.size}</span>
                  </div>
                  <div className="tier-bottom">
                    <span>{solved > 0 ? `✓ ${solved}` : `${meta.size} героев`}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="daily-hero-card">
          <div className="daily-kicker">
            {tab === 'ordinary'
              ? `ОБЫЧНАЯ ИГРА · ${DIFFICULTY_META[difficulty].label.toUpperCase()}`
              : 'ЕЖЕДНЕВНОЕ ДЕЛО · ЕДИНЫЙ СИД'}
          </div>
          <h2 className="daily-title">{activeCase.templateName}</h2>
          <div className="daily-meta-row">
            <span className="daily-pill">
              Поле {activeCase.caseDef.floorplan.size}×{activeCase.caseDef.floorplan.size}
            </span>
            <span className="daily-pill verified">✓ 0% угадывания</span>
            {existingRec && (
              <span className="daily-pill">
                {'★'.repeat(existingRec.stars)} · {Math.floor(existingRec.elapsedSeconds / 60)}:
                {String(existingRec.elapsedSeconds % 60).padStart(2, '0')}
              </span>
            )}
          </div>
          <p className="daily-intro-preview">{activeCase.caseDef.intro}</p>

          {tab === 'daily' ? (
            <div className="daily-controls">
              <label className="daily-date-wrap">
                <span>Дата:</span>
                <input
                  type="date"
                  value={dateKey}
                  onChange={(e) => {
                    if (e.target.value) {
                      setDateKey(e.target.value);
                      playSound('select');
                    }
                  }}
                />
              </label>
              <button
                type="button"
                className="mini-tab"
                onClick={() => {
                  setDateKey(today);
                  playSound('select');
                }}
              >
                Сегодня
              </button>
            </div>
          ) : (
            <div className="daily-controls">
              <span className="ordinary-tier-hint">
                {DIFFICULTY_META[difficulty].sublabel}
              </span>
              <button
                type="button"
                className="mini-tab"
                onClick={() => {
                  setOrdinaryCounter((c) => c + 1);
                  playSound('select');
                }}
              >
                🎲 Новое дело
              </button>
            </div>
          )}

          <button
            type="button"
            className="briefing-start-btn daily-play-btn"
            onClick={() => {
              playSound('select');
              if (tab === 'ordinary') {
                onStartOrdinaryCase(generatedOrdinary, difficulty);
              } else {
                onStartDailyCase(generatedDaily);
              }
            }}
          >
            {tab === 'ordinary'
              ? `Начать дело (${DIFFICULTY_META[difficulty].size}×${DIFFICULTY_META[difficulty].size}) →`
              : existingRec
                ? 'Переиграть дело →'
                : 'Расследовать дело →'}
          </button>
        </div>

        {tab === 'daily' && existingRec && (
          <div className="share-preview-card">
            <div className="share-head">
              <span>Поделиться без спойлеров</span>
              <button
                type="button"
                className="mini-tab active"
                onClick={async () => {
                  await platform.shareText(shareText);
                  setCopied(true);
                  playSound('clue_ping');
                }}
              >
                {copied ? 'Скопировано ✓' : 'Поделиться'}
              </button>
            </div>
            <pre className="share-pre">{shareText}</pre>
          </div>
        )}

        <div className="daily-board-card">
          <div className="daily-board-head">
            <span>{tab === 'daily' ? 'Твои рекорды Daily' : 'Обычные дела по уровням'}</span>
            <span>Серия Daily: 🔥 {save.dailyStreak} дн.</span>
          </div>
          {tab === 'daily' ? (
            save.dailyRecords.length === 0 ? (
              <p className="daily-empty">
                Реши сегодняшнее дело, чтобы начать календарную серию и получить карточку шеринга.
              </p>
            ) : (
              <div className="daily-records">
                {save.dailyRecords.slice(0, 5).map((r) => (
                  <div key={r.dateKey} className="daily-rec-row">
                    <span>
                      <b>{r.dateKey}</b> · {r.templateName}
                    </span>
                    <span>
                      {'★'.repeat(r.stars)} · {Math.floor(r.elapsedSeconds / 60)}:
                      {String(r.elapsedSeconds % 60).padStart(2, '0')}
                    </span>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="daily-records">
              {DIFF_ORDER.map((t) => (
                <div key={t} className="daily-rec-row">
                  <span>
                    <b>{DIFFICULTY_META[t].label}</b> ({DIFFICULTY_META[t].size}×{DIFFICULTY_META[t].size})
                  </span>
                  <span>Раскрыто: <b>{save.ordinarySolvedByTier[t] ?? 0}</b></span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
