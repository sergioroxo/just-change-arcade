(function () {
  let eras = [];
  let artifacts = [];
  let sources = [];
  let relationships = null;
  let prompts = [];
  let counterItems = [];
  let reframeData = [];
  let currentEra = 2;
  let currentArtifact = null;
  let rrIndex = 0;
  let rrAnswered = null;
  let archiveAdded = new Set();
  let mapHintShown = false;
  let sceneEntered = false;
  let stillnessFired = false;
  let lastActivity = Date.now();
  const KIOSK = new URLSearchParams(location.search).has('kiosk');
  const LITE = new URLSearchParams(location.search).has('lite') || (function () { try { return localStorage.getItem('seedbed-lite') === '1'; } catch (e) { return false; } })();
  let visitedEra2 = false;
  let continuityShown = false;
  let selfRevealDone = false;
  let statusOpen = false;

  const ENDINGS = {
    map: {
      title: 'The Map Completed',
      body: 'You traced the network and centered what survived it. The CONVERSION ENGINE™ lost its confidence. The Counter-Archive is preserved as a public record.',
      invite: 'You can keep tracing — the architecture outlives this session.'
    },
    captured: {
      title: 'Captured by the Funnel',
      body: 'The Engine thanks you; your reach climbed. This ending reframes compliance as how normalization happens — not a personal failure, but a designed automaticity.',
      invite: 'Notice what felt automatic. That automaticity is the product.'
    },
    refuser: {
      title: 'The Quiet Refuser',
      body: 'You declined the prompts and left scenes behind. The archive is partial, but refusal itself is shown as a valid way of reading.',
      invite: 'You left. Leaving is also a way of reading.'
    },
    archivist: {
      title: 'The Archivist of Absence',
      body: 'You found what the system tried to hide. The experience turns back on itself and comments on its own mediation.',
      invite: 'Even this critique is a media object. Trace it too.'
    }
  };

  async function loadData() {
    try {
      const [eraRes, artRes, srcRes, relRes, prmRes, cntRes, rfRes] = await Promise.all([
        fetch('data/eras.json').then(function (r) { return r.json(); }),
        fetch('data/artifacts.json').then(function (r) { return r.json(); }),
        fetch('data/sources.json').then(function (r) { return r.json(); }),
        fetch('data/relationships.json').then(function (r) { return r.json(); }),
        fetch('data/prompts.json').then(function (r) { return r.json(); }),
        fetch('data/counter.json').then(function (r) { return r.json(); }),
        fetch('data/reframe.json').then(function (r) { return r.json(); })
      ]);
      eras = eraRes.eras || [];
      artifacts = artRes.artifacts || [];
      sources = srcRes.sources || [];
      relationships = relRes;
      prompts = prmRes.prompts || [];
      counterItems = cntRes.items || [];
      reframeData = rfRes;

      if (!eras.some(function (e) { return e.id === currentEra; })) currentEra = eras[0].id;
      buildTimeline();
      setEra(currentEra);
      renderSources(sources);
      renderCounter();
      Graph.init(relationships);
      Reframe.init(reframeData);
      Reframe.wire();
      Echo.init();
      updateEngineUI();
    } catch (e) {
      SEEDBED.subtitle('Could not load data files. Run a local server (e.g. python3 -m http.server) — GitHub Pages serves them automatically.');
    }
  }

  function artifactForEra(id) {
    return artifacts.find(function (a) { return a.era === id; }) || null;
  }
  function eraById(id) {
    return eras.find(function (e) { return e.id === id; });
  }

  function setEra(id) {
    currentEra = id;
    const era = eraById(id);
    const art = artifactForEra(id);
    currentArtifact = art;

    applyEraTheme(id);

    const tag = document.getElementById('era-tag');
    if (era) tag.textContent = 'Era ' + era.id + ' — ' + era.name;

    if (art) {
      setScreenText('screen-title', art.title.toUpperCase());
      setScreenText('screen-sub', '(' + (era ? era.name : '') + ' · reconstructed)');
    }
    setScreenText('screen-hint', 'click to inspect — or use INSPECT below');

    document.querySelectorAll('.tl-btn').forEach(function (b) {
      b.classList.toggle('active', Number(b.dataset.era) === id);
    });

    const rrBtn = document.getElementById('btn-readroom');
    if (rrBtn) rrBtn.style.display = (id >= 3) ? '' : 'none';
    const echoBtn = document.getElementById('btn-echo');
    if (echoBtn) echoBtn.style.display = (id >= 3) ? '' : 'none';
    const reframeBtn = document.getElementById('btn-reframe');
    if (reframeBtn) reframeBtn.style.display = (id >= 4) ? '' : 'none';
    const auditBtn = document.getElementById('btn-audit');
    if (auditBtn) auditBtn.style.display = (id === 5) ? '' : 'none';

    if (id >= 3 && !mapHintShown && Graph.getProgress() === 0) {
      mapHintShown = true;
      setTimeout(function () {
        SEEDBED.subtitle('Tip: open Network Weaver and connect at least one pair to see the network take shape.');
      }, 1200);
    }

    if (id === 2) visitedEra2 = true;
    if (id === 1 && visitedEra2 && !continuityShown) {
      continuityShown = true;
      const n = Engine.addSecret();
      SEEDBED.subtitle('You’ve seen where this leads. The old log now shows a faint line toward the Ministry. (secret found: ' + n + ')');
    }

    if (era) {
      SEEDBED.subtitle('Era ' + era.id + ' — ' + era.name + ' (' + era.years + '). ' + '');
    }
  }

  function setScreenText(id, value) {
    const e = document.getElementById(id);
    if (e) e.setAttribute('text', 'value', value);
  }

  function buildTimeline() {
    const host = document.getElementById('tl-eras');
    host.innerHTML = '';
    eras.forEach(function (e) {
      const b = document.createElement('button');
      b.className = 'tl-btn';
      b.dataset.era = e.id;
      b.innerHTML = '<strong>Era ' + e.id + '</strong><span>' + e.years + '</span>';
      b.title = e.name + ' — ' + e.environment;
      b.addEventListener('click', function () { setEra(e.id); });
      host.appendChild(b);
    });
  }

  function renderSources(list) {
    const ul = document.getElementById('sources-list');
    ul.innerHTML = '';
    list.forEach(function (s) {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.textContent = s.citation + ' ';
      li.appendChild(span);
      if (s.url) {
        const a = document.createElement('a');
        a.href = s.url; a.target = '_blank'; a.rel = 'noopener';
        a.textContent = s.url;
        li.appendChild(a);
      }
      ul.appendChild(li);
    });
  }

  function openInspector() {
    if (!currentArtifact) { SEEDBED.subtitle('No artifact loaded for this era yet.'); return; }
    const srcObj = sources.find(function (s) { return s.id === currentArtifact.sourceRef; });
    Tools.render(currentArtifact, srcObj ? srcObj.citation : '');
    SEEDBED.show('inspector');
    SEEDBED.subtitle('Reconstructed artifact loaded. Tag persuasive techniques with the Highlighter. Source: ' + (srcObj ? srcObj.citation.slice(0, 90) : '') + '…');
  }

  function updateEngineUI() {
    const st = Engine.state();
    const ind = document.getElementById('engine-indicator');
    if (ind) {
      ind.textContent = 'ENGINE · ' + st.tone + ' · reach ' + st.metric.toLocaleString();
      ind.className = 'engine-ind ' + st.tone;
      ind.style.opacity = st.archive >= 3 ? '0.55' : '1';
    }
    setScreenText('engine-mood', 'MOOD: ' + st.tone);
    const line = document.getElementById('engine-console-line');
    if (line) {
      if (st.archive >= 3) {
        line.setAttribute('text', 'value', '…maybe listen instead');
        line.setAttribute('text', 'color', '#6ee7a8');
      } else {
        line.setAttribute('text', 'value', 'grow your community');
        line.setAttribute('text', 'color', '#8a8aa0');
      }
    }
    const fill = document.getElementById('rr-tone-fill');
    const lbl = document.getElementById('rr-tone-label');
    if (fill) {
      const pct = st.tone === 'eager' ? 100 : st.tone === 'uncertain' ? 25 : 55;
      fill.style.width = pct + '%';
    }
    if (lbl) lbl.textContent = st.tone;
    updateStatusHUD();
  }

  const ERA_THEME = {
    1: { key: '#ff8a5d', fill: '#ffd166', rim: '#b98aff', fog: '#0a0a10', screen: '#ff8a5d' },
    2: { key: '#ff5d73', fill: '#b98aff', rim: '#5db4ff', fog: '#0a0a10', screen: '#ff5d73' },
    3: { key: '#5db4ff', fill: '#ff5d73', rim: '#b98aff', fog: '#0a0a12', screen: '#5db4ff' },
    4: { key: '#ff8a5d', fill: '#ff5d73', rim: '#b98aff', fog: '#100a0a', screen: '#ff8a5d' },
    5: { key: '#b98aff', fill: '#5db4ff', rim: '#6ee7a8', fog: '#0c0a14', screen: '#b98aff' }
  };
  function applyEraTheme(id) {
    const t = ERA_THEME[id] || ERA_THEME[2];
    const set = function (elId, attr, val) { const e = document.getElementById(elId); if (e) e.setAttribute(attr, val); };
    set('light-key', 'color', t.key);
    set('light-fill', 'color', t.fill);
    set('light-rim', 'color', t.rim);
    const scene = document.getElementById('scene');
    if (scene) scene.setAttribute('fog', 'color', t.fog);
    const scr = document.getElementById('screen');
    if (scr) scr.setAttribute('material', 'emissive', t.screen);
    document.querySelectorAll('.screen-frame').forEach(function (b) {
      b.setAttribute('material', 'color', t.screen);
      b.setAttribute('material', 'emissive', t.screen);
    });
    document.body.dataset.era = id;
  }

  function openReadRoom() {
    if (!prompts.length) { SEEDBED.subtitle('No Engine suggestions available yet.'); return; }
    rrIndex = 0;
    renderRRPrompt();
    SEEDBED.show('readroom');
  }

  function renderRRPrompt() {
    rrAnswered = false;
    const p = prompts[rrIndex];
    document.getElementById('rr-prompt').textContent = '“' + p.text + '”';
    const reframe = document.getElementById('rr-reframe');
    reframe.hidden = true;
    reframe.textContent = p.reframe;
    document.getElementById('rr-accept').disabled = false;
    document.getElementById('rr-refuse').disabled = false;
    document.getElementById('rr-next').hidden = true;
  }

  function answerReadRoom(accepted) {
    if (rrAnswered) return;
    rrAnswered = true;
    const tone = accepted ? Engine.accept() : Engine.refuse();
    document.getElementById('rr-accept').disabled = true;
    document.getElementById('rr-refuse').disabled = true;
    document.getElementById('rr-reframe').hidden = false;
    document.getElementById('rr-next').hidden = false;
    updateEngineUI();

    if (accepted) {
      SEEDBED.subtitle('Engine: “Perfect — your community will grow.” (reach ' + Engine.metricStr() + ')');
    } else {
      if (tone === 'uncertain') {
        SEEDBED.subtitle('Engine: “…okay. Why aren’t you helping the funnel?” Its tone has gone uncertain.');
      } else {
        SEEDBED.subtitle('Engine: “…fine.” You declined the manipulation; the metric stayed put.');
      }
    }
  }

  function nextReadRoom() {
    if (rrIndex < prompts.length - 1) {
      rrIndex++;
      renderRRPrompt();
    } else {
      SEEDBED.hide('readroom');
      SEEDBED.subtitle('Engine noted your choices. Its tone is now: ' + Engine.tone() + '. How you treated its suggestions is part of your map.');
    }
  }

  function renderCounter() {
    const host = document.getElementById('counter-list');
    host.innerHTML = '';
    counterItems.forEach(function (it) {
      const added = archiveAdded.has(it.id);
      const div = document.createElement('div');
      div.className = 'counter-item' + (added ? ' added' : '');
      const lab = document.createElement('div');
      lab.className = 'ci-label';
      lab.textContent = it.label;
      const note = document.createElement('div');
      note.className = 'ci-note';
      note.textContent = it.note;
      const btn = document.createElement('button');
      btn.className = 'ci-btn';
      btn.textContent = added ? 'In archive ✓' : 'Add to archive';
      btn.addEventListener('click', function () { toggleCounter(it.id); });
      div.appendChild(lab); div.appendChild(note); div.appendChild(btn);
      host.appendChild(div);
    });
    const count = archiveAdded.size;
    document.getElementById('counter-count').textContent = count;
    document.getElementById('counter-fill').style.width = (count / counterItems.length * 100) + '%';
  }

  function toggleCounter(id) {
    if (archiveAdded.has(id)) archiveAdded.delete(id); else archiveAdded.add(id);
    Engine.setArchive(archiveAdded.size);
    renderCounter();
    updateEngineUI();
    const src = sources.find(function (s) { return s.id === counterItems.find(function (c) { return c.id === id; }).sourceRef; });
    SEEDBED.subtitle(archiveAdded.has(id)
      ? 'Added to Counter-Archive. The Engine quiets a little. (' + (src ? src.citation.slice(0, 70) : '') + '…)'
      : 'Removed from Counter-Archive.');
  }

  function computeEndingKey(st, mapPct, secrets) {
    if (st.archive >= 3 && (st.tone === 'uncertain' || st.resistance >= st.compliance)) return 'map';
    if (st.tone === 'eager' && st.compliance > st.resistance && st.archive < 3) return 'captured';
    if (st.resistance > st.compliance && st.archive < 3) return 'refuser';
    if (secrets >= 2) return 'archivist';
    return 'map';
  }

  function openEnding() {
    const st = Engine.state();
    const mapPct = Graph.getProgress() || 0;
    const key = computeEndingKey(st, mapPct, st.secrets);
    const e = ENDINGS[key];
    document.getElementById('ending-title').textContent = e.title;
    const body = document.getElementById('ending-body');
    body.innerHTML = '';
    const p = document.createElement('p');
    p.textContent = e.body;
    body.appendChild(p);

    const h = document.createElement('h3');
    h.textContent = 'What the experience acknowledged';
    body.appendChild(h);
    const ul = document.createElement('ul');
    [
      'Network mapped: ' + mapPct + '%',
      'Counter-Archive: ' + st.archive + ' record(s)',
      'Engine tone: ' + st.tone + ' (reach ' + st.metric.toLocaleString() + ')',
      'Read the Room — accepted: ' + st.compliance + ', refused: ' + st.resistance,
      'Mirror Bot audited: ' + (st.audited ? 'yes' : 'no'),
      'Reframes built: ' + st.reframed,
      'Secrets found: ' + st.secrets
    ].forEach(function (t) {
      const li = document.createElement('li'); li.textContent = t; ul.appendChild(li);
    });
    body.appendChild(ul);

    const inv = document.createElement('p');
    inv.className = 'invite';
    inv.textContent = e.invite;
    body.appendChild(inv);

    SEEDBED.show('ending');
  }

  function tick(freq) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = tick._ctx || (tick._ctx = new Ctx());
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq || 520;
      g.gain.value = 0.04;
      o.connect(g); g.connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.06);
    } catch (e) {}
  }

  function selfReveal() {
    if (selfRevealDone) return;
    selfRevealDone = true;
    const n = Engine.addSecret();
    SEEDBED.subtitle('The ENGINE’s own copy uses the same tricks it sells — loaded language, authority, a donate funnel. The critic is also a media object. (secret found: ' + n + ')');
  }

  function startKiosk() {
    setTimeout(function () {
      SEEDBED.hide('cw-overlay');
      const sc = document.getElementById('scene');
      if (sc) sc.removeAttribute('hidden');
      sceneEntered = true;
    }, 6000);
    const rig = document.getElementById('rig');
    if (rig) rig.setAttribute('animation', 'property: rotation; to: 0 360 0; loop: true; dur: 90000; easing: linear');
    const order = [1, 2, 3, 4, 5];
    let ki = 0;
    setInterval(function () {
      ki = (ki + 1) % order.length;
      setEra(order[ki]);
    }, 28000);
  }

  function updateStatusHUD() {
    const st = Engine.state();
    const tone = document.getElementById('st-tone');
    if (tone) {
      tone.textContent = st.tone;
      tone.className = 'stat-val tone-' + st.tone;
    }
    const set = function (id, v) { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('st-reach', st.metric.toLocaleString());
    set('st-archive', archiveAdded.size);
    set('st-map', (Graph.getProgress() || 0) + '%');
    set('st-secrets', st.secrets);
  }

  function markActivity() { lastActivity = Date.now(); }

  function wire() {
    document.getElementById('cw-enter').addEventListener('click', function () {
      SEEDBED.hide('cw-overlay');
      document.getElementById('scene').removeAttribute('hidden');
      sceneEntered = true;
      SEEDBED.subtitle('Timeline ready. Inspect artifacts, map the network, build the Counter-Archive, or open Read the Room.');
    });

    document.getElementById('btn-inspect').addEventListener('click', openInspector);
    document.getElementById('screen').addEventListener('click', openInspector);
    document.getElementById('inspector-close').addEventListener('click', function () { SEEDBED.hide('inspector'); });

    document.getElementById('btn-graph').addEventListener('click', function () { SEEDBED.show('graph'); });
    document.getElementById('graph-close').addEventListener('click', function () { SEEDBED.hide('graph'); });

    document.getElementById('btn-readroom').addEventListener('click', openReadRoom);
    document.getElementById('readroom-close').addEventListener('click', function () { SEEDBED.hide('readroom'); });
    document.getElementById('rr-accept').addEventListener('click', function () { answerReadRoom(true); });
    document.getElementById('rr-refuse').addEventListener('click', function () { answerReadRoom(false); });
    document.getElementById('rr-next').addEventListener('click', nextReadRoom);

    document.getElementById('btn-counter').addEventListener('click', function () { SEEDBED.show('counter'); });
    document.getElementById('counter-close').addEventListener('click', function () { SEEDBED.hide('counter'); });

    document.getElementById('btn-end').addEventListener('click', openEnding);
    document.getElementById('ending-close').addEventListener('click', function () { SEEDBED.hide('ending'); });

    document.getElementById('btn-echo').addEventListener('click', function () { Echo.open(); });
    document.getElementById('echo-close').addEventListener('click', function () { SEEDBED.hide('echo'); });
    document.getElementById('btn-reframe').addEventListener('click', function () { Reframe.open(); });
    document.getElementById('reframe-close').addEventListener('click', function () { SEEDBED.hide('reframe'); });
    document.getElementById('btn-audit').addEventListener('click', function () { SEEDBED.show('audit'); });
    document.getElementById('audit-close').addEventListener('click', function () { SEEDBED.hide('audit'); });
    document.getElementById('audit-do').addEventListener('click', function () {
      Engine.setAudited(true);
      const n = document.getElementById('audit-note');
      n.hidden = false;
      n.textContent = 'Failure documented. The Mirror Bot’s output is logged as evidence of AI risk, not followed. (audited)';
      SEEDBED.subtitle('You audited the Mirror Bot instead of acting on it. That refusal is the point.');
    });

    document.getElementById('engine-indicator').addEventListener('click', selfReveal);
    document.getElementById('btn-kiosk').addEventListener('click', function () { location.search = '?kiosk=1'; });
    document.getElementById('btn-status').addEventListener('click', function () {
      statusOpen = !statusOpen;
      if (statusOpen) { updateStatusHUD(); SEEDBED.show('status'); } else { SEEDBED.hide('status'); }
    });
    document.getElementById('status-close').addEventListener('click', function () { statusOpen = false; SEEDBED.hide('status'); });
    document.getElementById('btn-lite').addEventListener('click', function () {
      const on = !document.body.classList.contains('lite');
      document.body.classList.toggle('lite', on);
      try { localStorage.setItem('seedbed-lite', on ? '1' : '0'); } catch (e) {}
      SEEDBED.subtitle(on ? 'Lite mode: 3D scene hidden, full interaction preserved.' : '3D scene restored.');
    });

    document.getElementById('btn-sources').addEventListener('click', function () { SEEDBED.show('sources'); });
    document.getElementById('sources-close').addEventListener('click', function () { SEEDBED.hide('sources'); });
    document.getElementById('btn-cw').addEventListener('click', function () { SEEDBED.show('cw-overlay'); });

    document.getElementById('btn-hc').addEventListener('click', function (e) {
      const on = SEEDBED.setHighContrast(!SEEDBED.state.highContrast);
      e.currentTarget.setAttribute('aria-pressed', String(on));
    });
    document.getElementById('btn-rm').addEventListener('click', function (e) {
      const on = SEEDBED.setReducedMotion(!SEEDBED.state.reducedMotion);
      e.currentTarget.setAttribute('aria-pressed', String(on));
    });
    document.getElementById('btn-text').addEventListener('click', function () {
      const scale = SEEDBED.cycleText();
      SEEDBED.subtitle('Text size: ' + Math.round(scale * 100) + '%');
    });

    const screen = document.getElementById('screen');
    screen.addEventListener('mouseenter', function () { screen.setAttribute('scale', '1.04 1.04 1.04'); tick(640); });
    screen.addEventListener('mouseleave', function () { screen.setAttribute('scale', '1 1 1'); });

    document.addEventListener('click', function (ev) {
      markActivity();
      if (ev.target.closest('button, .gnode, .clickable, .tag-btn, .tl-btn')) tick(440);
    });
    document.addEventListener('keydown', markActivity);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        SEEDBED.hide('inspector'); SEEDBED.hide('sources'); SEEDBED.hide('graph'); SEEDBED.hide('readroom'); SEEDBED.hide('counter'); SEEDBED.hide('ending'); SEEDBED.hide('echo'); SEEDBED.hide('reframe'); SEEDBED.hide('audit');
      }
    });

    setInterval(function () {
      if (sceneEntered && !stillnessFired && (Date.now() - lastActivity) > 30000) {
        stillnessFired = true;
        const n = Engine.addSecret();
        SEEDBED.subtitle('A quiet voice: “You can stop. The story doesn’t require your performance.” (secret found: ' + n + ')');
      }
    }, 5000);
  }

  function init() {
    window.updateEngineUI = updateEngineUI;
    if (LITE) document.body.classList.add('lite');
    SEEDBED.load();
    wire();
    if (KIOSK) startKiosk();
    loadData();
    setInterval(function () { if (statusOpen) updateStatusHUD(); }, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
