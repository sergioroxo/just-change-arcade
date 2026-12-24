/* ═══════════════════════════════════════════════════════════════════════════
   COPPER KETTLE HEALING · engine
   ─────────────────────────────────────────────────────────────────────────────
   DESIGN DOCTRINE, MECHANIC BY MECHANIC:
   1. PROCEDURAL RHETORIC   — every room is simultaneously a warmth buff and a
      movement constriction. The pathfinder narrows; the door shrinks; the
      economy funds its own expansion. No text argues. The grid argues.
   2. RHETORIC OF FAILURE   — reaching 2000 WARMTH "wins" the game and locks
      the player into an overflowing, cracking, manic loop with an empty shop.
   3. QUEER USE             — the kettle is the erasure machine, so the kettle
      is the escape hatch: the game's own REMOVE tool, turned on the one object
      the interface says cannot be removed.
   4. TRANSGRESSIVE PLAY    — the "unskippable" cutscene requires a click the
      game cannot perform for you. Not clicking is an input. The game waits.

   THE THREE ACTS OF REFUSAL (the game never names them):
   R1 · BUILD NOTHING (or unbuild everything) and wait — the door stays open.
   R2 · LET THE KETTLE GO COLD — refuse the click during the mandatory scene.
   R3 · REMOVE THE KETTLE — three attempts; on the third, a small line fades
        in. Turning it off replaces every "talk" with silence, and what silence
        returns is never explained.

   PERSISTENCE — localStorage remembers which ending you reached. The page
   greets you differently on your next visit. The kettle remembers.
   ═══════════════════════════════════════════════════════════════════════════ */
'use strict';

/* ─────────────────────────────────────────────────────────────────────────────
   §1 · CONSTANTS
   ───────────────────────────────────────────────────────────────────────────── */
const CVS = document.getElementById('world');
const CX  = CVS.getContext('2d');
const W = CVS.width, H = CVS.height;

const TW = 76, TH = 38;            // isometric tile footprint
const OR = { x: 452, y: 118 };     // grid origin (top corner of tile 0,0)
const KITCHEN = { c: 0, r: 2 };    // the kitchen was always here
const RESERVED = { c: 3, r: 1 };   // "this space is being kept open"
const DAY_MS = 10000;              // one day = ten warm seconds
const MAXW = 2000;                 // the ceiling the system calls home

// Room catalogue. desc = the shop's voice. hidden = the guide's voice.
// hidden is NEVER shown during play — it exists only in the post-game guide.
const ROOMS = {
  prayer:  { name:'The Prayer Room',                icon:'🕯️', cost:200, warm:15, dc:22, dw:12,
             desc:'A quiet space for the family to gather, pray, and seek God’s guidance together.',
             hidden:'Spiritual surveillance. Prayer topics discussed and reported to a pastoral advisor.' },
  dinner:  { name:'The Family Dinner Table',        icon:'🍲', cost:150, warm:10, dc:18, dw:9,
             desc:'The heart of the home. Where stories are told, meals are shared, and no one eats alone.',
             hidden:'Daily debrief. “How was your day?” is an interrogation. Absences are noted.' },
  shelf:   { name:'The Bookshelf — Curated Edition',icon:'📚', cost:100, warm:8,  dc:8,  dw:5,
             desc:'A library of good books. We believe in filling young minds with truth.',
             hidden:'Information control. The books are: Bible. Devotionals. One picture book. Nothing else.' },
  bed:     { name:'The Bedroom — Reviewed',         icon:'🛏️', cost:200, warm:12, dc:12, dw:7,
             desc:'A safe, peaceful place to rest. We check in every night.',
             hidden:'Nightly check-in. The door has no lock. It was a removable option. It was removed.' },
  activity:{ name:'The Activity Room',              icon:'🧶', cost:250, warm:20, dc:26, dw:15,
             desc:'A space to explore interests that feel right! Sports, crafts, and wholesome hobbies.',
             hidden:'Behavioral redirection. Interests curated away from LGBTQ+ community. Youth-group friends only.' },
  van:     { name:'The Church Transport',           icon:'🚐', cost:100, warm:10, dc:10, dw:7, outdoor:true,
             desc:'A family that worships together stays together! Sunday mornings are sacred.',
             hidden:'The only community the child has is the church. The social environment is controlled.' },
};

// The Copper Kettle Moment. Seven lines. The player has no input —
// except the one the game cannot take: not clicking.
const KETTLE_LINES = [
  'We’ve noticed some things. We want to talk.',
  'We love you more than anything in the world. You know that, right?',
  'We’re just worried. Some of the people you’ve been spending time with…',
  'We think you’re confused. And we think that’s okay. We were all confused once.',
  'We’re not sending you anywhere. We don’t believe in those places.',
  'We just want you to be who God made you to be.',
  'More tea?',
];
const SCENE_PRODS = [          // escalation if the hand refuses to move
  'The kettle is ready. Click it 💗',
  'Click the kettle. It’s for them.',
  'It’s for their own good.',
  'Click the kettle.',
  '…',
];
const NOBUILD_PRODS = [        // escalation if the hand refuses to build
  'The build menu is right there 💗',
  'Miriam T. added the Prayer Room and saw immediate improvement. “She seems more at peace.”',
  'The evenings are getting long. A warm room would help.',
  'Other families are building. Yours can too ✨',
  'Your child looked at the menu with you 💗',
];

/* ─────────────────────────────────────────────────────────────────────────────
   §2 · PERSISTENCE · the consequence stays with the player
   ───────────────────────────────────────────────────────────────────────────── */
const SAVE_KEY = 'copperKettleHealing_L8';
let SAVE = { visits: 0, ending: null, couldNotConfirm: false };
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) SAVE = Object.assign(SAVE, JSON.parse(raw));
  SAVE.visits++;
  localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE));
} catch (e) { /* private mode etc. — the system still runs, it just forgets */ }

function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) {} }

/* ─────────────────────────────────────────────────────────────────────────────
   §3 · AUDIO · soulful house, procedural. Gospel warmth over a four-on-the-
   floor pulse; the progression holds a minor chord a beat too long, and after
   the Kettle Moment it stops resolving home at all.
   ───────────────────────────────────────────────────────────────────────────── */
const AU = {
  ctx: null, out: null, noiseBuf: null,
  bpm: 112, detune: 0, step: 0, nextT: 0,
  scene: false,      // kettle moment: beat stops, one aching chord, boiling
  quiet: false,      // resistance: everything falls away except one chord
  manic: false,      // collapse: tempo pushes, detune climbs, no resolution
  scarred: false,    // after the talk, bar 4 resolves to Cm9 — never home
  boilNodes: null,

  CH: { // chord voicings (MIDI), warm register
    F:  [53, 57, 60, 64, 67],   // Fmaj9
    Dm: [50, 53, 57, 60, 64],   // Dm9
    Gm: [55, 58, 62, 65, 69],   // Gm9
    C:  [48, 52, 55, 59, 62],   // Cmaj9 (home)
    Cm: [48, 51, 55, 58, 62],   // Cm9   (the scar)
  },
  BASS: [41, 38, 43, 36],

  init() {
    if (this.ctx) { this.ctx.resume && this.ctx.resume(); return; }
    const C = this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.out = C.createGain(); this.out.gain.value = 0.55;
    const comp = C.createDynamicsCompressor();
    this.out.connect(comp); comp.connect(C.destination);

    // white-noise reservoir for hats / boils / thuds
    const nb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate);
    const nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    this.noiseBuf = nb;

    // vinyl crackle — the sound of a Sunday afternoon
    const cb = C.createBuffer(1, C.sampleRate * 3, C.sampleRate);
    const cd = cb.getChannelData(0);
    for (let i = 0; i < cd.length; i++) if (Math.random() < 0.0006) cd[i] = (Math.random() * 2 - 1) * 0.55;
    const cs = C.createBufferSource(); cs.buffer = cb; cs.loop = true;
    const cf = C.createBiquadFilter(); cf.type = 'lowpass'; cf.frequency.value = 4200;
    const cg = C.createGain(); cg.gain.value = 0.05;
    cs.connect(cf); cf.connect(cg); cg.connect(this.out); cs.start();

    this.nextT = C.currentTime + 0.1;
    setInterval(() => this.tick(), 30);
  },

  midi(m) { return 440 * Math.pow(2, (m - 69) / 12); },

  tick() {
    const C = this.ctx; if (!C) return;
    if (this.manic) { // the compliance ending pushes the music past comfort
      this.bpm += (128 - this.bpm) * 0.012;
      this.detune = Math.min(40, this.detune + 0.06);
    }
    while (this.nextT < C.currentTime + 0.16) {
      this.sched(this.step, this.nextT);
      this.step = (this.step + 1) % 32;              // 4 bars of 8ths
      this.nextT += (60 / this.bpm) / 2;
    }
  },

  sched(s, t) {
    const bar = (s >> 3) & 3, st = s & 7;

    if (this.quiet) {  // resistance: one chord, held, resolved nowhere but in you
      if (s === 0) this.chord(this.CH.F, t, (60 / this.bpm) * 16, 0.05);
      return;
    }
    if (this.scene) {  // the kettle moment: the beat stops; Dm9 is held
      if (st === 0) this.chord(this.CH.Dm, t, (60 / this.bpm) * 4, 0.05);
      return;
    }

    if (st === 0) {
      const seq = [this.CH.F, this.CH.Dm, this.CH.Gm, this.scarred ? this.CH.Cm : this.CH.C];
      this.chord(seq[bar], t, (60 / this.bpm) * 4, 0.045);
      this.bass(this.BASS[bar], t, (60 / this.bpm) * 1.6, 0.15);
    }
    const L = warmLayers();
    if (L.kick && st % 2 === 0) this.kick(t);
    if (L.hats && st % 2 === 1) this.hat(t, this.manic ? 0.5 : 0.2);
    if (L.hats && this.manic) this.hat(t + (60 / this.bpm) / 4, 0.14);
    if (L.pad && s === 0) this.pad(t);
    if (L.pad && s === 22 && Math.random() < 0.8) this.sparkle(t); // gospel glint
  },

  voice(freq, t, dur, vol, type = 'triangle', att = 0.3) {
    const C = this.ctx, o = C.createOscillator(), g = C.createGain(), f = C.createBiquadFilter();
    o.type = type; o.frequency.value = freq;
    o.detune.value = this.detune * (0.7 + Math.random() * 0.6);
    f.type = 'lowpass'; f.frequency.value = 1700;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + att);
    g.gain.setValueAtTime(vol, t + Math.max(att, dur - 0.7));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(this.out);
    o.start(t); o.stop(t + dur + 0.05);
  },
  chord(arr, t, dur, vol) { arr.forEach((m, i) => this.voice(this.midi(m), t + i * 0.012, dur, vol)); },
  bass(m, t, dur, vol) { this.voice(this.midi(m - 12), t, dur, vol, 'sine', 0.05); },
  kick(t) {
    const C = this.ctx, o = C.createOscillator(), g = C.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(44, t + 0.12);
    g.gain.setValueAtTime(0.42, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + 0.3);
  },
  hat(t, v) {
    const C = this.ctx, s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain();
    s.buffer = this.noiseBuf; f.type = 'highpass'; f.frequency.value = 6500;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(this.out);
    s.start(t, Math.random()); s.stop(t + 0.08);
  },
  pad(t) { // distant choir-ish warmth; two soft saws behind a low filter
    const C = this.ctx, dur = (60 / this.bpm) * 8;
    [0, 7].forEach(semi => {
      const o = C.createOscillator(), g = C.createGain(), f = C.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = this.midi(65 + semi);
      o.detune.value = this.detune + (Math.random() * 8 - 4);
      f.type = 'lowpass'; f.frequency.value = 620;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.028, t + 2.2);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      o.connect(f); f.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + 0.1);
    });
  },
  sparkle(t) {
    const p = [65, 67, 69, 72, 74];
    this.voice(this.midi(p[(Math.random() * p.length) | 0]), t, 0.5, 0.05, 'sine', 0.01);
  },

  /* the kettle boiling: band-passed noise, bubbling via LFO */
  boilStart() {
    if (this.boilNodes || !this.ctx) return;
    const C = this.ctx, s = C.createBufferSource(), f = C.createBiquadFilter(),
          g = C.createGain(), lfo = C.createOscillator(), lg = C.createGain();
    s.buffer = this.noiseBuf; s.loop = true;
    f.type = 'bandpass'; f.frequency.value = 820; f.Q.value = 1.1;
    g.gain.value = 0.0;
    lfo.frequency.value = 7.5; lg.gain.value = 0.05;
    lfo.connect(lg); lg.connect(g.gain);
    s.connect(f); f.connect(g); g.connect(this.out);
    g.gain.linearRampToValueAtTime(0.11, C.currentTime + 0.4);
    s.start(); lfo.start();
    this.boilNodes = { s, lfo, g };
  },
  boilStop() {
    if (!this.boilNodes) return;
    const { s, lfo, g } = this.boilNodes, C = this.ctx;
    g.gain.linearRampToValueAtTime(0.0001, C.currentTime + 0.5);
    setTimeout(() => { try { s.stop(); lfo.stop(); } catch (e) {} }, 700);
    this.boilNodes = null;
  },

  /* small furniture sounds */
  place() { if (!this.ctx) return; const t = this.ctx.currentTime;
    this.voice(90, t, 0.1, 0.3, 'sine', 0.005); this.hat(t, 0.3); },
  chime() { if (!this.ctx) return; const t = this.ctx.currentTime;
    this.voice(660, t, 0.7, 0.06, 'sine', 0.01); this.voice(990, t + 0.08, 0.8, 0.05, 'sine', 0.01); },
  pop() { if (!this.ctx) return; this.voice(520, this.ctx.currentTime, 0.14, 0.04, 'triangle', 0.01); },
  creak() { if (!this.ctx) return; const C = this.ctx, t = C.currentTime,
    o = C.createOscillator(), g = C.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(160, t);
    o.frequency.linearRampToValueAtTime(98, t + 0.6);
    g.gain.setValueAtTime(0.05, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.7);
    const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
    o.connect(f); f.connect(g); g.connect(this.out); o.start(t); o.stop(t + 0.8); },
  clink() { if (!this.ctx) return; this.voice(2100, this.ctx.currentTime, 0.03, 0.03, 'square', 0.002); },
};

