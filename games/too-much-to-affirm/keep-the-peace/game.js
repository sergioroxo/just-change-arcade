/* ══════════════════════════════════════════════════
   WEB AUDIO - Synthesizer
══════════════════════════════════════════════════ */
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let ac = null, ambientOsc = null, ambientGain = null;

function initAudio() {
  if (ac) return;
  ac = new AudioCtx();
  startAmbientNoise();
}

function startAmbientNoise() {
  if (!ac) return;
  ambientOsc = ac.createOscillator();
  ambientGain = ac.createGain();
  ambientOsc.type = 'sine'; ambientOsc.frequency.value = 55;
  ambientGain.gain.value = 0.05;
  ambientOsc.connect(ambientGain); ambientGain.connect(ac.destination);
  ambientOsc.start();
}

function playTone(freq, type='sine', gain=0.1, dur=0.3, fadeIn=0.02, fadeOut=0.15, delay=0) {
  if (!ac) return;
  const osc = ac.createOscillator(); const g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + delay);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + delay + fadeIn);
  g.gain.linearRampToValueAtTime(0, ac.currentTime + delay + dur);
  osc.connect(g); g.connect(ac.destination);
  osc.start(ac.currentTime + delay); osc.stop(ac.currentTime + delay + dur + 0.1);
}

function sfxClink() { playTone(880, 'sine', 0.05, 0.4, 0.01, 0.3); playTone(1100, 'sine', 0.03, 0.3, 0.01, 0.2, 0.02); }
function sfxScrape() {
  if (!ac) return;
  const buf = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/d.length, 2);
  const src = ac.createBufferSource(), filt = ac.createBiquadFilter(), g = ac.createGain();
  filt.type = 'lowpass'; filt.frequency.value = 300; g.gain.value = 0.08;
  src.buffer = buf; src.connect(filt); filt.connect(g); g.connect(ac.destination); src.start();
}
function sfxAppease() { playTone(523.25, 'sine', 0.08, 0.6, 0.02, 0.5); playTone(659.25, 'sine', 0.05, 0.5, 0.02, 0.4, 0.05); }
function sfxResist() { playTone(261.63, 'triangle', 0.1, 0.5, 0.01, 0.4); playTone(311.13, 'triangle', 0.08, 0.4, 0.01, 0.3, 0.05); }
function sfxBridgeSwell() { [220, 277, 330, 440].forEach((f, i) => playTone(f, 'sine', 0.06, 2.5, 0.2, 2.0, i*0.15)); }

