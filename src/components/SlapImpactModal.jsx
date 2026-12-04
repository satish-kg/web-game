import { useEffect, useState } from 'react';
import { getBruiseStage } from '../utils/bruiseState';

const SLAP_HAND_PATH =
  'M28 52 L14 26 C11 20 19 15 23 22 L34 42 L32 14 C32 7 41 7 42 14 L46 40 L52 12 C53 5 62 7 61 14 L58 41 L69 18 C72 12 80 16 77 22 L66 47 L84 36 C90 32 95 40 89 45 L67 64 C60 72 48 76 37 72 C29 69 25 60 28 52 Z';

export function SlapImpactModal({
  outcome,
  victim,
  slapCount,
  bruiseLevel = 0,
  onClose,
}) {
  const [failedSrcs, setFailedSrcs] = useState({});

  useEffect(() => {
    if (!outcome || !victim) return;
    const handleKey = (e) => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    const activeSrc = !failedSrcs[victim.slapFaceUrl]
    ? victim.slapFaceUrl
    : !failedSrcs[victim.normalFaceUrl]
    ? victim.normalFaceUrl
    : null;

  return () => window.removeEventListener('keydown', handleKey);
  }, [outcome, victim, onClose]);

  if (!outcome || !victim) return null;

  const isDespised = outcome.stance === 'despised';
  const slapStyle = outcome.slapStyle || 'right';
  const bruise = getBruiseStage(bruiseLevel);

  const burstWord =
    slapStyle === 'flying'
      ? 'POW!'
      : slapStyle === 'left'
      ? 'SLAP!'
      : slapStyle === 'double'
      ? 'WHAP!'
      : 'SMACK!';

  const activeSrc = !failedSrcs[victim.slapFaceUrl]
    ? victim.slapFaceUrl
    : !failedSrcs[victim.normalFaceUrl]
    ? victim.normalFaceUrl
    : null;

  return (
    <div
      className="slap-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="slap-modal-title"
    >
      <div
        className={`slap-modal-card stance-${outcome.stance} bruise-${bruise.key} mood-slapped slap-style-${slapStyle}`}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        <div className="slap-modal-top">
          <span className="outcome-pill">
            Round #{outcome.round} • 🎲 {outcome.diceRoll}
          </span>
          <span className={`stance-pill ${outcome.stance}`}>
            {isDespised ? '💢 Despised' : '♥ Admired'}
          </span>
        </div>

        <div className="slap-modal-banner">
          <span className="slap-style-chip">{outcome.slapLabel}</span>
          <span className="slap-drama-chip">{outcome.dramaTag}</span>
          {outcome.audioTier === 'consecutive' && (
            <span className="slap-drama-chip">🔁 Consecutive Clip</span>
          )}
          {outcome.audioTier === 'black' && (
            <span className="slap-drama-chip">🖤 Blackout Clip</span>
          )}
        </div>

        <div className="slap-modal-stage">
          <div className={`slap-fx-layer fx-${slapStyle}`} aria-hidden="true">
            <svg className="comic-burst primary-burst" viewBox="0 0 120 120">
              <polygon
                points="60,4 73,32 104,18 89,48 118,60 89,73 104,102 73,88 60,116 47,88 16,102 31,73 2,60 31,48 16,18 47,32"
                fill="#fde047"
                stroke="#18181b"
                strokeWidth="4"
              />
            </svg>
            <span className="slap-word primary-word">{burstWord}</span>

            {slapStyle === 'flying' && (
              <svg className="flying-speed-lines" viewBox="0 0 120 60">
                <line x1="8" y1="8" x2="48" y2="28" />
                <line x1="22" y1="4" x2="62" y2="24" />
                <line x1="2" y1="22" x2="36" y2="38" />
              </svg>
            )}

            {(slapStyle === 'left' || slapStyle === 'double') && (
              <svg className="slap-hand slap-hand-left" viewBox="0 0 110 90">
                <g stroke="#18181b" strokeWidth="3.5" strokeLinejoin="round">
                  <path d={SLAP_HAND_PATH} fill="#fca5a5" />
                </g>
              </svg>
            )}

            {(slapStyle === 'right' ||
              slapStyle === 'flying' ||
              slapStyle === 'double') && (
              <svg
                className={`slap-hand ${
                  slapStyle === 'flying'
                    ? 'slap-hand-flying'
                    : 'slap-hand-right'
                }`}
                viewBox="0 0 110 90"
              >
                <g stroke="#18181b" strokeWidth="3.5" strokeLinejoin="round">
                  <path d={SLAP_HAND_PATH} fill="#fca5a5" />
                </g>
              </svg>
            )}

            {slapStyle === 'double' && (
              <>
                <svg
                  className="comic-burst secondary-burst"
                  viewBox="0 0 120 120"
                >
                  <polygon
                    points="60,4 73,32 104,18 89,48 118,60 89,73 104,102 73,88 60,116 47,88 16,102 31,73 2,60 31,48 16,18 47,32"
                    fill="#fb923c"
                    stroke="#18181b"
                    strokeWidth="4"
                  />
                </svg>
                <span className="slap-word secondary-word">BAM!</span>
              </>
            )}
          </div>

          <div className="stick-head-wrapper modal-head-wrapper">
            <div className="stick-head modal-head">
              {activeSrc ? (
                <img
                  src={activeSrc}
                  alt={victim.name}
                  className="face-photo"
                  onError={() =>
                    setFailedSrcs((prev) => ({ ...prev, [activeSrc]: true }))
                  }
                  draggable={false}
                />
              ) : (
                <span className="face-fallback">
                  {victim.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)}
                </span>
              )}
              <div className="bruise-color-layer" aria-hidden="true" />
              <div className="bruise-tint-layer" aria-hidden="true" />
              {(slapStyle === 'right' ||
                slapStyle === 'flying' ||
                slapStyle === 'double') && (
                <div className="cheek-mark cheek-mark-right" aria-hidden="true" />
              )}
              {(slapStyle === 'left' || slapStyle === 'double') && (
                <div className="cheek-mark cheek-mark-left" aria-hidden="true" />
              )}
            </div>
            <span className="dizzy-stars" aria-hidden="true">
              💫
            </span>
          </div>

          <svg
            className="modal-stick-shoulders"
            viewBox="0 0 140 52"
            aria-hidden="true"
          >
            <line x1="70" y1="0" x2="70" y2="48" className="stick-stroke" />
            <path d="M70 16 Q40 4 16 32" className="stick-stroke" />
            <path d="M70 16 Q100 4 124 30" className="stick-stroke" />
            <circle cx="15" cy="34" r="5" className="stick-hand" />
            <circle cx="125" cy="32" r="5" className="stick-hand" />
          </svg>
        </div>

        <h2 id="slap-modal-title" className="slap-modal-name">
          {victim.name} GOT SLAPPED!
        </h2>

        <div className="slap-modal-badges">
          <span className={`score-delta ${isDespised ? 'good' : 'bad'}`}>
            {isDespised ? '+100 Sweet Justice!' : '-50 Friendly Fire!'}
          </span>
          <span className={`slap-counter bruise-badge-${bruise.key}`}>
            {slapCount} {slapCount === 1 ? 'slap' : 'slaps'} · {bruise.label}
          </span>
        </div>

        <p className="slap-modal-quip">“{outcome.quip}”</p>

        <button type="button" className="btn-modal-close" onClick={onClose}>
          Continue →
        </button>
      </div>
    </div>
  );
}
