// ui.js — captions and overlays

export function scheduleCaptions(level, audio, containerEl) {
  const cues = [
    ...level.captions.map(c => ({...c, kind:'cap', shown:false})),
    ...level.overlays.map(c => ({...c, kind:'ovl', shown:false}))
  ].sort((a,b)=>a.at - b.at);

  function tick() {
    const t = audio.currentTime;
    for (const c of cues) {
      if (!c.shown && t >= c.at) {
        showText(containerEl, c.text, c.kind);
        c.shown = true;
      }
    }
    requestAnimationFrame(tick);
  }
  tick();
}

function showText(container, text, kind='cap') {
  const el = document.createElement('div');
  el.className = kind === 'ovl' ? 'overlay-msg' : 'caption';
  el.textContent = text;
  container.appendChild(el);
  setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(), 850); }, 2800);
}
