import { useState } from 'react';
import { playSound } from '../core/audio';
import {
  tryConnectClues,
  type EvidenceBoardSpec,
  type EvidenceNode,
} from '../systems/story/evidenceBoard';

interface EvidenceBoardProps {
  spec: EvidenceBoardSpec;
  unlockedIds: ReadonlySet<string>;
  foundLinks: ReadonlySet<string>;
  onLinkFound: (linkId: string) => void;
}

function EvidenceCardIcon({ icon }: { icon: EvidenceNode['icon'] }) {
  if (icon === 'baton_card') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <rect x="6" y="10" width="36" height="28" rx="2" fill="#132122" stroke="#C9A462" strokeWidth="2" />
        <line x1="14" y1="30" x2="34" y2="18" stroke="#E2C382" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="34" cy="30" r="5" fill="#C8323F" />
      </svg>
    );
  }
  if (icon === 'blueprint_corner') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <path d="M8,8 H40 V32 L30,40 H8 Z" fill="#1F4E46" stroke="#C9A462" strokeWidth="2" />
        <path d="M14,15 H34 M14,23 H34 M24,15 V33" stroke="#EFE4CE" strokeWidth="1.4" opacity="0.85" />
      </svg>
    );
  }
  if (icon === 'patent_letter') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <rect x="9" y="7" width="30" height="34" fill="#EFE4CE" stroke="#5E4332" strokeWidth="2" />
        <line x1="15" y1="15" x2="33" y2="15" stroke="#1B2022" strokeWidth="2" />
        <line x1="15" y1="22" x2="33" y2="22" stroke="#5E4332" strokeWidth="1.6" />
        <line x1="15" y1="28" x2="27" y2="28" stroke="#5E4332" strokeWidth="1.6" />
        <circle cx="31" cy="33" r="4.5" fill="#C8323F" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
      <path d="M6,14 H42 V21 A3,3 0 0 0 42,27 V34 H6 V27 A3,3 0 0 0 6,21 Z" fill="#C9A462" stroke="#5E4332" strokeWidth="2" />
      <line x1="17" y1="15" x2="17" y2="33" stroke="#5E4332" strokeWidth="1.5" strokeDasharray="3 2" />
      <rect x="22" y="21" width="14" height="6" fill="#132122" />
    </svg>
  );
}

export function EvidenceBoard({
  spec,
  unlockedIds,
  foundLinks,
  onLinkFound,
}: EvidenceBoardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'match' | 'miss'; text: string }>({
    kind: 'info',
    text: 'Нажми на две открытые улики подряд, чтобы соединить их алой нитью.',
  });

  const nodesById = Object.fromEntries(spec.nodes.map((n) => [n.id, n]));
  const totalLinks = spec.links.length;
  const solvedCount = foundLinks.size;

  const handleNodeTap = (node: EvidenceNode) => {
    if (!unlockedIds.has(node.id)) {
      playSound('clear');
      setFeedback({
        kind: 'miss',
        text: `Улика закрыта — раскрой «${node.unlockLabel}», чтобы приколоть её на доску.`,
      });
      return;
    }

    if (!selectedId) {
      setSelectedId(node.id);
      playSound('select');
      setFeedback({
        kind: 'info',
        text: `Выбрана «${node.title}» — выбери вторую улику для связи.`,
      });
      return;
    }

    if (selectedId === node.id) {
      setSelectedId(null);
      playSound('clear');
      setFeedback({ kind: 'info', text: 'Выбор снят. Нажми на любую улику.' });
      return;
    }

    const res = tryConnectClues(spec, unlockedIds, foundLinks, selectedId, node.id);
    setSelectedId(null);

    if (res.matched && res.link) {
      if (!res.alreadyLinked) {
        onLinkFound(res.link.id);
        playSound('verdict');
      } else {
        playSound('clue_ping');
      }
      setFeedback({ kind: 'match', text: `${res.link.insightTitle} — ${res.message}` });
    } else {
      playSound('mark_x');
      setFeedback({ kind: 'miss', text: res.message });
    }
  };

  return (
    <section className="ev-board-shell">
      <div className="ev-board-header">
        <div>
          <div className="ev-board-kicker">АРХИВ БЛЭКВЕЛЛА</div>
          <h2 className="ev-board-title">{spec.chapterTitle}</h2>
        </div>
        <div className="ev-board-progress">
          Нити: <b>{solvedCount}/{totalLinks}</b>
        </div>
      </div>

      <div className="ev-canvas">
        {/* Taut crimson threads SVG overlay */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="ev-threads-svg" aria-hidden="true">
          {spec.links.map((link) => {
            if (!foundLinks.has(link.id)) return null;
            const a = nodesById[link.from];
            const b = nodesById[link.to];
            if (!a || !b) return null;
            return (
              <g key={link.id}>
                <line
                  x1={a.x}
                  y1={a.y - 12}
                  x2={b.x}
                  y2={b.y - 12}
                  stroke="#0B1314"
                  strokeWidth="1.6"
                  opacity="0.55"
                />
                <line
                  x1={a.x}
                  y1={a.y - 12}
                  x2={b.x}
                  y2={b.y - 12}
                  stroke="#C8323F"
                  strokeWidth="1.15"
                  strokeLinecap="round"
                  className="crimson-thread"
                />
              </g>
            );
          })}
        </svg>

        {spec.nodes.map((node) => {
          const unlocked = unlockedIds.has(node.id);
          const isSelected = selectedId === node.id;
          return (
            <button
              key={node.id}
              type="button"
              className={`ev-pin-card ${unlocked ? 'unlocked' : 'locked'} ${
                isSelected ? 'selected' : ''
              }`}
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: `translate(-50%, -50%) rotate(${node.tiltDeg}deg)`,
              }}
              onClick={() => handleNodeTap(node)}
            >
              <span className={`ev-pin-head ${isSelected ? 'lit' : ''}`} aria-hidden="true" />
              {unlocked ? (
                <>
                  <EvidenceCardIcon icon={node.icon} />
                  <span className="ev-card-title">{node.title}</span>
                  <span className="ev-card-cap">{node.caption}</span>
                </>
              ) : (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                    stroke="#C9A462"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="5" y="11" width="14" height="10" rx="1.5" fill="rgba(201,164,98,0.16)" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                  <span className="ev-card-title">{node.unlockLabel}</span>
                  <span className="ev-card-cap">Раскрой дело, чтобы открыть улику</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className={`ev-feedback-box ${feedback.kind}`}>{feedback.text}</div>

      {solvedCount === totalLinks && (
        <div className="ev-breakthrough">
          <div className="ev-breakthrough-tag">ПРОРЫВ ГЛАВЫ 1</div>
          <p>
            Все нити сходятся к инициалам <b>М.В.</b> — архитектору «Миража». Следующий акт в{' '}
            <b>Главе 2: «Ночной экспресс»</b>!
          </p>
        </div>
      )}
    </section>
  );
}
