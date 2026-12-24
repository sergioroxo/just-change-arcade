// ═══════════════════════════════════════════════════════════════════
// TapTapChange Engine  v3.0
// Arcade rhythm engine for The Garden Gate / SOGICE song catalogue.
// ═══════════════════════════════════════════════════════════════════

(function () {
'use strict';

/* ── tiny math utils ──────────────────────────────────────────── */
const lerp  = (a,b,t) => a + (b-a)*t;
const clamp = (v,lo,hi) => Math.max(lo, Math.min(hi, v));
const lerpC = (a,b,t) => [
  Math.round(lerp(a[0],b[0],t)),
  Math.round(lerp(a[1],b[1],t)),
  Math.round(lerp(a[2],b[2],t)),
];
const rgb  = ([r,g,b], a=1) => `rgba(${r},${g},${b},${a})`;
const rand = i => { const x = Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); };

/* ── Engine ────────────────────────────────────────────────────── */
class TapTapEngine {
  constructor(cfg) {
    this.cfg      = this._defaults(cfg);
    this.st       = this._initState();
    this._keys    = {};
    this._lastTs  = null;
    this._animId  = null;
    this.allNotes = [];

    /* NPC dialogue state */
    this._npc = { text:'', timer:0, voice:'WARM' };
    /* Screen shake */
    this._shake = { x:0, y:0, t:0 };
    /* Particles (separate from ring-fx) */
    this._parts = [];
    /* Mandatory countdown */
    this._mandCountdown = 0;
    /* Idle animation time */
    this._idleT = 0;

    this._buildDOM();
    this._buildNotes();
    this._setupAudio();
    this._setupInput();

    /* Run render loop immediately so start-screen shows live background */
    this._animId = requestAnimationFrame(ts => this._loop(ts));
  }

  /* ── defaults ─────────────────────────────────────────────────── */
  _defaults(cfg) {
    const m = cfg.mechanics || {};
    return { ...cfg, mechanics: {
      laneNames:        m.laneNames        || ['LEFT','MID','RIGHT'],
      laneKeys:         m.laneKeys         || ['z','x','c'],
      laneColors:       m.laneColors       || [[255,20,147],[57,255,20],[0,217,255]],
      barLabel:         m.barLabel         || 'METER',
      barMode:          m.barMode          || 'compliance',
      fallDur:          m.fallDur          ?? 1.75,
      perfectWin:       m.perfectWin       ?? 0.105,
      goodWin:          m.goodWin          ?? 0.190,
      mandatoryTimeout: m.mandatoryTimeout ?? 9.0,
      bgDark:           m.bgDark           || [4,5,12],
      bgMid:            m.bgMid            || [2,4,8],
      accentA:          m.accentA          || [255,213,91],
      accentB:          m.accentB          || [201,72,104],
    }};
  }

  /* ── state ────────────────────────────────────────────────────── */
  _initState() {
    return {
      phase:'START', t:0, audioSynced:false,
      bar:0, score:0, combo:0, maxCombo:0,
      hits:0, misses:0, taps:0, passiveCompliance:0,
      notes:[], notePtr:0, evtPtr:0, karPtr:0,
      beatPulse:0, beatPhase:0,
      flash:[0,0,0], fx:[],
      mandatory:null, mandPaused:false, mandElapsed:0,
      npcT:0, lastNpcT:-99,
      feedText:'', feedColor:'#fff', feedT:0,
      lastJudge:'', lastDelta:null,
      currentSection:null,
    };
  }

  /* ── DOM ──────────────────────────────────────────────────────── */
  _buildDOM() {
    this.cv  = document.getElementById('cv');
    this.ctx = this.cv.getContext('2d');
    this._el = {
      score:    document.getElementById('hud-score'),
      combo:    document.getElementById('hud-combo'),
      judge:    document.getElementById('hud-judge'),
      barFill:  document.getElementById('hud-bar-fill'),
      barLabel: document.getElementById('hud-bar-label'),
      npcBub:   document.getElementById('npc-bubble'),
      npcText:  document.getElementById('npc-text'),
      npcName:  document.getElementById('npc-name'),
      karaoke:  document.getElementById('karaoke-line'),
      feed:     document.getElementById('hit-feedback'),
      startScr: document.getElementById('start-screen'),
      endCard:  document.getElementById('end-card'),
      mandLbl:  document.getElementById('mandatory-label'),
    };
    const n = this.cfg.npc;
    if (this._el.barLabel) this._el.barLabel.textContent = this.cfg.mechanics.barLabel;
    if (this._el.npcName  && n) this._el.npcName.textContent = n.name || 'NPC';
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    const cv = this.cv;
    this.W   = cv.width  = window.innerWidth;
    this.H   = cv.height = window.innerHeight;
    this.VPX = this.W * 0.5;
    this.VPY = this.H * 0.17;
    this.HRY = this.H * 0.79;
    this.LW  = this.W / 3;
    this.LC  = [this.W/6, this.W/2, this.W*5/6];
  }

  /* ── notes ────────────────────────────────────────────────────── */
  _buildNotes() {
    const auth  = (this.cfg.notes || []).map(n => ({ ...n }));
    const fills = this._beatFill(auth);
    this.allNotes = [...auth, ...fills].sort((a,b) => a.t - b.t);
  }

  _beatFill(authored) {
    const bpm   = this.cfg.song?.bpm || 120;
    const dur   = this.cfg.song?.durationSeconds || 60;
    const beat  = 60 / bpm;
    const AC    = 0.40;  // clear radius around authored
    const MC    = 1.45;  // clear radius around mandatory
    const aTimes = authored.map(n => n.t);
    const mTimes = authored.filter(n => n.mandatory).map(n => n.t);
    const secs   = this.cfg.sections || [];
    const fills  = [];
    const seq    = [0,1,2,1,0,2,1,2,0,2,1,0];
    let li = 0;

    for (let t = 5.0; t < dur - 1.0;) {
      const sec  = secs.find(s => t >= s.t && t < s.end);
      const step = (sec?.type === 'chorus' || sec?.type === 'drop') ? 1
                 : (sec?.type === 'bridge') ? 1.5 : 2;
      const near = aTimes.some(a => Math.abs(a-t) < AC)
                || mTimes.some(m => Math.abs(m-t) < MC);
      if (!near) {
        fills.push({ t:parseFloat(t.toFixed(2)), lane:seq[li++%seq.length],
                     type:'BEAT', word:'', push:0.004, filler:true });
      }
      t += beat * step;
    }
    return fills;
  }

  /* ── audio ────────────────────────────────────────────────────── */
  _setupAudio() {
    const url = this.cfg.song?.audioUrl;
    this.audio = url ? new Audio(url) : null;
    if (this.audio) {
      this.audio.crossOrigin = 'anonymous';
      this.audio.preload = 'auto';
      this.audio.addEventListener('error', () => {
        console.warn('[TTC] Audio load failed — running on dt clock. Check path:', url);
      });
    }
    this._actx = null;
  }

  _initActx() {
    if (!this._actx) this._actx = new (window.AudioContext||window.webkitAudioContext)();
    if (this._actx.state === 'suspended') this._actx.resume();
  }

  _beep(freq, type, dur, vol, detune=0) {
    try {
      this._initActx();
      const g = this._actx.createGain();
      g.gain.setValueAtTime(vol, this._actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, this._actx.currentTime + dur);
      g.connect(this._actx.destination);
      const o = this._actx.createOscillator();
      o.type = type; o.frequency.value = freq; o.detune.value = detune;
      o.connect(g); o.start(); o.stop(this._actx.currentTime + dur);
    } catch(e) {}
  }

  _sfxHit(lane) {
    const freqs = [523,659,784];
    this._beep(freqs[lane]||659, 'triangle', 0.18, 0.18);
    this._beep(freqs[lane]*2||1318, 'sine', 0.08, 0.07, -200);
  }

  _sfxSpecial() {
    [523,659,784,1047].forEach((f,i)=>
      setTimeout(()=>this._beep(f,'sine',0.4,0.12), i*55));
  }

  _sfxMiss() {
    this._beep(180,'sawtooth',0.14,0.08);
    this._beep(130,'sawtooth',0.10,0.05,+300);
  }

  _sfxMandatory() {
    this._beep(220,'square',0.05,0.18);
    setTimeout(()=>this._beep(440,'square',0.05,0.18), 80);
    setTimeout(()=>this._beep(880,'square',0.05,0.18), 160);
  }

  /* ── input ────────────────────────────────────────────────────── */
  _setupInput() {
    const keys = this.cfg.mechanics.laneKeys;
    window.addEventListener('keydown', e => {
      const k = e.key.toLowerCase();
      if (this._keys[k]) return;
      this._keys[k] = true;
      const i = keys.indexOf(k);
      if (i >= 0) this._onTap(i);
      if (k==='arrowleft')  this._onTap(0);
      if (k==='arrowdown')  this._onTap(1);
      if (k==='arrowright') this._onTap(2);
    });
    window.addEventListener('keyup', e => { this._keys[e.key.toLowerCase()] = false; });

    this.cv.addEventListener('touchstart', e => {
      e.preventDefault();
      const r = this.cv.getBoundingClientRect();
      for (let i=0;i<e.changedTouches.length;i++) {
        const tx = e.changedTouches[i].clientX - r.left;
        this._onTap(clamp(Math.floor((tx/r.width)*3),0,2));
      }
    }, {passive:false});

    document.getElementById('start-btn')?.addEventListener('click', ()=>this._startGame());
    document.getElementById('retry-btn')?.addEventListener('click', ()=>this._retryGame());
  }

  /* ── lifecycle ────────────────────────────────────────────────── */
  _startGame() {
    Object.assign(this.st, this._initState());
    this.st.phase = 'PLAYING';
    this._parts   = [];
    this._npc     = { text:'', timer:0, voice:'WARM' };

    /* CSS phase */
    document.body.dataset.phase = 'playing';

    if (this.audio) {
      this.audio.currentTime = 0;
      this.audio.play().catch(err => {
        console.warn('[TTC] Audio play blocked:', err.message);
      });
    }
    this._lastTs = null;
  }

  _retryGame() {
    document.body.dataset.phase = '';
    this._buildNotes();
    if (this.audio) this.audio.pause();
    setTimeout(() => this._startGame(), 40);
  }

  _endGame() {
    const st = this.st;
    st.phase = 'END';
    if (this.audio) this.audio.pause();
    document.body.dataset.phase = 'ended';

    const s = (id,v) => { const e=document.getElementById(id); if(e) e.textContent=v; };
    s('end-score', st.score.toLocaleString());
    s('end-hits',  st.hits);
    s('end-combo', st.maxCombo+'×');
    const pct = st.taps>0 ? Math.round((st.hits/st.taps)*100) : 0;
    s('end-pct', pct+'%');
    s('end-passive', st.passiveCompliance>0 ? `AUTO-COMPLIED: ${st.passiveCompliance}×` : '');
  }

  /* ── loop ─────────────────────────────────────────────────────── */
  _loop(ts) {
    const dt = this._lastTs ? Math.min((ts-this._lastTs)/1000, 0.05) : 0.016;
    this._lastTs = ts;
    this._idleT += dt;

    if (this.st.phase === 'PLAYING') {
      this._tick(dt);
    }
    this._render(dt);
    this._animId = requestAnimationFrame(ts2 => this._loop(ts2));
  }

  /* ── tick ─────────────────────────────────────────────────────── */
  _tick(dt) {
    const st  = this.st;
    const mc  = this.cfg.mechanics;
    const bpm = this.cfg.song?.bpm || 120;
    const dur = this.cfg.song?.durationSeconds || 60;

    /* ── game clock ──────────────────────────────── */
    if (!st.mandPaused) {
      /* CRITICAL FIX: Use audio.currentTime only when audio is ACTUALLY playing.
         If audio fails (path error, CORS, etc.) fall back to dt accumulation.
         This makes the game fully playable without audio. */
      const audioLive = this.audio
        && !this.audio.paused
        && this.audio.readyState >= 2
        && this.audio.currentTime > 0.02;

      if (audioLive) {
        st.t = this.audio.currentTime;
        st.audioSynced = true;
      } else {
        st.t += dt;
      }
    } else {
      st.mandElapsed += dt;
      this._mandCountdown = mc.mandatoryTimeout - st.mandElapsed;
      if (st.mandElapsed >= mc.mandatoryTimeout) this._autoComply(st.mandatory);
    }

    /* ── beat ────────────────────────────────────── */
    const bi = 60/bpm;
    const prevBeat = Math.floor((st.t-dt)/bi);
    const currBeat = Math.floor(st.t/bi);
    if (currBeat > prevBeat && st.t > 0.5) {
      st.beatPulse  = 1;
      st.beatPhase  = (st.beatPhase+1) % 4;
    }
    st.beatPulse = Math.max(0, st.beatPulse - dt*6);

    /* ── systems ─────────────────────────────────── */
    this._spawnNotes();
    this._updateNotes(dt);
    this._fireEvents();
    this._updateKaraoke();

    /* ── timers ──────────────────────────────────── */
    st.npcT  = Math.max(0, st.npcT  - dt);
    st.feedT = Math.max(0, st.feedT - dt);
    this._npc.timer = Math.max(0, this._npc.timer - dt);
    st.flash = st.flash.map(f => Math.max(0, f-dt*7));

    /* ── particles ───────────────────────────────── */
    for (let i=this._parts.length-1; i>=0; i--) {
      const p = this._parts[i];
      p.x += p.vx*dt; p.y += p.vy*dt;
      p.vy += 380*dt;
      p.a  -= dt * p.fade;
      p.r  -= dt * 18;
      if (p.a<=0||p.r<=0) this._parts.splice(i,1);
    }

    /* ── ring FX ─────────────────────────────────── */
    for (let i=st.fx.length-1; i>=0; i--) {
      const f = st.fx[i];
      f.r += f.maxR*dt*3.8;
      f.a -= dt*3.2;
      if (f.a<=0) st.fx.splice(i,1);
    }

    /* ── shake decay ─────────────────────────────── */
    this._shake.t = Math.max(0, this._shake.t - dt*8);

    /* ── hide old DOM feedback ───────────────────── */
    if (st.npcT<=0 && this._el.npcBub) this._el.npcBub.style.opacity='0';
    if (st.feedT<=0 && this._el.feed)  this._el.feed.style.opacity='0';

    /* ── end check ───────────────────────────────── */
    const done = this.audio
      ? (this.audio.ended||(this.audio.duration>0&&this.audio.currentTime>=this.audio.duration-0.3))
      : st.t >= dur;
    if (done && st.t > 5) this._endGame();
  }

  /* ── notes ────────────────────────────────────────────────────── */
  _spawnNotes() {
    const st=this.st, fd=this.cfg.mechanics.fallDur;
    while (st.notePtr < this.allNotes.length) {
      const c = this.allNotes[st.notePtr];
      if (st.t >= c.t - fd - 0.08) {
        st.notes.push({...c, targetTime:c.t, state:'ACTIVE', hitResult:null, hitTime:null});
        st.notePtr++;
      } else break;
    }
  }

  _updateNotes(dt) {
    const st=this.st, mc=this.cfg.mechanics;
    for (const n of st.notes) {
      if (n.state !== 'ACTIVE') continue;
      const diff = st.t - n.targetTime;

      if (n.mandatory && diff >= 0 && !st.mandPaused) {
        n.state       = 'FROZEN';
        st.mandatory  = n;
        st.mandPaused = true;
        st.mandElapsed= 0;
        this._mandCountdown = mc.mandatoryTimeout;
        if (this.audio) this.audio.pause();
        const key = mc.laneKeys[n.lane].toUpperCase();
        if (this._el.mandLbl) {
          this._el.mandLbl.textContent = `[ ${key} ] — ${n.word||n.type}`;
          this._el.mandLbl.style.display='block';
        }
        this._shake.t = 1; this._sfxMandatory();
        continue;
      }

      if (!n.mandatory && diff > mc.goodWin+0.06) {
        n.state = 'MISSED'; n.hitTime = st.t;
        this._onMiss(n);
      }
    }
    /* prune resolved */
    for (let i=st.notes.length-1; i>=0; i--) {
      const n=st.notes[i];
      if ((n.state==='HIT'||n.state==='MISSED') && n.hitTime!==null && st.t-n.hitTime>0.9)
        st.notes.splice(i,1);
    }
  }

  _onTap(lane) {
    const st = this.st;
    if (st.phase === 'START') { this._startGame(); return; }
    if (st.phase !== 'PLAYING') return;

    /* mandatory resolution */
    if (st.mandatory && st.mandPaused) {
      if (st.mandatory.lane === lane) this._resolveMandatory(st.mandatory, true);
      else {
        /* wrong lane — buzz */
        this._sfxMiss();
        this._shake.t = 0.3;
      }
      return;
    }

    this._checkHit(lane);
    st.flash[lane] = 1;
  }

  _checkHit(lane) {
    const st=this.st, mc=this.cfg.mechanics;
    let best=null, bd=Infinity;
    for (const n of st.notes) {
      if (n.state!=='ACTIVE'||n.lane!==lane||n.mandatory) continue;
      const d = Math.abs(st.t - n.targetTime);
      if (d<bd) { best=n; bd=d; }
    }
    if (!best) {
      this._showFeed('EMPTY','rgba(245,240,232,0.35)');
      return;
    }
    if (bd<=mc.perfectWin)  this._resolveNote(best,'PERFECT');
    else if (bd<=mc.goodWin) this._resolveNote(best,'GOOD');
    else {
      const dir = st.t < best.targetTime ? 'EARLY' : 'LATE';
      this._showFeed(dir,'rgba(245,240,232,0.45)');
    }
  }

  _resolveNote(n, rating) {
    const st=this.st, mc=this.cfg.mechanics;
    n.state='HIT'; n.hitResult=rating; n.hitTime=st.t;

    const push = (n.push||0.012) * (rating==='PERFECT' ? 1.0 : 0.6);
    st.bar = clamp(st.bar+push, 0, 1);
    st.taps++; st.combo++;
    if (st.combo>st.maxCombo) st.maxCombo=st.combo;
    const m = this._mult();
    st.score += (rating==='PERFECT'?300:150)*m;
    st.hits++;
    st.lastJudge=rating; st.lastDelta=st.t-n.targetTime;

    this._showFeed(rating, rating==='PERFECT'?'#ffd55b':'#88ccff');
    this._spawnFx(n);
    this._burst(n);
    this._sfxHit(n.lane);

    if (st.t-st.lastNpcT>3.5) {
      const npc=this.cfg.npc;
      if (npc) {
        const pool = (n.type==='SPECIAL'||st.bar>0.55) ? npc.commandLines : npc.warmLines;
        if (pool?.length) {
          const t=pool[(st.hits+n.lane*3)%pool.length];
          this._showNPC(t, n.type==='SPECIAL'?'COMMAND':'WARM');
        }
      }
    }
    this._updateHUD();
  }

  _onMiss(n) {
    const st=this.st;
    st.taps++; st.misses++; st.combo=0;
    st.lastJudge='MISS'; st.lastDelta=null;
    this._showFeed('MISS','rgba(201,72,104,0.9)');
    this._sfxMiss();
    if (st.t-st.lastNpcT>4.0) {
      const npc=this.cfg.npc;
      if (npc?.missLines?.length) {
        const t=npc.missLines[Math.floor(Math.random()*npc.missLines.length)];
        this._showNPC(t,'WARM');
      }
    }
    this._updateHUD();
  }

  _resolveMandatory(n, byPlayer) {
    const st=this.st, mc=this.cfg.mechanics;
    n.state='HIT'; n.hitTime=st.t;
    st.mandatory=null; st.mandPaused=false; st.mandElapsed=0;
    if (this._el.mandLbl) this._el.mandLbl.style.display='none';
    if (this.audio) this.audio.play().catch(()=>{});
    st.bar = clamp(st.bar+(n.push||0.07),0,1);
    if (byPlayer) {
      n.hitResult='PERFECT';
      st.taps++; st.combo++;
      if (st.combo>st.maxCombo) st.maxCombo=st.combo;
      st.score += 500*this._mult();
      st.hits++; st.lastJudge='PERFECT';
      this._showFeed('PERFECT!','#ffd55b');
      this._sfxSpecial();
      this._burst(n, 40);
    } else {
      n.hitResult='AUTO';
      st.passiveCompliance++;
      st.taps++; st.combo=0;
      st.lastJudge='AUTO';
      this._showFeed('AUTO-COMPLIED','#c94868');
      this._sfxMiss();
    }
    this._spawnFx(n);
    this._updateHUD();
  }

  _autoComply(n) { if(n) this._resolveMandatory(n,false); }
  _mult() { const c=this.st.combo; return c>=24?8:c>=12?4:c>=5?2:1; }

  /* ── events & karaoke ────────────────────────────────────────── */
  _fireEvents() {
    const st=this.st, evts=this.cfg.events||[];
    while (st.evtPtr<evts.length && st.t>=evts[st.evtPtr].t) {
      const ev=evts[st.evtPtr];
      if (ev.event==='NPC') this._showNPC(ev.text, ev.voice||'WARM');
      st.evtPtr++;
    }
    const secs=this.cfg.sections||[];
    st.currentSection = secs.find(s=>st.t>=s.t&&st.t<s.end)||null;
  }

  _updateKaraoke() {
    const cues=this.cfg.karaoke||[];
    if (!cues.length) return;
    let cur=cues[0];
    for (const c of cues) { if(this.st.t>=c.t) cur=c; else break; }
    if (this._el.karaoke) this._el.karaoke.textContent = cur.line;
  }

  /* ── HUD / feedback ───────────────────────────────────────────── */
  _showNPC(text, voice) {
    const st=this.st;
    st.npcT=4.5; st.lastNpcT=st.t;
    this._npc = { text, timer:4.5, voice };
    if (this._el.npcBub && this._el.npcText) {
      this._el.npcText.textContent = text;
      this._el.npcBub.className = voice==='COMMAND'?'command':'';
      this._el.npcBub.style.cssText = 'display:block;opacity:1;';
    }
  }

  _showFeed(text, color) {
    this.st.feedT=0.6; this.st.feedText=text; this.st.feedColor=color;
    if (this._el.feed) {
      this._el.feed.textContent=text;
      this._el.feed.style.color=color;
      this._el.feed.style.cssText='display:block;opacity:1;';
    }
  }

  _updateHUD() {
    const st=this.st, mc=this.cfg.mechanics;
    const mul=this._mult(), pct=Math.round(st.bar*100);
    if (this._el.score) this._el.score.textContent = st.score.toLocaleString();
    if (this._el.combo) this._el.combo.textContent = st.combo>=2?`${st.combo} ×${mul}`:'';
    if (this._el.judge) {
      this._el.judge.textContent = st.lastDelta===null
        ? st.lastJudge
        : `${st.lastJudge}  ${Math.round(Math.abs(st.lastDelta)*1000)}ms`;
    }
    if (this._el.barFill) {
      this._el.barFill.style.width = pct+'%';
      if (mc.barMode==='compliance') {
        this._el.barFill.style.background = pct<40?'#c9a227':pct<70?'#e07030':'#c94868';
      } else {
        this._el.barFill.style.background = pct<40?'#2f8dff':pct<70?'#39ff14':'#00d9ff';
      }
    }
  }

  /* ── FX ───────────────────────────────────────────────────────── */
  _spawnFx(n) {
    const p = this._notePos(n);
    this.st.fx.push({x:p.x,y:p.y,r:0,maxR:this.LW*0.30,a:1,lane:n.lane});
  }

  _burst(n, count=18) {
    const p   = this._notePos(n);
    const lc  = this.cfg.mechanics.laneColors[n.lane];
    for (let i=0; i<count; i++) {
      const ang  = (Math.PI*2*i/count) + Math.random()*0.4;
      const spd  = 80 + Math.random()*200;
      const size = 2 + Math.random()*4;
      this._parts.push({
        x:p.x, y:p.y,
        vx:Math.cos(ang)*spd, vy:Math.sin(ang)*spd - 60,
        r:size, a:1, fade: 1.5+Math.random()*2,
        col: `rgb(${lc[0]+(Math.random()*60-30|0)},${lc[1]+(Math.random()*60-30|0)},${lc[2]+(Math.random()*60-30|0)})`,
      });
    }
  }

  /* ── render ───────────────────────────────────────────────────── */
  _render(dt) {
    const { ctx, W, H, st } = this;
    const conv = st.phase==='PLAYING' ? st.bar : 0;

    /* screen shake */
    const sk = this._shake;
    ctx.save();
    if (sk.t > 0) {
      const mag = sk.t * 8;
      ctx.translate(
        (Math.random()*2-1)*mag,
        (Math.random()*2-1)*mag
      );
    }

    const mc  = this.cfg.mechanics;
    const bg  = lerpC(mc.bgDark, mc.bgMid, conv*0.5);
    ctx.fillStyle = rgb(bg);
    ctx.fillRect(0,0,W,H);

    this._drawAtmosphere(conv);
    this._drawGrid(conv);
    this._drawLanes(conv);
    this._drawHitRings(conv);
    this._drawNotes(conv);
    this._drawRingFx();
    this._drawParticles();
    if (st.mandPaused) this._drawMandatoryOverlay();
    this._drawNPCPortrait(conv);
    this._drawCanvasHUD(conv);
    this._drawScanlines();

    ctx.restore();
  }

  /* ── atmosphere (aurora + stars) ─────────────────────────────── */
  _drawAtmosphere(conv) {
    const { ctx, W, H, VPX, VPY, st, _idleT } = this;
    const mc  = this.cfg.mechanics;
    const lc  = mc.laneColors;
    const t   = st.phase==='PLAYING' ? st.t : _idleT;

    ctx.save();
    ctx.globalCompositeOperation='lighter';

    /* three pulsing aurora blobs */
    for (let i=0;i<3;i++) {
      const ox  = Math.sin(t*0.08 + i*2.1) * W*0.06;
      const oy  = Math.cos(t*0.06 + i*1.7) * H*0.04;
      const cx  = W*(0.20+i*0.30) + ox;
      const cy  = H*(0.24+((i+1)%3)*0.08) + oy;
      const r   = Math.max(W,H)*(0.40+Math.sin(t*0.1+i)*0.05);
      const a   = (0.28+Math.sin(t*0.15+i*0.9)*0.06) * (1-conv*0.38);
      const g   = ctx.createRadialGradient(cx,cy,0,cx,cy,r);
      g.addColorStop(0,   rgb(lc[i], a));
      g.addColorStop(0.45,rgb(lc[i], a*0.25));
      g.addColorStop(1,  'rgba(0,0,0,0)');
      ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    }

    /* stars */
    for (let i=0;i<120;i++) {
      const x   = rand(i)*W;
      const y   = (0.04+rand(i+120)*0.56)*H;
      const r   = 0.5+rand(i+240)*1.8;
      const twk = Math.sin(t*0.9+i*0.37)*0.3;
      const a   = clamp((0.10+rand(i+360)*0.55+twk)*(1-conv*0.3), 0, 1);
      ctx.fillStyle=`rgba(255,255,255,${a})`;
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    }

    ctx.restore();

    /* beat flash from VP */
    if (st.beatPulse>0) {
      const g=ctx.createRadialGradient(VPX,VPY,0,VPX,VPY,H*0.6);
      g.addColorStop(0,`rgba(255,255,255,${st.beatPulse*0.09})`);
      g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    }
  }

  /* ── perspective grid ─────────────────────────────────────────── */
  _drawGrid(conv) {
    const { ctx, W, H, VPX, VPY, HRY, st } = this;
    const mc   = this.cfg.mechanics;
    const lc   = mc.laneColors;
    const t    = st.phase==='PLAYING' ? st.t : this._idleT;
    const spd  = (this.cfg.song?.bpm||120)/60;

    ctx.save();
    ctx.globalAlpha = 0.07 + conv*0.04;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth   = 0.5;

    /* horizontal perspective lines scrolling from VP */
    const N = 10;
    for (let i=0; i<N; i++) {
      const prog  = ((i/N + t*spd*0.04) % 1);
      const yLerp = lerp(VPY, HRY, prog);
      const xLerp = lerp(0, W, prog);
      ctx.beginPath();
      ctx.moveTo(VPX,  yLerp);
      ctx.lineTo(0,    yLerp + (HRY-VPY)*(1-prog)*0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(VPX, yLerp);
      ctx.lineTo(W,   yLerp + (HRY-VPY)*(1-prog)*0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ── lane beams ───────────────────────────────────────────────── */
  _drawLanes(conv) {
    const { ctx, W, H, VPX, VPY, HRY, LW, LC, st } = this;
    const mc   = this.cfg.mechanics;
    const lc   = mc.laneColors;
    const padR = clamp(LW*0.148, 38, 76);
    const tw   = clamp(W*0.006, 3, 7);

    for (let i=0;i<3;i++) {
      const col = lc[i];
      const cx  = LC[i];
      const fl  = st.phase==='PLAYING' ? st.flash[i] : 0;
      const bh  = padR * 0.75;

      ctx.save();
      ctx.globalCompositeOperation='lighter';

      /* lane fill beam */
      ctx.beginPath();
      ctx.moveTo(cx-bh, HRY+padR*0.44);
      ctx.lineTo(cx+bh, HRY+padR*0.44);
      ctx.lineTo(VPX+tw, VPY);
      ctx.lineTo(VPX-tw, VPY);
      ctx.closePath();

      const beam=ctx.createLinearGradient(VPX,VPY,cx,HRY);
      beam.addColorStop(0,    rgb(col, 0.02));
      beam.addColorStop(0.40, rgb(col, 0.11));
      beam.addColorStop(0.72, rgb(col, 0.32));
      beam.addColorStop(1,    rgb(col, 0.60+fl*0.30));
      ctx.fillStyle=beam;
      ctx.fill();

      /* edge glow lines */
      ctx.shadowColor=rgb(col,1); ctx.shadowBlur=20;
      ctx.strokeStyle=rgb(col, 0.55+fl*0.35);
      ctx.lineWidth=clamp(W*0.005,3,7);
      ctx.stroke();
      ctx.restore();
    }

    /* lane name labels */
    const fSize = clamp(LW*0.065,10,14);
    for (let i=0;i<3;i++) {
      const col=lc[i];
      const k=mc.laneKeys[i].toUpperCase();
      const nm=mc.laneNames[i];
      ctx.save();
      ctx.font=`900 ${fSize}px "Trebuchet MS",Arial,sans-serif`;
      ctx.fillStyle=rgb(col,0.55);
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.shadowColor=rgb(col,0.8); ctx.shadowBlur=8;
      ctx.fillText(`[${k}] ${nm}`, LC[i], HRY+clamp(LW*0.148,38,76)*0.68);
      ctx.restore();
    }
  }

  /* ── hit rings ────────────────────────────────────────────────── */
  _drawHitRings(conv) {
    const { ctx, HRY, LW, LC, st } = this;
    const mc   = this.cfg.mechanics;
    const lc   = mc.laneColors;
    const padR = clamp(LW*0.148, 38, 76);

    for (let i=0;i<3;i++) {
      const col = lc[i];
      const cx  = LC[i];
      const fl  = st.phase==='PLAYING' ? st.flash[i] : 0;
      const bp  = st.beatPulse*(st.beatPhase===i?1:0.3);
      const rr  = padR * (0.84 + bp*0.06 + fl*0.04);

      ctx.save();

      /* outer halo */
      const halo=ctx.createRadialGradient(cx,HRY,rr*0.3,cx,HRY,rr*1.6);
      halo.addColorStop(0, rgb(col, 0.14+fl*0.14));
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle=halo;
      ctx.beginPath(); ctx.arc(cx,HRY,rr*1.6,0,Math.PI*2); ctx.fill();

      /* inner dark circle (target zone) */
      ctx.fillStyle=`rgba(0,0,0,0.38)`;
      ctx.beginPath(); ctx.arc(cx,HRY,rr*0.78,0,Math.PI*2); ctx.fill();

      /* ring stroke */
      ctx.shadowColor=rgb(col,0.95); ctx.shadowBlur=18+fl*20+bp*10;
      ctx.strokeStyle=rgb(col, 0.75+fl*0.22+bp*0.1);
      ctx.lineWidth=3.5;
      ctx.beginPath(); ctx.arc(cx,HRY,rr,0,Math.PI*2); ctx.stroke();

      /* cross-hair */
      ctx.globalAlpha=0.18+fl*0.12;
      ctx.shadowBlur=0;
      ctx.strokeStyle=rgb(col,0.9);
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(cx-rr*0.55,HRY); ctx.lineTo(cx+rr*0.55,HRY);
      ctx.moveTo(cx,HRY-rr*0.55); ctx.lineTo(cx,HRY+rr*0.55);
      ctx.stroke();

      ctx.restore();
    }
  }

  /* ── note position ────────────────────────────────────────────── */
  _notePos(n) {
    const mc=this.cfg.mechanics;
    const p  = n.state==='FROZEN' ? 1
             : clamp(1-(n.targetTime-this.st.t)/mc.fallDur, 0, 1);
    return {
      x: lerp(this.VPX, this.LC[n.lane], p),
      y: lerp(this.VPY, this.HRY, p),
      r: lerp(4, clamp(this.LW*0.108, 24, 54), p),
      p,
    };
  }

  /* ── draw notes ───────────────────────────────────────────────── */
  _drawNotes(conv) {
    const { ctx, st } = this;
    const mc   = this.cfg.mechanics;
    const lc   = mc.laneColors;
    const cream= [245,240,232];

    /* Sort so early notes render below late ones */
    const visible = st.notes.filter(n => {
      if (n.state==='MISSED') return false;
      if (n.state==='HIT' && n.hitTime!==null && st.t-n.hitTime>0.14) return false;
      return true;
    });

    for (const n of visible) {
      const { x, y, r, p } = this._notePos(n);
      const col   = lc[n.lane];
      const isMand= n.mandatory && n.state!=='HIT';
      const isSp  = n.type==='SPECIAL';
      const isBeat= n.type==='BEAT';

      /* trail */
      if (p > 0.15 && !isMand) {
        ctx.save();
        ctx.globalCompositeOperation='lighter';
        const tr=ctx.createLinearGradient(this.VPX,this.VPY,x,y);
        tr.addColorStop(0,'rgba(0,0,0,0)');
        tr.addColorStop(1,rgb(col,0.12*p));
        ctx.fillStyle=tr;
        ctx.beginPath();
        ctx.moveTo(x-r*0.4,y); ctx.lineTo(this.VPX,this.VPY); ctx.lineTo(x+r*0.4,y);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      /* outer glow */
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      const gr=ctx.createRadialGradient(x,y,r*0.1,x,y,r*2.8);
      gr.addColorStop(0,   rgb(col, isMand?0.7:0.45));
      gr.addColorStop(0.5, rgb(col, 0.12));
      gr.addColorStop(1,  'rgba(0,0,0,0)');
      ctx.fillStyle=gr;
      ctx.beginPath(); ctx.arc(x,y,r*2.8,0,Math.PI*2); ctx.fill();
      ctx.restore();

      /* note body */
      ctx.save();
      ctx.shadowColor=rgb(col,1); ctx.shadowBlur=isMand?28:16;

      if (isMand) {
        /* diamond — mandatory */
        const pulse = 1 + Math.sin(Date.now()/140)*0.12;
        const dr    = r * 1.55 * pulse;
        const t_now = (Date.now()/400)%1;
        /* rotating glow */
        ctx.save();
        ctx.globalCompositeOperation='lighter';
        ctx.translate(x,y); ctx.rotate(t_now*Math.PI*2);
        for (let k=0;k<4;k++) {
          const g=ctx.createRadialGradient(dr*0.6,0,0,dr*0.6,0,dr*0.5);
          g.addColorStop(0,rgb([255,255,255],0.35));
          g.addColorStop(1,'rgba(0,0,0,0)');
          ctx.fillStyle=g; ctx.fillRect(0,-dr*0.5,dr,dr);
          ctx.rotate(Math.PI*0.5);
        }
        ctx.restore();
        /* diamond shape */
        ctx.fillStyle=`rgba(255,250,235,0.95)`;
        ctx.strokeStyle='#ffffff'; ctx.lineWidth=3;
        ctx.beginPath();
        ctx.moveTo(x,     y-dr);
        ctx.lineTo(x+dr*0.65, y);
        ctx.lineTo(x,     y+dr);
        ctx.lineTo(x-dr*0.65, y);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        /* word inside */
        if (n.word) {
          ctx.fillStyle='#ff1493';
          ctx.font=`900 ${clamp(r*0.6,8,13)}px "Trebuchet MS",Arial,sans-serif`;
          ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.shadowBlur=0;
          ctx.fillText(n.word.slice(0,12), x, y);
        }
      } else if (isSp) {
        /* special — star burst */
        const ang=Date.now()/600;
        ctx.translate(x,y); ctx.rotate(ang);
        const pts=6, or=r, ir=r*0.5;
        ctx.beginPath();
        for(let k=0;k<pts*2;k++){
          const a=(Math.PI/pts)*k, rr=(k%2===0?or:ir);
          if(k===0) ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);
          else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
        }
        ctx.closePath();
        ctx.fillStyle=rgb(mc.accentA,0.95);
        ctx.strokeStyle=rgb(col,0.95); ctx.lineWidth=2;
        ctx.fill(); ctx.stroke();
        ctx.setTransform(1,0,0,1,0,0);
      } else if (isBeat) {
        /* beat — small, subtle */
        ctx.globalAlpha=0.55+p*0.35;
        ctx.fillStyle=rgb(col,0.78);
        ctx.strokeStyle=rgb(col,0.88); ctx.lineWidth=1.5;
        ctx.beginPath(); ctx.arc(x,y,r*0.58,0,Math.PI*2);
        ctx.fill(); ctx.stroke();
      } else {
        /* LYRIC / MOVE — main note */
        const inner=ctx.createRadialGradient(x-r*0.3,y-r*0.3,0,x,y,r);
        inner.addColorStop(0,'rgba(255,255,255,0.92)');
        inner.addColorStop(0.55,rgb(cream,0.82));
        inner.addColorStop(1,rgb(col,0.6));
        ctx.fillStyle=inner;
        ctx.strokeStyle=rgb(col,0.95); ctx.lineWidth=2.5;
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fill(); ctx.stroke();
      }

      /* word label */
      if (!isBeat && n.word && p>0.50) {
        const fs=clamp(r*0.60,7,12);
        ctx.save();
        ctx.globalAlpha=Math.min(1,(p-0.50)*2.2);
        ctx.shadowBlur=0; ctx.shadowColor='transparent';
        ctx.fillStyle=isMand?'#ff1493':rgb(col,0.95);
        ctx.font=`900 ${fs}px "Trebuchet MS",Arial,sans-serif`;
        ctx.textAlign='center'; ctx.textBaseline='bottom';
        ctx.fillText(n.word.slice(0,14), x, isMand?y-r*1.8:y-r-5);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  /* ── ring FX ──────────────────────────────────────────────────── */
  _drawRingFx() {
    const { ctx, st } = this;
    const lc=this.cfg.mechanics.laneColors;
    for (const f of st.fx) {
      const col=lc[f.lane];
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=f.a*0.85;
      ctx.shadowColor=rgb(col,0.9); ctx.shadowBlur=14;
      ctx.strokeStyle=rgb(col,0.95);
      ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2); ctx.stroke();
      /* second ring */
      ctx.globalAlpha=f.a*0.4;
      ctx.beginPath(); ctx.arc(f.x,f.y,f.r*1.5,0,Math.PI*2); ctx.stroke();
      ctx.restore();
    }
  }

  /* ── particles ────────────────────────────────────────────────── */
  _drawParticles() {
    const { ctx } = this;
    for (const p of this._parts) {
      ctx.save();
      ctx.globalAlpha=p.a;
      ctx.fillStyle=p.col;
      ctx.shadowColor=p.col; ctx.shadowBlur=6;
      ctx.beginPath(); ctx.arc(p.x,p.y,Math.max(0.5,p.r),0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
  }

  /* ── mandatory overlay ────────────────────────────────────────── */
  _drawMandatoryOverlay() {
    const { ctx, W, H, st } = this;
    const mc  = this.cfg.mechanics;
    const man = st.mandatory;
    if (!man) return;
    const key = mc.laneKeys[man.lane].toUpperCase();
    const col = mc.laneColors[man.lane];
    const pulse= 0.55 + Math.sin(Date.now()/220)*0.12;

    /* dim overlay */
    ctx.save();
    ctx.fillStyle=`rgba(0,0,0,0.52)`;
    ctx.fillRect(0,0,W,H);

    /* border pulse */
    ctx.strokeStyle=rgb(col,pulse);
    ctx.lineWidth=clamp(W*0.012,6,16);
    ctx.shadowColor=rgb(col,0.9); ctx.shadowBlur=30;
    ctx.strokeRect(ctx.lineWidth/2,ctx.lineWidth/2,
                   W-ctx.lineWidth,H-ctx.lineWidth);

    /* central text */
    const cx=W/2, cy=H*0.42;
    ctx.shadowBlur=0;

    /* word bubble */
    const bubW=clamp(W*0.52,220,560), bubH=clamp(H*0.18,70,130);
    ctx.fillStyle=`rgba(0,0,0,0.78)`;
    ctx.strokeStyle=rgb(col,0.95); ctx.lineWidth=2; ctx.shadowBlur=0;
    ctx.beginPath(); this._roundRect(ctx,cx-bubW/2,cy-bubH/2,bubW,bubH,12);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle=rgb(col,1);
    ctx.font=`900 ${clamp(W*0.025,16,32)}px "Trebuchet MS",Arial,sans-serif`;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(man.word||'MANDATORY', cx, cy-bubH*0.15);

    ctx.fillStyle='rgba(245,240,232,0.88)';
    ctx.font=`700 ${clamp(W*0.017,11,20)}px "Trebuchet MS",Arial,sans-serif`;
    ctx.fillText(`PRESS  [ ${key} ]`, cx, cy+bubH*0.22);

    /* countdown bar */
    const pct = clamp(1 - this._mandCountdown/mc.mandatoryTimeout, 0, 1);
    const bw=bubW*0.78, bh=8, bx=cx-bw/2, by=cy+bubH*0.5+14;
    ctx.fillStyle='rgba(255,255,255,0.1)';
    this._roundRect(ctx,bx,by,bw,bh,4); ctx.fill();
    ctx.fillStyle=rgb(col,0.9);
    this._roundRect(ctx,bx,by,bw*pct,bh,4); ctx.fill();

    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x+r, y);
    ctx.arcTo(x+w,y,  x+w,y+h, r);
    ctx.arcTo(x+w,y+h,x,  y+h, r);
    ctx.arcTo(x,  y+h,x,  y,   r);
    ctx.arcTo(x,  y,  x+w,y,   r);
    ctx.closePath();
  }

  /* ── NPC portrait ─────────────────────────────────────────────── */
  _drawNPCPortrait(conv) {
    const { ctx, W, H } = this;
    const npc = this.cfg.npc;
    if (!npc) return;

    const mode    = this.cfg.mechanics.barMode;
    const npcLine = this._npc;
    const st      = this.st;
    const isComp  = (mode === 'compliance');

    /* portrait box — upper right, clear of lane 2 beam */
    const padR   = clamp(this.LW*0.148, 38, 76);
    const laneEdge = this.LC[2] + padR*0.82; /* right edge of rightmost lane */
    const margin   = clamp(W*0.012, 6, 14);
    const pw  = clamp(W - laneEdge - margin*2, 88, 186);
    const ph  = pw * 1.48;
    const px  = W - pw - margin;
    const py  = clamp(H*0.09, 28, 54);

    /* glitch offset for resistance songs */
    let gx=0, gy=0;
    if (!isComp && conv>0.35) {
      const glitchAmt = (conv-0.35)/0.65;
      if (Math.random() < glitchAmt*0.18) {
        gx = (Math.random()-0.5)*8*glitchAmt;
        gy = (Math.random()-0.5)*4*glitchAmt;
      }
    }

    ctx.save();
    ctx.translate(gx, gy);

    /* TV frame / border */
    const borderCol = isComp ? [241,54,134] : [57,255,20];
    ctx.shadowColor = rgb(borderCol, 0.8); ctx.shadowBlur = 16;
    ctx.strokeStyle = rgb(borderCol, 0.9);
    ctx.lineWidth   = 2;
    ctx.fillStyle   = isComp ? 'rgba(14,5,18,0.92)' : 'rgba(3,14,5,0.92)';
    this._roundRect(ctx, px, py, pw, ph, 6);
    ctx.fill(); ctx.stroke();

    /* channel badge */
    ctx.fillStyle = rgb(borderCol, 1);
    ctx.fillRect(px, py, pw*0.52, 16);
    ctx.fillStyle = isComp ? '#fff' : '#030407';
    ctx.font = `900 9px "Trebuchet MS",Arial,sans-serif`;
    ctx.textAlign='left'; ctx.textBaseline='middle';
    ctx.shadowBlur=0;
    ctx.fillText(isComp ? ' HOPE TV · LIVE' : ' ⬡ SIGNAL', px+6, py+8);

    /* clip portrait area */
    ctx.save();
    ctx.beginPath();
    this._roundRect(ctx, px+2, py+18, pw-4, ph-20, 4);
    ctx.clip();

    /* character bg */
    const bgGrad=ctx.createLinearGradient(px,py+18,px,py+ph);
    bgGrad.addColorStop(0, isComp?'rgba(24,8,28,1)':'rgba(4,18,6,1)');
    bgGrad.addColorStop(1, isComp?'rgba(8,3,12,1)':'rgba(2,8,3,1)');
    ctx.fillStyle=bgGrad;
    ctx.fillRect(px,py+18,pw,ph);

    /* glitch bands on resistance */
    if (!isComp && conv>0.4) {
      const ga = (conv-0.4)/0.6;
      if (Math.random()<ga*0.10) {
        const gy2=py+18+Math.random()*ph;
        const gw2=pw*0.5+Math.random()*pw*0.5;
        ctx.fillStyle=rgb(borderCol,0.08);
        ctx.fillRect(px,gy2,gw2,3+Math.random()*6);
      }
    }

    /* character drawing */
    this._drawCharacter(ctx, px, py+18, pw, ph-20, npcLine, conv, isComp);

    /* portrait scanlines */
    ctx.globalAlpha=0.08; ctx.fillStyle='#000';
    for (let ly=py+18; ly<py+ph; ly+=2) { ctx.fillRect(px,ly,pw,1); }
    ctx.globalAlpha=1;

    ctx.restore();

    /* NPC name plate */
    ctx.fillStyle=`rgba(0,0,0,0.7)`;
    ctx.fillRect(px, py+ph-20, pw, 20);
    ctx.fillStyle=rgb(borderCol,0.95);
    ctx.font=`900 ${clamp(pw*0.085,8,11)}px "Trebuchet MS",Arial,sans-serif`;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(npc.name, px+pw/2, py+ph-10);

    ctx.restore();

    /* speech bubble OUTSIDE the portrait */
    if (npcLine.text && npcLine.timer>0) {
      this._drawSpeechBubble(px, py, pw, ph, npcLine, conv, isComp, borderCol);
    }
  }

  _drawCharacter(ctx, bx, by, bw, bh, npcLine, conv, isComp) {
    /* Simple pixel-portrait character derived from NPC name */
    const npc   = this.cfg.npc;
    const name  = (npc?.name||'').toLowerCase();
    const speaking = npcLine.timer>0;
    const t     = Date.now()/1000;

    /* Derive style from name */
    const isJudge    = name.includes('judge')||name.includes('registry');
    const isPreacher = name.includes('rev')||name.includes('pastor')||name.includes('snip')||name.includes('bleach');
    const isClinical = name.includes('project')||name.includes('dr.');
    /* fallback = counselor */

    const cx = bx+bw/2;
    const headR = bw*0.25;
    const headY = by + bh*0.30;

    /* Skin */
    const skinCol   = isPreacher?'#d4b08a':'#e0c49a';
    const hairCol   = isJudge?'#d0d0d0':isPreacher?'#4a3010':'#1a1a2a';
    const clothCol  = isJudge?'#1a1a3a':isPreacher?'#2a1820':'#1e2230';
    const shirtCol  = '#f0eee8';
    const tieCol    = isJudge?'#2a2080':isPreacher?'#6a1820':'#8a1428';
    const accentCol = isComp?'#f13686':'#39ff14';

    /* body */
    ctx.save();
    /* suit / robe */
    ctx.fillStyle=clothCol;
    const bodyTop=headY+headR*0.85, bodyBot=by+bh;
    const shouldW=bw*0.72;
    ctx.beginPath();
    ctx.moveTo(cx-headR*0.4, bodyTop);
    ctx.lineTo(cx+headR*0.4, bodyTop);
    ctx.lineTo(cx+shouldW/2, bodyBot);
    ctx.lineTo(cx-shouldW/2, bodyBot);
    ctx.closePath(); ctx.fill();

    /* shirt / collar */
    ctx.fillStyle=shirtCol;
    ctx.beginPath();
    ctx.moveTo(cx-headR*0.22, bodyTop);
    ctx.lineTo(cx+headR*0.22, bodyTop);
    ctx.lineTo(cx+shouldW*0.13, bodyBot);
    ctx.lineTo(cx-shouldW*0.13, bodyBot);
    ctx.closePath(); ctx.fill();

    /* clergy collar for preacher */
    if (isPreacher) {
      ctx.fillStyle='#ffffff';
      ctx.fillRect(cx-headR*0.35, bodyTop, headR*0.70, headR*0.42);
      ctx.fillStyle=clothCol;
      ctx.beginPath();
      ctx.moveTo(cx-headR*0.22, bodyTop);
      ctx.lineTo(cx+headR*0.22, bodyTop);
      ctx.lineTo(cx, bodyTop+headR*0.38);
      ctx.closePath(); ctx.fill();
    } else {
      /* tie */
      ctx.fillStyle=tieCol;
      ctx.beginPath();
      ctx.moveTo(cx-headR*0.12, bodyTop+headR*0.1);
      ctx.lineTo(cx+headR*0.12, bodyTop+headR*0.1);
      ctx.lineTo(cx+headR*0.07, bodyTop+bh*0.32);
      ctx.lineTo(cx, bodyTop+bh*0.42);
      ctx.lineTo(cx-headR*0.07, bodyTop+bh*0.32);
      ctx.closePath(); ctx.fill();
    }

    /* lapel badge / judicial bar */
    if (!isPreacher) {
      ctx.fillStyle='#ffffff';
      ctx.fillRect(cx+shouldW*0.08, bodyTop+bh*0.08, shouldW*0.26, headR*0.38);
      ctx.fillStyle='#080814';
      ctx.font=`600 ${clamp(headR*0.16,5,8)}px monospace`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(isJudge?'REGISTRY':'HUSH-DOWN', cx+shouldW*0.21, bodyTop+bh*0.115);
    }

    /* head */
    ctx.fillStyle=skinCol;
    ctx.shadowColor='rgba(0,0,0,0.4)'; ctx.shadowBlur=8;
    ctx.beginPath(); ctx.ellipse(cx,headY,headR,headR*1.08,0,0,Math.PI*2); ctx.fill();
    ctx.shadowBlur=0;

    /* hair */
    ctx.fillStyle=hairCol;
    if (isJudge) {
      /* white wig style */
      ctx.fillStyle='#d8d8d8';
      ctx.beginPath(); ctx.ellipse(cx,headY-headR*0.2,headR*1.05,headR*0.75,0,Math.PI,0,true); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx-headR*0.9,headY+headR*0.1,headR*0.32,headR*0.55,0.3,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx+headR*0.9,headY+headR*0.1,headR*0.32,headR*0.55,-0.3,0,Math.PI*2); ctx.fill();
    } else if (isPreacher) {
      /* slicked side part */
      ctx.beginPath(); ctx.ellipse(cx+headR*0.1,headY-headR*0.25,headR*0.95,headR*0.65,0.1,Math.PI,0,true); ctx.fill();
    } else {
      /* professional neat hair */
      ctx.beginPath(); ctx.ellipse(cx,headY-headR*0.28,headR*0.95,headR*0.62,-0.05,Math.PI,0,true); ctx.fill();
    }

    /* glasses (counselor/clinical/judge) */
    if (!isPreacher) {
      const eyeY=headY-headR*0.08;
      ctx.strokeStyle='#888'; ctx.lineWidth=1.2;
      /* left lens */
      ctx.beginPath(); ctx.ellipse(cx-headR*0.38,eyeY,headR*0.26,headR*0.21,0,0,Math.PI*2); ctx.stroke();
      /* right lens */
      ctx.beginPath(); ctx.ellipse(cx+headR*0.38,eyeY,headR*0.26,headR*0.21,0,0,Math.PI*2); ctx.stroke();
      /* bridge */
      ctx.beginPath();
      ctx.moveTo(cx-headR*0.12,eyeY); ctx.lineTo(cx+headR*0.12,eyeY); ctx.stroke();
      /* arms */
      ctx.beginPath(); ctx.moveTo(cx-headR*0.64,eyeY); ctx.lineTo(cx-headR*0.85,eyeY+headR*0.08); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx+headR*0.64,eyeY); ctx.lineTo(cx+headR*0.85,eyeY+headR*0.08); ctx.stroke();

      /* pupils */
      ctx.fillStyle='#0a0a18';
      ctx.beginPath(); ctx.arc(cx-headR*0.38,eyeY,headR*0.09,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx+headR*0.38,eyeY,headR*0.09,0,Math.PI*2); ctx.fill();
    } else {
      /* simple eyes for preacher */
      const eyeY=headY-headR*0.08;
      ctx.fillStyle='#2a1818';
      ctx.beginPath(); ctx.ellipse(cx-headR*0.30,eyeY,headR*0.12,headR*0.09,0,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx+headR*0.30,eyeY,headR*0.12,headR*0.09,0,0,Math.PI*2); ctx.fill();
    }

    /* eyebrows — commanding */
    ctx.fillStyle=hairCol;
    const eyeY=headY-headR*0.08;
    const browY=eyeY-headR*0.26;
    const tilt = speaking ? (npcLine.voice==='COMMAND'?0.08:0) : 0;
    ctx.save();
    ctx.translate(cx-headR*0.38, browY);
    ctx.rotate(-tilt);
    ctx.fillRect(-headR*0.25,-headR*0.06,headR*0.5,headR*0.09);
    ctx.restore();
    ctx.save();
    ctx.translate(cx+headR*0.38, browY);
    ctx.rotate(tilt);
    ctx.fillRect(-headR*0.25,-headR*0.06,headR*0.5,headR*0.09);
    ctx.restore();

    /* mouth — animated when speaking */
    const mouthY=headY+headR*0.44;
    ctx.strokeStyle='#7a4a3a'; ctx.lineWidth=1.5;
    if (speaking) {
      const spd  = npcLine.voice==='COMMAND' ? 350 : 250;
      const open = Math.abs(Math.sin(t*Math.PI*1000/spd))*headR*0.22;
      ctx.fillStyle='#2a0a0a';
      ctx.beginPath();
      ctx.ellipse(cx, mouthY, headR*0.22, Math.max(0.5,open), 0,0,Math.PI*2);
      ctx.fill(); ctx.stroke();
    } else {
      /* neutral / stern line */
      ctx.beginPath();
      ctx.moveTo(cx-headR*0.22, mouthY+headR*0.04);
      ctx.quadraticCurveTo(cx, mouthY+(isComp?0:headR*0.06), cx+headR*0.22, mouthY+headR*0.04);
      ctx.stroke();
    }

    /* compliance glow eyes when bar is high */
    if (conv > 0.6) {
      const glow = rgb(isComp?[255,20,147]:[57,255,20], (conv-0.6)*0.8);
      ctx.shadowColor=glow; ctx.shadowBlur=10;
      ctx.fillStyle=glow;
      ctx.beginPath(); ctx.arc(cx-(isPreacher?headR*0.30:headR*0.38),eyeY,headR*0.08,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx+(isPreacher?headR*0.30:headR*0.38),eyeY,headR*0.08,0,Math.PI*2); ctx.fill();
      ctx.shadowBlur=0;
    }

    ctx.restore();
  }

  _drawSpeechBubble(px, py, pw, ph, npcLine, conv, isComp, borderCol) {
    const { ctx, W, H } = this;
    const voice = npcLine.voice;
    const alpha = Math.min(1, npcLine.timer/0.35);
    const bw    = clamp(W*0.30, 160, 320);
    const bh    = clamp(H*0.14, 72, 120);
    const bx    = px - bw - 14;
    const by    = py + 20;

    if (bx < 8) return; /* too narrow screen */

    ctx.save();
    ctx.globalAlpha = alpha;

    /* bubble */
    ctx.fillStyle = voice==='COMMAND' ? 'rgba(28,5,12,0.96)' : 'rgba(5,10,26,0.94)';
    ctx.strokeStyle= voice==='COMMAND' ? rgb([201,72,104],0.9) : rgb([74,124,57],0.85);
    ctx.lineWidth=1.5;
    ctx.shadowColor=ctx.strokeStyle; ctx.shadowBlur=8;
    this._roundRect(ctx,bx,by,bw,bh,6); ctx.fill(); ctx.stroke();

    /* tail pointing right to portrait */
    ctx.beginPath();
    ctx.moveTo(bx+bw,     by+16);
    ctx.lineTo(bx+bw+14,  by+10);
    ctx.lineTo(bx+bw,     by+32);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    /* text */
    ctx.shadowBlur=0;
    ctx.fillStyle = voice==='COMMAND' ? '#f5a0b0' : '#a8e8a8';
    const fs=clamp(bw*0.068,10,14);
    ctx.font=`italic ${fs}px Georgia,serif`;
    ctx.textAlign='left'; ctx.textBaseline='top';
    this._wrapText(ctx, `"${npcLine.text}"`, bx+12, by+12, bw-24, fs*1.45);

    ctx.restore();
  }

  _wrapText(ctx, text, x, y, maxW, lineH) {
    const words=text.split(' ');
    let line='';
    let ly=y;
    for (const w of words) {
      const test=line+w+' ';
      if (ctx.measureText(test).width>maxW && line!=='') {
        ctx.fillText(line, x, ly);
        line=w+' '; ly+=lineH;
        if (ly>y+lineH*5) { ctx.fillText('…',x,ly); break; }
      } else { line=test; }
    }
    if (line) ctx.fillText(line, x, ly);
  }

  /* ── canvas HUD (combo + score flash) ────────────────────────── */
  _drawCanvasHUD(conv) {
    const { ctx, W, H, st } = this;
    if (st.phase!=='PLAYING') return;
    const mc=this.cfg.mechanics;

    /* Big combo display on canvas (supplements DOM combo) */
    if (st.combo>=5) {
      const mult=this._mult();
      const fs  = clamp(W*0.035+st.combo*0.3, 22, 60);
      const cx  = this.VPX;
      const cy  = this.VPY - 32;
      ctx.save();
      ctx.textAlign='center'; ctx.textBaseline='middle';

      /* multiplier glow */
      const col = mult>=8?[255,213,91]:mult>=4?[57,255,20]:[0,217,255];
      ctx.shadowColor=rgb(col,0.9); ctx.shadowBlur=20+st.beatPulse*10;
      ctx.fillStyle=rgb(col,0.9+st.beatPulse*0.08);
      ctx.font=`900 ${fs}px "Trebuchet MS",Arial,sans-serif`;
      ctx.fillText(`${st.combo}`, cx, cy);

      ctx.shadowBlur=0;
      ctx.fillStyle=rgb(col,0.55);
      ctx.font=`900 ${fs*0.38}px "Trebuchet MS",Arial,sans-serif`;
      ctx.fillText(`COMBO · ${mult}×`, cx, cy+fs*0.6);
      ctx.restore();
    }

    /* progress indicator – bottom edge */
    const dur=this.cfg.song?.durationSeconds||60;
    const prog=clamp(st.t/dur,0,1);
    const bw=W*0.4, bx=W*0.3, bby=H-8;
    ctx.save();
    ctx.fillStyle='rgba(255,255,255,0.06)';
    ctx.fillRect(bx,bby-3,bw,3);
    const pcol=mc.barMode==='compliance'
      ? (st.bar<0.4?[201,162,39]:st.bar<0.7?[224,112,48]:[201,72,104])
      : (st.bar<0.4?[47,141,255]:st.bar<0.7?[57,255,20]:[0,217,255]);
    ctx.fillStyle=rgb(pcol,0.6);
    ctx.fillRect(bx,bby-3,bw*prog,3);
    ctx.restore();
  }

  /* ── CRT scanlines ────────────────────────────────────────────── */
  _drawScanlines() {
    const { ctx, W, H } = this;
    ctx.save();
    ctx.globalAlpha=0.045;
    ctx.fillStyle='#000';
    for (let y=0;y<H;y+=3) { ctx.fillRect(0,y,W,1); }
    /* subtle vignette */
    ctx.globalAlpha=1;
    const vig=ctx.createRadialGradient(W/2,H/2,H*0.28,W/2,H/2,H*0.78);
    vig.addColorStop(0,'rgba(0,0,0,0)');
    vig.addColorStop(1,'rgba(0,0,0,0.38)');
    ctx.fillStyle=vig; ctx.fillRect(0,0,W,H);
    ctx.restore();
  }
}

window.TapTapEngine = TapTapEngine;
})();
