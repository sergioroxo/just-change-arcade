// chart.js — step timing & scoring driven by audio.currentTime

export function initChart(level, audio, isHeldFn, onScoreUpdate) {
  const state = {
    consumed: new Set(), // for hit steps
    score: 0
  };

  const beatMs = 60_000 / level.bpm;
  const windowMs = level.keyboard.beatWindowMs || 160;

  function tick() {
    const nowSec = audio.currentTime;
    const nowMs = nowSec * 1000;

    // Evaluate steps
    for (let i=0;i<level.keyboard.steps.length;i++) {
      const step = level.keyboard.steps[i];
      const stepMs = step.beat * beatMs;

      if (step.type === 'hit') {
        if (!state.consumed.has(i)) {
          const dt = nowMs - stepMs;
          if (Math.abs(dt) <= windowMs) {
            // judge
            if (isHeldFn(step.key)) bump(12); else bump(-6);
            state.consumed.add(i);
          } else if (dt > windowMs) {
            // missed
            state.consumed.add(i);
            bump(-3);
          }
        }
      } else if (step.type === 'hold') {
        const spanMs = (step.beats || 4) * beatMs;
        const inSpan = nowMs >= stepMs && nowMs <= (stepMs + spanMs);
        if (inSpan && isHeldFn(step.key)) bump(2);
      }
    }

    onScoreUpdate(state.score);
    requestAnimationFrame(tick);
  }
  tick();

  function bump(delta) {
    state.score = clamp(0, 100, state.score + delta);
  }

  function clamp(a,b,x){ return Math.max(a, Math.min(b, x)); }

  return {
    getScore: ()=>state.score,
    reset: ()=>{ state.consumed.clear(); state.score = 0; }
  };
}