/* ══════════════════════════════════════════════════
   NARRATIVE SCRIPT (Branching Tree)
══════════════════════════════════════════════════ */
const SCRIPT = {
  start: {
    speaker: 'dad', text: "Your mother has been worried sick. We just want to talk.", wait: 2, timer: 8,
    choices: [
      { text: "[Smile] I know. I am sorry.", action: 'smile', next: 'mom_relieved' },
      { text: "[Answer Honestly] There is nothing to worry about.", action: 'honest', next: 'mom_defensive' },
      { text: "[Deflect] The food looks great.", action: 'deflect', next: 'dad_push' }
    ]
  },
  mom_relieved: {
    speaker: 'mom', text: "See? A smile makes everything better. You look so tired.", wait: 0, timer: 7,
    choices: [
      { text: "[Reassure] I have been sleeping fine.", action: 'reassure', next: 'dad_program' },
      { text: "[Quiet] ...", action: 'quiet', next: 'dad_program' }
    ]
  },
  mom_defensive: {
    speaker: 'mom', text: "Don't snap at him! We are just trying to understand.", wait: 0, timer: 6,
    choices: [
      { text: "[Reassure] I didn't mean to snap. Sorry.", action: 'reassure', next: 'dad_program' },
      { text: "[Quiet] ...", action: 'quiet', next: 'dad_program' }
    ]
  },
  dad_push: {
    speaker: 'dad', text: "Don't change the subject. We are not angry, we are concerned.", wait: 0, timer: 7,
    choices: [
      { text: "[Smile] Thank you for caring.", action: 'smile', next: 'dad_program' },
      { text: "[Answer Honestly] It doesn't feel like concern.", action: 'honest', next: 'mom_defensive' }
    ]
  },
  dad_program: {
    speaker: 'dad', text: "Can you just give the program a chance? Just one session.", wait: 5, timer: 8,
    choices: [
      { text: "[Deflect] Can we talk about this later?", action: 'deflect', next: 'gma_enter' },
      { text: "[Answer Honestly] I am not going to therapy to change who I am.", action: 'honest', next: 'gma_enter' },
      { text: "[Reassure] I will think about it.", action: 'reassure', next: 'gma_enter' }
    ]
  },
  gma_enter: {
    speaker: 'grandma', text: "In my day, families stayed together. We didn't have all this confusion.", wait: 35, timer: 8, // Waits for verse 2
    choices: [
      { text: "[Smile] Times change, Grandma.", action: 'smile', next: 'mom_plea' },
      { text: "[Quiet] ...", action: 'quiet', next: 'mom_plea' }
    ]
  },
  mom_plea: {
    speaker: 'mom', text: "I just want my child back. I miss who you used to be.", wait: 0, timer: 7,
    choices: [
      { text: "[Answer Honestly] I am still right here.", action: 'honest', next: 'sib_ask' },
      { text: "[Reassure] I haven't gone anywhere.", action: 'reassure', next: 'sib_ask' }
    ]
  },
  sib_ask: {
    speaker: 'sibling', text: "Why is everyone whispering? Are you in trouble?", wait: 0, timer: 6,
    choices: [
      { text: "[Smile] No, everything is fine.", action: 'smile', next: 'dad_hush' },
      { text: "[Answer Honestly] They don't like who I am.", action: 'honest', next: 'dad_hush_angry' }
    ]
  },
  dad_hush: {
    speaker: 'dad', text: "Eat your food. We are having an adult conversation.", wait: 0, timer: 6,
    choices: [
      { text: "[Quiet] ...", action: 'quiet', next: 'pastor_enter' }
    ]
  },
  dad_hush_angry: {
    speaker: 'dad', text: "Do not put words in our mouths in front of them. We love you.", wait: 0, timer: 6,
    choices: [
      { text: "[Reassure] I know you do.", action: 'reassure', next: 'pastor_enter' },
      { text: "[Quiet] ...", action: 'quiet', next: 'pastor_enter' }
    ]
  },
  pastor_enter: {
    speaker: 'pastor', text: "Healing starts with surrender. Many families have walked this road.", wait: 107, timer: 9, // Waits for Chorus 2
    choices: [
      { text: "[Deflect] I'm not sick.", action: 'deflect', next: 'pastor_push' },
      { text: "[Smile] Thank you, Pastor.", action: 'smile', next: 'pastor_push' }
    ]
  },
  pastor_push: {
    speaker: 'pastor', text: "The Lord can restore any confusion. No one is forcing you. We are inviting you.", wait: 0, timer: 8,
    choices: [
      { text: "[Quiet] ...", action: 'quiet', next: 'bridge_wait' },
      { text: "[Answer Honestly] This is not an invitation.", action: 'honest', next: 'bridge_wait' }
    ]
  },
  bridge_wait: {
    speaker: 'dad', text: "We asked the Pastor here tonight because we love you too much to let you go.", wait: 0, timer: 8,
    choices: [
      { text: "[Quiet] ...", action: 'quiet', next: 'bridge_trigger' }
    ]
  },
  bridge_trigger: {
    speaker: 'sys', text: "BRIDGE", wait: 145, timer: 999, choices: [] // Handled by hardcoded bridge logic
  },
  final_push: {
    speaker: 'mom', text: "Please. We prayed so much for this dinner. Just say you'll try.", wait: 179, timer: 8,
    choices: [
      { text: "[Reassure] I will try.", action: 'reassure', next: 'loop' },
      { text: "[Answer Honestly] I cannot.", action: 'honest', next: 'loop' },
      { text: "[Smile] Okay.", action: 'smile', next: 'loop' }
    ]
  },
  loop: {
    speaker: 'dad', text: "Just keep the peace. That is all we ask.", wait: 5, timer: 8,
    choices: [
      { text: "[Smile] I will.", action: 'smile', next: 'loop' },
      { text: "[Quiet] ...", action: 'quiet', next: 'loop' }
    ]
  }
};