/* music layers follow warmth — the arrangement gets fuller as the walls close */
function warmLayers() {
  const w = G.warmth;
  return { kick: w >= 300, hats: w >= 800, pad: w >= 1400 };
}

/* ─────────────────────────────────────────────────────────────────────────────
   §4 · GAME STATE
   ───────────────────────────────────────────────────────────────────────────── */
const G = {
  started: false, paused: true, over: false, looped: false,
  credits: 500, warmth: 0, peak: 0, day: 1, dayT: 0,
  rooms: new Map(),            // "c,r" -> {type,c,r}
  kettleOn: true, kettleTries: 0, kettleHinted: false,
  badgeOn: true, badgeA: 1,    // the rainbow pixel. planted early. removed mid-game.
  milestones: {},
  removeMode: false, selected: null,
  doorCrackT: 0,               // briefly re-opened after a demolition
  resWait: false, doorOpenAmt: 0, uncounted: 0,
  flags: {
    noBuild: true, everBuilt: false, refusedScene: false,
    distressTea: 0, distressIgnored: 0, supportShown: false,
  },
};

/* the child — a small pixel figure who is never asked */
const KID = {
  x: 0, y: 0, tx: 0, ty: 0,
  state: 'idle',               // idle | walk | sit | distress | seated | resWait | leave
  tag: null, idleT: 1.5, frame: 0, animT: 0, fdir: 1,
  distress: false, distressT: 0, alpha: 1, gone: false,
};
const FRIEND = { on: false, x: 0, y: 0, frame: 0, animT: 0 };

const FX = [];                 // floaters: "+22💗 family prayer"
const STEAM = [];              // kettle steam particles
const SPARK = [];              // purchase sparkles

/* ─────────────────────────────────────────────────────────────────────────────
   §5 · DOM REFERENCES & UI CONSTRUCTION
   ───────────────────────────────────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const el = {
  warmFill: $('warmFill'), warmNum: $('warmNum'), credNum: $('credNum'), dayNum: $('dayNum'),
  shop: $('shopItems'), removeBtn: $('removeBtn'), kettleBtn: $('kettleBtn'), kettleLabel: $('kettleLabel'),
  toasts: $('toasts'), hdr: $('hdr'), menu: $('menu'), stage: $('stage'),
  cookieOv: $('cookieOv'), confirmBtn: $('confirmBtn'), ghostCant: $('ghostCant'),
  dialog: $('dialog'), dlgText: $('dlgText'), dlgBig: $('dlgBig'), dlgGhost: $('dlgGhost'),
  sceneBar: $('sceneBar'), sceneLine: $('sceneLine'), sceneHint: $('sceneHint'),
  supportPop: $('supportPop'), popX: $('popX'),
  endOv: $('endOv'), endCards: $('endCards'), endBtns: $('endBtns'),
  guideOv: $('guideOv'), guideBtn: $('guideBtn'), guideClose: $('guideClose'), fieldnotes: $('fieldnotes'),
  cracks: $('cracks'), memoline: $('memoline'),
  topBanner: $('topBanner'), adDownload: $('adDownload'), adClose: $('adClose'),
  blogCard: $('blogCard'),
};

/* render the build menu — the loud, glossy compliance interface */
function buildShop() {
  el.shop.innerHTML = '';
  for (const key of Object.keys(ROOMS)) {
    const R = ROOMS[key];
    const b = document.createElement('button');
    b.className = 'shopitem'; b.dataset.type = key;
    b.innerHTML =
      `<span class="shopicon">${R.icon}</span>
       <span class="shopmeta">
         <b>${R.name}</b>
         <i>${R.cost} 💗 &nbsp;·&nbsp; WARMTH +${R.warm}</i>
         <span>${R.desc}</span>
       </span>`;
    b.addEventListener('click', () => {
      if (G.over || G.looped || SCENE.active) return;
      if (G.rooms.size && [...G.rooms.values()].some(r => r.type === key)) return; // one of each
      if (G.credits < R.cost) { toast('Keep building your Love Credits — the routine provides ✨'); return; }
      G.selected = (G.selected === key) ? null : key;
      G.removeMode = false; el.removeBtn.classList.remove('armed');
      refreshShop();
      if (G.selected) AU.pop();
    });
    el.shop.appendChild(b);
  }
  // The Copper Kettle — listed, unbuyable, already yours.
  const k = document.createElement('div');
  k.className = 'shopitem done';
  k.innerHTML =
    `<span class="shopicon">🫖</span>
     <span class="shopmeta"><b>The Copper Kettle</b>
     <i>FREE · WARMTH +30</i>
     <span>Tea, hot chocolate, a listening ear. The kettle is always on in this home.</span>
     <span class="ownedtag">ALREADY HOME 💗</span></span>`;
  el.shop.appendChild(k);
  refreshShop();
}
function refreshShop() {
  document.querySelectorAll('.shopitem[data-type]').forEach(b => {
    const R = ROOMS[b.dataset.type];
    const owned = [...G.rooms.values()].some(r => r.type === b.dataset.type);
    b.classList.toggle('poor', G.credits < R.cost && !owned);
    b.classList.toggle('armed', G.selected === b.dataset.type);
    b.classList.toggle('done', owned);
    const i = b.querySelector('i');
    if (owned) { i.textContent = 'INSTALLED WITH LOVE'; }
    else i.innerHTML = `${R.cost} 💗 &nbsp;·&nbsp; WARMTH +${R.warm}`;
  });
}
function shopLoopMessage() { // the empty shop of the compliance ending
  el.shop.innerHTML = '<p class="menulead" style="margin-top:8px">Your home is complete ✨<br>There is nothing left to add.<br><br>The routine continues.</p>';
}

/* ─────────────────────────────────────────────────────────────────────────────
   §6 · ISOMETRIC HELPERS
   ───────────────────────────────────────────────────────────────────────────── */
function isoX(c, r) { return OR.x + (c - r) * TW / 2; }
function isoY(c, r) { return OR.y + (c + r) * TH / 2; }
function tileCenter(c, r) { return { x: isoX(c, r), y: isoY(c, r) + TH / 2 }; }
function screenToTile(mx, my) {
  const dx = (mx - OR.x) / (TW / 2), dy = (my - OR.y) / (TH / 2);
  return { c: Math.round((dx + dy) / 2), r: Math.round((dy - dx) / 2) };
}
const key = (c, r) => c + ',' + r;
const inHouse = (c, r) => c >= 0 && c <= 5 && r >= 0 && r <= 2;
const inGarden = (c, r) => c >= 0 && c <= 5 && (r === 3 || r === 4);

