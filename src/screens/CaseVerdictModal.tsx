import { playSound } from '../core/audio';
import type { PlatformBridge } from '../platform/bridge';
import type { CaseDef, CaseSuspect } from '../systems/grid/types';
import { splitSymmetricalRows, type VerdictEvaluation } from '../systems/verdict/verdict';
import type { SuspectView } from '../view/FloorplanView';
import { EvidenceSvg } from '../view/EvidenceSvg';
import { renderNarrativeClue } from './clueText';

interface AccusationModalProps {
  caseDef: CaseDef;
  livingSuspects: CaseSuspect[];
  placedTokens: Record<string, string>;
  verdictStep: 'killer' | 'motive';
  selectedAccused: string | null;
  selectedMotiveId: string | null;
  motiveError: string | null;
  onSelectAccused: (id: string) => void;
  onSelectMotive: (id: string) => void;
  onBackToKiller: () => void;
  onProceedFromKiller: () => void;
  onSubmitFinal: () => void;
  onClose: () => void;
}

export function CaseAccusationModal({
  caseDef,
  livingSuspects,
  placedTokens,
  verdictStep,
  selectedAccused,
  selectedMotiveId,
  motiveError,
  onSelectAccused,
  onSelectMotive,
  onBackToKiller,
  onProceedFromKiller,
  onSubmitFinal,
  onClose,
}: AccusationModalProps) {
  const accused = livingSuspects.find((s) => s.id === selectedAccused);
  const position = Object.entries(placedTokens).find(([, id]) => id === selectedAccused);
  const [r, c] = position ? position[0].split(',').map(Number) : [];
  const room = caseDef.floorplan.rooms[caseDef.floorplan.roomGrid[r]?.[c]];
  const proof = caseDef.motiveQuestion?.options.find((o) => o.id === selectedMotiveId)?.proof;
  const formulaClue =
    caseDef.evidenceNotes?.find((n) => n.followUp.suspectId === accused?.id) ??
    caseDef.evidenceNotes?.[0];
  return (
    <div className="stamp-overlay" onClick={onClose}>
      <div className="accusation-card" onClick={(e) => e.stopPropagation()}>
        {verdictStep === 'killer' ? (
          <>
            <div className="briefing-kicker">
              {caseDef.motiveQuestion ? 'ВЕРДИКТ · ШАГ 1 ИЗ 2' : 'ВЕРДИКТ ДЕТЕКТИВА'}
            </div>
            <h2 className="briefing-title">Кто убийца?</h2>
            <p className="accusation-sub">
              Кто из них остался наедине с жертвой в одной комнате?
            </p>
            <div className="accusation-rows">
              {splitSymmetricalRows(livingSuspects).map((row, rowIdx) => (
                <div key={rowIdx} className="accusation-row">
                  {row.map((s) => {
                    const picked = selectedAccused === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className={`accuse-tile ${picked ? 'picked' : ''}`}
                        style={picked ? { borderColor: s.ringColor } : undefined}
                        onClick={() => {
                          onSelectAccused(s.id);
                          playSound('select');
                        }}
                      >
                        <div className="accuse-img-wrap" style={{ background: s.accent }}>
                          <img src={s.portrait} alt={s.name} className="card-portrait" />
                          <span
                            className="card-initial-badge"
                            style={{ background: s.ringColor }}
                          >
                            {s.initial}
                          </span>
                        </div>
                        <span className="accuse-name">{s.name}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="accusation-actions">
              <button type="button" className="mini-btn" onClick={onClose}>
                ← К плану
              </button>
              <button
                type="button"
                className="briefing-start-btn accuse-submit"
                disabled={!selectedAccused}
                onClick={onProceedFromKiller}
              >
                {caseDef.motiveQuestion ? 'К доказательствам →' : 'ОБВИНИТЬ'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="briefing-kicker">ВЕРДИКТ · ШАГ 2 ИЗ 2</div>
            {accused && room && (
              <div className="verdict-formula" aria-live="polite">
                <div><img src={accused.portrait} alt="" />{accused.name}</div>
                <span>+</span>
                <div><strong>{String.fromCharCode(65 + c)}{r + 1}</strong>{room.name}</div>
                <span>+</span>
                <div>
                  <strong className={proof && formulaClue ? 'verdict-proof-orb' : undefined}>
                    {proof && formulaClue ? (
                      <svg aria-hidden="true" viewBox="0 0 100 100" width="32" height="32">
                        <EvidenceSvg kind={formulaClue.kind} x={0} y={0} ring={false} />
                      </svg>
                    ) : (
                      proof ? '◆' : '?'
                    )}
                  </strong>
                  {proof ?? 'Улика'}
                </div>
              </div>
            )}
            <p className="accusation-sub">{caseDef.motiveQuestion?.prompt}</p>
            {caseDef.evidenceNotes && caseDef.evidenceNotes.length > 0 && (
              <details className="verdict-clues-reminder">
                <summary className="reminder-kicker">Осмотренные улики · {caseDef.evidenceNotes.length}</summary>
                {caseDef.evidenceNotes.map((note) => {
                  const k = `${note.r},${note.c}`;
                  return (
                    <div key={k} className="reminder-line">
                      <svg aria-hidden="true" viewBox="0 0 100 100" width="36" height="36">
                        <EvidenceSvg kind={note.kind} x={0} y={0} ring={false} />
                      </svg>
                      <span><b>{note.title}</b> {renderNarrativeClue(note.inspectionNote, true)}</span>
                    </div>
                  );
                })}
              </details>
            )}
            <div className="motive-options">
              {caseDef.motiveQuestion?.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selectedMotiveId === opt.id}
                  className={`motive-opt-btn ${selectedMotiveId === opt.id ? 'picked' : ''}`}
                  onClick={() => {
                    onSelectMotive(opt.id);
                    playSound('select');
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {motiveError && <div className="motive-error-box">{motiveError}</div>}
            <div className="accusation-actions">
              <button type="button" className="mini-btn" onClick={onBackToKiller}>
                ← Назад
              </button>
              <button
                type="button"
                className="briefing-start-btn accuse-submit"
                disabled={!selectedMotiveId}
                onClick={onSubmitFinal}
              >
                ВЫНЕСТИ ВЕРДИКТ
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface VerdictOutcomeModalProps {
  verdictEval: VerdictEvaluation;
  mode: 'campaign' | 'daily' | 'ordinary';
  suspectsById: Record<string, SuspectView>;
  unlockedClueNote: string | null;
  moves: number;
  hintsUsed: number;
  wrongVerdicts: number;
  dailyShareText: string | null;
  shareCopied: boolean;
  hasNextCampaignCase: boolean;
  ordinaryNextLabel?: string;
  platform: PlatformBridge;
  onShareCopied: () => void;
  onRetryKiller: () => void;
  onNextCase?: () => void;
  onPlayAnotherOrdinary?: () => void;
  onOpenBoard?: () => void;
  onCloseOutcome: () => void;
  onExitToMenu: () => void;
}

export function CaseVerdictOutcomeModal({
  verdictEval,
  mode,
  suspectsById,
  unlockedClueNote,
  moves,
  hintsUsed,
  wrongVerdicts,
  dailyShareText,
  shareCopied,
  hasNextCampaignCase,
  ordinaryNextLabel,
  platform,
  onShareCopied,
  onRetryKiller,
  onNextCase,
  onPlayAnotherOrdinary,
  onOpenBoard,
  onCloseOutcome,
  onExitToMenu,
}: VerdictOutcomeModalProps) {
  return (
    <div className="stamp-overlay" onClick={onCloseOutcome}>
      <div className="stamp-box" onClick={(e) => e.stopPropagation()}>
        <div className={`stamp-ring ${verdictEval.ok ? 'win slam' : 'retry'}`}>
          {verdictEval.ok ? 'ДЕЛО ЗАКРЫТО' : 'ОШИБКА ВЕРДИКТА'}
        </div>

        {verdictEval.ok && verdictEval.killerId && (
          <>
            <div className="stars-row" aria-label={`Оценка: ${verdictEval.stars} из 3 звёзд`}>
              {[1, 2, 3].map((n) => (
                <span key={n} className={`star ${n <= verdictEval.stars ? 'lit' : ''}`}>
                  ★
                </span>
              ))}
            </div>
            <div className="killer-banner">
              <img
                src={suspectsById[verdictEval.killerId].portrait}
                alt={verdictEval.killerName ?? ''}
                className="killer-avatar"
              />
              <div>
                <div className="killer-reveal">{verdictEval.killerName}</div>
                <div className="killer-room">Комната: {verdictEval.killerRoomName}</div>
              </div>
            </div>
            {verdictEval.confession && (
              <blockquote className="killer-confession">{verdictEval.confession}</blockquote>
            )}
            {unlockedClueNote && (
              <div className="unlock-reward-pill">
                <b>На доске улик</b> {unlockedClueNote}
              </div>
            )}
            <div className="verdict-stats">
              Ходов: <b>{moves}</b> · Луп: <b>{hintsUsed}</b> · Ошибок: <b>{wrongVerdicts}</b>
            </div>
          </>
        )}

        {!verdictEval.ok && <p className="stamp-sub">{verdictEval.message}</p>}

        <div className="stamp-btns wrap">
          {verdictEval.reason === 'wrong_killer' && (
            <button type="button" className="mini-tab active" onClick={onRetryKiller}>
              Выбрать другого подозреваемого
            </button>
          )}

          {verdictEval.ok && (
            <>
              {dailyShareText && (
                <button
                  type="button"
                  className="briefing-start-btn"
                  onClick={async () => {
                    await platform.shareText(dailyShareText);
                    onShareCopied();
                    playSound('clue_ping');
                  }}
                >
                  {shareCopied ? 'Результат скопирован ✓' : 'Поделиться без спойлеров'}
                </button>
              )}

              {mode === 'ordinary' && onPlayAnotherOrdinary && (
                <button
                  type="button"
                  className="briefing-start-btn"
                  onClick={() => {
                    playSound('select');
                    onPlayAnotherOrdinary();
                  }}
                >
                  {ordinaryNextLabel ?? 'Следующее дело →'}
                </button>
              )}

              {hasNextCampaignCase && onNextCase && (
                <button
                  type="button"
                  className="briefing-start-btn"
                  onClick={() => {
                    playSound('select');
                    onNextCase();
                  }}
                >
                  Следующее дело →
                </button>
              )}

              {!hasNextCampaignCase && mode === 'campaign' && onOpenBoard && (
                <button
                  type="button"
                  className="briefing-start-btn"
                  onClick={() => {
                    playSound('clue_ping');
                    onOpenBoard();
                  }}
                >
                  На Доску улик →
                </button>
              )}
            </>
          )}

          <button
            type="button"
            className="mini-btn"
            onClick={() => (verdictEval.ok ? onExitToMenu() : onCloseOutcome())}
          >
            {verdictEval.ok ? 'В меню' : 'Исправить план'}
          </button>
        </div>
      </div>
    </div>
  );
}
