/**
 * Secret Random Slap Algorithm
 *
 * The player rolls a 6-sided dice for suspense, while this hidden weighted
 * algorithm secretly chooses who gets slapped based on alignment, recent slap
 * history, karma streaks, and a dice-seeded chaos twist.
 */

export function pickSecretSlapVictim({ lineup, diceRoll, history, slapCounts }) {
  if (!lineup || lineup.length === 0) {
    throw new Error('Lineup cannot be empty');
  }

  const lastVictimId = history.length > 0 ? history[0].victimId : null;
  const secondLastVictimId = history.length > 1 ? history[1].victimId : null;

  // Check if recent rounds favored admired celebs (so karma pushes back)
  const recentAdmiredHits = history
    .slice(0, 2)
    .filter((entry) => entry.stance === 'admired').length;

  const avgSlaps =
    lineup.reduce((sum, c) => sum + (slapCounts[c.id] || 0), 0) / lineup.length;

  // Secret dice-based chaos trigger: rolling a 1 or 6 slightly shakes up odds
  const chaosTwist = diceRoll === 1 || diceRoll === 6;

  const weights = lineup.map((celeb, index) => {
    const isDespised = celeb.stance === 'despised';
    const hits = slapCounts[celeb.id] || 0;

    // Base secret preference: despised celebs draw more slaps,
    // unless a chaos twist flips the vibe!
    let w = isDespised ? (chaosTwist ? 1.2 : 1.75) : chaosTwist ? 1.15 : 0.85;

    // Karma correction if player suffered two admired slaps in a row
    if (recentAdmiredHits >= 2) {
      w *= isDespised ? 1.9 : 0.45;
    }

    // Anti-repeat damping so the same stick-man isn't endlessly bullied
    if (celeb.id === lastVictimId) {
      w *= 0.32;
    } else if (celeb.id === secondLastVictimId) {
      w *= 0.68;
    }

    // Tension boost for celebs who haven't been slapped as much yet
    if (hits < avgSlaps) {
      w *= 1.35;
    }

    // Subtle non-obvious resonance with dice roll (slot index shifted secretly)
    const secretSlot = (diceRoll * 7 + history.length * 3) % lineup.length;
    if (index === secretSlot) {
      w *= 1.3;
    }

    return Math.max(0.1, w);
  });

  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  let roll = Math.random() * totalWeight;
  let chosen = lineup[lineup.length - 1];

  for (let i = 0; i < lineup.length; i++) {
    roll -= weights[i];
    if (roll <= 0) {
      chosen = lineup[i];
      break;
    }
  }

  let dramaTag = 'DIRECT HIT';
  if (chosen.stance === 'despised') {
    if (recentAdmiredHits >= 2) {
      dramaTag = 'SWEET KARMA';
    } else if ((slapCounts[chosen.id] || 0) >= 2) {
      dramaTag = 'PUBLIC ENEMY #1';
    } else {
      dramaTag = 'BULLSEYE SLAP';
    }
  } else {
    if (chaosTwist) {
      dramaTag = 'DICE BETRAYAL!';
    } else {
      dramaTag = 'FRIENDLY FIRE!';
    }
  }

  const lastStyle = history.length > 0 ? history[0].slapStyle : null;
  const styleCandidates = [
    { key: 'left', label: 'Left Slap', weight: 1.0 },
    { key: 'right', label: 'Right Slap', weight: 1.0 },
    {
      key: 'flying',
      label: 'Flying Slap',
      weight: dramaTag === 'SWEET KARMA' || dramaTag === 'DICE BETRAYAL!' ? 1.05 : 0.7,
    },
    {
      key: 'double',
      label: 'Double Slap',
      weight: dramaTag === 'PUBLIC ENEMY #1' || dramaTag === 'SWEET KARMA' ? 0.95 : 0.55,
    },
  ].map((s) => ({
    ...s,
    weight: s.key === lastStyle ? s.weight * 0.4 : s.weight,
  }));

  const styleTotal = styleCandidates.reduce((acc, s) => acc + s.weight, 0);
  let styleRoll = Math.random() * styleTotal;
  let pickedStyle = styleCandidates[0];
  for (const candidate of styleCandidates) {
    styleRoll -= candidate.weight;
    if (styleRoll <= 0) {
      pickedStyle = candidate;
      break;
    }
  }

  return {
    victimId: chosen.id,
    dramaTag,
    slapStyle: pickedStyle.key,
    slapLabel: pickedStyle.label,
  };
}
