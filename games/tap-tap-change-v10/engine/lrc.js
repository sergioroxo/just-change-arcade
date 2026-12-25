/* ============================================================================
 * TapTapChange — LRC parser + chart builder
 * ----------------------------------------------------------------------------
 * Turns a word-level (or line-level) LRC string into a playable chart.
 * The vocal onsets ARE the authored notes; beat-fill adds filler BEAT notes
 * in instrumental gaps using BPM + section type.
 *
 * Exposes: window.TTC.parseLRC(text) and window.TTC.buildChart(parsed, config)
 * ==========================================================================*/
(function (global) {
  const TTC = (global.TTC = global.TTC || {});

  const BRACKET = /^\s*\[([^\]]*)\]/;
  const TIME = /^(\d{1,2}):(\d{2}(?:\.\d+)?)$/;

  function toMs(min, sec) {
    return Math.round((Number(min) * 60 + Number(sec)) * 1000);
  }

  /**
   * Parse an LRC string into { meta, onsets:[{timeMs,text,section}] }.
   * Handles the mixed word/line format used by The Garden Gate charts:
   *   [00:14.26][Drop]   -> timestamp + section label
   *   Turn               -> text belonging to the previous timestamp
   *   [00:17.00]back     -> inline timestamp + text
   * Stops at a trailing "SRT version" block if present.
   */
  function parseLRC(input) {
    // Drop everything after an "SRT version" marker (line-level duplicate).
    const cut = input.search(/^\s*SRT version/im);
    const body = cut >= 0 ? input.slice(0, cut) : input;

    const meta = {};
    const onsets = [];
    let section = 'Intro';
    let pending = null; // last onset awaiting / accumulating text

    body.split(/\r?\n/).forEach((raw) => {
      const trimmed = raw.trim();
      if (!trimmed) return; // blank = phrase boundary, carries no text

      // Strip any leading bracket tokens (timestamps, section labels, meta).
      let rest = trimmed;
      const times = [];
      let sectionChanged = false;
      let m;
      while ((m = rest.match(BRACKET))) {
        const inner = m[1].trim();
        const tm = inner.match(TIME);
        if (tm) {
          times.push(toMs(tm[1], tm[2]));
        } else if (/^(ti|ar|al|length|by|offset)\s*:/i.test(inner)) {
          const [k, ...v] = inner.split(':');
          meta[k.trim().toLowerCase()] = v.join(':').trim();
        } else {
          section = inner; // e.g. Drop, Verse 1, Chorus, Bridge
          sectionChanged = true;
        }
        rest = rest.slice(m[0].length);
      }
      const text = rest.trim();

      if (times.length) {
        // One or more onsets begin here. Last one accumulates trailing text.
        times.forEach((t) => {
          const o = { timeMs: t, text: '', section };
          onsets.push(o);
          pending = o;
        });
        if (text) pending.text = text;
      } else if (sectionChanged) {
        // A bare [Section] line. If an onset is still waiting for its text,
        // re-home it into the section that follows the timestamp.
        if (pending && !pending.text) pending.section = section;
        if (text && pending && !pending.text) pending.text = text;
      } else if (pending) {
        // Continuation line: text for the most recent onset.
        pending.text = pending.text ? pending.text + ' ' + text : text;
      }
    });

    const clean = onsets
      .filter((o) => o.text)
      .sort((a, b) => a.timeMs - b.timeMs);

    return { meta, onsets: clean };
  }

  // Deterministic lane pattern — feels authored, not random, and reproducible.
  const LANE_SEQ = [0, 2, 1, 3, 2, 0, 3, 1, 0, 3, 1, 2];

  function matchesMandatory(label, words) {
    const l = label.toLowerCase();
    return words.some((w) => l.includes(w.toLowerCase()));
  }

  // Section -> filler density (notes per beat) for beat-fill.
  function fillDensity(section) {
    const s = (section || '').toLowerCase();
    if (s.includes('drop') || s.includes('chorus')) return 1; // every beat
    if (s.includes('bridge')) return 0.5; // every other beat
    return 0.5;
  }

  /**
   * Build a chart from parsed onsets + level config.
   * Returns { notes, durationMs, sections }.
   * Each note: { timeMs, lane, label, section, kind:'tap'|'beat', mandatory }.
   */
  function buildChart(parsed, config) {
    const cfg = config || {};
    const mandatoryWords = cfg.mandatoryWords || [];
    const bpm = cfg.bpm || 120;
    const beatMs = 60000 / bpm;
    const beatFill = cfg.beatFill !== false;

    const onsets = parsed.onsets;
    const notes = [];
    let prevLane = -1;

    onsets.forEach((o, i) => {
      let lane = LANE_SEQ[i % LANE_SEQ.length];
      if (lane === prevLane) lane = (lane + 1) % 4;
      prevLane = lane;
      notes.push({
        timeMs: o.timeMs,
        lane,
        label: o.text,
        section: o.section,
        kind: 'tap',
        mandatory: matchesMandatory(o.text, mandatoryWords),
      });
    });

    // Beat-fill: drop filler BEAT notes onto the grid inside instrumental gaps.
    if (beatFill) {
      const fillers = [];
      for (let i = 0; i < onsets.length - 1; i++) {
        const a = onsets[i];
        const b = onsets[i + 1];
        const gap = b.timeMs - a.timeMs;
        if (gap < beatMs * 1.8) continue; // not a real gap
        const density = fillDensity(a.section);
        const step = beatMs / density;
        let t = a.timeMs + step;
        let k = 0;
        while (t < b.timeMs - beatMs * 0.4) {
          let lane = LANE_SEQ[(i + k + 5) % LANE_SEQ.length];
          if (lane === prevLane) lane = (lane + 2) % 4;
          prevLane = lane;
          fillers.push({
            timeMs: Math.round(t),
            lane,
            label: '',
            section: a.section,
            kind: 'beat',
            mandatory: false,
          });
          t += step;
          k++;
        }
      }
      notes.push(...fillers);
    }

    notes.sort((a, b) => a.timeMs - b.timeMs);

    const lengthMs = parseLength(parsed.meta.length);
    const lastMs = notes.length ? notes[notes.length - 1].timeMs : 0;
    const durationMs = Math.max(lengthMs, lastMs + 3000);

    const sections = [];
    let cur = null;
    notes.forEach((n) => {
      if (!cur || cur.section !== n.section) {
        cur = { section: n.section, startMs: n.timeMs };
        sections.push(cur);
      }
    });

    return { notes, durationMs, sections };
  }

  function parseLength(str) {
    if (!str) return 0;
    const m = String(str).match(/(\d+):(\d+(?:\.\d+)?)/);
    return m ? toMs(m[1], m[2]) : 0;
  }

  TTC.parseLRC = parseLRC;
  TTC.buildChart = buildChart;
})(window);
