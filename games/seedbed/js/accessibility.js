const SEEDBED = (function () {
  const state = {
    highContrast: false,
    reducedMotion: false,
    textScale: 1
  };

  function apply() {
    document.body.classList.toggle('high-contrast', state.highContrast);
    document.body.classList.toggle('reduced-motion', state.reducedMotion);
    document.documentElement.style.setProperty('--text-scale', String(state.textScale));
    try {
      localStorage.setItem('seedbed-prefs', JSON.stringify(state));
    } catch (e) {}
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem('seedbed-prefs') || 'null');
      if (saved) Object.assign(state, saved);
    } catch (e) {}
    apply();
  }

  function setHighContrast(on) { state.highContrast = on; apply(); return state.highContrast; }
  function setReducedMotion(on) { state.reducedMotion = on; apply(); return state.reducedMotion; }
  function cycleText() {
    state.textScale = state.textScale >= 1.3 ? 1 : Math.round((state.textScale + 0.15) * 100) / 100;
    apply(); return state.textScale;
  }

  function subtitle(text) {
    const el = document.getElementById('subtitles');
    if (!el) return;
    el.textContent = text || '';
  }

  function show(id) { const el = document.getElementById(id); if (el) el.classList.add('open'); }
  function hide(id) { const el = document.getElementById(id); if (el) el.classList.remove('open'); }

  return { state, load, setHighContrast, setReducedMotion, cycleText, subtitle, show, hide };
})();
