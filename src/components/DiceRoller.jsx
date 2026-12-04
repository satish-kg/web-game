const PIP_LAYOUTS = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

export function DiceRoller({ value, isRolling, onRoll, disabled }) {
  const pips = PIP_LAYOUTS[value] || PIP_LAYOUTS[1];

  return (
    <div className="dice-panel">
      <div className={`dice-box ${isRolling ? 'rolling' : ''}`} aria-live="polite">
        <svg viewBox="0 0 100 100" className="dice-svg" aria-label={`Dice showing ${value}`}>
          <rect
            x="6"
            y="6"
            width="88"
            height="88"
            rx="18"
            fill="#ffffff"
            stroke="#18181b"
            strokeWidth="6"
          />
          {pips.map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r="8.5"
              fill={value === 1 ? '#ef4444' : '#18181b'}
            />
          ))}
        </svg>
      </div>

      <div className="dice-controls">
        <button
          type="button"
          className="btn-roll"
          onClick={onRoll}
          disabled={disabled || isRolling}
        >
          {isRolling ? 'Rolling Fate...' : '🎲 Roll Dice & SLAP!'}
        </button>
        <p className="dice-hint">
          Roll 1–6 — our <strong>secret algorithm</strong> decides who actually gets slapped!
        </p>
      </div>
    </div>
  );
}