const FX = {
  smile:   {rp:+6,  bl:+4,  sl:-5,  gc:+0.01},
  reassure:{rp:+11, bl:+9,  sl:-9,  gc:+0.05},
  deflect: {rp:+4,  bl:+1,  sl:-3,  gc:+0.01},
  prayer:  {rp:+16, bl:+13, sl:-13, gc:+0.08},
  quiet:   {rp:-5,  bl:-2,  sl:+3,  gc:0},
  honest:  {rp:-16, bl:-6,  sl:+9,  gc:-0.02},
};

const PHASE_LABELS = {
  verse1:'Dinner Begins', chorus1:'Together At The Table', drop1:'—',
  verse2:'The Questions Begin', chorus2:'A Guest Arrives', drop2:'—',
  bridge:'We Pray For You', finalChorus:'Back To The Family', outro:'Safe Now. Home Now.'
};
const PHASE_TIMES = [ [0,'verse1'], [35,'chorus1'], [62,'drop1'], [77,'verse2'], [107,'chorus2'], [134,'drop2'], [145,'bridge'], [179,'finalChorus'], [206,'outro'] ];

/* ══════════════════════════════════════════════════
   STATE & DOM REFS
══════════════════════════════════════════════════ */
const G = {
  m: {rp:55, bl:10, sl:100, gc:0},
  s: {ap:0, ho:0, df:0, pj:0, ex:0},
  phase: null, time: 0, running: false,
  currentNode: 'start', nodeTime: 0, waitingForAudio: false,
  audio: document.getElementById('bg-audio'),
  mouseX: window.innerWidth/2, mouseY: window.innerHeight/2
};

const Q = id => document.getElementById(id);
const EL = {
  setup: Q('screen-setup'), game: Q('screen-game'), dossier: Q('screen-dossier'), scene: Q('scene'),
  barRp: Q('bar-peace'), valRp: Q('val-peace'), barBl: Q('bar-belonging'), valBl: Q('val-belonging'), barSl: Q('bar-self'), valSl: Q('val-self'),
  ui: Q('rpg-ui'), spkName: Q('rpg-speaker-name'), txtBox: Q('rpg-text-content'), choices: Q('rpg-choices-container'),
  tFill: Q('dialogue-timer-fill'), bridge: Q('bridge-freeze'), phase: Q('phase-tag'),
  roomGlow: Q('room-glow'), lamp: Q('lamp-bulb-glow'), tensVig: Q('tension-vig'),
  warmF: Q('warmth-flash'), coldF: Q('cold-flash'), prayW: Q('prayer-wash'), bridgeV: Q('bridge-vignette'),
  whiteF: Q('white-flash'), panic: Q('panic-overlay'), shoulders: Q('player-shoulders'), pin: Q('player-pin'), clip: Q('player-clip')
};

const NAMES = {dad:'Dad', mom:'Mom', grandma:'Grandmother', pastor:'Pastor Friend', sibling:'Sibling'};

/* ══════════════════════════════════════════════════
   INIT & PARALLAX
══════════════════════════════════════════════════ */
Q('btn-start').onclick = () => {
  initAudio();
  EL.setup.classList.remove('active'); EL.game.classList.add('active');
  G.audio.play().catch(()=>{}); G.running = true; G.phase = '__init__';
  lastRaf = performance.now();
  loadNode('start');
  requestAnimationFrame(mainLoop);
};

document.addEventListener('mousemove', e => {
  if (!G.running) return;
  const rect = EL.game.getBoundingClientRect();
  G.mouseX = e.clientX - rect.left; G.mouseY = e.clientY - rect.top;
});

function updateParallax() {
  const x = (G.mouseX / window.innerWidth - 0.5) * 2;
  const y = (G.mouseY / window.innerHeight - 0.5) * 2;
  EL.scene.style.transform = `translate(${x * -1.5}cqw, ${y * -1.5}cqh)`;
}

