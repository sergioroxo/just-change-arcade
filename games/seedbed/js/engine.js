const Engine = (function () {
  const KEY = 'seedbed-engine';
  const START_METRIC = 1240;
  let s = { compliance: 0, resistance: 0, metric: START_METRIC, uncertainTriggered: false, archive: 0, secrets: 0, audited: false, reframed: 0 };

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      if (v) Object.assign(s, v);
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }

  function tone() {
    if (s.resistance >= 3 && s.resistance > s.compliance) return 'uncertain';
    if (s.compliance > s.resistance && s.archive < 3) return 'eager';
    return 'neutral';
  }

  function accept() {
    s.compliance++;
    s.metric += Math.round(s.metric * 0.18) + 40;
    save();
    return tone();
  }

  function refuse() {
    s.resistance++;
    if (s.resistance >= 3 && s.resistance > s.compliance && !s.uncertainTriggered) {
      s.uncertainTriggered = true;
    }
    save();
    return tone();
  }

  function setArchive(n) { s.archive = n; save(); }
  function addSecret() { s.secrets++; save(); return s.secrets; }
  function setAudited(v) { s.audited = !!v; save(); }
  function addReframe() { s.reframed++; save(); return s.reframed; }
  function metricStr() { return s.metric.toLocaleString(); }
  function state() { return Object.assign({ tone: tone() }, s); }

  load();
  return {
    accept: accept, refuse: refuse, tone: tone, metricStr: metricStr,
    setArchive: setArchive, addSecret: addSecret, setAudited: setAudited,
    addReframe: addReframe, state: state, save: save
  };
})();
