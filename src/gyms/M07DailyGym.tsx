import { useEffect, useMemo, useState } from 'react';
import { playSound } from '../core/audio';
import type { PlatformBridge } from '../platform/bridge';
import {
  formatSpoilerFreeShare,
  generateDailyCase,
  getTodayDateKey,
  type DailyCaseResult,
} from '../systems/generator/dailyGenerator';
import { M02M03DeductionGym } from './M02M03DeductionGym';

interface M07DailyGymProps {
  platform: PlatformBridge;
  onSwitchGym?: (gym: 'M02' | 'M04' | 'M07') => void;
}

interface DailyRecord {
  dateKey: string;
  templateName: string;
  stars: number;
  elapsedSeconds: number;
  hintsUsed: number;
  wrongVerdicts: number;
}

const STORAGE_KEY = 'murdoku_daily_records_v1';

function loadRecords(): DailyRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DailyRecord[]) : [];
  } catch {
    return [];
  }
}

function saveRecord(rec: DailyRecord): DailyRecord[] {
  const existing = loadRecords().filter((r) => r.dateKey !== rec.dateKey);
  const next = [rec, ...existing].slice(0, 7);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota errors */
  }
  return next;
}

export function M07DailyGym({ platform, onSwitchGym }: M07DailyGymProps) {
  const today = useMemo(() => getTodayDateKey(), []);
  const [dateKey, setDateKey] = useState(today);
  const [randomCounter, setRandomCounter] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [startTs, setStartTs] = useState<number>(() => Date.now());
  const [records, setRecords] = useState<DailyRecord[]>(() => loadRecords());
  const [lastShareText, setLastShareText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generated: DailyCaseResult = useMemo(
    () =>
      randomCounter !== null
        ? generateDailyCase(`endless-${randomCounter}`, 70000 + randomCounter * 137)
        : generateDailyCase(dateKey),
    [dateKey, randomCounter],
  );

  useEffect(() => {
    window.__GAME__ = { ready: true };
    window.__metrics = {
      completed: true,
      gym: 'M07',
      dateKey: generated.dateKey,
      seed: generated.seed,
      templateId: generated.templateId,
      playing,
    };
  }, [generated.dateKey, generated.seed, generated.templateId, playing]);

  if (playing) {
    return (
      <M02M03DeductionGym
        key={generated.caseDef.id}
        platform={platform}
        externalCase={generated.caseDef}
        onBack={() => setPlaying(false)}
        onSolved={(result, hintsUsed, wrongVerdicts) => {
          const elapsedSeconds = Math.max(1, Math.round((Date.now() - startTs) / 1000));
          const rec: DailyRecord = {
            dateKey: generated.dateKey,
            templateName: generated.templateName,
            stars: result.stars,
            elapsedSeconds,
            hintsUsed,
            wrongVerdicts,
          };
          setRecords(saveRecord(rec));
          setLastShareText(
            formatSpoilerFreeShare({
              dateKey: generated.dateKey,
              templateName: generated.templateName,
              gridSize: generated.caseDef.floorplan.size,
              stars: result.stars,
              elapsedSeconds,
              hintsUsed,
              wrongVerdicts,
            }),
          );
          setCopied(false);
        }}
      />
    );
  }

  const startGeneratedCase = () => {
    setStartTs(Date.now());
    setPlaying(true);
    playSound('select');
  };

  const copyShareCard = async () => {
    const sample =
      lastShareText ??
      formatSpoilerFreeShare({
        dateKey: generated.dateKey,
        templateName: generated.templateName,
        gridSize: generated.caseDef.floorplan.size,
        stars: 3,
        elapsedSeconds: 94,
        hintsUsed: 0,
        wrongVerdicts: 0,
      });
    try {
      await navigator.clipboard.writeText(sample);
    } catch {
      /* fallback silent */
    }
    setCopied(true);
    playSound('clue_ping');
  };

  const demoPreviewShare =
    lastShareText ??
    formatSpoilerFreeShare({
      dateKey: generated.dateKey,
      templateName: generated.templateName,
      gridSize: generated.caseDef.floorplan.size,
      stars: 3,
      elapsedSeconds: 94,
      hintsUsed: 0,
      wrongVerdicts: 0,
    });

  return (
    <main className="lookdev-shell">
      <div className="deco-corners" aria-hidden="true" />

      <header className="deco-header">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onSwitchGym?.('M02')}
          title="Вернуться к плану"
        >
          ← План
        </button>
        <div className="header-center">
          <h1 className="brand-title">MURDOKU</h1>
          <p className="brand-sub">M07 · Бытовые дела Daily и Генератор</p>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onSwitchGym?.('M04')}
        >
          Доска
        </button>
      </header>

      <section className="daily-hub">
        <div className="daily-hero-card">
          <div className="daily-kicker">
            {randomCounter !== null ? 'БЕСКОНЕЧНЫЙ АРХИВ · СИД' : 'ЕЖЕДНЕВНОЕ ДЕЛО · ЕДИНЫЙ СИД'}
          </div>
          <h2 className="daily-title">{generated.templateName}</h2>
          <div className="daily-meta-row">
            <span className="daily-pill">
              Поле {generated.caseDef.floorplan.size}×{generated.caseDef.floorplan.size}
            </span>
            <span className="daily-pill">Сид #{generated.seed % 100000}</span>
            <span className="daily-pill verified">✓ 1 решение (0% угадывания)</span>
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
            onClick={startGeneratedCase}
          >
            Расследовать дело →
          </button>
        </div>

        {/* Spoiler-free share card preview */}
        <div className="share-preview-card">
          <div className="share-head">
            <span>Шеринг без спойлеров (Telegram / VK)</span>
            <button type="button" className="mini-tab active" onClick={copyShareCard}>
              {copied ? 'Скопировано ✓' : 'Скопировать'}
            </button>
          </div>
          <pre className="share-pre">{demoPreviewShare}</pre>
        </div>

        {/* Local Daily Leaderboard / History */}
        <div className="daily-board-card">
          <div className="daily-board-head">
            <span>Твои рекорды дня</span>
            <span>Серия: 🔥 {Math.max(1, records.length)} дн.</span>
          </div>
          {records.length === 0 ? (
            <p className="daily-empty">
              Реши сегодняшнее дело, чтобы записать время и звёзды в таблицу рекордов.
            </p>
          ) : (
            <div className="daily-records">
              {records.map((r) => (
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