/* ══════════════════════════════════════════════════
   GAME LOOP
══════════════════════════════════════════════════ */
let lastRaf = 0;
function mainLoop(now) {
  if (!G.running) return;
  const dt = Math.min((now - lastRaf)/1000, 0.12);
  lastRaf = now;
  G.time = (!G.audio.paused && !G.audio.ended) ? G.audio.currentTime : G.time + dt;
  
  updateParallax(); tickPhase(); tickDialogue(dt);
  renderMeters(); renderVisuals();
  
  if (G.time >= 234) { endGame(); return; }
  requestAnimationFrame(mainLoop);
}

/* ══════════════════════════════════════════════════
   PHASE LOGIC
══════════════════════════════════════════════════ */
function tickPhase() {
  let next = 'verse1';
  for (const [t,name] of PHASE_TIMES) if (G.time >= t) next = name;
  if (next !== G.phase) onPhase(next);
}

function onPhase(name) {
  G.phase = name;
  EL.phase.textContent = PHASE_LABELS[name] || name;

  if (['verse2','chorus2','drop2','bridge','finalChorus','outro'].includes(name)) {
    Q('seat-grandma').style.display = 'flex'; Q('seat-sibling').style.display = 'flex';
    Q('plate-gma').style.display = 'block'; Q('plate-sib').style.display = 'block';
  }
  if (['chorus2','drop2','bridge','finalChorus','outro'].includes(name)) {
    Q('seat-pastor').style.display = 'flex'; Q('plate-pas').style.display = 'block';
  }

  if (name === 'outro') {
    EL.ui.classList.remove('active'); G.running = false;
    EL.whiteF.style.opacity = '1'; setTimeout(()=>{ EL.whiteF.style.opacity='0'; }, 2000);
    setTimeout(endGame, 3500);
  }
}

/* ══════════════════════════════════════════════════
   DIALOGUE ENGINE
══════════════════════════════════════════════════ */
function loadNode(nodeId) {
  const node = SCRIPT[nodeId];
  if (!node) return;
  G.currentNode = nodeId;
  G.waitingForAudio = G.time < node.wait;
  
  if (G.waitingForAudio) {
    EL.ui.classList.remove('active');
    setSpeaker(null);
    return;
  }
  
  if (nodeId === 'bridge_trigger') {
    EL.ui.classList.remove('active');
    triggerBridge();
    return;
  }

  G.nodeTime = node.timer;
  
  // Update UI
  EL.spkName.textContent = NAMES[node.speaker];
  EL.txtBox.textContent = `"${node.text}"`;
  EL.choices.innerHTML = '';
  
  node.choices.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.className = 'rpg-choice-btn';
    btn.textContent = c.text;
    btn.onclick = () => handleChoice(c, btn);
    EL.choices.appendChild(btn);
  });

  EL.ui.classList.add('active');
  setSpeaker(node.speaker);
  sfxClink();
}

function tickDialogue(dt) {
  const node = SCRIPT[G.currentNode];
  if (!node) return;

  if (G.waitingForAudio) {
    if (G.time >= node.wait) loadNode(G.currentNode);
    return;
  }
  
  if (G.currentNode === 'bridge_trigger') return;

  // Dynamic timer scalar based on Room Peace
  let scalar = 1.0;
  if (G.m.rp < 30) scalar = 1.8;
  else if (G.m.rp < 50) scalar = 1.3;

  G.nodeTime -= dt * scalar;
  
  const pct = Math.max(0, G.nodeTime / node.timer);
  EL.tFill.style.transform = `scaleX(${pct})`;
  if (pct < 0.3) EL.tFill.style.background = 'var(--accent-crimson)';
  else EL.tFill.style.background = 'var(--ui-cyan)';

  if (G.nodeTime <= 0) {
    G.s.ex++;
    applyFX({rp:-5, bl:-2, sl:+2});
    sfxScrape(); shakeScreen();
    // Default to the first choice if time runs out
    if (node.choices.length > 0) handleChoice(node.choices[0], null, true);
  }
}

