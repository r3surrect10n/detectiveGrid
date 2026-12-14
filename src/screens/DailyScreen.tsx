import { useMemo, useState } from 'react';
import { playSound } from '../core/audio';
import type { SaveData } from '../core/save';
import type { PlatformBridge } from '../platform/bridge';
import {
  formatSpoilerFreeShare,
  generateDailyCase,
  getTodayDateKey,
  type DailyCaseResult,
} from '../systems/generator/dailyGenerator';

interface DailyScreenProps {
  save: SaveData;
  platform: PlatformBridge;
  onBack: () => void;
  onStartDailyCase: (daily: DailyCaseResult) => void;
}

export function DailyScreen({
  save,
  platform,
  onBack,
  onStartDailyCase,
}: DailyScreenProps) {
  const today = useMemo(() => getTodayDateKey(), []);
  const [dateKey, setDateKey] = useState(today);
  const [randomCounter, setRandomCounter] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const generated: DailyCaseResult = useMemo(
    () =>
      randomCounter !== null
        ? generateDailyCase(`archive-${randomCounter}`, 70000 + randomCounter * 137)
        : generateDailyCase(dateKey),
    [dateKey, randomCounter],
  );

  const existingRec = save.dailyRecords.find((r) => r.dateKey === generated.dateKey);

  const shareText = formatSpoilerFreeShare({
    dateKey: generated.dateKey,
    templateName: generated.templateName,
    gridSize: generated.caseDef.floorplan.size,
    stars: existingRec?.stars ?? 3,
    elapsedSeconds: existingRec?.elapsedSeconds ?? 90,
    hintsUsed: existingRec?.hintsUsed ?? 0,
    wrongVerdicts: existingRec?.wrongVerdicts ?? 0,
  });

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
          <h1 className="brand-title">DAILY</h1>
          <p className="brand-sub">Бытовые дела · Единый сид</p>
        </div>
        <span className="streak-chip header-streak">🔥 {save.dailyStreak}</span>
      </header>

      <section className="daily-hub">
        <div className="daily-hero-card">
          <div className="daily-kicker">
            {randomCounter !== null ? 'БЕСКОНЕЧНЫЙ АРХИВ' : 'ЕЖЕДНЕВНОЕ ДЕЛО · ЕДИНЫЙ СИД'}
          </div>
          <h2 className="daily-title">{generated.templateName}</h2>
          <div className="daily-meta-row">
            <span className="daily-pill">
              Поле {generated.caseDef.floorplan.size}×{generated.caseDef.floorplan.size}
            </span>
            <span className="daily-pill verified">✓ 0% угадывания</span>
            {existingRec && (
              <span className="daily-pill">
                {'★'.repeat(existingRec.stars)} · {Math.floor(existingRec.elapsedSeconds / 60)}:
                {String(existingRec.elapsedSeconds % 60).padStart(2, '0')}
              </span>
            )}
          </div>
          <p className="daily-intro-preview">{generated.caseDef.intro}</p>

          <div className="daily-controls">
            <label className="daily-date-wrap">
              <span>Дата:</span>
              <input
                type="date"
                value={dateKey}
                onChange={(e) => {
                  if (e.target.value) {
                    setRandomCounter(null);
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
                setRandomCounter((c) => (c ?? 0) + 1);
                playSound('select');
              }}
            >
              🎲 Случайное дело
            </button>
          </div>

          <button
            type="button"
            className="briefing-start-btn daily-play-btn"
            onClick={() => {
              playSound('select');
              onStartDailyCase(generated);
            }}
          >
            {existingRec ? 'Переиграть дело →' : 'Расследовать дело →'}
          </button>
        </div>

        {existingRec && (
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
            <span>Твои рекорды</span>
            <span>Серия: 🔥 {save.dailyStreak} дн.</span>
          </div>
          {save.dailyRecords.length === 0 ? (
            <p className="daily-empty">
              Реши сегодняшнее дело, чтобы начать серию и получить карточку шеринга для друзей.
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
          )}
        </div>
      </section>
    </main>
  );
}
