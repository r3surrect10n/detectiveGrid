import { useState } from 'react';
import { playSound } from '../core/audio';
import type { ClueHighlightMode, GameSettings } from '../core/save';

interface SettingsModalProps {
  settings: GameSettings;
  isInGame?: boolean;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
  onOpenTutorial?: () => void;
  onRestartCase?: () => void;
  onExitToMenu?: () => void;
  onResetSave?: () => void;
}

export function SettingsModal({
  settings,
  isInGame = false,
  onChange,
  onClose,
  onOpenTutorial,
  onRestartCase,
  onExitToMenu,
  onResetSave,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="stamp-overlay" onClick={onClose}>
      <div className="briefing-card settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="briefing-kicker">{isInGame ? 'ПАУЗА И НАСТРОЙКИ' : 'НАСТРОЙКИ ИГРЫ'}</div>
        <h2 className="briefing-title">Архив Блэквелла</h2>

        <div className="settings-section">
          <label className="slider-row">
            <span className="slider-label">
              Фон (музыка) <b>{Math.round(settings.musicVolume * 100)}%</b>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.musicVolume * 100)}
              onChange={(e) =>
                onChange({ ...settings, musicVolume: Number(e.target.value) / 100 })
              }
            />
          </label>

          <label className="slider-row">
            <span className="slider-label">
              Эффекты (SFX) <b>{Math.round(settings.sfxVolume * 100)}%</b>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.sfxVolume * 100)}
              onChange={(e) => {
                onChange({ ...settings, sfxVolume: Number(e.target.value) / 100 });
              }}
              onPointerUp={() => playSound('select')}
            />
          </label>
        </div>

        <div className="settings-section">
          <label className="tuning-row">
            <input
              type="checkbox"
              checked={settings.autoCrossRowCol}
              onChange={(e) => onChange({ ...settings, autoCrossRowCol: e.target.checked })}
            />
            Авто-вычёркивание строки и столбца
          </label>
          <label className="tuning-row">
            <input
              type="checkbox"
              checked={settings.dragPaintX}
              onChange={(e) => onChange({ ...settings, dragPaintX: e.target.checked })}
            />
            Рисовать ✕ одним движением пальца
          </label>
          <label className="tuning-row">
            <input
              type="checkbox"
              checked={settings.highlightConflicts}
              onChange={(e) => onChange({ ...settings, highlightConflicts: e.target.checked })}
            />
            Подсвечивать конфликт ряда/столбца
          </label>
          <div className="highlight-mode-row">
            <span>Подчёркивать улики в тексте:</span>
            <div className="highlight-mode-btns">
              {(
                [
                  ['auto', 'Лёгкие'],
                  ['always', 'Всегда'],
                  ['off', 'Выкл'],
                ] as [ClueHighlightMode, string][]
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className={`mini-tab ${settings.clueHighlightMode === mode ? 'active' : ''}`}
                  onClick={() => {
                    onChange({ ...settings, clueHighlightMode: mode });
                    playSound('select');
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {onOpenTutorial && (
          <button
            type="button"
            className="mini-btn"
            onClick={() => {
              playSound('select');
              onClose();
              onOpenTutorial();
            }}
          >
            ? Как читать план (Памятка Murdoku)
          </button>
        )}

        {isInGame && (
          <div className="pause-actions">
            {onRestartCase && (
              <button
                type="button"
                className="mini-btn"
                onClick={() => {
                  onRestartCase();
                  onClose();
                }}
              >
                ↺ Начать дело заново
              </button>
            )}
            {onExitToMenu && (
              <button
                type="button"
                className="mini-btn"
                onClick={() => {
                  playSound('clear');
                  onClose();
                  onExitToMenu();
                }}
              >
                ← В главное меню
              </button>
            )}
          </div>
        )}

        {!isInGame && onResetSave && (
          <div className="reset-row">
            {!confirmReset ? (
              <button
                type="button"
                className="mini-btn danger-outline"
                onClick={() => setConfirmReset(true)}
              >
                Сбросить весь прогресс
              </button>
            ) : (
              <button
                type="button"
                className="briefing-start-btn"
                onClick={() => {
                  onResetSave();
                  setConfirmReset(false);
                  onClose();
                }}
              >
                Точно сбросить сохранения? (нажми ещё раз)
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          className="briefing-start-btn"
          onClick={() => {
            playSound('select');
            onClose();
          }}
        >
          {isInGame ? 'Продолжить расследование' : 'Готово'}
        </button>
      </div>
    </div>
  );
}

export function CreditsModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="stamp-overlay" onClick={onClose}>
      <div className="briefing-card credits-modal" onClick={(e) => e.stopPropagation()}>
        <div className="briefing-kicker">ТИТРЫ И ЛИЦЕНЗИИ</div>
        <h2 className="briefing-title">MURDOKU</h2>
        <div className="credits-body">
          <p>
            <b>Концепт, геймдизайн и код:</b> Murdoku Studio (Web + Telegram / VK Mini Apps)
          </p>
          <p>
            <b>Визуальная система:</b> «Бархатный Ар-Деко макет» — процедурный SVG-кит и
            сгенерированные портреты персонажей (<i>generated:true</i>).
          </p>
          <p>
            <b>Аудио:</b> процедурный Web Audio эмбиент и тактильные звуки (CC0 / оригинальный
            синтез).
          </p>
          <p>
            <b>Шрифты (SIL Open Font License 1.1):</b>
            <br />• <i>Cormorant Garamond</i> — Christian Thalmann (Catharsis Fonts)
            <br />• <i>Manrope</i> — Mikhail Sharanda
          </p>
        </div>
        <button
          type="button"
          className="briefing-start-btn"
          onClick={() => {
            playSound('select');
            onClose();
          }}
        >
          Закрыть
        </button>
      </div>
    </div>
  );
}
