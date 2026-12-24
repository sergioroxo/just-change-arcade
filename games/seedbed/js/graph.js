const Graph = (function () {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const TYPE_COLOR = {
    organization: '#ff5d73',
    platform: '#5db4ff',
    artifact: '#b98aff',
    rhetoric: '#ff8a5d',
    outcome: '#6ee7a8'
  };

  let data = null;
  let selected = null;
  let userEdges = [];
  let revealed = false;
  let activeTypes = {};
  let lastPct = 0;

  function el(tag, attrs) {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function edgeKey(e) { return e.from + '->' + e.to + ':' + e.type; }

  function init(rels) {
    data = rels;
    userEdges = [];
    selected = null;
    revealed = false;
    activeTypes = {};
    Object.keys(data.edgeTypes).forEach(function (t) { activeTypes[t] = true; });

    buildFilters();
    buildConnectSelect();
    document.getElementById('graph-reveal').addEventListener('change', function (e) {
      revealed = e.target.checked; render();
    });
    document.getElementById('gc-connect').addEventListener('click', connect);
    document.getElementById('gc-clear').addEventListener('click', clearSelection);
    render();
  }

  function buildFilters() {
    const wrap = document.getElementById('graph-filters');
    wrap.innerHTML = '';
    Object.keys(data.edgeTypes).forEach(function (t) {
      const lab = document.createElement('label');
      lab.className = 'gf';
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = true; cb.dataset.type = t;
      cb.addEventListener('change', function () {
        activeTypes[t] = cb.checked; render();
      });
      const dot = document.createElement('span');
      dot.className = 'gf-dot';
      dot.style.background = data.edgeTypes[t].color;
      lab.appendChild(cb); lab.appendChild(dot);
      lab.appendChild(document.createTextNode(data.edgeTypes[t].label));
      wrap.appendChild(lab);
    });
  }

  function buildConnectSelect() {
    const sel = document.getElementById('gc-type');
    sel.innerHTML = '';
    Object.keys(data.edgeTypes).forEach(function (t) {
      const o = document.createElement('option');
      o.value = t; o.textContent = data.edgeTypes[t].label;
      sel.appendChild(o);
    });
  }

  function visibleEdges() {
    const verified = revealed ? data.edges : [];
    const all = verified.concat(userEdges);
    return all.filter(function (e) { return activeTypes[e.type]; });
  }

  function matchesVerified(a, b, type) {
    return data.edges.some(function (e) {
      return e.from === a && e.to === b && e.type === type;
    });
  }

  function discoveredCount() {
    const seen = {};
    userEdges.forEach(function (e) {
      if (matchesVerified(e.from, e.to, e.type)) seen[edgeKey(e)] = true;
    });
    return Object.keys(seen).length;
  }

  function render() {
    const host = document.getElementById('graph-canvas');
    host.innerHTML = '';
    const svg = el('svg', { viewBox: '0 0 100 100', class: 'gsvg', preserveAspectRatio: 'xMidYMid meet' });

    visibleEdges().forEach(function (e) {
      const a = node(e.from), b = node(e.to);
      if (!a || !b) return;
      const line = el('line', {
        x1: a.x, y1: a.y, x2: b.x, y2: b.y,
        stroke: data.edgeTypes[e.type].color,
        'stroke-width': userEdges.indexOf(e) !== -1 ? 0.7 : 0.45,
        'stroke-opacity': 0.85
      });
      svg.appendChild(line);
      const mid = el('text', {
        x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
        'font-size': 2.2, fill: data.edgeTypes[e.type].color, 'text-anchor': 'middle'
      });
      mid.textContent = data.edgeTypes[e.type].label;
      svg.appendChild(mid);
    });

    data.nodes.forEach(function (n) {
      const isSel = selected === n.id;
      const g = el('g', { class: 'gnode', 'data-id': n.id });
      const c = el('circle', {
        cx: n.x, cy: n.y, r: isSel ? 4.2 : 3.4,
        fill: TYPE_COLOR[n.type] || '#888',
        stroke: isSel ? '#fff' : '#0e0e14', 'stroke-width': isSel ? 1 : 0.6
      });
      g.appendChild(c);
      const t = el('text', {
        x: n.x, y: n.y - 5, 'font-size': 2.6, fill: '#e8e8f0', 'text-anchor': 'middle'
      });
      t.textContent = n.label;
      g.appendChild(t);
      g.addEventListener('click', function () { onNode(n.id); });
      svg.appendChild(g);
    });

    host.appendChild(svg);
    updateProgress();
  }

  function node(id) { return data.nodes.find(function (n) { return n.id === id; }); }

  function onNode(id) {
    if (!selected) { selected = id; render(); return; }
    if (selected === id) { selected = null; render(); return; }
    const a = selected, b = id;
    selected = null;
    const box = document.getElementById('graph-connect');
    document.getElementById('gc-a').textContent = node(a).label + '  —[';
    document.getElementById('gc-b').textContent = ']→  ' + node(b).label;
    box.dataset.a = a; box.dataset.b = b;
    box.hidden = false;
    render();
  }

  function connect() {
    const box = document.getElementById('graph-connect');
    const a = box.dataset.a, b = box.dataset.b;
    const type = document.getElementById('gc-type').value;
    if (!a || !b) return;
    userEdges.push({ from: a, to: b, type: type });
    box.hidden = true;
    const matched = matchesVerified(a, b, type);
    SEEDBED.subtitle(matched
      ? 'Match found — that connection is part of the verified network.'
      : 'Connection added. It is not in the verified set; consider the relationship type.');
    render();
  }

  function clearSelection() {
    selected = null;
    document.getElementById('graph-connect').hidden = true;
    render();
  }

  function updateProgress() {
    const total = data.edges.length;
    const pct = total ? Math.round((discoveredCount() / total) * 100) : 0;
    lastPct = pct;
    document.getElementById('graph-fill').style.width = pct + '%';
    document.getElementById('graph-pct').textContent = pct + '%';
  }

  function getProgress() { return lastPct; }

  return { init: init, getProgress: getProgress };
})();
