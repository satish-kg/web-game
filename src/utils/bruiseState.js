export const BRUISE_STAGES = [
  { key: 'none', label: 'Unscathed' },
  { key: 'pink', label: 'Pink' },
  { key: 'red', label: 'Red' },
  { key: 'deep-red', label: 'Deep Red' },
  { key: 'deep-maroon', label: 'Deep Maroon' },
  { key: 'blue', label: 'Blue' },
  { key: 'black', label: 'Blackened' },
];

export const SLAPS_BEFORE_COLOR_CHANGE = 3;
export const SLAPS_FOR_RECOVERY = 6;

export function getBruiseStage(bruiseLevel = 0) {
  const clamped = Math.max(0, Math.min(bruiseLevel, BRUISE_STAGES.length - 1));
  return BRUISE_STAGES[clamped];
}

/**
 * Computes updated slap counts, bruise levels, and recovery counters after a slap.
 * - Face color starts changing once a celeb reaches 3 slaps (Pink -> Red -> Deep Red -> Deep Maroon -> Blue -> Blackened).
 * - If a bruised celeb is not slapped for 6 consecutive global slaps, their face color improves by 1 stage.
 */
export function computeNextBruiseState({
  lineup,
  victimId,
  slapCounts,
  bruiseLevels,
  slapsSinceHit,
}) {
  const nextSlapCounts = { ...slapCounts };
  const nextBruiseLevels = { ...bruiseLevels };
  const nextSlapsSinceHit = { ...slapsSinceHit };
  const healedNames = [];
  const healedIds = [];

  for (const celeb of lineup) {
    const id = celeb.id;

    if (id === victimId) {
      const updatedCount = (nextSlapCounts[id] || 0) + 1;
      nextSlapCounts[id] = updatedCount;
      nextSlapsSinceHit[id] = 0;

      if (updatedCount >= SLAPS_BEFORE_COLOR_CHANGE) {
        const prevBruise = nextBruiseLevels[id] || 0;
        nextBruiseLevels[id] = Math.min(BRUISE_STAGES.length - 1, prevBruise + 1);
      } else {
        nextBruiseLevels[id] = 0;
      }
    } else {
      const currentBruise = nextBruiseLevels[id] || 0;
      if (currentBruise > 0) {
        const missed = (nextSlapsSinceHit[id] || 0) + 1;
        if (missed >= SLAPS_FOR_RECOVERY) {
          nextBruiseLevels[id] = Math.max(0, currentBruise - 1);
          nextSlapsSinceHit[id] = 0;
          healedIds.push(id);
          healedNames.push(celeb.name);
        } else {
          nextSlapsSinceHit[id] = missed;
        }
      } else {
        nextSlapsSinceHit[id] = 0;
      }
    }
  }

  return {
    nextSlapCounts,
    nextBruiseLevels,
    nextSlapsSinceHit,
    healedIds,
    healedNames,
  };
}
