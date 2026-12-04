let audioCtx = null;
let noiseBufferCache = null;
let activeClip = null;
let pendingClipTimer = null;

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

function getNoiseBuffer(ctx, durationSec = 0.5) {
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

function triggerCleanSlap(ctx, startTime, pitchMul = 1) {
  // Crisp palm-slap snap
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1700 * pitchMul, startTime);
  filter.Q.setValueAtTime(1.0, startTime);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, startTime);
  noiseGain.gain.linearRampToValueAtTime(0.62, startTime + 0.005);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.13);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(startTime);
  noise.stop(startTime + 0.14);

  // Solid impact thump
  const thump = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thump.type = 'sine';
  thump.frequency.setValueAtTime(210 * pitchMul, startTime);
  thump.frequency.exponentialRampToValueAtTime(48, startTime + 0.11);

  thumpGain.gain.setValueAtTime(0.45, startTime);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.12);

  thump.connect(thumpGain);
  thumpGain.connect(ctx.destination);
  thump.start(startTime);
  thump.stop(startTime + 0.13);
}

/**
 * Plays the pure slap sound (two slaps for 'double', single crisp slap otherwise).
 */
export function playSlapSound(style = 'right', enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  if (style === 'double') {
    triggerCleanSlap(ctx, now, 1.06);
    triggerCleanSlap(ctx, now + 0.19, 0.94);
  } else {
    triggerCleanSlap(ctx, now, style === 'left' ? 1.04 : 0.98);
  }
}

export function stopCelebAudioClip() {
  if (pendingClipTimer) {
    clearTimeout(pendingClipTimer);
    pendingClipTimer = null;
  }
  if (activeClip) {
    activeClip.pause();
    activeClip.currentTime = 0;
    activeClip = null;
  }
}

function expandWithWavFallback(url) {
  if (!url) return [];
  if (/\.mp3$/i.test(url)) {
    return [url, url.replace(/\.mp3$/i, '.wav')];
  }
  return [url];
}

/**
 * Selects which celeb audio tier to play and builds an ordered fallback chain:
 * 1. 'black' — when slapped after face has already turned Blackened
 * 2. 'consecutive' — when slapped multiple consecutive rounds in a row
 * 3. 'default' — normal slap audio
 */
export function selectCelebAudioCandidates({
  celeb,
  wasAlreadyBlack,
  isConsecutiveHit,
}) {
  const clips = celeb?.audioClips || {};
  const defaultUrls = expandWithWavFallback(clips.default || celeb?.audioUrl);

  if (wasAlreadyBlack && clips.black) {
    return {
      tier: 'black',
      urls: [...expandWithWavFallback(clips.black), ...defaultUrls],
    };
  }

  if (isConsecutiveHit && clips.consecutive) {
    return {
      tier: 'consecutive',
      urls: [...expandWithWavFallback(clips.consecutive), ...defaultUrls],
    };
  }

  return {
    tier: 'default',
    urls: defaultUrls,
  };
}

/**
 * Plays the slapped celebrity's short funny audio clip right after the slap sound.
 * Tries each candidate URL in order (e.g. .mp3 -> .wav -> default) until one plays.
 */
export function playCelebAudioClip(audioSources, enabled = true, delayMs = 200) {
  stopCelebAudioClip();
  const candidates = Array.isArray(audioSources)
    ? audioSources.filter(Boolean)
    : audioSources
    ? expandWithWavFallback(audioSources)
    : [];

  if (!enabled || candidates.length === 0 || typeof Audio === 'undefined') {
    return;
  }

  pendingClipTimer = setTimeout(() => {
    pendingClipTimer = null;

    const tryIndex = (idx) => {
      if (idx >= candidates.length) return;
      try {
        const audio = new Audio(candidates[idx]);
        audio.volume = 0.85;
        audio.addEventListener(
          'error',
          () => {
            if (activeClip === audio) {
              tryIndex(idx + 1);
            }
          },
          { once: true }
        );
        activeClip = audio;
        audio.play().catch(() => {});
      } catch {
        tryIndex(idx + 1);
      }
    };

    tryIndex(0);
  }, delayMs);
}
