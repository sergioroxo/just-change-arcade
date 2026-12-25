/* ============================================================================
 * TapTapChange — synthesised SFX (Web Audio API, no audio files needed)
 * Exposes: window.TTC.SFX with hit('perfect'|'good'), miss(), special()
 * ==========================================================================*/
(function (global) {
  const TTC = (global.TTC = global.TTC || {});

  let ctx = null;
  function ac() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone({ freq = 440, type = 'sine', dur = 0.12, gain = 0.2, sweep = 0 }) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (sweep) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freq * sweep), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise({ dur = 0.12, gain = 0.18, hp = 800 }) {
    const c = ac();
    if (!c) return;
    const t = c.currentTime;
    const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filt = c.createBiquadFilter();
    filt.type = 'highpass';
    filt.frequency.value = hp;
    const g = c.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filt).connect(g).connect(c.destination);
    src.start(t);
    src.stop(t + dur);
  }

  const SFX = {
    // Must be called from a user gesture once to unlock audio on mobile.
    unlock() { ac(); },
    hit(quality) {
      if (quality === 'perfect') {
        tone({ freq: 880, type: 'triangle', dur: 0.1, gain: 0.22 });
        tone({ freq: 1320, type: 'sine', dur: 0.08, gain: 0.12 });
      } else {
        tone({ freq: 560, type: 'triangle', dur: 0.09, gain: 0.16 });
      }
    },
    miss() {
      tone({ freq: 160, type: 'sawtooth', dur: 0.18, gain: 0.16, sweep: 0.4 });
      noise({ dur: 0.08, gain: 0.08, hp: 400 });
    },
    // Mandatory / trigger-word hit — colder, ritual chime.
    special() {
      tone({ freq: 660, type: 'sine', dur: 0.22, gain: 0.18 });
      tone({ freq: 990, type: 'sine', dur: 0.3, gain: 0.12 });
      tone({ freq: 1320, type: 'triangle', dur: 0.16, gain: 0.08 });
    },
  };

  TTC.SFX = SFX;
})(window);