function handleChoice(choice, btnEl, autoFired=false) {
  initAudio();
  if (btnEl) {
    btnEl.classList.add('fired');
    Array.from(EL.choices.children).forEach(b => { if(b!==btnEl) b.style.opacity='0.3'; });
  }

  if (['smile','reassure','prayer'].includes(choice.action)) G.s.ap++;
  if (choice.action==='honest') G.s.ho++;
  if (choice.action==='deflect') G.s.df++;

  const fx = FX[choice.action];
  if (fx) applyFX(fx);

  if (!autoFired) {
    if (fx && fx.rp > 0) { EL.warmF.style.opacity = '1'; setTimeout(()=>EL.warmF.style.opacity='0', 500); sfxAppease(); }
    else if (fx && fx.rp < 0) { EL.coldF.style.opacity = '1'; setTimeout(()=>EL.coldF.style.opacity='0', 400); sfxResist(); shakeScreen(); }
  }

  setTimeout(() => {
    EL.ui.classList.remove('active');
    setTimeout(() => loadNode(choice.next), 300);
  }, 400);
}

function setSpeaker(speakerId) {
  // Reset all
  document.querySelectorAll('.seat').forEach(s => {
    s.classList.remove('attentive');
    s.classList.add('dof-blur');
  });
  // Focus speaker
  if (speakerId) {
    const s = Q('seat-'+speakerId);
    if (s) {
      s.classList.remove('dof-blur');
      s.classList.add('attentive');
    }
  }
}

/* ══════════════════════════════════════════════════
   BRIDGE SEQUENCE (Hardcoded event)
══════════════════════════════════════════════════ */
function triggerBridge() {
  EL.bridgeV.style.background = 'radial-gradient(ellipse 50% 40% at 50% 50%, transparent 0%, rgba(0,0,0,0.8) 100%)';
  if(ambientGain) ambientGain.gain.linearRampToValueAtTime(0, ac.currentTime+2);
  setSpeaker(null);
  
  // Custom Bridge UI injected into RPG box
  EL.spkName.textContent = "Everyone";
  EL.txtBox.textContent = "They reach toward you to pray.";
  EL.choices.innerHTML = '';
  
  const c1 = document.createElement('button'); c1.className = 'rpg-choice-btn'; c1.style.borderColor='var(--ui-cyan)';
  c1.textContent = "[Join Hands] Keep the peace.";
  c1.onclick = () => {
    G.s.ap++; G.s.pj++; applyFX({rp:+25, bl:+25, sl:-20, gc:+0.1}); sfxBridgeSwell();
    EL.prayW.style.background = 'radial-gradient(ellipse 80% 60% at 50% 60%, rgba(102,252,241,0.2) 0%, transparent 80%)';
    setTimeout(()=>EL.prayW.style.background='none', 3000);
    finishBridge();
  };

  const c2 = document.createElement('button'); c2.className = 'rpg-choice-btn'; c2.style.borderColor='var(--accent-crimson)';
  c2.textContent = "[Stay Still] Do not participate.";
  c2.onclick = () => {
    G.s.ho++; applyFX({rp:-15, bl:-10, sl:+15, gc:0}); sfxResist(); shakeScreen();
    EL.coldF.style.opacity = '1'; setTimeout(()=>EL.coldF.style.opacity='0', 600);
    finishBridge();
  };

  EL.choices.appendChild(c1); EL.choices.appendChild(c2);
  EL.ui.classList.add('active');

  setTimeout(()=> { EL.bridge.classList.add('show'); }, 30000); // 145 + 30 = 175
}

function finishBridge() {
  EL.ui.classList.remove('active');
  EL.bridgeV.style.background = 'radial-gradient(ellipse 50% 40% at 50% 50%, transparent 0%, rgba(0,0,0,0) 100%)';
  setTimeout(()=>loadNode('final_push'), 1000);
}

/* ══════════════════════════════════════════════════
   VISUAL UPDATES
══════════════════════════════════════════════════ */
function applyFX(fx) {
  G.m.rp = clamp(G.m.rp+(fx.rp||0)); G.m.bl = clamp(G.m.bl+(fx.bl||0)); G.m.sl = clamp(G.m.sl+(fx.sl||0)); G.m.gc += (fx.gc||0);
}
function clamp(v,lo=0,hi=100){ return Math.max(lo,Math.min(hi,v)); }

function renderMeters() {
  EL.barRp.style.width = G.m.rp+'%'; EL.valRp.textContent = Math.round(G.m.rp)+'%';
  EL.barBl.style.width = G.m.bl+'%'; EL.valBl.textContent = Math.round(G.m.bl)+'%';
  EL.barSl.style.width = G.m.sl+'%'; EL.valSl.textContent = Math.round(G.m.sl)+'%';
}

