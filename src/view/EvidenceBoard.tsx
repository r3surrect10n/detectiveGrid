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
  if (icon === 'punched_ticket') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <path d="M6,14 H42 V21 A3,3 0 0 0 42,27 V34 H6 V27 A3,3 0 0 0 6,21 Z" fill="#E2C382" stroke="#5E4332" strokeWidth="2" />
        <circle cx="16" cy="24" r="3" fill="#132122" />
        <line x1="23" y1="20" x2="36" y2="20" stroke="#5E4332" strokeWidth="2" />
        <line x1="23" y1="27" x2="34" y2="27" stroke="#C8323F" strokeWidth="2" />
      </svg>
    );
  }
  if (icon === 'sleep_vial') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <rect x="19" y="8" width="10" height="6" rx="1" fill="#C9A462" stroke="#1B2022" strokeWidth="1.8" />
        <path d="M16,16 H32 L34,36 A4,4 0 0 1 30,40 H18 A4,4 0 0 1 14,36 Z" fill="#1F534C" stroke="#E2C382" strokeWidth="2" />
        <rect x="17" y="25" width="14" height="8" fill="#EFE4CE" />
        <line x1="20" y1="29" x2="28" y2="29" stroke="#C8323F" strokeWidth="2" />
      </svg>
    );
  }
  if (icon === 'stopped_watch') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <rect x="21" y="6" width="6" height="5" fill="#C9A462" />
        <circle cx="24" cy="26" r="14" fill="#EFE4CE" stroke="#C9A462" strokeWidth="3" />
        <line x1="24" y1="26" x2="24" y2="16" stroke="#1B2022" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="24" y1="26" x2="31" y2="22" stroke="#C8323F" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (icon === 'opera_poster') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <rect x="9" y="7" width="30" height="34" fill="#5A2431" stroke="#E2C382" strokeWidth="2" />
        <path d="M15,17 Q24,11 33,17 L31,28 Q24,33 17,28 Z" fill="#EFE4CE" />
        <circle cx="21" cy="21" r="1.8" fill="#1B2022" />
        <circle cx="27" cy="21" r="1.8" fill="#1B2022" />
        <path d="M20,26 Q24,23 28,26" fill="none" stroke="#C8323F" strokeWidth="1.8" />
      </svg>
    );
  }
  if (icon === 'opera_mask') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <path d="M6,20 Q15,12 24,18 Q33,12 42,20 Q40,34 30,36 Q26,31 24,27 Q22,31 18,36 Q8,34 6,20 Z" fill="#EFE4CE" stroke="#E2C382" strokeWidth="2" />
        <ellipse cx="16" cy="24" rx="4.5" ry="2.6" fill="#1B2022" />
        <ellipse cx="32" cy="24" rx="4.5" ry="2.6" fill="#1B2022" />
      </svg>
    );
  }
  if (icon === 'torn_score') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <path d="M8,8 H40 V36 L30,40 L20,35 L8,40 Z" fill="#EFE4CE" stroke="#5E4332" strokeWidth="2" />
        <line x1="13" y1="16" x2="35" y2="16" stroke="#5E4332" strokeWidth="1.4" />
        <line x1="13" y1="22" x2="35" y2="22" stroke="#5E4332" strokeWidth="1.4" />
        <line x1="13" y1="28" x2="35" y2="28" stroke="#5E4332" strokeWidth="1.4" />
        <circle cx="22" cy="25" r="3" fill="#C8323F" />
        <line x1="25" y1="25" x2="25" y2="13" stroke="#C8323F" strokeWidth="2" />
      </svg>
    );
  }
  if (icon === 'stage_contract') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <rect x="10" y="7" width="28" height="34" fill="#EFE4CE" stroke="#C9A462" strokeWidth="2" />
        <line x1="15" y1="15" x2="33" y2="15" stroke="#1B2022" strokeWidth="2" />
        <line x1="15" y1="22" x2="33" y2="22" stroke="#5E4332" strokeWidth="1.6" />
        <path d="M15,31 Q22,27 29,32" fill="none" stroke="#C8323F" strokeWidth="2" />
      </svg>
    );
  }
  if (icon === 'villa_invite') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <rect x="6" y="12" width="36" height="24" rx="2" fill="#17324A" stroke="#E2C382" strokeWidth="2" />
        <polyline points="6,13 24,26 42,13" fill="none" stroke="#E2C382" strokeWidth="1.8" />
        <circle cx="24" cy="26" r="4.5" fill="#C8323F" />
      </svg>
    );
  }
  if (icon === 'broken_compass') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <circle cx="24" cy="25" r="15" fill="#C9A462" stroke="#1B2022" strokeWidth="2" />
        <circle cx="24" cy="25" r="11" fill="#EFE4CE" />
        <polygon points="24,15 27,25 24,35 21,25" fill="#C8323F" />
      </svg>
    );
  }
  if (icon === 'vineyard_claim') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <rect x="9" y="8" width="30" height="32" fill="#EFE4CE" stroke="#5E4332" strokeWidth="2" />
        <path d="M14,18 L34,30 M34,18 L14,30" stroke="#C8323F" strokeWidth="2.5" />
      </svg>
    );
  }
  if (icon === 'judge_book') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <rect x="10" y="7" width="28" height="34" rx="2" fill="#214663" stroke="#E2C382" strokeWidth="2" />
        <line x1="16" y1="7" x2="16" y2="41" stroke="#E2C382" strokeWidth="1.6" />
        <rect x="20" y="15" width="12" height="8" fill="#EFE4CE" />
      </svg>
    );
  }
  if (icon === 'consortium_ring') {
    return (
      <svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true">
        <circle cx="24" cy="27" r="12" fill="none" stroke="#E2C382" strokeWidth="4" />
        <polygon points="24,9 32,16 24,23 16,16" fill="#C8323F" stroke="#EFE4CE" strokeWidth="1.5" />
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
  const solvedCount = spec.links.filter((link) => foundLinks.has(link.id)).length;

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
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#0B1314"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth="5"
                  opacity="0.55"
                />
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#C8323F"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth="3"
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
              className={`ev-pin-card ${node.y < 50 ? 'pin-bottom' : ''} ${unlocked ? 'unlocked' : 'locked'} ${
                isSelected ? 'selected' : ''
              }`}
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                transformOrigin: node.y < 50 ? '50% 100%' : '50% 0',
                transform: `translate(-50%, ${node.y < 50 ? '-100%' : '0'}) rotate(${node.tiltDeg}deg)`,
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

      <div className={`ev-feedback-box ${feedback.kind}`} role="status">{feedback.text}</div>
    </section>
  );
}
