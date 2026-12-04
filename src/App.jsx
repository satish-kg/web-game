import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CELEBS,
  REQUIRED_ADMIRED,
  REQUIRED_DESPISED,
} from './data/celebs';
import { CelebSelector } from './components/CelebSelector';
import { StickManCeleb } from './components/StickManCeleb';
import { DiceRoller } from './components/DiceRoller';
import { SlapImpactModal } from './components/SlapImpactModal';
import { pickSecretSlapVictim } from './utils/secretSlapAlgo';
import { BRUISE_STAGES, computeNextBruiseState } from './utils/bruiseState';
import {
  playCelebAudioClip,
  playDiceTick,
  playSlapSound,
  selectCelebAudioCandidates,
  stopCelebAudioClip,
} from './utils/soundFx';
import './App.css';

export function App() {
  const [phase, setPhase] = useState('select'); // 'select' | 'arena'
  const [admiredIds, setAdmiredIds] = useState([]);
  const [despisedIds, setDespisedIds] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Arena state
  const [diceValue, setDiceValue] = useState(6);
  const [isRolling, setIsRolling] = useState(false);
  const [slappedId, setSlappedId] = useState(null);
  const [showSlapModal, setShowSlapModal] = useState(false);
  const [lastOutcome, setLastOutcome] = useState(null);
  const [slapCounts, setSlapCounts] = useState({});
  const [bruiseLevels, setBruiseLevels] = useState({});
  const [slapsSinceHit, setSlapsSinceHit] = useState({});
  const [healedIds, setHealedIds] = useState([]);
  const [history, setHistory] = useState([]);

  const rollIntervalRef = useRef(null);
  const rollTimeoutRef = useRef(null);
  const slapResetTimeoutRef = useRef(null);

  const clearTimers = () => {
    if (rollIntervalRef.current) {
      clearInterval(rollIntervalRef.current);
      rollIntervalRef.current = null;
    }
    if (rollTimeoutRef.current) {
      clearTimeout(rollTimeoutRef.current);
      rollTimeoutRef.current = null;
    }
    if (slapResetTimeoutRef.current) {
      clearTimeout(slapResetTimeoutRef.current);
      slapResetTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      stopCelebAudioClip();
    };
  }, []);

  const lineup = useMemo(() => {
    const admired = admiredIds
      .map((id) => CELEBS.find((c) => c.id === id))
      .filter(Boolean)
      .map((c) => ({ ...c, stance: 'admired' }));

    const despised = despisedIds
      .map((id) => CELEBS.find((c) => c.id === id))
      .filter(Boolean)
      .map((c) => ({ ...c, stance: 'despised' }));

    return [...admired, ...despised];
  }, [admiredIds, despisedIds]);

  const handleToggleStance = (celebId, targetStance) => {
    if (targetStance === 'admired') {
      if (admiredIds.includes(celebId)) {
        setAdmiredIds((prev) => prev.filter((id) => id !== celebId));
        return;
      }
      if (admiredIds.length >= REQUIRED_ADMIRED) return;
      setDespisedIds((prev) => prev.filter((id) => id !== celebId));
      setAdmiredIds((prev) => [...prev, celebId]);
    } else {
      if (despisedIds.includes(celebId)) {
        setDespisedIds((prev) => prev.filter((id) => id !== celebId));
        return;
      }
      if (despisedIds.length >= REQUIRED_DESPISED) return;
      setAdmiredIds((prev) => prev.filter((id) => id !== celebId));
      setDespisedIds((prev) => [...prev, celebId]);
    }
  };

  const handleRandomize = () => {
    const pool = [...CELEBS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    setAdmiredIds(pool.slice(0, REQUIRED_ADMIRED).map((c) => c.id));
    setDespisedIds(
      pool
        .slice(REQUIRED_ADMIRED, REQUIRED_ADMIRED + REQUIRED_DESPISED)
        .map((c) => c.id)
    );
  };

  const handleClear = () => {
    setAdmiredIds([]);
    setDespisedIds([]);
  };

  const resetArenaStats = () => {
    clearTimers();
    stopCelebAudioClip();
    setIsRolling(false);
    setSlappedId(null);
    setShowSlapModal(false);
    setLastOutcome(null);
    setSlapCounts({});
    setBruiseLevels({});
    setSlapsSinceHit({});
    setHealedIds([]);
    setHistory([]);
    setDiceValue(6);
  };

  const handleStartGame = () => {
    resetArenaStats();
    setPhase('arena');
  };

  const handleBackToSelect = () => {
    clearTimers();
    stopCelebAudioClip();
    setIsRolling(false);
    setSlappedId(null);
    setShowSlapModal(false);
    setPhase('select');
  };

  const handleCloseSlapModal = () => {
    if (slapResetTimeoutRef.current) {
      clearTimeout(slapResetTimeoutRef.current);
      slapResetTimeoutRef.current = null;
    }
    stopCelebAudioClip();
    setShowSlapModal(false);
    setSlappedId(null);
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      if (prev) stopCelebAudioClip();
      return !prev;
    });
  };

  const handleRollDice = () => {
    if (isRolling || lineup.length !== 6) return;

    clearTimers();
    setSlappedId(null);
    setShowSlapModal(false);
    setIsRolling(true);

    let ticks = 0;
    rollIntervalRef.current = setInterval(() => {
      ticks += 1;
      setDiceValue(Math.floor(Math.random() * 6) + 1);
      playDiceTick(soundEnabled);
    }, 85);

    rollTimeoutRef.current = setTimeout(() => {
      if (rollIntervalRef.current) {
        clearInterval(rollIntervalRef.current);
        rollIntervalRef.current = null;
      }

      const finalDice = Math.floor(Math.random() * 6) + 1;
      setDiceValue(finalDice);

      const { victimId, dramaTag, slapStyle, slapLabel } = pickSecretSlapVictim({
        lineup,
        diceRoll: finalDice,
        history,
        slapCounts,
      });

      const victim = lineup.find((c) => c.id === victimId);
      const quip =
        victim.slapQuips[Math.floor(Math.random() * victim.slapQuips.length)];

      const wasAlreadyBlack =
        (bruiseLevels[victimId] || 0) >= BRUISE_STAGES.length - 1;
      const isConsecutiveHit =
        history.length > 0 && history[0].victimId === victimId;
      const { tier: audioTier, urls: audioCandidates } =
        selectCelebAudioCandidates({
          celeb: victim,
          wasAlreadyBlack,
          isConsecutiveHit,
        });

      const {
        nextSlapCounts,
        nextBruiseLevels,
        nextSlapsSinceHit,
        healedIds: recoveredIds,
        healedNames,
      } = computeNextBruiseState({
        lineup,
        victimId,
        slapCounts,
        bruiseLevels,
        slapsSinceHit,
      });

      setIsRolling(false);
      setSlappedId(victimId);
      setShowSlapModal(true);
      setSlapCounts(nextSlapCounts);
      setBruiseLevels(nextBruiseLevels);
      setSlapsSinceHit(nextSlapsSinceHit);
      setHealedIds(recoveredIds);

      const outcome = {
        round: history.length + 1,
        diceRoll: finalDice,
        victimId,
        victimName: victim.name,
        stance: victim.stance,
        dramaTag,
        slapStyle,
        slapLabel,
        audioTier,
        quip,
        healedNames,
      };
      setLastOutcome(outcome);
      setHistory((prev) => [outcome, ...prev].slice(0, 12));

      playSlapSound(slapStyle, soundEnabled);
      playCelebAudioClip(
        audioCandidates,
        soundEnabled,
        slapStyle === 'double' ? 370 : 200
      );

      slapResetTimeoutRef.current = setTimeout(() => {
        setShowSlapModal(false);
        setSlappedId(null);
      }, 2600);
    }, 950);
  };

  const despisedHits = history.filter((h) => h.stance === 'despised').length;
  const admiredHits = history.filter((h) => h.stance === 'admired').length;
  const score = despisedHits * 100 - admiredHits * 50;

  return (
    <div className={`app-shell phase-${phase}`}>
      <header className="app-header">
        <div className="brand">
          <span className="brand-badge">👋 SLAP ROULETTE</span>
          <h1>Stick-Man Celeb Slapdown</h1>
          <p className="subtitle">
            {phase === 'select'
              ? 'Draft 6 celebs from 20 choices: 3 you admire and 3 you despise.'
              : 'Roll the dice — our secret algorithm decides who gets slapped!'}
          </p>
        </div>

        <div className="header-controls">
          <button
            type="button"
            className="btn-sound"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? '🔊 Sound On' : '🔇 Muted'}
          </button>
          {phase === 'arena' && (
            <button
              type="button"
              className="btn-secondary"
              onClick={handleBackToSelect}
            >
              ← Change 6 Celebs
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        {phase === 'select' ? (
          <CelebSelector
            admiredIds={admiredIds}
            despisedIds={despisedIds}
            onToggleStance={handleToggleStance}
            onRandomize={handleRandomize}
            onClear={handleClear}
            onStartGame={handleStartGame}
          />
        ) : (
          <section className="arena-screen">
            <div className="arena-hud">
              <div className="scoreboard">
                <div className="stat-chip">
                  <span className="stat-label">Rounds</span>
                  <strong>{history.length}</strong>
                </div>
                <div className="stat-chip good">
                  <span className="stat-label">Despised Slapped</span>
                  <strong>{despisedHits}</strong>
                </div>
                <div className="stat-chip bad">
                  <span className="stat-label">Admired Oopsies</span>
                  <strong>{admiredHits}</strong>
                </div>
                <div className="stat-chip score">
                  <span className="stat-label">Karma Score</span>
                  <strong>{score >= 0 ? `+${score}` : score}</strong>
                </div>
              </div>

              <DiceRoller
                value={diceValue}
                isRolling={isRolling}
                onRoll={handleRollDice}
                disabled={lineup.length !== 6}
              />
            </div>

            {lastOutcome && (
              <div
                className={`outcome-banner ${lastOutcome.stance}`}
                role="status"
                aria-live="polite"
              >
                <span className="outcome-pill">
                  Round #{lastOutcome.round} • Dice: {lastOutcome.diceRoll}
                </span>
                <strong>
                  {lastOutcome.slapLabel} — {lastOutcome.dramaTag}
                </strong>
                <span>
                  {lastOutcome.victimName} got slapped!{' '}
                  {lastOutcome.stance === 'despised'
                    ? '(+100 Sweet Justice!)'
                    : '(-50 Ouch, wrong celeb!)'}
                  {lastOutcome.healedNames?.length > 0 &&
                    ` · 🩹 ${lastOutcome.healedNames.join(', ')} healed!`}
                </span>
              </div>
            )}

            <div className="stage-floor">
              <div className="stick-lineup">
                {lineup.map((celeb, idx) => {
                  let mood = 'idle';
                  if (isRolling) {
                    mood = 'nervous';
                  } else if (slappedId === celeb.id) {
                    mood = 'slapped';
                  } else if (slappedId && slappedId !== celeb.id) {
                    mood = 'cheering';
                  }

                  return (
                    <StickManCeleb
                      key={celeb.id}
                      celeb={celeb}
                      slotNumber={idx + 1}
                      slapCount={slapCounts[celeb.id] || 0}
                      bruiseLevel={bruiseLevels[celeb.id] || 0}
                      justHealed={healedIds.includes(celeb.id)}
                      mood={mood}
                      slapStyle={
                        lastOutcome?.victimId === celeb.id
                          ? lastOutcome.slapStyle
                          : 'right'
                      }
                      slapLabel={
                        lastOutcome?.victimId === celeb.id
                          ? lastOutcome.slapLabel
                          : null
                      }
                      lastQuip={
                        lastOutcome?.victimId === celeb.id
                          ? lastOutcome.quip
                          : null
                      }
                      dramaTag={
                        lastOutcome?.victimId === celeb.id
                          ? lastOutcome.dramaTag
                          : null
                      }
                    />
                  );
                })}
              </div>
            </div>

            <div className="arena-footer">
              <div className="mobile-arena-actions">
                <button
                  type="button"
                  className="btn-sound"
                  onClick={handleToggleSound}
                  aria-pressed={soundEnabled}
                >
                  {soundEnabled ? '🔊 Sound On' : '🔇 Muted'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleBackToSelect}
                >
                  ← Change 6 Celebs
                </button>
              </div>
              <div className="slap-log">
                <div className="slap-log-header">
                  <h2>Recent Slap Log</h2>
                  {history.length > 0 && (
                    <button
                      type="button"
                      className="btn-ghost small"
                      onClick={resetArenaStats}
                    >
                      Reset Round Counter
                    </button>
                  )}
                </div>
                {history.length === 0 ? (
                  <p className="log-empty">
                    No slaps yet! Hit <strong>Roll Dice &amp; SLAP!</strong> to launch round 1.
                  </p>
                ) : (
                  <ul className="log-list">
                    {history.slice(0, 5).map((entry) => (
                      <li key={entry.round} className={`log-item ${entry.stance}`}>
                        <span className="log-round">R{entry.round}</span>
                        <span className="log-dice">🎲 {entry.diceRoll}</span>
                        <span className="log-msg">
                          <strong>{entry.victimName}</strong> ({entry.stance}) —{' '}
                          <em>
                            {entry.slapLabel} · {entry.dramaTag}
                          </em>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      {showSlapModal && lastOutcome && (
        <SlapImpactModal
          outcome={lastOutcome}
          victim={lineup.find((c) => c.id === lastOutcome.victimId)}
          slapCount={slapCounts[lastOutcome.victimId] || 1}
          bruiseLevel={bruiseLevels[lastOutcome.victimId] || 0}
          onClose={handleCloseSlapModal}
        />
      )}
    </div>
  );
}

export default App;
