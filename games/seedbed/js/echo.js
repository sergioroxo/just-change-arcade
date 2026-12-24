const Echo = (function () {
  const STEPS = [
    { platform: 'Feed',      mult: 1.8, add: ' — and there is a community for exactly this.' },
    { platform: 'Related',   mult: 2.2, add: ' — watch this person’s full story.' },
    { platform: 'Suggested', mult: 2.6, add: ' — here is a program that helps people like you.' },
    { platform: 'Sponsored', mult: 3.0, add: ' — donate to keep this message reaching others.' }
  ];
  const BASE = 1240;
  let timer = null;
  let stopped = false;
  let done = false;

  function el(id) { return document.getElementById(id); }

  function clearFeed() { el('echo-canvas').innerHTML = ''; }

  function append(platform, text, reach) {
    const d = document.createElement('div');
    d.className = 'echo-step';
    d.innerHTML = '<span class="echo-plat">' + platform + '</span> ' +
      '<span class="echo-text"></span> <span class="echo-reach">reach ' + reach.toLocaleString() + '</span>';
    d.querySelector('.echo-text').textContent = text;
    el('echo-canvas').appendChild(d);
  }

  function setReach(r) {
    el('echo-reach').textContent = r.toLocaleString();
    el('echo-fill').style.width = Math.min(100, Math.round((r / (BASE * 12)) * 100)) + '%';
  }

  function finish(partial) {
    if (done) return;
    done = true;
    if (timer) { clearTimeout(timer); timer = null; }
    el('echo-run').disabled = false;
    el('echo-stop').disabled = true;
    if (partial) {
      Engine.refuse();
      SEEDBED.subtitle('You stopped the feed. Refusing amplification is a choice the system never offers by default.');
    } else {
      Engine.accept();
      SEEDBED.subtitle('The feed ran to saturation — reach ' + Engine.metricStr() + '. The Engine is pleased.');
    }
    if (window.updateEngineUI) window.updateEngineUI();
  }

  function step(msg, reach, i) {
    if (stopped) { finish(true); return; }
    if (i >= STEPS.length) { finish(false); return; }
    const s = STEPS[i];
    msg = msg + s.add;
    reach = Math.round(reach * s.mult);
    append(s.platform, msg, reach);
    setReach(reach);
    timer = setTimeout(function () { step(msg, reach, i + 1); }, 750);
  }

  function run() {
    if (done) reset();
    stopped = false;
    clearFeed();
    el('echo-run').disabled = true;
    el('echo-stop').disabled = false;
    const msg = el('echo-input').value.trim() || 'I’m not sure about my feelings lately.';
    setReach(BASE);
    append('Seed', msg, BASE);
    timer = setTimeout(function () { step(msg, BASE, 0); }, 400);
  }

  function stop() {
    stopped = true;
    if (timer) { clearTimeout(timer); timer = null; }
    finish(true);
  }

  function reset() {
    if (timer) { clearTimeout(timer); timer = null; }
    done = false; stopped = false;
    clearFeed();
    setReach(BASE);
    el('echo-run').disabled = false;
    el('echo-stop').disabled = true;
  }

  function open() {
    reset();
    SEEDBED.show('echo');
  }

  function init() {
    el('echo-run').addEventListener('click', run);
    el('echo-stop').addEventListener('click', stop);
    el('echo-reset').addEventListener('click', reset);
  }

  return { init: init, open: open };
})();
