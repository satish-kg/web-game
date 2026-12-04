let audioCtx = null;
let noiseBufferCache = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx, durationSec = 1.5) {
  if (noiseBufferCache && noiseBufferCache.sampleRate === ctx.sampleRate) {
    return noiseBufferCache;
  }
  const length = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBufferCache = buffer;
  return buffer;
}

export function playDiceTick(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(280 + Math.random() * 140, now);
  osc.frequency.exponentialRampToValueAtTime(110, now + 0.045);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

/**
 * Classic cartoon punch / slap impact at an explicit AudioContext timestamp.
 */
function triggerCartoonPunch(ctx, startTime, pitchMul = 1) {
  // 1. Crisp slap crack (bandpass-filtered noise)
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1750 * pitchMul, startTime);
  filter.Q.setValueAtTime(1.1, startTime);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, startTime);
  noiseGain.gain.linearRampToValueAtTime(0.6, startTime + 0.006);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.13);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(startTime);
  noise.stop(startTime + 0.14);

  // 2. Heavy cartoon body thud (rapid downward sine sweep)
  const thump = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thump.type = 'sine';
  thump.frequency.setValueAtTime(240 * pitchMul, startTime);
  thump.frequency.exponentialRampToValueAtTime(42, startTime + 0.14);

  thumpGain.gain.setValueAtTime(0.55, startTime);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.15);

  thump.connect(thumpGain);
  thumpGain.connect(ctx.destination);
  thump.start(startTime);
  thump.stop(startTime + 0.16);

  // 3. Comical rubbery "boing" overtone
  const boing = ctx.createOscillator();
  const boingGain = ctx.createGain();
  boing.type = 'triangle';
  boing.frequency.setValueAtTime(340 * pitchMul, startTime + 0.02);
  boing.frequency.exponentialRampToValueAtTime(590 * pitchMul, startTime + 0.09);
  boing.frequency.exponentialRampToValueAtTime(260 * pitchMul, startTime + 0.18);

  boingGain.gain.setValueAtTime(0.14, startTime + 0.02);
  boingGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.19);

  boing.connect(boingGain);
  boingGain.connect(ctx.destination);
  boing.start(startTime + 0.02);
  boing.stop(startTime + 0.2);
}

/**
 * Plays slap sound matched to animation style:
 * 'left' | 'right' | 'flying' | 'double'
 */
export function playSlapSound(style = 'right', enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (style === 'flying') {
    // Cartoon diving whistle ("wheeee-POW!")
    const whistle = ctx.createOscillator();
    const wGain = ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(980, now);
    whistle.frequency.exponentialRampToValueAtTime(320, now + 0.17);

    wGain.gain.setValueAtTime(0.12, now);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    whistle.connect(wGain);
    wGain.connect(ctx.destination);
    whistle.start(now);
    whistle.stop(now + 0.18);

    triggerCartoonPunch(ctx, now + 0.14, 0.9);
  } else if (style === 'double') {
    // Two rapid cartoon punches ("whap-WHAP!")
    triggerCartoonPunch(ctx, now, 1.08);
    triggerCartoonPunch(ctx, now + 0.2, 0.92);
  } else {
    triggerCartoonPunch(ctx, now, style === 'left' ? 1.06 : 0.98);
  }
}

/**
 * Synthesized crowd applause (staggered crisp claps + warm cheering swell).
 */
export function playApplause(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const base = ctx.currentTime + 0.18;
  const noiseBuf = getNoiseBuffer(ctx);

  // Crowd roar / room bed
  const bed = ctx.createBufferSource();
  bed.buffer = noiseBuf;
  const bedFilter = ctx.createBiquadFilter();
  bedFilter.type = 'bandpass';
  bedFilter.frequency.setValueAtTime(1150, base);
  bedFilter.Q.setValueAtTime(0.55, base);

  const bedGain = ctx.createGain();
  bedGain.gain.setValueAtTime(0.001, base);
  bedGain.gain.linearRampToValueAtTime(0.12, base + 0.16);
  bedGain.gain.setValueAtTime(0.11, base + 0.7);
  bedGain.gain.exponentialRampToValueAtTime(0.001, base + 1.25);

  bed.connect(bedFilter);
  bedFilter.connect(bedGain);
  bedGain.connect(ctx.destination);
  bed.start(base);
  bed.stop(base + 1.28);

  // Individual randomized claps overlapping in rapid bursts
  const clapCount = 26;
  for (let i = 0; i < clapCount; i++) {
    const t = base + (i / clapCount) * 0.95 + (Math.random() * 0.04);
    const clap = ctx.createBufferSource();
    clap.buffer = noiseBuf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1300 + Math.random() * 1400, t);
    bp.Q.setValueAtTime(1.8, t);

    const g = ctx.createGain();
    const peak = (0.09 + Math.random() * 0.07) * (1 - (i / clapCount) * 0.4);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);

    clap.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    clap.start(t, Math.random() * 0.3, 0.08);
  }
}

/**
 * Synthesized sitcom crowd laughter ("ha-ha-ha-ha-haa!").
 */
export function playCrowdLaughter(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const base = ctx.currentTime + 0.18;
  const noiseBuf = getNoiseBuffer(ctx);
  const syllables = 6;

  // Multiple mock voices laughing together
  const voices = [
    { pitch: 230, offset: 0 },
    { pitch: 310, offset: 0.03 },
    { pitch: 185, offset: 0.05 },
  ];

  voices.forEach((voice) => {
    for (let s = 0; s < syllables; s++) {
      const t = base + voice.offset + s * 0.145;
      const dur = s === syllables - 1 ? 0.24 : 0.11;

      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      const startFreq = voice.pitch * (1.08 - s * 0.045);
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 0.82, t + dur);

      const formant = ctx.createBiquadFilter();
      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(880 + (voice.pitch - 180) * 1.4, t);
      formant.Q.setValueAtTime(2.6, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(formant);
      formant.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    }
  });

  // Airy breathy chuckle layer
  for (let s = 0; s < syllables; s++) {
    const t = base + s * 0.145;
    const breath = ctx.createBufferSource();
    breath.buffer = noiseBuf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, t);
    bp.Q.setValueAtTime(2.0, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.065, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

    breath.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    breath.start(t, Math.random() * 0.2, 0.12);
  }
}

export function playOutcomeTone(stance, enabled = true) {
  if (stance === 'despised') {
    playApplause(enabled);
  } else {
    playCrowdLaughter(enabled);
  }
}