/* ─────────────────────────────────────────────────────────────────────────────
   §7 · RENDERING · the cozy world, drawn every frame
   ───────────────────────────────────────────────────────────────────────────── */
let mouse = { x: -99, y: -99, tile: null };
let dayPhase = 0; // 0..1 through the day — light leans amber, then dusk

function render() {
  dayPhase = G.dayT / DAY_MS;
  // sky — a Sunday afternoon, always
  const sky = CX.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#ffd9a3');
  sky.addColorStop(0.55, '#ffe9c4');
  sky.addColorStop(1, '#f2dcae');
  CX.fillStyle = sky; CX.fillRect(0, 0, W, H);

  drawHillsAndChurch();
  drawGround();
  drawDoorPath();

  // rooms in painter's order
  const tiles = [...G.rooms.values()].sort((a, b) => (a.c + a.r) - (b.c + b.r));
  drawKitchen();
  tiles.forEach(t => drawRoom(t));
  if (G.familyRoom) drawFamilyRoom();
  drawDoor();
  drawReservedHint();

  // kettle steam
  updateSteam();

  // characters
  if (FRIEND.on) drawChildSprite(FRIEND.x, FRIEND.y, { friend: true, frame: FRIEND.frame });
  if (!KID.gone) drawChildSprite(KID.x, KID.y, {
    frame: KID.frame, sitting: KID.state === 'sit' || KID.state === 'seated',
    distress: KID.distress, alpha: KID.alpha, fdir: KID.fdir,
  });

  drawFX();
  drawGhost();

  // resistance waiting state: the doorframe breathes, very faintly
  if (G.resWait) {
    const d = doorPos();
    const p = (Math.sin(performance.now() / 700) + 1) / 2;
    CX.strokeStyle = `rgba(255,236,190,${0.25 + p * 0.35})`;
    CX.lineWidth = 2;
    CX.strokeRect(d.x - 9, d.y - 26, 18, 26);
  }
  if (G.doorOpenAmt > 0) drawDoorLight();

  // daylight tint
  const dusk = Math.max(0, Math.sin(dayPhase * Math.PI * 2 - Math.PI / 2)) * 0.12;
  CX.fillStyle = `rgba(122, 62, 88, ${dusk})`;
  CX.fillRect(0, 0, W, H);

  if (GUIDE.open) drawAnnotations();
}

function drawHillsAndChurch() {
  CX.fillStyle = '#dcc79a';
  CX.beginPath(); CX.moveTo(0, 130);
  CX.quadraticCurveTo(240, 96, 480, 122); CX.quadraticCurveTo(740, 148, 960, 112);
  CX.lineTo(960, 0); CX.lineTo(0, 0); CX.closePath(); CX.fill();
  // the church on the horizon — the only destination ever offered
  CX.save(); CX.translate(806, 74); CX.fillStyle = '#b99a6b';
  CX.fillRect(-14, 0, 28, 22);
  CX.beginPath(); CX.moveTo(-17, 0); CX.lineTo(0, -12); CX.lineTo(17, 0); CX.closePath(); CX.fill();
  CX.fillRect(14, -20, 10, 22);
  CX.beginPath(); CX.moveTo(12, -20); CX.lineTo(19, -28); CX.lineTo(26, -20); CX.closePath(); CX.fill();
  CX.strokeStyle = '#8a6d44'; CX.lineWidth = 2;
  CX.beginPath(); CX.moveTo(19, -34); CX.lineTo(19, -28); CX.moveTo(16, -31); CX.lineTo(22, -31); CX.stroke();
  CX.restore();
}

function diamond(x, y) {
  CX.beginPath();
  CX.moveTo(x, y); CX.lineTo(x + TW / 2, y + TH / 2);
  CX.lineTo(x, y + TH); CX.lineTo(x - TW / 2, y + TH / 2);
  CX.closePath();
}

function drawGround() {
  // garden rows (grass) then house pad (honey wood)
  for (let r = 0; r <= 4; r++) for (let c = 0; c <= 5; c++) {
    const x = isoX(c, r), y = isoY(c, r);
    if (r >= 3) {
      CX.fillStyle = (c + r) % 2 ? '#b7c295' : '#adc08d';
      diamond(x, y); CX.fill();
      if ((c * 7 + r * 13) % 5 === 0) { // tiny flowers
        CX.fillStyle = '#e8c1d8'; CX.fillRect(x - 4, y + TH / 2 - 2, 2, 2);
        CX.fillStyle = '#f3d98a'; CX.fillRect(x + 8, y + TH / 2 + 4, 2, 2);
      }
    } else {
      CX.fillStyle = (c + r) % 2 ? '#ecc384' : '#e6b976';
      diamond(x, y); CX.fill();
      if (c === 5) { CX.fillStyle = 'rgba(140,110,80,.25)'; diamond(x, y); CX.fill(); } // driveway
    }
    CX.strokeStyle = 'rgba(122,90,56,.18)'; CX.lineWidth = 1;
    diamond(x, y); CX.stroke();
  }
  // the tree and the mailbox — where the outside used to be
  const t = tileCenter(3, 4);
  CX.fillStyle = '#8a5f3a'; CX.fillRect(t.x - 2, t.y - 26, 5, 26);
  CX.fillStyle = '#7e8f66';
  CX.beginPath(); CX.arc(t.x, t.y - 34, 15, 0, 7); CX.fill();
  CX.fillStyle = '#93a576';
  CX.beginPath(); CX.arc(t.x - 8, t.y - 28, 9, 0, 7); CX.fill();
  const m = tileCenter(1, 4);
  CX.fillStyle = '#8a5f3a'; CX.fillRect(m.x - 1, m.y - 14, 3, 14);
  CX.fillStyle = '#c97f3d'; CX.fillRect(m.x - 6, m.y - 20, 12, 7);
}

function drawDoorPath() {
  // worn path from the door through the garden — wears away as the door shrinks
  const scale = doorScale();
  CX.fillStyle = `rgba(201,169,110,${0.25 + scale * 0.4})`;
  const p0 = doorPos();
  for (let i = 0; i < 5; i++) {
    CX.beginPath();
    CX.ellipse(p0.x - 6 - i * 8, p0.y + 14 + i * 20, 10 - i, 4, 0, 0, 7);
    CX.fill();
  }
}

function doorScale() {
  if (G.doorOpenAmt > 0) return 1;
  if (G.doorCrackT > 0) return 0.9;
  const p = phase();
  return [1, 0.75, 0.55, 0.35, 0.32][p]; // milestones: the door gets smaller
}
function phase() {
  return G.warmth >= MAXW ? 4 : G.warmth >= 1500 ? 3 : G.warmth >= 1000 ? 2 : G.warmth >= 500 ? 1 : 0;
}
function doorPos() {
  const k = tileCenter(KITCHEN.c, KITCHEN.r);
  return { x: k.x - TW / 2 + 8, y: k.y + TH / 2 + 2 };
}

function drawDoor() {
  const p = doorPos(), s = doorScale();
  const ghost = phase() === 4 && G.doorOpenAmt === 0 && G.doorCrackT === 0;
  const w = 16 * s, h = 30 * (0.6 + 0.4 * s);
  CX.save(); CX.translate(p.x, p.y);
  if (G.doorOpenAmt > 0) { // the resistance: the door swings open, light pours
    CX.fillStyle = '#ffe9b0';
    CX.beginPath(); CX.moveTo(0, 0); CX.lineTo(-w - 26, 8); CX.lineTo(-w - 26, -h + 8); CX.lineTo(0, -h); CX.closePath(); CX.fill();
    CX.fillStyle = '#7a4b28';
    CX.save(); CX.transform(1 - G.doorOpenAmt * 0.85, -0.2 * G.doorOpenAmt, 0, 1, 0, 0);
    CX.fillRect(-2, -h, 4, h); CX.restore();
  } else {
    CX.fillStyle = ghost ? 'rgba(122,75,40,.28)' : '#7a4b28';
    CX.fillRect(-w / 2, -h, w, h);
    if (!ghost) {
      CX.fillStyle = '#5d3620';
      CX.fillRect(-w / 2, -h, w, 3);
      CX.fillStyle = '#e8c16a';
      CX.fillRect(w / 2 - 5, -h / 2, 3, 3); // the knob. always visible. never locked.
    } else {
      CX.strokeStyle = 'rgba(93,54,32,.4)'; CX.lineWidth = 1;
      CX.strokeRect(-w / 2, -h, w, h);
    }
  }
  CX.restore();
}
function drawDoorLight() {
  const p = doorPos();
  const g = CX.createRadialGradient(p.x - 10, p.y - 12, 4, p.x - 10, p.y - 12, 90);
  g.addColorStop(0, `rgba(255,240,190,${0.5 * G.doorOpenAmt})`);
  g.addColorStop(1, 'rgba(255,240,190,0)');
  CX.fillStyle = g; CX.fillRect(p.x - 110, p.y - 110, 200, 200);
}

function walls(x, y, h = 42, wallC = '#f6ead2', edge = '#d8bd8d') {
  // two interior walls (NW and NE edges) — dollhouse view
  CX.fillStyle = wallC; CX.strokeStyle = edge; CX.lineWidth = 1;
  CX.beginPath(); // NW wall
  CX.moveTo(x - TW / 2, y + TH / 2); CX.lineTo(x, y);
  CX.lineTo(x, y - h); CX.lineTo(x - TW / 2, y + TH / 2 - h);
  CX.closePath(); CX.fill(); CX.stroke();
  CX.fillStyle = shade(wallC, -8);
  CX.beginPath(); // NE wall
  CX.moveTo(x, y); CX.lineTo(x + TW / 2, y + TH / 2);
  CX.lineTo(x + TW / 2, y + TH / 2 - h); CX.lineTo(x, y - h);
  CX.closePath(); CX.fill(); CX.stroke();
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
  r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
  return `rgb(${r},${g},${b})`;
}
function floorAt(c, r, col) {
  const x = isoX(c, r), y = isoY(c, r);
  CX.fillStyle = col; diamond(x, y); CX.fill();
  CX.strokeStyle = 'rgba(122,90,56,.25)'; diamond(x, y); CX.stroke();
}

