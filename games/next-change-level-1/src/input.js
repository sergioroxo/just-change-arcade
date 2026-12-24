// input.js — unified keyboard + touch input

export function initInput(touchRootEl, showTouchCheckbox) {
  const held = new Set();

  // Keyboard
  const down = (e) => {
    if (isGameKey(e.key)) { held.add(normalizeKey(e.key)); e.preventDefault(); }
  };
  const up = (e) => {
    if (isGameKey(e.key)) { held.delete(normalizeKey(e.key)); e.preventDefault(); }
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);

  // Touch UI buttons
  const buttons = Array.from(touchRootEl.querySelectorAll('.btn'));
  const pointerStates = new Map(); // pointerId -> Set(keys)

  function pressKey(key){ held.add(key); markActive(key, true); }
  function releaseKey(key){ held.delete(key); markActive(key, false); }
  function markActive(key, on) {
    const btn = buttons.find(b => normalizeKey(b.dataset.key) === key);
    if (btn) btn.classList.toggle('active', on);
  }

  for (const btn of buttons) {
    const key = normalizeKey(btn.dataset.key);
    btn.addEventListener('pointerdown', (ev)=>{
      btn.setPointerCapture(ev.pointerId);
      let set = pointerStates.get(ev.pointerId); if(!set){ set = new Set(); pointerStates.set(ev.pointerId,set); }
      set.add(key);
      pressKey(key);
      ev.preventDefault();
    });
    btn.addEventListener('pointerup', (ev)=>{ releasePointer(ev); ev.preventDefault(); });
    btn.addEventListener('pointercancel', (ev)=>{ releasePointer(ev); ev.preventDefault(); });
    btn.addEventListener('pointerleave', (ev)=>{ /* ignore, captured */ });
  }
  function releasePointer(ev) {
    const set = pointerStates.get(ev.pointerId);
    if (set) {
      for (const key of set) releaseKey(key);
      pointerStates.delete(ev.pointerId);
    }
  }

  // Show/hide controls toggle
  const prefersCoarse = window.matchMedia('(pointer: coarse)').matches;
  touchRootEl.style.display = prefersCoarse ? 'grid' : 'none';
  showTouchCheckbox.checked = prefersCoarse;
  showTouchCheckbox.addEventListener('change', ()=>{
    touchRootEl.style.display = showTouchCheckbox.checked ? 'grid' : 'none';
  });

  return {
    isHeld: (key) => held.has(normalizeKey(key)),
    cleanup: () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    }
  };
}

function isGameKey(k) {
  const kk = normalizeKey(k);
  return kk==='ArrowUp' || kk==='ArrowDown' || kk==='ArrowLeft' || kk==='ArrowRight' || kk===' ';
}
function normalizeKey(k) {
  return k === 'Space' ? ' ' : k;
}
