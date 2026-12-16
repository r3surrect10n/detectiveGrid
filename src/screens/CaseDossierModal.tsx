import { playSound, soundEngine } from '../core/audio';
import type { CaseDef, FloorEvidenceNote } from '../systems/grid/types';
import { EvidenceSvg } from '../view/EvidenceSvg';
import { renderNarrativeClue } from './clueText';

interface CaseDossierModalProps {
  caseDef: CaseDef;
  mode: 'campaign' | 'daily' | 'ordinary';
  dossierTab: 'story' | 'clues' | 'evidence';
  inspectedEvidence: Record<string, boolean>;
  testimony: Record<string, string>;
  inspectedEvidenceCount: number;
  checkedClues: Record<string, boolean>;
  placedCount: number;
  shouldHighlightClues: boolean;
  moves: number;
  onChangeTab: (tab: 'story' | 'clues' | 'evidence') => void;
  onToggleCheckedClue: (suspectId: string) => void;
  onInspectSuspect: (suspectId: string) => void;
  onOpenEvidenceNote: (note: FloorEvidenceNote) => void;
  onClose: () => void;
}

export function CaseDossierModal({
  caseDef,
  mode,
  dossierTab,
  inspectedEvidence,
  testimony,
  inspectedEvidenceCount,
  checkedClues,
  placedCount,
  shouldHighlightClues,
  moves,
  onChangeTab,
  onToggleCheckedClue,
  onInspectSuspect,
  onOpenEvidenceNote,
  onClose,
}: CaseDossierModalProps) {
  const totalEvidenceNotes = caseDef.evidenceNotes?.length ?? 0;
  const totalSuspects = caseDef.suspects.length;

  const kickerLabel =
    mode === 'daily'
      ? 'ДЕЛО ДНЯ · ЕДИНЫЙ СИД'
      : mode === 'ordinary'
        ? 'ОБЫЧНОЕ ДЕЛО · БЫТОВАЯ ЗАГАДКА'
        : 'МАТЕРИАЛЫ ДЕЛА · ГРАНД-ОТЕЛЬ «МИРАЖ»';

  return (
    <div className="stamp-overlay" onClick={onClose}>
      <div className="briefing-card" onClick={(e) => e.stopPropagation()}>
        <div className="briefing-kicker">{kickerLabel}</div>
        <h2 className="briefing-title">{caseDef.title}</h2>

        <div className={`dossier-tabs ${totalEvidenceNotes > 0 ? 'three' : ''}`}>
          <button
            type="button"
            className={`dossier-tab ${dossierTab === 'story' ? 'active' : ''}`}
            onClick={() => onChangeTab('story')}
          >
            Сюжет
          </button>
          {totalEvidenceNotes > 0 && (
            <button
              type="button"
              className={`dossier-tab ${dossierTab === 'evidence' ? 'active' : ''}`}
              onClick={() => onChangeTab('evidence')}
            >
              Улики ({inspectedEvidenceCount}/{totalEvidenceNotes})
            </button>
          )}
          <button
            type="button"
            className={`dossier-tab ${dossierTab === 'clues' ? 'active' : ''}`}
            onClick={() => onChangeTab('clues')}
          >
            Показания ({placedCount}/{totalSuspects})
          </button>
        </div>

        {dossierTab === 'story' && <p className="briefing-body">{caseDef.intro}</p>}

        {dossierTab === 'evidence' && (
          <div className="dossier-clues-list">
            {inspectedEvidenceCount < totalEvidenceNotes && (
              <div className="investigation-tip">
                До вердикта осмотри все предметы на плане. Они откроют новые показания.
                Если предмет трудно найти, нажми «Лупа».
              </div>
            )}
            {(caseDef.evidenceNotes ?? []).map((note) => {
              const key = `${note.r},${note.c}`;
              const seen = Boolean(inspectedEvidence[key]);
              return (
                <button
                  key={key}
                  type="button"
                  className={`forensic-dossier-item ${seen ? 'seen' : ''}`}
                  onClick={() => {
                    if (!seen) {
                      onClose();
                      playSound('select');
                      return;
                    }
                    onOpenEvidenceNote(note);
                    playSound('clue_ping');
                  }}
                >
                  {seen ? (
                    <svg viewBox="0 0 100 100" width="42" height="42">
                      <EvidenceSvg kind={note.kind} x={0} y={0} ring={false} />
                    </svg>
                  ) : (
                    <span
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: '50%',
                        border: '1.5px dashed rgba(201,164,98,0.55)',
                        display: 'grid',
                        placeItems: 'center',
                        color: '#e2c382',
                        fontWeight: 800,
                        fontSize: 16,
                        flexShrink: 0,
                      }}
                    >
                      ?
                    </span>
                  )}
                  <div className="forensic-dossier-text">
                    <b>{seen ? note.title : 'Ненайденная улика'}</b>
                    <span>
                      {seen
                        ? renderNarrativeClue(note.inspectionNote)
                        : 'Вернуться на план и найти предмет'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {dossierTab === 'clues' && (
          <div className="dossier-clues-list">
            {caseDef.suspects.map((s) => {
              const done = Boolean(checkedClues[s.id]);
              return (
                <div key={s.id} className={`clue-item ${done ? 'done' : ''}`}>
                  <button
                    type="button"
                    className="clue-check-btn"
                    onClick={() => onToggleCheckedClue(s.id)}
                  >
                    {done ? '✓' : ''}
                  </button>
                  <div
                    className="clue-item-body"
                    onClick={() => onInspectSuspect(s.id)}
                  >
                    <b style={{ color: s.ringColor }}>
                      [{s.initial}] {s.name}
                      {s.isVictim ? ' (ЖЕРТВА)' : ''}:
                    </b>{' '}
                    {renderNarrativeClue(testimony[s.id], shouldHighlightClues)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          className="briefing-start-btn"
          onClick={() => {
            soundEngine.startAmbience();
            onClose();
            playSound('select');
          }}
        >
          {moves > 0 || dossierTab !== 'story' || inspectedEvidenceCount > 0 ? 'Вернуться к плану' : 'Начать расследование →'}
        </button>
      </div>
    </div>
  );
}