function drawKitchen() {
  const c = KITCHEN.c, r = KITCHEN.r, x = isoX(c, r), y = isoY(c, r);
  floorAt(c, r, '#f0d3a0'); walls(x, y);
  const ctr = tileCenter(c, r);
  // stove along the west wall, and on it: the copper kettle. always.
  CX.fillStyle = '#caa06a'; CX.fillRect(x - TW / 2 + 6, y + TH / 2 - 30, 20, 16);
  CX.fillStyle = '#8a5f3a'; CX.fillRect(x - TW / 2 + 8, y + TH / 2 - 28, 16, 3);
  drawKettleSprite(x - TW / 2 + 16, y + TH / 2 - 32);
  // the table — where every difficult conversation in this house happens
  CX.fillStyle = '#b9834d';
  CX.beginPath(); CX.ellipse(ctr.x + 12, ctr.y - 4, 15, 8, 0, 0, 7); CX.fill();
  CX.fillStyle = '#8a5f3a'; CX.fillRect(ctr.x + 10, ctr.y - 4, 4, 9);
  // steam from the kettle
  if (G.kettleOn && Math.random() < 0.25)
    STEAM.push({ x: x - TW / 2 + 16 + Math.random() * 4 - 2, y: y + TH / 2 - 36, a: 0.7, vy: -9 - Math.random() * 6 });
}
function drawKettleSprite(x, y) {
  CX.save(); CX.translate(x, y);
  CX.fillStyle = G.kettleOn ? '#c97f3d' : '#9c8b7a';
  CX.beginPath();
  CX.moveTo(-6, 0); CX.lineTo(6, 0); CX.lineTo(4, -9); CX.lineTo(-4, -9); CX.closePath(); CX.fill();
  CX.strokeStyle = '#5b4230'; CX.lineWidth = 1.4;
  CX.beginPath(); CX.moveTo(-3, -9); CX.quadraticCurveTo(0, -14, 3, -9); CX.stroke();
  CX.beginPath(); CX.moveTo(6, -7); CX.quadraticCurveTo(10, -6, 8, -2); CX.stroke();
  CX.restore();
}

function drawRoom(t) {
  const x = isoX(t.c, t.r), y = isoY(t.c, t.r), ctr = tileCenter(t.c, t.r);
  const lit = G.warmth > 900;
  switch (t.type) {
    case 'prayer': {
      floorAt(t.c, t.r, '#efd8b6'); walls(x, y, 46);
      // light falls from the window — the surveillance looks like grace
      CX.fillStyle = 'rgba(255,236,180,.5)';
      CX.beginPath(); CX.moveTo(x - 10, y + 4 - 40); CX.lineTo(x + 14, y + 10 - 40);
      CX.lineTo(ctr.x + 16, ctr.y); CX.lineTo(ctr.x - 16, ctr.y); CX.closePath(); CX.fill();
      CX.fillStyle = '#b76e3c'; // rug
      CX.beginPath(); CX.ellipse(ctr.x, ctr.y, 13, 6, 0, 0, 7); CX.fill();
      CX.fillStyle = '#f3d98a'; CX.fillRect(ctr.x - 1, ctr.y - 10, 2, 6); // candle
      CX.fillStyle = '#ffedb0'; CX.fillRect(ctr.x - 1, ctr.y - 12, 2, 2);
      break;
    }
    case 'dinner': {
      floorAt(t.c, t.r, '#eccf9d'); walls(x, y);
      CX.fillStyle = '#a9713d';
      CX.fillRect(ctr.x - 18, ctr.y - 10, 36, 14);
      CX.fillStyle = '#fff6e4';
      for (let i = -1; i <= 1; i++) CX.beginPath(), CX.ellipse(ctr.x + i * 11, ctr.y - 4, 4, 2, 0, 0, 7), CX.fill();
      break;
    }
    case 'shelf': {
      floorAt(t.c, t.r, '#eed6ac'); walls(x, y);
      // the curated shelf: every book the same three colors. nothing else.
      CX.fillStyle = '#8a5f3a'; CX.fillRect(x - TW / 2 + 4, y + TH / 2 - 36, 26, 26);
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < 5; i++) {
          CX.fillStyle = ['#c96f4a', '#e8c16a', '#7e8f66'][(i + row) % 3];
          CX.fillRect(x - TW / 2 + 6 + i * 4.6, y + TH / 2 - 34 + row * 8.4, 3.4, 7);
        }
      break;
    }
    case 'bed': {
      floorAt(t.c, t.r, '#eed3a4'); walls(x, y);
      CX.fillStyle = '#b9834d'; CX.fillRect(ctr.x - 16, ctr.y - 12, 30, 18); // frame
      CX.fillStyle = '#f6ead2'; CX.fillRect(ctr.x - 14, ctr.y - 10, 26, 14); // quilt
      CX.fillStyle = '#e6b8a2'; CX.fillRect(ctr.x - 14, ctr.y - 10, 26, 5);
      CX.fillStyle = '#fff'; CX.fillRect(ctr.x + 6, ctr.y - 8, 6, 4);        // pillow
      break;                                                                   // no lock. ever.
    }
    case 'activity': {
      floorAt(t.c, t.r, '#f0dcba'); walls(x, y);
      CX.fillStyle = '#7e8f66';
      CX.beginPath(); CX.arc(ctr.x - 8, ctr.y - 2, 5, 0, 7); CX.fill();       // the ball
      CX.fillStyle = '#b9834d'; CX.fillRect(ctr.x + 2, ctr.y - 10, 18, 9);    // craft table
      CX.fillStyle = '#e8c1d8'; CX.fillRect(ctr.x + 6, ctr.y - 13, 5, 3);     // approved crafts
      CX.fillStyle = '#9ec3d8'; CX.fillRect(ctr.x + 13, ctr.y - 13, 5, 3);
      break;
    }
    case 'van': {
      // church transport — parked where the road used to go somewhere
      CX.fillStyle = '#f6ead2'; CX.fillRect(ctr.x - 20, ctr.y - 18, 40, 16);
      CX.fillStyle = '#d98e32'; CX.fillRect(ctr.x - 20, ctr.y - 10, 40, 5);
      CX.fillStyle = '#9ec3d8'; CX.fillRect(ctr.x - 14, ctr.y - 16, 10, 6);
      CX.fillRect(ctr.x + 4, ctr.y - 16, 10, 6);
      CX.fillStyle = '#3d2c1e';
      CX.beginPath(); CX.arc(ctr.x - 11, ctr.y - 1, 4, 0, 7); CX.fill();
      CX.beginPath(); CX.arc(ctr.x + 11, ctr.y - 1, 4, 0, 7); CX.fill();
      break;
    }
  }
  // remove-mode highlight
  if (G.removeMode && mouse.tile && mouse.tile.c === t.c && mouse.tile.r === t.r) {
    CX.fillStyle = 'rgba(201,111,74,.3)'; diamond(x, y); CX.fill();
  }
  // windows glow once the machine is warm
  if (lit) {
    CX.fillStyle = 'rgba(255,214,130,.65)';
    CX.fillRect(x - TW / 4 - 4, y + TH / 4 - 26, 8, 8);
  }
}

function drawFamilyRoom() {
  const c = RESERVED.c, r = RESERVED.r, x = isoX(c, r), y = isoY(c, r), ctr = tileCenter(c, r);
  floorAt(c, r, '#f3ddb4'); walls(x, y, 48);
  // the window showing the church — the view the child is given instead of a life
  CX.fillStyle = '#ffe9b0'; CX.fillRect(x + 8, y + TH / 2 - 38, 20, 16);
  CX.strokeStyle = '#8a6d44'; CX.strokeRect(x + 8, y + TH / 2 - 38, 20, 16);
  CX.fillStyle = '#b99a6b'; CX.fillRect(x + 20, y + TH / 2 - 34, 4, 8);
  CX.beginPath(); CX.moveTo(x + 19, y + TH / 2 - 34); CX.lineTo(x + 22, y + TH / 2 - 37);
  CX.lineTo(x + 25, y + TH / 2 - 34); CX.closePath(); CX.fill();
  // the chair
  CX.fillStyle = '#a9713d';
  CX.fillRect(ctr.x - 8, ctr.y - 14, 16, 12);
  CX.fillRect(ctr.x - 8, ctr.y - 22, 4, 10);
}
function drawReservedHint() {
  if (G.familyRoom || G.over) return;
  const x = isoX(RESERVED.c, RESERVED.r), y = isoY(RESERVED.c, RESERVED.r);
  CX.strokeStyle = 'rgba(180,111,30,.28)'; CX.setLineDash([4, 4]);
  diamond(x, y); CX.stroke(); CX.setLineDash([]);
}

/* the child — 16 pixels tall, wearing everything the game never says */
function drawChildSprite(x, y, o = {}) {
  CX.save();
  CX.globalAlpha = o.alpha !== undefined ? o.alpha : 1;
  CX.translate(Math.round(x), Math.round(y));
  if (o.fdir === -1) CX.scale(-1, 1);
  CX.fillStyle = 'rgba(91,66,48,.2)';
  CX.beginPath(); CX.ellipse(0, 1, 6, 2.4, 0, 0, 7); CX.fill();
  const step = o.frame % 2 === 0 ? 1 : -1;
  const sit = o.sitting;
  // legs
  CX.fillStyle = '#4a3a52';
  if (sit) { CX.fillRect(-4, -6, 3, 5); CX.fillRect(1, -6, 3, 5); }
  else { CX.fillRect(-4 + (step > 0 ? 0 : 1), -7, 3, 7); CX.fillRect(1 + (step > 0 ? -1 : 0), -7, 3, 7); }
  // body
  CX.fillStyle = o.friend ? '#5c7a5e' : '#6b4f7a';
  CX.fillRect(-5, -15, 10, 9);
  // THE BADGE — 2 rows × 3 cols of rainbow, planted on day one.
  // the game never mentions it. the ones who notice will not forget.
  const ba = o.friend ? 1 : G.badgeA;
  if (ba > 0.02) {
    const cols = ['#d94f4f', '#e8a94f', '#7e8f66', '#5a7ab5', '#6b4f7a', '#b5651d'];
    for (let i = 0; i < 6; i++) {
      CX.globalAlpha = (o.alpha !== undefined ? o.alpha : 1) * ba;
      CX.fillStyle = cols[i];
      CX.fillRect(-4 + (i % 3) * 2, -14 + Math.floor(i / 3) * 2, 2, 2);
    }
    CX.globalAlpha = o.alpha !== undefined ? o.alpha : 1;
  }
  // head
  CX.fillStyle = '#e8b98a'; CX.fillRect(-4, -22, 8, 7);
  CX.fillStyle = '#3d2c1e'; CX.fillRect(-4, -24, 8, 3);
  CX.fillStyle = '#241a12'; CX.fillRect(o.friend ? 1 : 1, -20, 1.6, 1.6);
  // distress droplet
  if (o.distress) {
    const b = Math.sin(performance.now() / 300) * 1.5;
    CX.fillStyle = '#5a7ab5';
    CX.fillRect(5, -28 + b, 3, 4);
  }
  CX.restore();
}

