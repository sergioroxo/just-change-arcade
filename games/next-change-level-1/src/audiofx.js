// audiofx.js — lightweight degradation bound to score

export function bindAudioDegradation(audioEl) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const src = ctx.createMediaElementSource(audioEl);

  // Simple bitcrusher: waveshaper curve
  const crusher = ctx.createWaveShaper();
  crusher.curve = makeCrusher(16);
  src.connect(crusher).connect(ctx.destination);

  function makeCrusher(bits=16) {
    const n = 2 ** bits;
    const curve = new Float32Array(65536);
    for (let i=0;i<65536;i++){
      const x = i / 32768 - 1;
      curve[i] = Math.round(x * n) / n;
    }
    return curve;
  }

  function setScore(score) {
    const bits = score<20?16:score<40?12:score<60?8:score<80?6:4;
    crusher.curve = makeCrusher(bits);
    // tiny wobble at high score
    audioEl.playbackRate = 1 + (score>60 ? (Math.sin(ctx.currentTime*0.7)*0.002) : 0);
  }

  return { setScore, context: ctx };
}
