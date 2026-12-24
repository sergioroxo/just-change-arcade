const Reframe = (function () {
  let data = null;

  function el(id) { return document.getElementById(id); }

  function init(d) { data = d; }

  function open() {
    if (!data) return;
    el('rf-source').textContent = '“' + data.source + '”';
    const host = el('rf-blocks');
    host.innerHTML = '';
    data.blocks.forEach(function (b) {
      const lab = document.createElement('label');
      lab.className = 'rf-block';
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.value = b.id; cb.dataset.text = b.text;
      const span = document.createElement('span');
      span.textContent = b.text;
      lab.appendChild(cb); lab.appendChild(span);
      host.appendChild(lab);
    });
    el('rf-result').hidden = true;
    el('rf-result').textContent = '';
    SEEDBED.show('reframe');
  }

  function build() {
    const checked = Array.prototype.slice.call(
      el('rf-blocks').querySelectorAll('input:checked')
    );
    const res = el('rf-result');
    if (checked.length < 2) {
      res.hidden = false;
      res.textContent = 'Pick at least two factual blocks to rebuild the message.';
      return;
    }
    const lines = checked.map(function (c) { return c.dataset.text; });
    res.hidden = false;
    res.textContent = 'Rebuilt message: ' + lines.join(' ');
    Engine.addReframe();
    SEEDBED.subtitle('Reframe built from ' + checked.length + ' survivor-centered blocks. You reshaped the narrative without reproducing the original claim.');
  }

  function reset() {
    el('rf-blocks').querySelectorAll('input').forEach(function (c) { c.checked = false; });
    el('rf-result').hidden = true;
    el('rf-result').textContent = '';
  }

  function wire() {
    document.getElementById('rf-build').addEventListener('click', build);
    document.getElementById('rf-reset').addEventListener('click', reset);
  }

  return { init: init, open: open, wire: wire };
})();
