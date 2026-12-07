// Lumen Drift — sound, synthesized live with WebAudio. No audio files,
// no network: every blip is an oscillator. Muted until the first gesture.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let thrustOsc = null;
  let thrustGain = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function unlock() {
    const c = ensure();
    if (c && c.state === 'suspended') c.resume().catch(() => {});
  }

  function blip(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    try {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, c.currentTime);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.12, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
      o.connect(g).connect(c.destination);
      o.start();
      o.stop(c.currentTime + dur + 0.02);
    } catch { /* headless or blocked: silence is fine */ }
  }

  return {
    unlock,
    toggleMute() {
      muted = !muted;
      if (muted) this.thrustOff();
      return muted;
    },
    get muted() {
      return muted;
    },
    scan() {
      blip(880, 0.5, 'sine', 0.1, 220);
      blip(1320, 0.35, 'sine', 0.05, 440);
    },
    discovery() {
      blip(523, 0.25, 'triangle', 0.14);
      setTimeout(() => blip(659, 0.25, 'triangle', 0.14), 110);
      setTimeout(() => blip(784, 0.45, 'triangle', 0.16), 220);
    },
    mote() {
      blip(1200, 0.18, 'sine', 0.07, 1800);
    },
    hit() {
      blip(140, 0.3, 'sawtooth', 0.16, 60);
    },
    alarm() {
      blip(220, 0.4, 'square', 0.08, 330);
    },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.5, 'triangle', 0.14), i * 140));
    },
    thrustOn() {
      if (muted || thrustOsc) return;
      const c = ensure();
      if (!c) return;
      try {
        thrustOsc = c.createOscillator();
        thrustGain = c.createGain();
        thrustOsc.type = 'sawtooth';
        thrustOsc.frequency.value = 55;
        thrustGain.gain.value = 0.0;
        thrustGain.gain.linearRampToValueAtTime(0.05, c.currentTime + 0.15);
        thrustOsc.connect(thrustGain).connect(c.destination);
        thrustOsc.start();
      } catch { thrustOsc = null; }
    },
    thrustOff() {
      if (!thrustOsc || !ctx) return;
      try {
        thrustGain.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.1);
        const o = thrustOsc;
        setTimeout(() => { try { o.stop(); } catch { /* already stopped */ } }, 150);
      } catch { /* ignore */ }
      thrustOsc = null;
      thrustGain = null;
    },
  };
}