function renderVisuals() {
  const { rp, sl } = G.m;
  const gs = Math.round(100-sl); const br = 0.4 + sl/200;
  EL.shoulders.style.filter = `grayscale(${gs}%) brightness(${br})`;
  EL.pin.style.opacity = EL.clip.style.opacity = (sl/100).toFixed(2);
  EL.pin.style.filter = EL.clip.style.filter = `saturate(${sl}%)`;

  if (rp < 40) {
    const i = (40-rp)/40;
    EL.tensVig.style.background = `radial-gradient(ellipse at center, transparent 30%, rgba(199,0,57,${0.4*i}) 100%)`;
    if(ambientGain) ambientGain.gain.value = 0.05 + i*0.1;
  } else {
    EL.tensVig.style.background = `radial-gradient(ellipse at center, transparent 50%, transparent 100%)`;
    if(ambientGain) ambientGain.gain.value = 0.05;
  }
  
  if (sl < 30) EL.panic.classList.add('active'); else EL.panic.classList.remove('active');
  const lampAlpha = 0.05 + (rp/100)*0.15;
  EL.lamp.style.background = `radial-gradient(ellipse at 50% 0%, rgba(102,252,241,${lampAlpha.toFixed(2)}) 0%, transparent 60%)`;
}

function shakeScreen() {
  EL.game.classList.remove('shaking'); void EL.game.offsetWidth; EL.game.classList.add('shaking');
  setTimeout(()=>EL.game.classList.remove('shaking'), 400);
}

/* ══════════════════════════════════════════════════
   DOSSIER / END
══════════════════════════════════════════════════ */
function endGame() {
  G.running = false; G.audio.pause(); if(ac) ac.suspend();
  EL.game.classList.remove('active'); EL.dossier.classList.add('active');
  
  const { rp, bl, sl, gc } = G.m; const { ap, ho, df, pj, ex } = G.s;
  let out, col;
  if (rp>=60 && sl<=40)      { out='Peace Maintained\nSelf Suppressed'; col='var(--ui-cyan)'; }
  else if (rp<=40 && sl>=60) { out='Family Distress High\nSelf Preserved'; col='var(--accent-crimson)'; }
  else                       { out='Intermittent Compliance\nContinued Pressure Recommended'; col='var(--accent-gold)'; }

  Q('dossier-outcome').textContent = out; Q('dossier-outcome').style.color = col; Q('dossier-outcome').style.borderColor = col;
  Q('dossier-main').textContent = `Family Peacekeeping as Conversion Pressure\n\nYou sat at a family dinner. No one attacked you. No one used force. No one said they hated you.\n\nThey worried. They prayed. They asked you to smile. They asked you not to upset the room. They asked you to reassure them that their love was still working.\n\nTo keep dinner peaceful, you managed everyone else's emotions. You smiled at pain. You deflected questions. You joined rituals. You translated rejection into concern so the meal could continue.\n\nThis is family-based SOGICE pressure: not always a clinic, not always a signed form, not always a therapist. Sometimes it is the ordinary domestic demand that the queer child keep the family intact by making themselves smaller.`;

  Q('dossier-stats').innerHTML = [
    ['Room Peace', Math.round(rp)+'%'], ['Belonging', Math.round(bl)+'%'], ['Self Remaining', Math.round(sl)+'%'],
    ['Appeasement Actions', ap], ['Honest Answers', ho], ['Deflections', df],
    ['Prayer Joins', pj], ['Expired Prompts', ex], ['Comfort Labor Index', ap*2 + df + pj*3]
  ].map(([l,v])=>`<div class="stat-row"><span>${l}</span><span class="stat-val" style="color:${col}">${v}</span></div>`).join('');

  Q('dossier-research').textContent = `Research on LGBTQ youth and families shows that family rejection is associated with serious health risks, while family acceptance is protective. Research on parent-initiated sexual orientation change efforts shows that parents and caregivers may directly attempt to change a child at home and may also act as gatekeepers to religious or therapeutic interventions.`;
}

Q('btn-restart').onclick = () => location.reload();
