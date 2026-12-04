import { useState } from 'react';
import { getBruiseStage } from '../utils/bruiseState';

const SLAP_HAND_PATH =
  'M28 52 L14 26 C11 20 19 15 23 22 L34 42 L32 14 C32 7 41 7 42 14 L46 40 L52 12 C53 5 62 7 61 14 L58 41 L69 18 C72 12 80 16 77 22 L66 47 L84 36 C90 32 95 40 89 45 L67 64 C60 72 48 76 37 72 C29 69 25 60 28 52 Z';

export function StickManCeleb({
  celeb,
  slotNumber,
  slapCount,
  bruiseLevel = 0,
  justHealed = false,
  mood, // 'idle' | 'nervous' | 'slapped' | 'cheering'
  slapStyle = 'right', // 'left' | 'right' | 'flying' | 'double'
  slapLabel,
  lastQuip,
  dramaTag,
}) {
  const [failedSrcs, setFailedSrcs] = useState({});
  const isAdmired = celeb.stance === 'admired';
  const isSlapped = mood === 'slapped';
  const isNervous = mood === 'nervous';
  const isCheering = mood === 'cheering';
  const bruise = getBruiseStage(bruiseLevel);

  const primarySrc = isSlapped ? celeb.slapFaceUrl : celeb.normalFaceUrl;
  const activeSrc = !failedSrcs[primarySrc]
    ? primarySrc
    : !failedSrcs[celeb.normalFaceUrl]
    ? celeb.normalFaceUrl
    : null;

  const activeSlapClass = isSlapped ? `slap-style-${slapStyle}` : '';
  const burstWord =
    slapStyle === 'flying'
      ? 'POW!'
      : slapStyle === 'left'
      ? 'SLAP!'
      : slapStyle === 'double'
      ? 'WHAP!'
      : 'SMACK!';

  return (
    <div
      className={`stick-card stance-${celeb.stance} mood-${mood} bruise-${bruise.key} ${activeSlapClass}`}
      data-bruise={bruise.key}
      aria-label={`${celeb.name} (${celeb.stance})`}
    >
      <div className="stick-card-top">
        <span className="slot-pill">#{slotNumber}</span>
        <span className={`stance-pill ${celeb.stance}`}>
          {isAdmired ? '♥ Admired' : '💢 Despised'}
        </span>
      </div>

      {isSlapped && lastQuip && (
        <div className="slap-quip-bubble" role="status">
          <span className="drama-tag">
            {slapLabel ? `${slapLabel} · ${dramaTag}` : dramaTag}
          </span>
          <p>“{lastQuip}”</p>
        </div>
      )}

      <div className="stick-stage-figure">
        {/* Slapping hand(s) & comic burst overlay */}
        {isSlapped && (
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

            {(slapStyle === 'right' || slapStyle === 'flying' || slapStyle === 'double') && (
              <svg
                className={`slap-hand ${
                  slapStyle === 'flying' ? 'slap-hand-flying' : 'slap-hand-right'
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
                <svg className="comic-burst secondary-burst" viewBox="0 0 120 120">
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
        )}

        {/* Real face circular head mounted on top of the stick-man */}
        <div className="stick-head-wrapper">
          <div className="stick-head">
            {activeSrc ? (
              <img
                src={activeSrc}
                alt={celeb.name}
                className="face-photo"
                onError={() =>
                  setFailedSrcs((prev) => ({ ...prev, [activeSrc]: true }))
                }
                draggable={false}
              />
            ) : (
              <span className="face-fallback">
                {celeb.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </span>
            )}
            <div className="bruise-color-layer" aria-hidden="true" />
            <div className="bruise-tint-layer" aria-hidden="true" />
            {isSlapped && (slapStyle === 'right' || slapStyle === 'flying' || slapStyle === 'double') && (
              <div className="cheek-mark cheek-mark-right" aria-hidden="true" />
            )}
            {isSlapped && (slapStyle === 'left' || slapStyle === 'double') && (
              <div className="cheek-mark cheek-mark-left" aria-hidden="true" />
            )}
          </div>
          {isNervous && (
            <span className="sweat-drop" aria-hidden="true">
              💧
            </span>
          )}
          {isSlapped && (
            <span className="dizzy-stars" aria-hidden="true">
              💫
            </span>
          )}
        </div>

        {/* Stick-man body SVG */}
        <svg
          className="stick-body-svg"
          viewBox="0 0 140 120"
          aria-hidden="true"
        >
          {/* Neck */}
          <line x1="70" y1="2" x2="70" y2="20" className="stick-stroke" />
          {/* Torso */}
          <line x1="70" y1="20" x2="70" y2="74" className="stick-stroke" />

          {/* Arms pose based on mood */}
          {isSlapped ? (
            <>
              <path d="M70 30 Q42 18 22 40" className="stick-stroke" />
              <path d="M70 30 Q98 16 118 36" className="stick-stroke" />
              <circle cx="20" cy="42" r="4.5" className="stick-hand" />
              <circle cx="120" cy="38" r="4.5" className="stick-hand" />
            </>
          ) : isCheering ? (
            <>
              <path d="M70 30 Q48 20 30 6" className="stick-stroke" />
              <path d="M70 30 Q92 20 110 6" className="stick-stroke" />
              <circle cx="29" cy="5" r="4.5" className="stick-hand" />
              <circle cx="111" cy="5" r="4.5" className="stick-hand" />
            </>
          ) : isNervous ? (
            <>
              <path d="M70 30 Q46 42 52 54" className="stick-stroke" />
              <path d="M70 30 Q94 42 88 54" className="stick-stroke" />
              <circle cx="52" cy="54" r="4" className="stick-hand" />
              <circle cx="88" cy="54" r="4" className="stick-hand" />
            </>
          ) : (
            <>
              <path d="M70 30 Q48 44 36 62" className="stick-stroke" />
              <path d="M70 30 Q92 44 104 62" className="stick-stroke" />
              <circle cx="35" cy="63" r="4" className="stick-hand" />
              <circle cx="105" cy="63" r="4" className="stick-hand" />
            </>
          )}

          {/* Legs */}
          {isSlapped ? (
            <>
              <path d="M70 74 Q52 94 38 112" className="stick-stroke" />
              <path d="M70 74 Q92 92 106 110" className="stick-stroke" />
            </>
          ) : (
            <>
              <line x1="70" y1="74" x2="46" y2="112" className="stick-stroke" />
              <line x1="70" y1="74" x2="94" y2="112" className="stick-stroke" />
            </>
          )}
          {/* Feet */}
          <line x1="34" y1="112" x2="48" y2="112" className="stick-stroke" />
          <line x1="92" y1="112" x2="106" y2="112" className="stick-stroke" />
        </svg>
      </div>

      <div className="stick-card-footer">
        <h3 className="celeb-name">{celeb.name}</h3>
        <span className={`slap-counter bruise-badge-${bruise.key}`}>
          {slapCount === 0
            ? 'Unscathed'
            : `${slapCount} ${slapCount === 1 ? 'slap' : 'slaps'} · ${bruise.label}`}
        </span>
        {justHealed && (
          <span className="healed-pill" role="status">
            🩹 Color improved!
          </span>
        )}
      </div>
    </div>
  );
}
