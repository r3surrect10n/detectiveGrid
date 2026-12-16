import { playSound } from '../core/audio';

interface TutorialModalProps {
  onClose: () => void;
}

export function TutorialModal({ onClose }: TutorialModalProps) {
  return (
    <div className="stamp-overlay" onClick={onClose}>
      <div className="briefing-card tutorial-modal" onClick={(e) => e.stopPropagation()}>
        <div className="briefing-kicker">ПАМЯТКА ДЕТЕКТИВА · КАК ЧИТАТЬ ПЛАН</div>
        <h2 className="briefing-title">Правила Murdoku</h2>

        <div className="tut-rules-summary">
          <div>
            <b>1.</b> В каждом ряду и столбце стоит ровно <b>1 человек</b>.
          </div>
          <div>
            <b>2.</b> Убийца остался в одной комнате с <b>жертвой наедине</b>.
          </div>
          <div>
            <b>3.</b> В режиме <b>✕</b> можно провести пальцем линию, чтобы быстро вычеркнуть ряд.
          </div>
        </div>

        <div className="tut-legend-grid">
          <div className="tut-item">
            <svg viewBox="0 0 100 100" className="tut-icon">
              <rect x="8" y="8" width="84" height="84" fill="#1F534C" stroke="#5E4332" strokeWidth="8" />
              <rect x="24" y="3" width="52" height="10" rx="2" fill="#FFF0BD" stroke="#C9A462" strokeWidth="2.5" />
            </svg>
            <div>
              <b>Окно</b>
              <span>Золотая вставка в стене. «У окна» — клетка вплотную к ней.</span>
            </div>
          </div>

          <div className="tut-item">
            <svg viewBox="0 0 100 100" className="tut-icon">
              <rect x="8" y="8" width="42" height="84" fill="#6B2732" />
              <rect x="50" y="8" width="42" height="84" fill="#E6D9BE" />
              <line x1="50" y1="8" x2="50" y2="28" stroke="#5E4332" strokeWidth="9" />
              <line x1="50" y1="72" x2="50" y2="92" stroke="#5E4332" strokeWidth="9" />
              <rect x="46" y="28" width="8" height="44" fill="#C9A462" opacity="0.65" />
            </svg>
            <div>
              <b>Дверь (порог)</b>
              <span>Проход между комнатами. Через стену шагнуть нельзя.</span>
            </div>
          </div>

          <div className="tut-item">
            <svg viewBox="0 0 100 100" className="tut-icon">
              <rect x="4" y="4" width="92" height="92" fill="#BA8E4E" rx="4" />
              <image
                href="./assets/sprites/furn_sofa.webp"
                x="6"
                y="6"
                width="88"
                height="88"
                preserveAspectRatio="xMidYMid meet"
              />
            </svg>
            <div>
              <b>Кресло и диван — можно!</b>
              <span>Сюда можно посадить персонажа.</span>
            </div>
          </div>

          <div className="tut-item">
            <svg viewBox="0 0 100 100" className="tut-icon">
              <rect x="4" y="4" width="92" height="92" fill="#1F534C" rx="4" />
              <image
                href="./assets/sprites/furn_plant.webp"
                x="6"
                y="6"
                width="88"
                height="88"
                preserveAspectRatio="xMidYMid meet"
              />
            </svg>
            <div>
              <b>Стол, шкаф, рояль, пальма — занято</b>
              <span>У каждой комнаты свой предмет-якорь. Встать на него нельзя.</span>
            </div>
          </div>

          <div className="tut-item full">
            <svg viewBox="0 0 100 100" className="tut-icon">
              <rect x="4" y="4" width="92" height="92" fill="#E6D9BE" rx="4" />
              <image
                href="./assets/sprites/clue_champagne.webp"
                x="10"
                y="10"
                width="80"
                height="80"
                preserveAspectRatio="xMidYMid meet"
              />
            </svg>
            <div>
              <b>Поиск улик на полу (в Сюжете)</b>
              <span>До вердикта осмотри все предметы на полу. Нажми на предмет, чтобы получить уточнение от свидетеля. «Лупа» бесплатно покажет пропущенную улику.</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="briefing-start-btn"
          onClick={() => {
            playSound('select');
            onClose();
          }}
        >
          Понятно, к делу →
        </button>
      </div>
    </div>
  );
}
