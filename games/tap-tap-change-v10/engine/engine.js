/* ============================================================================
 * TapTapChange — shared rhythm engine
 * ----------------------------------------------------------------------------
 * A self-contained, build-free engine. A level HTML defines a CONFIG (NPC,
 * lanes, bar mode, theme, BPM, mandatory words, dialogue, embedded LRC) and
 * calls TTC.boot(CONFIG). Works on GitHub Pages and from file:// (LRC is
 * embedded, so no fetch/CORS is required; only the audio file is loaded).
 *
 * Scoring:  PERFECT (±105ms) = 300 × mult,  GOOD (±190ms) = 150 × mult.
 * Combo multipliers: 2× at 5, 4× at 12, 8× at 24.
 * Audio clock uses audio.currentTime when live; falls back to frame-delta
 * accumulation so the game is fully playable without audio.
 * ==========================================================================*/
(function (global) {
  const TTC = (global.TTC = global.TTC || {});

  const KEYS = ['d', 'f', 'j', 'k'];
  const PERFECT_MS = 105;
  const GOOD_MS = 190;
  const APPROACH_MS = 1700; // time a note is visible before its hit time
  const DEFAULT_LANES = ['#ff4d6d', '#ffd23f', '#3fd2ff', '#9b5dff'];

  function multiplier(combo) {
    if (combo >= 24) return 8;
    if (combo >= 12) return 4;
    if (combo >= 5) return 2;
    return 1;
  }

  function mmss(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  class Game {
    constructor(config) {
      this.cfg = config;
      const parsed = TTC.parseLRC(config.lrc || '');
      this.chart = TTC.buildChart(parsed, config);
      this.notes = this.chart.notes.map((n) => ({ ...n, judged: false }));
      this.durationMs = this.chart.durationMs;
      this.laneColors = (config.theme && config.theme.laneColors) || DEFAULT_LANES;
      this.resistance = config.barMode === 'resistance';

      // Runtime state
      this.songMs = 0;
      this.running = false;
      this.ended = false;
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.bar = 0;
      this.counts = { perfect: 0, good: 0, miss: 0 };
      this.laneFlash = [0, 0, 0, 0];
      this.judgePop = null; // {text, color, at}
      this.currentLyric = '';
      this._lastFrame = 0;
      this._audioStarted = false;

      this.npc = new TTC.NPC({
        name: config.npc && config.npc.name,
        theme: config.theme,
        barMode: config.barMode,
        warmLines: config.warmLines,
        commandLines: config.commandLines,
        missLines: config.missLines,
        events: config.events,
      });

      this._buildDOM();
      this._bindInput();
      this._resize();
      global.addEventListener('resize', () => this._resize());
    }

    /* ----- DOM ----------------------------------------------------------- */
    _buildDOM() {
      const root = document.createElement('div');
      root.className = 'ttc-stage';
      root.innerHTML = `
        <canvas class="ttc-playfield"></canvas>
        <div class="ttc-topbar">
          <div class="ttc-song"><span class="ttc-title"></span><span class="ttc-section"></span></div>
          <div class="ttc-stats">
            <div class="ttc-score">0</div>
            <div class="ttc-meta"><span class="ttc-combo"></span><span class="ttc-acc">100%</span></div>
          </div>
        </div>
        <div class="ttc-barwrap">
          <div class="ttc-barlabel"></div>
          <div class="ttc-bar"><div class="ttc-bar-fill"></div></div>
        </div>
        <div class="ttc-npc-panel">
          <canvas class="ttc-npc"></canvas>
          <div class="ttc-npc-name"></div>
          <div class="ttc-npc-speech"></div>
        </div>
        <div class="ttc-judge"></div>
        <div class="ttc-karaoke"></div>
        <div class="ttc-overlay ttc-start">
          <div class="ttc-card">
            <div class="ttc-cw-tag">CONTENT WARNING</div>
            <h1 class="ttc-h1"></h1>
            <p class="ttc-cw"></p>
            <p class="ttc-howto">Tap <b>D F J K</b> (or touch the lanes) as notes reach the line.</p>
            <button class="ttc-btn ttc-begin">BEGIN</button>
            <a class="ttc-back" href="../index.html">&larr; Arcade</a>
          </div>
        </div>
        <div class="ttc-overlay ttc-end" hidden>
          <div class="ttc-card">
            <div class="ttc-rank"></div>
            <h1 class="ttc-h1 ttc-end-title">SET COMPLETE</h1>
            <div class="ttc-endstats"></div>
            <button class="ttc-btn ttc-retry">RETRY</button>
            <a class="ttc-back" href="../index.html">&larr; Arcade</a>
          </div>
        </div>`;
      document.body.appendChild(root);
      this.root = root;
      const q = (s) => root.querySelector(s);
      this.el = {
        canvas: q('.ttc-playfield'),
        npcCanvas: q('.ttc-npc'),
        title: q('.ttc-title'),
        section: q('.ttc-section'),
        score: q('.ttc-score'),
        combo: q('.ttc-combo'),
        acc: q('.ttc-acc'),
        barwrap: q('.ttc-barwrap'),
        barLabel: q('.ttc-barlabel'),
        barFill: q('.ttc-bar-fill'),
        npcName: q('.ttc-npc-name'),
        npcSpeech: q('.ttc-npc-speech'),
        judge: q('.ttc-judge'),
        karaoke: q('.ttc-karaoke'),
        start: q('.ttc-start'),
        end: q('.ttc-end'),
      };
      this.ctx = this.el.canvas.getContext('2d');
      this.npcCtx = this.el.npcCanvas.getContext('2d');

      this.el.title.textContent = this.cfg.songTitle || this.cfg.title || '';
      this.el.barLabel.textContent = this.cfg.barLabel || (this.resistance ? 'LIBERATION' : 'COMPLIANCE');
      this.el.npcName.textContent = (this.cfg.npc && this.cfg.npc.name) || '';
      root.querySelector('.ttc-h1').textContent = this.cfg.title || this.cfg.songTitle || '';
      root.querySelector('.ttc-cw').textContent =
        this.cfg.contentWarning ||
        'This level documents conversion-therapy tactics as satire. It does not endorse them.';
      root.style.setProperty('--accent', (this.cfg.theme && this.cfg.theme.accent) || '#7cf');
      this.el.barwrap.classList.toggle('resistance', this.resistance);

      root.querySelector('.ttc-begin').addEventListener('click', () => this.start());
      root.querySelector('.ttc-retry').addEventListener('click', () => this._restart());
    }

    _resize() {
      const dpr = Math.min(2, global.devicePixelRatio || 1);
      const r = this.root.getBoundingClientRect();
      this.W = r.width;
      this.H = r.height;
      const c = this.el.canvas;
      c.width = this.W * dpr;
      c.height = this.H * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const np = this.el.npcCanvas;
      const nr = np.getBoundingClientRect();
      np.width = nr.width * dpr;
      np.height = nr.height * dpr;
      this.npcCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.nW = nr.width;
      this.nH = nr.height;

      // Lane geometry
      const margin = Math.min(this.W * 0.06, 60);
      this.laneAreaX = margin;
      this.laneAreaW = this.W - margin * 2;
      this.laneW = this.laneAreaW / 4;
      this.hitY = this.H * 0.84;
      this.topY = this.H * 0.12;
    }

    /* ----- Input --------------------------------------------------------- */
    _bindInput() {
      this._onKey = (e) => {
        const k = e.key.toLowerCase();
        const lane = KEYS.indexOf(k);
        if (lane >= 0) {
          e.preventDefault();
          this._tap(lane);
        }
      };
      global.addEventListener('keydown', this._onKey);

      this.el.canvas.addEventListener('pointerdown', (e) => {
        if (!this.running) return;
        const r = this.el.canvas.getBoundingClientRect();
        const x = e.clientX - r.left;
        const lane = Math.floor((x - this.laneAreaX) / this.laneW);
        if (lane >= 0 && lane < 4) this._tap(lane);
      });
    }

    /* ----- Flow ---------------------------------------------------------- */
    start() {
      if (this.running) return;
      TTC.SFX.unlock();
      this.el.start.hidden = true;
      this.running = true;
      this._lastFrame = performance.now();

      const audio = new Audio();
      audio.src = this.cfg.audio;
      audio.preload = 'auto';
      this.audio = audio;
      audio.play().then(() => { this._audioStarted = true; }).catch(() => {
        // Audio blocked / missing — dt fallback keeps the game playable.
        this._audioStarted = false;
      });

      this._raf = requestAnimationFrame((t) => this._loop(t));
    }

    _restart() {
      cancelAnimationFrame(this._raf);
      if (this.audio) { this.audio.pause(); this.audio = null; }
      global.removeEventListener('keydown', this._onKey);
      this.root.remove();
      TTC.boot(this.cfg);
    }

    // Audio clock with dt fallback.
    _clock(now) {
      const dt = now - this._lastFrame;
      this._lastFrame = now;
      if (this.audio && this._audioStarted && !this.audio.paused && this.audio.currentTime > 0) {
        this.songMs = this.audio.currentTime * 1000 - (this.cfg.offsetMs || 0);
      } else {
        this.songMs += dt;
      }
    }

    _loop(now) {
      this._clock(now);
      this._updateNotes();
      this.npc.update(this.songMs, this.bar);
      this._render(now);
      this._updateHUD();

      if (this.songMs >= this.durationMs) { this._finish(); return; }
      this._raf = requestAnimationFrame((t) => this._loop(t));
    }

    _updateNotes() {
      // Miss notes that slid past the GOOD window unhit.
      for (const n of this.notes) {
        if (!n.judged && this.songMs > n.timeMs + GOOD_MS) {
          n.judged = true;
          this._registerMiss();
        }
      }
      // Update current karaoke lyric (last tap note with a label).
      let lyric = '';
      for (const n of this.notes) {
        if (n.label && n.timeMs <= this.songMs + 40) lyric = n.label;
        else if (n.timeMs > this.songMs + 40) break;
      }
      this.currentLyric = lyric;
    }

    _tap(lane) {
      if (!this.running) return;
      this.laneFlash[lane] = performance.now();
      // Nearest unjudged note in this lane within GOOD window.
      let best = null, bestDist = Infinity;
      for (const n of this.notes) {
        if (n.judged || n.lane !== lane) continue;
        const d = Math.abs(n.timeMs - this.songMs);
        if (d < bestDist) { bestDist = d; best = n; }
        if (n.timeMs - this.songMs > GOOD_MS) break;
      }
      if (!best || bestDist > GOOD_MS) return; // empty tap, no penalty

      best.judged = true;
      const quality = bestDist <= PERFECT_MS ? 'perfect' : 'good';
      this._registerHit(quality, best);
    }

    _registerHit(quality, note) {
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      const mult = multiplier(this.combo);
      const base = quality === 'perfect' ? 300 : 150;
      this.score += base * mult;
      this.counts[quality]++;

      // Bar fills gradually across the whole song (slow coercion / slow
      // liberation); mandatory hits push harder + react the NPC.
      const gain = quality === 'perfect' ? 0.003 : 0.0017;
      this.bar = Math.min(1, this.bar + gain + (note.mandatory ? 0.004 : 0));
      if (note.mandatory) {
        TTC.SFX.special();
        this.npc.unlockCommand();
      } else {
        TTC.SFX.hit(quality);
      }
      this._pop(quality === 'perfect' ? 'PERFECT' : 'GOOD',
        quality === 'perfect' ? '#fff' : this.laneColors[note.lane]);
    }

    _registerMiss() {
      this.combo = 0;
      this.counts.miss++;
      this.bar = Math.max(0, this.bar - 0.012);
      TTC.SFX.miss();
      this.npc.onMiss();
      this._pop('MISS', '#ff5468');
    }

    _pop(text, color) {
      this.judgePop = { text, color, at: performance.now() };
    }

    /* ----- Render -------------------------------------------------------- */
    _render(now) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.W, this.H);
      this._drawBackground(ctx);
      this._drawLanes(ctx, now);
      this._drawNotes(ctx);
      this._drawHitLine(ctx, now);
      this._drawNPC(now);
    }

    _drawBackground(ctx) {
      const th = this.cfg.theme || {};
      const bg1 = th.bg1 || '#0a0a12';
      const bg2 = th.bg2 || '#16101f';
      const g = ctx.createLinearGradient(0, 0, 0, this.H);
      g.addColorStop(0, bg1);
      g.addColorStop(1, TTC.mixHex(bg2, th.accent || '#7cf', this.bar * 0.25));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.W, this.H);

      // Atmosphere: compliance closes in (vignette tightens); resistance pulses out.
      const v = ctx.createRadialGradient(
        this.W / 2, this.H * 0.6, this.W * (this.resistance ? 0.5 - this.bar * 0.2 : 0.5),
        this.W / 2, this.H * 0.6, this.W * (this.resistance ? 0.9 : 0.75 - this.bar * 0.3));
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, `rgba(0,0,0,${0.35 + this.bar * 0.35})`);
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, this.W, this.H);
    }

    _drawLanes(ctx, now) {
      for (let i = 0; i < 4; i++) {
        const x = this.laneAreaX + i * this.laneW;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.018)' : 'rgba(255,255,255,0.04)';
        ctx.fillRect(x, 0, this.laneW, this.H);
        // Lane key flash
        const f = (now - this.laneFlash[i]) / 220;
        if (f >= 0 && f < 1) {
          ctx.save();
          ctx.globalAlpha = (1 - f) * 0.4;
          const lg = ctx.createLinearGradient(0, this.hitY - 200, 0, this.hitY);
          lg.addColorStop(0, 'rgba(0,0,0,0)');
          lg.addColorStop(1, this.laneColors[i]);
          ctx.fillStyle = lg;
          ctx.fillRect(x, this.hitY - 200, this.laneW, 200);
          ctx.restore();
        }
        // Lane separators
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x, this.H);
        ctx.stroke();
      }
    }

    _drawNotes(ctx) {
      const span = this.hitY - this.topY;
      for (const n of this.notes) {
        if (n.judged) continue;
        const rel = n.timeMs - this.songMs;
        if (rel > APPROACH_MS || rel < -GOOD_MS) continue;
        const prog = 1 - rel / APPROACH_MS; // 0 top -> 1 hit line
        const y = this.topY + prog * span;
        const cx = this.laneAreaX + n.lane * this.laneW + this.laneW / 2;
        const isBeat = n.kind === 'beat';
        const w = isBeat ? this.laneW * 0.34 : this.laneW * 0.62;
        const h = isBeat ? 12 : 20;
        const color = this.laneColors[n.lane];

        ctx.save();
        ctx.globalAlpha = isBeat ? 0.5 : 1;
        if (n.mandatory) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 18;
        }
        ctx.fillStyle = color;
        roundRect(ctx, cx - w / 2, y - h / 2, w, h, isBeat ? 4 : 7);
        ctx.fill();
        if (n.mandatory) {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();

        // Lyric label above non-beat notes (the karaoke you tap).
        if (!isBeat && n.label && rel < APPROACH_MS * 0.7) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (APPROACH_MS * 0.7 - rel) / 400);
          ctx.fillStyle = n.mandatory ? '#fff' : 'rgba(255,255,255,0.75)';
          ctx.font = `${n.mandatory ? 700 : 500} 13px ui-monospace, monospace`;
          ctx.textAlign = 'center';
          ctx.fillText(n.label.length > 16 ? n.label.slice(0, 16) + '…' : n.label, cx, y - 16);
          ctx.restore();
        }
      }
    }

    _drawHitLine(ctx, now) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.laneAreaX, this.hitY);
      ctx.lineTo(this.laneAreaX + this.laneAreaW, this.hitY);
      ctx.stroke();
      // Lane targets + key letters
      for (let i = 0; i < 4; i++) {
        const cx = this.laneAreaX + i * this.laneW + this.laneW / 2;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.strokeStyle = this.laneColors[i];
        ctx.lineWidth = 2;
        roundRect(ctx, cx - this.laneW * 0.32, this.hitY - 16, this.laneW * 0.64, 32, 8);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.font = '700 14px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(KEYS[i].toUpperCase(), cx, this.hitY + 5);
      }
      ctx.restore();

      // Floating judgment popup
      if (this.judgePop) {
        const age = (now - this.judgePop.at) / 650;
        if (age < 1) {
          ctx.save();
          ctx.globalAlpha = 1 - age;
          ctx.fillStyle = this.judgePop.color;
          ctx.font = '800 30px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(this.judgePop.text, this.W / 2, this.hitY - 70 - age * 30);
          ctx.restore();
        }
      }
    }

    _drawNPC(now) {
      const ctx = this.npcCtx;
      ctx.clearRect(0, 0, this.nW, this.nH);
      this.npc.draw(ctx, 0, 0, this.nW, this.nH, this.bar, now);
    }

    /* ----- HUD ----------------------------------------------------------- */
    _updateHUD() {
      this.el.score.textContent = this.score.toLocaleString();
      const mult = multiplier(this.combo);
      this.el.combo.textContent = this.combo > 1 ? `${this.combo} combo ×${mult}` : '';
      const judged = this.counts.perfect + this.counts.good + this.counts.miss;
      const acc = judged ? Math.round(((this.counts.perfect + this.counts.good * 0.5) / judged) * 100) : 100;
      this.el.acc.textContent = acc + '%';
      this.el.section.textContent = this._sectionAt(this.songMs);
      this.el.barFill.style.height = (this.bar * 100).toFixed(1) + '%';
      this.el.npcSpeech.textContent = this.npc.speaking ? this.npc.line : '';
      this.el.npcSpeech.classList.toggle('show', this.npc.speaking);
    }

    _sectionAt(ms) {
      let s = '';
      for (const sec of this.chart.sections) {
        if (sec.startMs <= ms) s = sec.section; else break;
      }
      return s;
    }

    _finish() {
      this.running = false;
      this.ended = true;
      cancelAnimationFrame(this._raf);
      if (this.audio) this.audio.pause();
      const judged = this.counts.perfect + this.counts.good + this.counts.miss || 1;
      const acc = ((this.counts.perfect + this.counts.good * 0.5) / judged) * 100;
      const rank = acc >= 95 ? 'S' : acc >= 88 ? 'A' : acc >= 75 ? 'B' : acc >= 60 ? 'C' : 'D';
      this.el.end.querySelector('.ttc-rank').textContent = rank;
      this.el.end.querySelector('.ttc-endstats').innerHTML = `
        <div><span>${this.score.toLocaleString()}</span>SCORE</div>
        <div><span>${this.maxCombo}</span>MAX COMBO</div>
        <div><span>${acc.toFixed(1)}%</span>ACCURACY</div>
        <div class="ttc-breakdown">
          <em style="color:#fff">${this.counts.perfect} PERFECT</em>
          <em style="color:#7fd">${this.counts.good} GOOD</em>
          <em style="color:#f57">${this.counts.miss} MISS</em>
        </div>`;
      this.el.end.hidden = false;
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  TTC.boot = function (config) {
    const game = new Game(config);
    TTC.current = game; // handle for tools / debugging
    return game;
  };
  TTC.Game = Game;
})(window);
