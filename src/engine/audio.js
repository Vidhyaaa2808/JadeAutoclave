/**
 * Lightweight Web Audio API synthesizer for optional gameplay feedback cues.
 * Safely no-ops in environments without AudioContext.
 */
export function createAudioController() {
  let ctx = null;
  let muted = false;

  const ensureContext = () => {
    if (muted || typeof globalThis.AudioContext !== 'function') {
      return null;
    }
    if (!ctx) {
      ctx = new globalThis.AudioContext();
    }
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const playCue = (type) => {
    const audioCtx = ensureContext();
    if (!audioCtx) {
      return false;
    }

    const freqMap = {
      valve: 260,
      unlock: 520,
      fail: 150,
      win: 660,
    };

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type === 'fail' ? 'sawtooth' : 'sine';
    osc.frequency.value = freqMap[type] || 320;
    gain.gain.value = 0.08;

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.12);
    return true;
  };

  return {
    playCue,
    setMuted: (value) => {
      muted = Boolean(value);
    },
    isMuted: () => muted,
  };
}
