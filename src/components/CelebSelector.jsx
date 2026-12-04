import { useMemo, useState } from 'react';
import {
  CELEBS,
  REQUIRED_ADMIRED,
  REQUIRED_DESPISED,
} from '../data/celebs';

export function CelebSelector({
  admiredIds,
  despisedIds,
  onToggleStance,
  onRandomize,
  onClear,
  onStartGame,
}) {
  const [query, setQuery] = useState('');

  const filteredCelebs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CELEBS;
    return CELEBS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q)
    );
  }, [query]);

  const admiredFull = admiredIds.length >= REQUIRED_ADMIRED;
  const despisedFull = despisedIds.length >= REQUIRED_DESPISED;
  const isReady = admiredFull && despisedFull;

  const admiredList = admiredIds
    .map((id) => CELEBS.find((c) => c.id === id))
    .filter(Boolean);
  const despisedList = despisedIds
    .map((id) => CELEBS.find((c) => c.id === id))
    .filter(Boolean);

  return (
    <section className="selector-screen">
      <div className="roster-summary-bar">
        <div className="roster-group admired">
          <div className="roster-label">
            <span>♥ Admired ({admiredIds.length}/{REQUIRED_ADMIRED})</span>
          </div>
          <div className="roster-slots">
            {Array.from({ length: REQUIRED_ADMIRED }).map((_, idx) => {
              const c = admiredList[idx];
              return (
                <div key={idx} className={`mini-slot ${c ? 'filled' : 'empty'}`}>
                  {c ? (
                    <button
                      type="button"
                      className="mini-slot-btn"
                      title={`Remove ${c.name}`}
                      onClick={() => onToggleStance(c.id, 'admired')}
                    >
                      <img src={c.normalFaceUrl} alt={c.name} />
                      <span>{c.name.split(' ')[0]}</span>
                      <em aria-hidden="true">×</em>
                    </button>
                  ) : (
                    <span>Pick #{idx + 1}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="roster-group despised">
          <div className="roster-label">
            <span>💢 Despised ({despisedIds.length}/{REQUIRED_DESPISED})</span>
          </div>
          <div className="roster-slots">
            {Array.from({ length: REQUIRED_DESPISED }).map((_, idx) => {
              const c = despisedList[idx];
              return (
                <div key={idx} className={`mini-slot ${c ? 'filled' : 'empty'}`}>
                  {c ? (
                    <button
                      type="button"
                      className="mini-slot-btn"
                      title={`Remove ${c.name}`}
                      onClick={() => onToggleStance(c.id, 'despised')}
                    >
                      <img src={c.normalFaceUrl} alt={c.name} />
                      <span>{c.name.split(' ')[0]}</span>
                      <em aria-hidden="true">×</em>
                    </button>
                  ) : (
                    <span>Pick #{idx + 1}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="roster-actions">
          <button
            type="button"
            className="btn-start"
            disabled={!isReady}
            onClick={onStartGame}
          >
            {isReady ? 'Start Slapping! →' : `Pick ${REQUIRED_ADMIRED + REQUIRED_DESPISED - admiredIds.length - despisedIds.length} more`}
          </button>
        </div>
      </div>

      <div className="selector-toolbar">
        <input
          type="search"
          className="celeb-search"
          placeholder="Filter the 20 celebrities..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filter celebrities"
        />
        <div className="toolbar-buttons">
          <button type="button" className="btn-secondary" onClick={onRandomize}>
            🎲 Auto-Pick 3 + 3
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={onClear}
            disabled={admiredIds.length === 0 && despisedIds.length === 0}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="celeb-grid">
        {filteredCelebs.map((celeb) => {
          const isAdmired = admiredIds.includes(celeb.id);
          const isDespised = despisedIds.includes(celeb.id);
          const cardState = isAdmired
            ? 'picked-admired'
            : isDespised
            ? 'picked-despised'
            : '';

          return (
            <article key={celeb.id} className={`celeb-pick-card ${cardState}`}>
              <div className="celeb-pick-avatar">
                <img src={celeb.normalFaceUrl} alt={celeb.name} loading="lazy" />
                <svg className="mini-shoulders" viewBox="0 0 80 28" aria-hidden="true">
                  <line x1="40" y1="0" x2="40" y2="12" />
                  <path d="M16 26 Q40 6 64 26" />
                </svg>
              </div>
              <div className="celeb-pick-info">
                <h3>{celeb.name}</h3>
                <p>{celeb.tagline}</p>
              </div>
              <div className="celeb-pick-actions">
                <button
                  type="button"
                  className={`pick-btn admire ${isAdmired ? 'active' : ''}`}
                  disabled={!isAdmired && admiredFull}
                  onClick={() => onToggleStance(celeb.id, 'admired')}
                >
                  {isAdmired ? '♥ Admired' : '♥ Admire'}
                </button>
                <button
                  type="button"
                  className={`pick-btn despise ${isDespised ? 'active' : ''}`}
                  disabled={!isDespised && despisedFull}
                  onClick={() => onToggleStance(celeb.id, 'despised')}
                >
                  {isDespised ? '💢 Despised' : '💢 Despise'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