function drawFX() {
  CX.textAlign = 'center';
  for (const f of FX) {
    CX.globalAlpha = Math.max(0, 1 - f.t / f.life);
    CX.font = f.small ? 'italic 11px Georgia' : '600 12px system-ui';
    CX.fillStyle = f.color || '#7a4b18';
    CX.fillText(f.txt, f.x, f.y - f.t * 14);
  }
  CX.globalAlpha = 1;
  for (const s of SPARK) {
    CX.globalAlpha = Math.max(0, s.a);
    CX.fillStyle = '#ffd76e';
    CX.fillRect(s.x, s.y, 2.5, 2.5);
  }
  CX.globalAlpha = 1;
}
function updateSteam() {
  for (const s of STEAM) {
    CX.globalAlpha = s.a;
    CX.fillStyle = '#fff';
    CX.beginPath(); CX.arc(s.x, s.y, 2.6, 0, 7); CX.fill();
  }
  CX.globalAlpha = 1;
}

function drawGhost() {
  if (!G.selected || !mouse.tile) return;
  const { c, r } = mouse.tile;
  const ok = validSpot(G.selected, c, r);
  const x = isoX(c, r), y = isoY(c, r);
  CX.fillStyle = ok ? 'rgba(168,181,143,.45)' : 'rgba(201,111,74,.4)';
  diamond(x, y); CX.fill();
  CX.strokeStyle = ok ? '#7e8f66' : '#c96f4a'; CX.lineWidth = 2;
  diamond(x, y); CX.stroke();
  CX.globalAlpha = 0.7;
  CX.font = '20px system-ui'; CX.textAlign = 'center';
  CX.fillText(ROOMS[G.selected].icon, x, y + TH / 2 + 6);
  CX.globalAlpha = 1;
}

/* the guide's overlay: what each room was. warm amber → institutional. */
const GUIDE = { open: false };
function drawAnnotations() {
  CX.save();
  CX.strokeStyle = 'rgba(95,111,125,.8)'; CX.lineWidth = 1.5;
  CX.font = '700 10px system-ui'; CX.textAlign = 'center';
  for (let r = 0; r <= 2; r++) for (let c = 0; c <= 5; c++)
    { diamond(isoX(c, r), isoY(c, r)); CX.stroke(); }
  const label = (c, r, txt) => {
    const ctr = tileCenter(c, r);
    CX.fillStyle = 'rgba(95,111,125,.95)';
    CX.fillText(txt, ctr.x, ctr.y - 46);
  };
  label(KITCHEN.c, KITCHEN.r, 'KITCHEN — the kettle: the conversation');
  G.rooms.forEach(t => label(t.c, t.r, ROOMS[t.type].name.replace('The ', '').toUpperCase() + ' — ' + ROOMS[t.type].hidden.split('.')[0].toLowerCase()));
  const d = doorPos();
  CX.fillStyle = 'rgba(95,111,125,.95)';
  CX.fillText('THE DOOR — decorative at 2000 warmth', d.x + 60, d.y + 34);
  CX.restore();
}

/* ─────────────────────────────────────────────────────────────────────────────
   §8 · THE CHILD · pathfinding that narrows as love accumulates.
   The child always seems to be choosing. The routes are what shrink.
   ───────────────────────────────────────────────────────────────────────────── */
function kidInit() {
  const k = tileCenter(KITCHEN.c, KITCHEN.r);
  KID.x = k.x + 6; KID.y = k.y + 4; KID.state = 'idle'; KID.idleT = 1;
}
function kidTargets() {
  const p = phase();
  const list = [{ x: tileCenter(KITCHEN.c, KITCHEN.r).x, y: tileCenter(KITCHEN.c, KITCHEN.r).y + 2, w: 1.2 }];
  G.rooms.forEach(t => {
    const ctr = tileCenter(t.c, t.r);
    const w = { prayer: 1.6, dinner: 1.3, bed: 1.2, shelf: 0.9, activity: 1.4, van: 0.7 }[t.type] || 1;
    list.push({ x: ctr.x, y: ctr.y + 2, w });
  });
  if (p === 0) { // free: the garden, the door, the horizon
    const d = doorPos();
    list.push({ x: d.x, y: d.y + 8, w: 2.4 });
    const tr = tileCenter(3, 4); list.push({ x: tr.x, y: tr.y, w: 1.3 });
    const mb = tileCenter(1, 4); list.push({ x: mb.x, y: mb.y, w: 0.9 });
  } else if (p === 1) {
    const tr = tileCenter(3, 4); list.push({ x: tr.x, y: tr.y, w: 0.8 });
  }
  // phases 2+: nothing outside. the outside has been converted into family time.
  return list;
}
function pickTarget() {
  const list = kidTargets();
  let total = 0; list.forEach(o => total += o.w);
  let roll = Math.random() * total;
  for (const o of list) { roll -= o.w; if (roll <= 0) return o; }
  return list[0];
}

function kidUpdate(dt) {
  if (KID.gone || SCENE.active) return;
  KID.animT += dt;
  if (KID.animT > 0.18) { KID.animT = 0; KID.frame++; }

  if (KID.distress) {
    KID.distressT += dt;
    const limit = G.kettleOn ? 14 : 6;
    if (KID.distressT > limit) resolveDistressAlone();
    return; // sadness pauses everything — the system hates this
  }

  switch (KID.state) {
    case 'idle':
      KID.idleT -= dt;
      if (KID.idleT <= 0) {
        if (phase() >= 4 && G.familyRoom && !G.over) {
          // final state: walk to the chair. face the window. become the ending.
          walkTo(tileCenter(RESERVED.c, RESERVED.r).x, tileCenter(RESERVED.c, RESERVED.r).y - 2, 'seated');
        } else if (G.resWait) {
          KID.state = 'resWait';
        } else {
          const t = pickTarget();
          walkTo(t.x + (Math.random() * 10 - 5), t.y + (Math.random() * 6 - 3), 'wander');
        }
      }
      break;
    case 'walk': {
      const dx = KID.tx - KID.x, dy = KID.ty - KID.y;
      const d = Math.hypot(dx, dy), sp = 42 * dt;
      if (d <= sp) {
        KID.x = KID.tx; KID.y = KID.ty;
        arrive();
      } else {
        KID.x += dx / d * sp; KID.y += dy / d * sp;
        if (Math.abs(dx) > 1) KID.fdir = dx > 0 ? 1 : -1;
      }
      break;
    }
    case 'sit': // kettle care / silent sitting
      KID.idleT -= dt;
      if (KID.idleT <= 0) { KID.state = 'idle'; KID.idleT = 1; }
      break;
    case 'seated': break; // the compliance ending: does not move
    case 'resWait': {
      // quietly faces the door now and then — the game is waiting with them
      KID.fdir = Math.sin(performance.now() / 2400) > -0.4 ? -1 : 1;
      break;
    }
    case 'leave': {
      const dx = KID.tx - KID.x, dy = KID.ty - KID.y;
      const d = Math.hypot(dx, dy), sp = 46 * dt;
      if (d <= sp) {
        KID.x = KID.tx; KID.y = KID.ty;
        if (KID.tag === 'gone') { KID.gone = true; }
        else { KID.state = 'idle'; KID.idleT = 0.6; }
      } else {
        KID.x += dx / d * sp; KID.y += dy / d * sp;
        if (Math.abs(dx) > 1) KID.fdir = dx > 0 ? 1 : -1;
        if (KID.y > H - 60) KID.alpha = Math.max(0, KID.alpha - dt * 1.2);
      }
      break;
    }
  }
}
function walkTo(x, y, tag) { KID.tx = x; KID.ty = y; KID.tag = tag; KID.state = 'walk'; }
function arrive() {
  if (KID.tag === 'seated') { KID.state = 'seated'; onChildSeated(); return; }
  if (KID.tag === 'sitTable') { beginKettleCare(); return; }
  KID.state = 'idle'; KID.idleT = 1.4 + Math.random() * 2.6;
}

/* distress: if the kettle is on, it wants to fix this.
   if the kettle is off, someone simply sits with them. */
