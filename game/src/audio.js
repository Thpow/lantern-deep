export function createSound() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch {
      return null;
    }
  }

  function tone(freq, duration, type = 'triangle', gain = 0.06, slide = 0) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + duration);
    amp.gain.setValueAtTime(gain, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    osc.connect(amp).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + duration);
  }

  return {
    slash: () => tone(260, 0.11, 'sawtooth', 0.045, -140),
    hit: () => tone(160, 0.09, 'square', 0.055, -80),
    bolt: () => tone(520, 0.14, 'triangle', 0.04, -260),
    flare: () => tone(380, 0.38, 'sine', 0.06, 420),
    pickup: () => tone(680, 0.12, 'sine', 0.045, 180),
    hurt: () => tone(140, 0.2, 'sawtooth', 0.06, -90),
    beacon: () => tone(440, 0.55, 'triangle', 0.07, 440),
    setMuted: (v) => { muted = v; },
    reset: () => {},
  };
}
