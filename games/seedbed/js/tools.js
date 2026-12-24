const Tools = (function () {
  let current = null;
  const active = new Set();

  function getColor(key) {
    return (current && current.techniques[key] && current.techniques[key].color) || '#888';
  }

  function render(artifact, sourceText) {
    current = artifact;
    active.clear();

    const title = document.getElementById('inspector-title');
    const summary = document.getElementById('inspector-summary');
    const textEl = document.getElementById('inspector-text');
    const tagsEl = document.getElementById('technique-tags');
    const srcEl = document.getElementById('inspector-source');

    title.textContent = artifact.title;
    summary.textContent = artifact.summary;

    textEl.innerHTML = '';
    artifact.segments.forEach(function (seg) {
      const span = document.createElement('span');
      span.textContent = seg.text;
      span.dataset.techniques = seg.techniques.join(' ');
      textEl.appendChild(span);
    });

    tagsEl.innerHTML = '';
    Object.keys(artifact.techniques).forEach(function (key) {
      const t = artifact.techniques[key];
      const btn = document.createElement('button');
      btn.className = 'tag-btn';
      btn.dataset.technique = key;
      btn.style.setProperty('--tag-color', t.color);
      btn.title = t.note;
      btn.appendChild(document.createTextNode(t.label));
      btn.addEventListener('click', function () { toggle(key); });
      tagsEl.appendChild(btn);
    });

    srcEl.textContent = sourceText || '';
    updateProgress();
  }

  function toggle(key) {
    if (active.has(key)) active.delete(key); else active.add(key);
    const on = active.has(key);
    document.querySelectorAll('#inspector-text span').forEach(function (span) {
      const ts = (span.dataset.techniques || '').split(' ');
      if (ts.indexOf(key) !== -1) {
        span.style.backgroundColor = on ? getColor(key) : '';
        span.style.color = on ? '#0b0b12' : '';
      }
    });
    const btn = document.querySelector('.tag-btn[data-technique="' + key + '"]');
    if (btn) btn.classList.toggle('active', on);
    updateProgress();
  }

  function updateProgress() {
    if (!current) return;
    const total = Object.keys(current.techniques).length;
    const pct = total ? Math.round((active.size / total) * 100) : 0;
    const fill = document.getElementById('progress-fill');
    const label = document.getElementById('progress-pct');
    if (fill) fill.style.width = pct + '%';
    if (label) label.textContent = pct + '%';
  }

  return { render, toggle };
})();