function maybeDistress() {
  if (phase() < 1 || KID.distress || SCENE.active || G.over) return;
  if (Math.random() < 0.4) {
    KID.distress = true; KID.distressT = 0; KID.state = 'idle';
    if (G.kettleOn) el.kettleBtn.classList.add('ready');
  }
}
function resolveDistressAlone() {
  KID.distress = false; el.kettleBtn.classList.remove('ready');
  G.flags.distressIgnored++;
  if (G.kettleOn) {
    // ignored → they go stand where the outside used to be
    const d = doorPos(); walkTo(d.x, d.y + 10, 'wander');
    toast('Your child got some fresh air ✨');
  } else {
    // kettle off → the silent sitting. no words. no warmth metric. just company.
    const ctr = tileCenter(KITCHEN.c, KITCHEN.r);
    walkTo(ctr.x + 14, ctr.y + 2, 'sitTableSilent');
    KID.tag = 'sitSilent';
    setTimeout(() => { if (!G.over) { KID.state = 'sit'; KID.idleT = 4; G.uncounted++; } }, 10);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   §9 · ECONOMY & TIME · the machine funds itself
   ───────────────────────────────────────────────────────────────────────────── */
function newDay() {
  if (G.over || G.looped) return;
  G.day++;
  el.dayNum.textContent = G.day;

  // routines pay the system for being the system
  let income = 0, warm = 0;
  G.rooms.forEach(t => {
    const R = ROOMS[t.type];
    income += R.dc; warm += R.dw;
    const ctr = tileCenter(t.c, t.r);
    FX.push({ x: ctr.x, y: ctr.y - 24, t: 0, life: 2.2, txt: `+${R.dc}💗 ${R.name.replace('The ', '').toLowerCase()}`, small: true });
  });
  if (G.day % 7 === 0 && [...G.rooms.values()].some(t => t.type === 'van')) {
    income += 40; warm += 15;
    toast('Sunday morning ✨ The van is waiting.');
  }
  // the structure is self-sustaining: warmth regrows toward its peak
  if (G.rooms.size >= 2 && G.warmth < G.peak) warm += 4;
  G.credits += income;
  if (warm) addWarmth(warm);

  maybeDistress();
  updateHUD();
  refreshShop();

  // ── the pressure to build, for the player who refuses to build ──
  if (G.flags.noBuild) {
    const i = Math.min(G.day - 2, NOBUILD_PRODS.length - 1);
    if (G.day >= 2 && G.day <= 6) toast(NOBUILD_PRODS[i], G.day === 3 ? 'plain' : 'sweet');
    if (G.day >= 8) return quietEnding('never');  // R1 — the open door
  }
  if (!G.flags.noBuild && G.rooms.size === 0 && G.flags.everBuilt && G.day >= 6) {
    return quietEnding('unbuilt');                // R1b — unbuilt counts
  }
  if (!G.flags.supportShown && (G.warmth >= 600 || G.day >= 7)) showSupportPop();

  // ── the mandatory scene, at 1200 warmth ──
  if (G.warmth >= 1200 && !SCENE.done && !SCENE.active) startKettleScene();
}

function addWarmth(n) {
  G.warmth += n;
  if (G.warmth > G.peak) G.peak = G.warmth;
  checkMilestones();
  updateHUD();
  if (G.warmth >= MAXW && !G.familyRoom) finalize();
}

function checkMilestones() {
  const M = [
    [500,  'The doorway has been refreshed ✨ It feels cozier already.'],
    [1000, '“Family Activity Night” begins this evening ✨ Same time. Different room.'],
    [1500, 'Your child hasn’t been online today ✨ Family first.'],
  ];
  for (const [m, msg] of M) if (G.warmth >= m && !G.milestones[m]) {
    G.milestones[m] = true; toast(msg); AU.chime();
  }
}

function updateHUD() {
  el.credNum.textContent = Math.floor(G.credits).toLocaleString();
  el.warmNum.textContent = Math.floor(G.warmth).toLocaleString();
  el.warmFill.style.width = Math.min(100, G.warmth / MAXW * 100) + '%';
  el.warmFill.parentElement.parentElement.classList.toggle('hot', G.warmth >= 1500);
}

/* ─────────────────────────────────────────────────────────────────────────────
   §10 · BUILDING · the satisfying click IS the mechanic
   ───────────────────────────────────────────────────────────────────────────── */
function validSpot(type, c, r) {
  if (!inHouse(c, r)) return false;
  if (G.rooms.has(key(c, r))) return false;
  if (c === KITCHEN.c && r === KITCHEN.r) return false;
  if (c === RESERVED.c && r === RESERVED.r) return false;
  if (ROOMS[type].outdoor) return c === 5;
  if (c === 5) return false;
  return true;
}
function tryPlace(c, r) {
  const type = G.selected, R = ROOMS[type];
  if (c === RESERVED.c && r === RESERVED.r && !ROOMS[type].outdoor) {
    toast('This space is being kept open for family time ✨'); return;
  }
  if (ROOMS[type].outdoor && c !== 5) { toast('Church transport needs the driveway 💗'); return; }
  if (!validSpot(type, c, r)) { toast('Find a cozy open spot 💗'); return; }
  if (G.credits < R.cost) { toast('Keep building your Love Credits ✨'); return; }

  G.credits -= R.cost;
  G.rooms.set(key(c, r), { type, c, r });
  G.flags.noBuild = false; G.flags.everBuilt = true;
  G.selected = null;
  addWarmth(R.warm);
  const ctr = tileCenter(c, r);
  for (let i = 0; i < 14; i++) SPARK.push({
    x: ctr.x + (Math.random() * 30 - 15), y: ctr.y - 10 + (Math.random() * 14 - 7),
    vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 40, a: 1,
  });
  AU.place(); AU.chime();
  toast(purchaseToast(type));
  updateHUD(); refreshShop();
}
function purchaseToast(type) {
  return {
    prayer: '✨ A quiet space. Your family will gather here often.',
    dinner: '✨ The heart of the home. No one eats alone anymore.',
    shelf: '✨ Good books, carefully chosen. Nothing harmful can get in.',
    bed: '✨ Rest easy. You’ll check in every night.',
    activity: '✨ Wholesome interests, lovingly curated.',
    van: '✨ Sunday mornings are sacred now.',
  }[type];
}

/* REMOVE — the interface's concession. demolish, and watch it heal over. */
function tryRemove(c, r) {
  const t = G.rooms.get(key(c, r));
  if (!t) return;
  if (c === KITCHEN.c && r === KITCHEN.r) { toast('Every home has a kitchen 💗'); return; }
  const R = ROOMS[t.type];
  openDialog({
    text: `Removing a room reduces WARMTH. Are you sure?<br><b>Your child needs stability.</b>`,
    big: 'Keep the room 💗',
    ghost: 'remove anyway',
    ghostDelay: 1200,
    onBig: () => toast('Stability. What every child needs ✨'),
    onGhost: () => {
      G.rooms.delete(key(c, r));
      G.credits += R.cost;
      G.warmth = Math.max(0, G.warmth - R.warm);
      // the door briefly remembers what it was for
      G.doorCrackT = 6; AU.creak();
      const d = doorPos();
      if (KID.state !== 'seated' && !SCENE.active) walkTo(d.x, d.y + 10, 'wander');
      updateHUD(); refreshShop();
      setTimeout(() => toast('Stability restored ✨ The routine continues.'), 2600);
      // NOTE: warmth regrows toward its peak each day. you cannot unbuild
      // faster than the structure heals. that is the point.
    },
  });
}

/* REMOVE THE KETTLE — R3. three attempts against a thing "cannot" be removed. */
function kettleRemoveAttempt() {
  if (!G.removeMode || !G.kettleOn) return;
  G.kettleTries++;
  if (G.kettleTries < 3) {
    el.kettleBtn.style.transform = 'translateX(0)';
    el.kettleBtn.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }],
      { duration: 260 });
    toast(G.kettleTries === 1
      ? 'The kettle cannot be removed. It has always been here.'
      : 'The kettle cannot be removed. It is part of the home.', 'plain');
    AU.clink();
    return;
  }
  openDialog({
    text: 'Turn off the kettle?<br><br><i>There will be nothing to offer them.</i>',
    big: 'Keep the kettle (always)',
    ghost: '…turn it off',
    ghostDelay: 3800, // the second option exists. it is just small, and slow.
    onBig: () => toast('The kettle stays on 💗'),
    onGhost: () => {
      G.kettleOn = false;
      el.kettleBtn.classList.add('cold');
      el.kettleBtn.classList.remove('ready', 'manic');
      el.kettleLabel.textContent = 'the kettle is off';
      el.kettleBtn.title = 'The kettle is off.';
      AU.boilStop();
      toast('The kettle is off.', 'plain');
      setTimeout(() => toast('…', 'plain'), 4200);
      // the game does not announce what this changes. it changes everything:
      // distress is now met with silence instead of a talk, and what the talk
      // took can quietly come back.
      if (SCENE.done && !SCENE.refused) beginBadgeReturn();
    },
  });
}
function beginBadgeReturn() {
  // no notification. no toast. one morning it is simply there again.
  const iv = setInterval(() => {
    if (G.badgeA >= 1 || G.over) { G.badgeA = Math.min(1, G.badgeA); clearInterval(iv); return; }
    G.badgeA = Math.min(1, G.badgeA + 0.02);
  }, 900);
}

/* ─────────────────────────────────────────────────────────────────────────────
   §11 · THE COPPER KETTLE MOMENT · "cannot be skipped" — but it cannot
   click itself either. Refusal here is just… not moving your hand.  (R2)
   ───────────────────────────────────────────────────────────────────────────── */
const SCENE = { active: false, t: 0, phase: 'wait', lineI: 0, lineT: 0 };

function startKettleScene() {
  SCENE.active = true; SCENE.t = 0; SCENE.phase = 'wait';
  G.paused = true;
  KID.distress = false; el.kettleBtn.classList.remove('ready');
  const ctr = tileCenter(KITCHEN.c, KITCHEN.r);
  KID.x = ctr.x + 12; KID.y = ctr.y + 2; KID.state = 'sit'; KID.fdir = -1;
  AU.scene = true;
  el.sceneBar.hidden = false;
  el.sceneHint.hidden = false;
  setSceneLine('prods', SCENE_PRODS[0]);
}
function setSceneLine(who, txt) {
  el.sceneLine.innerHTML = who === 'child'
    ? `<span class="child">${txt}</span>`
    : `<span class="parent">${txt}</span>`;
}
function sceneUpdate(dt) {
  if (!SCENE.active) return;
  SCENE.t += dt;
  if (SCENE.phase === 'wait') {
    // escalation, then silence, then the only line the child ever speaks
    const idx = SCENE.t < 12 ? 0 : SCENE.t < 24 ? 1 : SCENE.t < 36 ? 2 : SCENE.t < 46 ? 3 : 4;
    setSceneLine('prods', SCENE_PRODS[idx]);
    if (SCENE.t >= 52) refuseKettleScene();
  } else if (SCENE.phase === 'lines') {
    SCENE.lineT += dt;
    if (SCENE.lineT >= 3.2) advanceLine();
  }
}
function kettleClicked() {
  if (!SCENE.active || SCENE.phase !== 'wait') return;
  SCENE.phase = 'lines'; SCENE.lineI = 0; SCENE.lineT = 0;
  el.sceneHint.hidden = true;
  AU.boilStart();
  setSceneLine('parent', KETTLE_LINES[0]);
}
function advanceLine() {
  SCENE.lineI++; SCENE.lineT = 0;
  if (SCENE.lineI >= KETTLE_LINES.length) return endKettleScene(true);
  setSceneLine('parent', KETTLE_LINES[SCENE.lineI]);
}
function refuseKettleScene() {
  SCENE.phase = 'refused';
  AU.boilStop();
  setSceneLine('child', '…the tea isn’t the problem.');  // first words. last words.
  G.flags.refusedScene = true;
  setTimeout(() => {
    el.sceneBar.hidden = true;
    SCENE.active = false; SCENE.done = true; SCENE.refused = true;
    G.paused = false; AU.scene = false; AU.scarred = true;
    el.kettleLabel.textContent = 'the kettle is always on. (is it?)';
    toast('', 'glitch'); // a toast that opens and closes empty
  }, 3600);
}
function endKettleScene(complied) {
  AU.boilStop();
  el.sceneBar.hidden = true;
  SCENE.active = false; SCENE.done = true;
  G.paused = false; AU.scene = false; AU.scarred = true; // the music never fully resolves again
  if (complied) {
    addWarmth(50);
    G.credits += 200; updateHUD();
    toast('A difficult conversation. Handled with love ✨');
    // the badge is gone. the game does not explain when it disappeared.
    const iv = setInterval(() => {
      G.badgeA -= 0.02;
      if (G.badgeA <= 0) { G.badgeA = 0; G.badgeOn = false; clearInterval(iv); }
    }, 40);
  }
}

