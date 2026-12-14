import { playSound } from '../core/audio';
import { EvidenceSvg } from '../view/EvidenceSvg';
import { FurnitureSvg } from '../view/FurnitureSvg';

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
              <FurnitureSvg kind="sofa" x={0} y={0} />
            </svg>
            <div>
              <b>Кресло и диван — можно!</b>
              <span>Сюда можно посадить персонажа.</span>
            </div>
          </div>

          <div className="tut-item">
            <svg viewBox="0 0 100 100" className="tut-icon">
              <rect x="4" y="4" width="92" height="92" fill="#1F534C" rx="4" />
              <FurnitureSvg kind="plant" x={0} y={0} />
            </svg>
            <div>
              <b>Цветок, стол, рояль — занято</b>
              <span>На эти клетки нельзя ни встать, ни сесть.</span>
            </div>
          </div>

          <div className="tut-item full">
            <svg viewBox="0 0 100 100" className="tut-icon">
              <rect x="4" y="4" width="92" height="92" fill="#132122" rx="4" />
              <EvidenceSvg kind="champagne" x={0} y={0} />
              <circle cx="78" cy="22" r="13" fill="#C8323F" stroke="#EFE4CE" strokeWidth="2.5" />
              <text
                x="78"
                y="22"
                textAnchor="middle"
                dominantBaseline="central"
                fill="#EFE4CE"
                fontSize="15"
                fontWeight="800"
              >
                !
              </text>
            </svg>
            <div>
              <b>Улика на полу (!)</b>
              <span>Нажми на предмет, чтобы осмотреть детали — они помогут доказать мотив в Вердикте.</span>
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