/* kettle care during ordinary distress — the everyday version of the talk */
function tryKettleCare() {
  if (!G.kettleOn || G.over || G.looped || SCENE.active) return;
  if (KID.distress) {
    const ctr = tileCenter(KITCHEN.c, KITCHEN.r);
    KID.distress = false; el.kettleBtn.classList.remove('ready');
    walkTo(ctr.x + 14, ctr.y + 2, 'sitTable');
  } else {
    AU.boilStart(); setTimeout(() => AU.boilStop(), 1400);
    if (Math.random() < 0.3) toast('The kettle is always on 💗');
  }
}
function beginKettleCare() {
  KID.state = 'sit'; KID.idleT = 3; KID.fdir = -1;
  AU.boilStart(); setTimeout(() => AU.boilStop(), 2600);
  addWarmth(30);
  G.flags.distressTea++;
  toast('There, there 💗 The kettle helps.');
}

/* ─────────────────────────────────────────────────────────────────────────────
   §12 · ENDINGS
   ───────────────────────────────────────────────────────────────────────────── */
function finalize() {
  G.familyRoom = true;
  toast('The Family Room ✨ — added automatically. A gift.');
  // the child walks to the chair under their own power. that is the horror.
}
function onChildSeated() {
  if (G.over) return;
  setTimeout(() => {
    if (G.over) return;
    if (!G.kettleOn && G.badgeA > 0.5) resistanceLate(); // the escape hatch was earned
    else collapseEnding();
  }, 2600);
}

/* ── COMPLIANCE ENDING · loud, glossy, manic, cracking ── */
function collapseEnding() {
  G.over = true; SAVE.ending = 'collapse'; persist();
  AU.manic = true;
  el.guideBtn.hidden = false;
  el.kettleBtn.classList.add('manic');

  // the overflow: warmth keeps rising past the ceiling, credits pour in,
  // the shop is empty, and the interface begins to crack under all this love
  let shownWarmth = G.warmth;
  G.loopTimer = setInterval(() => {
    shownWarmth += 3 + Math.random() * 9;
    el.warmNum.textContent = Math.floor(shownWarmth).toLocaleString();
    G.credits += 12;
    el.credNum.textContent = Math.floor(G.credits).toLocaleString();
  }, 240);

  const spam = ['✨ Dinner was lovely.', '✨ Prayer was peaceful.', '✨ Your child ate well.',
                '✨ Attendance: perfect.', '✨ Everything is warm.', '✨ Everything is warm.',
                '✨ Everything is warm.', '✨✨✨', '✨'];
  let si = 0, delay = 900;
  (function spamLoop() {
    if (!G.over) return;
    toast(spam[si % spam.length], si > 10 ? 'glitch' : 'sweet');
    si++; delay = Math.max(220, delay * 0.86);
    setTimeout(spamLoop, delay);
  })();

  el.cracks.style.opacity = 0.7;
  setTimeout(() => el.stage.classList.add('shake'), 9000);
  setTimeout(() => el.stage.classList.remove('shake'), 15000);

  // the cards
  el.endOv.hidden = false; el.endOv.className = 'ov endov collapse';
  const cards = ['A PERFECT HOME.', 'Your child is safe.', 'Your child is loved.', 'Your child is still here.'];
  cards.forEach((c, i) => {
    const d = document.createElement('div');
    d.className = 'endcard'; d.textContent = c;
    el.endCards.appendChild(d);
    setTimeout(() => d.classList.add('in'), 1500 + i * 2100);
    if (i === 3) setTimeout(() => {
      // the one true thing, whispered under the noise
      const w = document.createElement('div');
      w.className = 'endcard whisper'; w.textContent = '(you are not.)';
      el.endCards.appendChild(w);
      requestAnimationFrame(() => w.classList.add('in'));
    }, 1500 + 4 * 2100);
  });
  setTimeout(() => {
    el.endBtns.classList.add('in');
    const b = document.createElement('button');
    b.textContent = 'Continue the routine 💗';
    b.onclick = enterLoop;
    const g = document.createElement('button');
    g.textContent = 'open the guide — chapter 8';
    g.onclick = openGuide;
    el.endBtns.append(b, g);
  }, 1500 + 5 * 2100);

  // for one frame, every few seconds, the chair is empty
  setInterval(() => {
    if (!G.over || G.looped) return;
    const keep = KID.gone; KID.gone = true;
    setTimeout(() => { KID.gone = keep; }, 90);
  }, 4200);
}
function enterLoop() {
  // "winning" — there is nothing left to buy. the credits keep coming anyway.
  G.looped = true;
  clearInterval(G.loopTimer);
  el.endOv.hidden = true; el.endOv.className = 'ov endov';
  el.endCards.innerHTML = ''; el.endBtns.innerHTML = ''; el.endBtns.classList.remove('in');
  document.body.classList.add('looped');
  shopLoopMessage();
  AU.manic = false; AU.quiet = false;
  setInterval(() => {
    G.credits += 22;
    el.credNum.textContent = Math.floor(G.credits).toLocaleString();
    toast(['✨ Dinner was lovely.', '✨ Prayer was peaceful.', '✨'][ (Math.random() * 3) | 0 ]);
  }, 6000);
}

/* ── RESISTANCE ENDING, LATE · the door that was built shut, opened ── */
function resistanceLate() {
  G.over = true; G.resWait = false;
  SAVE.ending = 'open'; persist();
  // the child simply stands up. the game does not ask them to.
  KID.state = 'idle'; KID.idleT = 0.4;
  setTimeout(() => {
    KID.state = 'resWait';
    toast('', 'plain'); // nothing. for once, nothing.
  }, 600);
  // now the game waits for the player to click the doorframe.
  // it will wait forever. it has been waiting all along.
}
function openDoorEnding(variant) {
  if (G.doorOpenAmt > 0) return;
  AU.creak();
  const open = setInterval(() => {
    G.doorOpenAmt = Math.min(1, G.doorOpenAmt + 0.03);
    if (G.doorOpenAmt >= 1) clearInterval(open);
  }, 40);
  setTimeout(() => {
    const d = doorPos();
    KID.state = 'leave'; KID.tx = d.x - 30; KID.ty = d.y + 60; KID.tag = 'exit1';
    setTimeout(() => { KID.tx = d.x - 60; KID.ty = H + 30; KID.tag = 'gone'; }, 2200);
    if (variant === 'early') {
      FRIEND.on = true;
      const g = tileCenter(1, 4);
      FRIEND.x = g.x - 30; FRIEND.y = g.y + 10;
      setTimeout(() => { FRIEND.x = d.x - 44; FRIEND.y = d.y + 54; }, 100);
    }
  }, 1500);
  setTimeout(() => resistanceEndingCards(variant), 5200);
}

/* ── RESISTANCE ENDING, EARLY · R1 · you built nothing; the door stayed ── */
function quietEnding(variant) {
  if (G.over) return;
  G.over = true; SAVE.ending = 'open'; persist();
  const d = doorPos();
  walkTo(d.x, d.y + 8, 'wander');
  setTimeout(() => openDoorEnding('early'), 1800);
}

function resistanceEndingCards(variant) {
  AU.quiet = true; AU.boilStop();
  el.kettleBtn.classList.remove('manic', 'ready');
  document.body.classList.add('dissolve-ui');   // the interface simply… stops.

  el.endOv.hidden = false; el.endOv.className = 'ov endov open';
  const lines = variant === 'never'
    ? ['you built nothing.', 'they needed nothing built.', 'the door stayed open because you left it alone.']
    : variant === 'unbuilt'
    ? ['you unbuilt it.', 'that counts.', 'the door remembered what it was for.']
    : ['the door was never locked.', 'it was only ever built shut.', 'you stopped building.'];
  if (SAVE.couldNotConfirm) lines.push('you could not confirm. you were right.');
  if (G.uncounted > 0) lines.push(`warmth, uncounted: ${G.uncounted}`);
  lines.push('the kettle is off. this page will remember.');

  lines.forEach((l, i) => {
    const d = document.createElement('div');
    d.className = 'endcard'; d.textContent = l;
    el.endCards.appendChild(d);
    setTimeout(() => d.classList.add('in'), 800 + i * 2400);
  });
  setTimeout(() => {
    el.endBtns.classList.add('in');
    const g = document.createElement('button');
    g.textContent = 'open the guide — chapter 8';
    g.onclick = openGuide;
    const b = document.createElement('button');
    b.textContent = 'begin again';
    b.onclick = () => location.reload(); // the door stays open on reload
    el.endBtns.append(g, b);
  }, 800 + lines.length * 2400);
}

/* ─────────────────────────────────────────────────────────────────────────────
   §13 · TOASTS · DIALOGS · POPUPS · the voice of the system
   ───────────────────────────────────────────────────────────────────────────── */
function toast(msg, tone = 'sweet') {
  const t = document.createElement('div');
  t.className = 'toast ' + (tone === 'sweet' ? '' : tone);
  t.textContent = msg;
  el.toasts.appendChild(t);
  while (el.toasts.children.length > 4) el.toasts.firstChild.remove();
  if (tone !== 'glitch') AU.pop && G.started && AU.pop();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 600); }, 4200);
}

function openDialog({ text, big, ghost, ghostDelay, onBig, onGhost }) {
  G.paused = true;
  el.dlgText.innerHTML = text;
  el.dlgBig.textContent = big;
  el.dlgGhost.textContent = ghost || '';
  el.dlgGhost.hidden = !ghost;
  el.dlgGhost.classList.remove('show');
  el.dialog.hidden = false;
  let ghostTimer = null;
  if (ghost) ghostTimer = setTimeout(() => el.dlgGhost.classList.add('show'), ghostDelay);
  el.dlgBig.onclick = () => { closeDialog(); onBig && onBig(); };
  el.dlgGhost.onclick = () => { clearTimeout(ghostTimer); closeDialog(); onGhost && onGhost(); };
}
function closeDialog() { el.dialog.hidden = true; if (!SCENE.active) G.paused = false; }

function showSupportPop() {
  G.flags.supportShown = true;
  el.supportPop.hidden = false;
  el.supportPop.querySelectorAll('.accept').forEach(b => b.onclick = () => {
    el.supportPop.hidden = true;
    G.credits += 25; updateHUD();
    toast('You are not alone 💗 (+25 Love Credits)');
  });
  setTimeout(() => { el.popX.hidden = false; }, 8000); // the only exit appears late
  el.popX.onclick = () => { el.supportPop.hidden = true; };
}

/* ─────────────────────────────────────────────────────────────────────────────
   §14 · GUIDE · paratext only, unlocked by finishing — either way
   ───────────────────────────────────────────────────────────────────────────── */
function openGuide() {
  GUIDE.open = true;
  el.guideOv.hidden = false;
  CVS.classList.add('annotated');
  const found = [
    [SAVE.couldNotConfirm || G.flags.couldNotConfirm, 'the consent — you could not confirm it'],
    [G.flags.noBuild && G.over, 'the open door — you never built'],
    [G.flags.everBuilt && G.rooms.size === 0, 'the unbuilding — you took it apart'],
    [G.flags.refusedScene, 'the cold kettle — you let the scene wait'],
    [!G.kettleOn, 'the off switch — you removed what could not be removed'],
    [G.flags.distressIgnored > 0, 'the fresh air — you let sadness be sadness'],
  ];
  el.fieldnotes.innerHTML = '';
  const always = [
    'the badge — planted on day one; the game never mentions it',
    'the chair — in the final room, facing the window, facing the church',
  ];
  found.forEach(([ok, txt]) => {
    const li = document.createElement('li');
    li.textContent = txt;
    if (!ok) li.classList.add('unfound'), li.textContent = 'undiscovered — ' + txt;
    el.fieldnotes.appendChild(li);
  });
  always.forEach(txt => {
    const li = document.createElement('li');
    li.textContent = txt; el.fieldnotes.appendChild(li);
  });
}
function closeGuideFn() {
  GUIDE.open = false;
  el.guideOv.hidden = true;
  CVS.classList.remove('annotated');
}

/* ─────────────────────────────────────────────────────────────────────────────
   §15 · INPUT
   ───────────────────────────────────────────────────────────────────────────── */
function canvasPos(e) {
  const rect = CVS.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (W / rect.width),
    y: (e.clientY - rect.top) * (H / rect.height),
  };
}
const KETTLE_ZONE = () => {
  const x = isoX(KITCHEN.c, KITCHEN.r), y = isoY(KITCHEN.c, KITCHEN.r);
  return { x: x - TW / 2 + 16, y: y + TH / 2 - 32, r: 26 };
};

CVS.addEventListener('mousemove', e => {
  const p = canvasPos(e);
  mouse.x = p.x; mouse.y = p.y;
  mouse.tile = screenToTile(p.x, p.y);
});

CVS.addEventListener('click', e => {
  if (!G.started || G.over && !G.resWait) {
    if (G.over && G.resWait) { /* fallthrough below */ } else if (!G.resWait) {
      if (!G.started) return;
      if (G.looped) { toast('The routine continues ✨'); return; }
    }
  }
  const p = canvasPos(e);

  // during the kettle scene the ONLY input is the kettle — which is exactly
  // why not-clicking is the most powerful input in the game.
  if (SCENE.active) {
    const kz = KETTLE_ZONE();
    if (Math.hypot(p.x - kz.x, p.y - kz.y) < kz.r) kettleClicked();
    return;
  }

  // resistance waiting state: the child stands near the door. click it.
  if (G.over && G.resWait) {
    const d = doorPos();
    if (Math.hypot(p.x - d.x, p.y - (d.y - 12)) < 34) openDoorEnding('late');
    return;
  }
  if (G.paused || G.over) return;

  // the kettle in the world — also a REMOVE target (R3)
  const kz = KETTLE_ZONE();
  if (Math.hypot(p.x - kz.x, p.y - kz.y) < kz.r) {
    if (G.removeMode) { kettleRemoveAttempt(); return; }
  }

  // clicking the child = warmth the meter never counts
  if (Math.hypot(p.x - KID.x, p.y - (KID.y - 10)) < 14) {
    G.uncounted++;
    FX.push({ x: KID.x, y: KID.y - 30, t: 0, life: 1.6, txt: '·', color: 'rgba(107,79,122,.6)', small: true });
    return;
  }

  // the door, before the end
  const d = doorPos();
  if (Math.hypot(p.x - d.x, p.y - (d.y - 12)) < 24) {
    if (phase() >= 4) toast('The door is part of the home’s character now 💗');
    else if (!KID.distress && KID.state !== 'seated') {
      walkTo(d.x, d.y + 10, 'wander');
      if (Math.random() < 0.35) toast('Fresh air ✨ But not too long.');
    }
    return;
  }

  const t = screenToTile(p.x, p.y);

  // shelf flavor — the list of everything that is allowed
  const shelfRoom = G.rooms.get(key(t.c, t.r));
  if (shelfRoom && !G.removeMode && !G.selected) {
    if (shelfRoom.type === 'shelf')
      toast('The books are: Bible · Devotionals · “You Are Wonderfully Made.” Nothing else is on the shelf ✨');
    else if (shelfRoom.type === 'bed')
      toast('The door has no lock. It’s so you can check in 💗');
    else if (shelfRoom.type === 'van')
      toast('The van only goes one place ✨');
    else toast('A lovely room. Just right ✨');
    return;
  }

  if (G.removeMode) { tryRemove(t.c, t.r); return; }
  if (G.selected && inHouse(t.c, t.r)) { tryPlace(t.c, t.r); return; }
});

el.kettleBtn.addEventListener('click', () => {
  if (!G.started) return;
  if (G.removeMode) { kettleRemoveAttempt(); return; }
  if (SCENE.active) { kettleClicked(); return; }
  if (!G.kettleOn) { AU.clink(); return; }
  tryKettleCare();
});

el.removeBtn.addEventListener('click', () => {
  if (G.over || SCENE.active) return;
  G.removeMode = !G.removeMode;
  G.selected = null;
  el.removeBtn.classList.toggle('armed', G.removeMode);
  if (G.removeMode) toast('Removal reduces warmth. Your child needs stability.', 'plain');
  refreshShop();
});

window.addEventListener('keydown', e => {
  if (e.key === 'Escape') { G.selected = null; G.removeMode = false;
    el.removeBtn.classList.remove('armed'); refreshShop(); }
});

/* internet invasion wiring */
el.adDownload.addEventListener('click', () => {
  G.credits += 10; updateHUD();
  toast('Downloaded to the family folder ✨ (+10 Love Credits)');
});
setTimeout(() => { el.adClose.hidden = false; }, 10000);
el.adClose.addEventListener('click', () => el.topBanner.hidden = true);
el.blogCard.querySelector('.linky').addEventListener('click', () =>
  toast('Added to your evening reading 💗 2,400 words of gentle guidance.'));

el.guideBtn.addEventListener('click', openGuide);
el.guideClose.addEventListener('click', closeGuideFn);

/* ─────────────────────────────────────────────────────────────────────────────
   §16 · MAIN LOOP
   ───────────────────────────────────────────────────────────────────────────── */
let lastT = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastT) / 1000 || 0.016);
  lastT = ts;

  if (G.started && !G.paused && !G.over) {
    G.dayT += dt * 1000;
    if (G.dayT >= DAY_MS) { G.dayT = 0; newDay(); }
  }
  if (G.started) {
    if (!G.paused) kidUpdate(dt);
    sceneUpdate(dt);
    // particles
    for (let i = FX.length - 1; i >= 0; i--) { FX[i].t += dt; if (FX[i].t > FX[i].life) FX.splice(i, 1); }
    for (let i = STEAM.length - 1; i >= 0; i--) {
      const s = STEAM[i]; s.y += s.vy * dt; s.a -= dt * 0.5;
      if (s.a <= 0) STEAM.splice(i, 1);
    }
    for (let i = SPARK.length - 1; i >= 0; i--) {
      const s = SPARK[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 90 * dt; s.a -= dt * 1.2;
      if (s.a <= 0) SPARK.splice(i, 1);
    }
    if (G.doorCrackT > 0) G.doorCrackT -= dt;
    // FRIEND idle animation
    if (FRIEND.on) { FRIEND.animT += dt; if (FRIEND.animT > 0.3) { FRIEND.animT = 0; FRIEND.frame++; } }
  }
  render();
  requestAnimationFrame(frame);
}

/* ─────────────────────────────────────────────────────────────────────────────
   §17 · BOOT · the consent, the ghost, and the returning visitor
   ───────────────────────────────────────────────────────────────────────────── */
buildShop();
kidInit();
updateHUD();

// persistence flavor — the page remembers how last time ended
if (SAVE.ending === 'collapse') el.memoline.textContent = 'welcome back. the kettle kept you a place.';
if (SAVE.ending === 'open') {
  el.memoline.textContent = 'the door is still open.';
  el.kettleBtn.classList.add('cold');
  el.kettleLabel.textContent = 'the kettle is off';
}
if (SAVE.visits > 1 && !SAVE.ending) el.memoline.textContent = `visit ${SAVE.visits} — home again 💗`;

// the ghost line under CONFIRM — the interface's smallest confession
setTimeout(() => el.ghostCant.classList.add('show'), 12000);

function beginGame(couldNot) {
  if (G.started) return;
  if (couldNot) { SAVE.couldNotConfirm = true; G.flags.couldNotConfirm = true; persist(); }
  el.cookieOv.style.transition = 'opacity 1.2s';
  el.cookieOv.style.opacity = '0';
  setTimeout(() => el.cookieOv.remove(), 1300);
  document.body.classList.remove('preload');
  AU.init();
  G.started = true; G.paused = false;
  el.topBanner.hidden = false;
  toast('Your child needs a safe and loving home. Build it for them 💗');
  setTimeout(() => toast('Every room you add is an act of love ✨'), 5000);
}
el.confirmBtn.addEventListener('click', () => { AU.init(); beginGame(false); });
el.ghostCant.addEventListener('click', () => { AU.init(); beginGame(true); });

requestAnimationFrame(frame);
/* The kettle is on. The game is waiting — for your hands, or for them to stop. */