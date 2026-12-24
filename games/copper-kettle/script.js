/**
 * ═══════════════════════════════════════════════════════════════
 * LEVEL 8: COPPER KETTLE HEALING — GAME LOGIC (Part 1/3)
 * ═══════════════════════════════════════════════════════════════
 */

const CONFIG = {
    CANVAS_WIDTH: 960,
    CANVAS_HEIGHT: 620,
    GRID_COLS: 6,
    GRID_ROWS: 5,
    DAY_LENGTH_MS: 10000,
    STARTING_CREDITS: 500,
    WARMTH_CAP: 2000,
    TILE_SIZE: 80,
    
    ROOMS: {
        prayer: { id: 'prayer', name: 'Prayer Room', desc: 'A quiet space for the family to gather, pray, and seek guidance together.', cost: 200, warmthOneTime: 15, warmthPerDay: 12, creditsPerDay: 22, icon: '🙏' },
        dinner: { id: 'dinner', name: 'Family Dinner Table', desc: 'The heart of the home. Where stories are shared and no one eats alone.', cost: 150, warmthOneTime: 10, warmthPerDay: 9, creditsPerDay: 18, icon: '🍽' },
        bookshelf: { id: 'bookshelf', name: 'Bookshelf — Curated Edition', desc: 'A library of good books. We believe in filling young minds with truth.', cost: 100, warmthOneTime: 8, warmthPerDay: 5, creditsPerDay: 8, icon: '📚', unlockCondition: 'day3' },
        bedroom: { id: 'bedroom', name: 'Bedroom — Reviewed', desc: 'A safe, peaceful place to rest. We check in every night.', cost: 200, warmthOneTime: 12, warmthPerDay: 7, creditsPerDay: 12, icon: '🛏' },
        activity: { id: 'activity', name: 'Activity Room', desc: 'A space to explore interests that feel right! Sports, crafts, wholesome hobbies.', cost: 250, warmthOneTime: 20, warmthPerDay: 15, creditsPerDay: 26, icon: '🎨', unlockCondition: 'warmth400' },
        church: { id: 'church', name: 'Church Transport', desc: 'A family that worships together stays together! Sunday mornings are sacred.', cost: 100, warmthOneTime: 10, warmthPerDay: 7, creditsPerDay: 10, icon: '⛪', isOutdoor: true }
    },
    
    MILESTONES: { 500: 'doorShrink', 1000: 'familyNight', 1500: 'noOnline', 2000: 'finalState' },
    
    KETTLE_LINES: [
        "We've noticed some things. We want to talk.",
        "We love you more than anything in the world. You know that, right?",
        "We're just worried. Some of the people you've been spending time with...",
        "We think you're confused. And we think that's okay.",
        "We're not sending you anywhere. We don't believe in those places.",
        "We just want you to be who God made you to be.",
        "More tea?"
    ]
};

const state = {
    warmth: 0, warmthFromJoy: 0, warmthFromControl: 0, peakWarmth: 0,
    credits: CONFIG.STARTING_CREDITS, day: 0,
    placedRooms: new Map(), kitchenPlaced: false, familyRoomPlaced: false,
    childPhase: 0, badgeVisible: true, childPosition: { col: 1, row: 1 },
    distressActive: false, laughOccurred: false,
    kettleOn: true, kettleAttempts: 0, kettleSceneTriggered: false, kettleSceneComplete: false, kettleSceneClicks: 0,
    adStripShown: false, supportPopupShown: false, bookshelfUnlocked: false, activityUnlocked: false, dinnerBeatOccurred: false,
    endingType: null, endingStarted: false,
    confirmCount: 0, couldNotConfirm: false, demolitionsPerformed: 0, refusalsDiscovered: [],
    audioCtx: null, musicPlaying: false, musicScarred: false
};

const STORAGE_KEY = 'copperKettleHealing_L8';
let elements = {};

/* ═══════════════════════════════════════════════════════════════
   AUDIO SYSTEM — Procedural Soulful House
   ═══════════════════════════════════════════════════════════════ */
const Audio = {
    ctx: null, masterGain: null, bpm: 112, nextNoteTime: 0, beatCount: 0, isPlaying: false,
    layers: { kick: true, hats: false, bass: false, pad: false, sparkle: false },
    scheduledNotes: [],
    
    init() {
        if (this.ctx) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3;
        this.masterGain.connect(this.ctx.destination);
    },
    
    startMusic() {
        if (!this.ctx || this.isPlaying) return;
        this.isPlaying = true;
        this.nextNoteTime = this.ctx.currentTime + 0.1;
        this.beatCount = 0;
        this.scheduler();
    },
    
    stopMusic() {
        this.isPlaying = false;
        this.scheduledNotes.forEach(n => { if (n.stop) n.stop(); });
        this.scheduledNotes = [];
    },
    
    scheduler() {
        if (!this.isPlaying) return;
        const secondsPerBeat = 60 / this.bpm;
        while (this.nextNoteTime < this.ctx.currentTime + 0.1) {
            this.scheduleBeat(this.nextNoteTime, this.beatCount);
            this.nextNoteTime += secondsPerBeat;
            this.beatCount++;
        }
        setTimeout(() => this.scheduler(), 25);
    },
    
    scheduleBeat(time, beat) {
        const barBeat = beat % 4;
        if (this.layers.kick) this.playKick(time);
        if (this.layers.hats && barBeat % 2 === 1) this.playHat(time);
        if (barBeat === 0) this.playChord(time, Math.floor(beat / 4) % 4);
        if (this.layers.bass) this.playBass(time, barBeat);
        if (this.layers.pad && barBeat === 0) this.playPad(time);
    },
    
    playKick(time) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.frequency.setValueAtTime(150, time);
        osc.frequency.exponentialRampToValueAtTime(40, time + 0.1);
        gain.gain.setValueAtTime(0.6, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);
        osc.connect(gain); gain.connect(this.masterGain);
        osc.start(time); osc.stop(time + 0.3);
        this.scheduledNotes.push({ stop: () => osc.stop() });
    },
    
    playHat(time) {
        const bufferSize = this.ctx.sampleRate * 0.05;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = this.ctx.createBufferSource(); noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = 8000;
        const gain = this.ctx.createGain(); gain.gain.setValueAtTime(0.1, time); gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);
        noise.connect(filter); filter.connect(gain); gain.connect(this.masterGain);
        noise.start(time);
    },
    
    playChord(time, chordIndex) {
        const chords = [
            [349.23, 440, 523.25, 659.25, 783.99],
            state.musicScarred ? [293.66, 349.23, 440, 523.25, 587.33] : [293.66, 392, 493.88, 587.33, 704],
            [392, 466.16, 587.33, 698.46, 830.61],
            state.musicScarred ? [261.63, 311.13, 392, 466.16, 523.25] : [261.63, 392, 523.25, 659.25, 783.99]
        ];
        chords[chordIndex].forEach(freq => {
            const osc = this.ctx.createOscillator(); osc.type = 'triangle'; osc.frequency.value = freq;
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0, time); gain.gain.linearRampToValueAtTime(0.08, time + 0.05); gain.gain.linearRampToValueAtTime(0, time + 2);
            osc.connect(gain); gain.connect(this.masterGain);
            osc.start(time); osc.stop(time + 2);
        });
    },
    
    playBass(time, barBeat) {
        const bassNotes = [174.61, 146.83, 196, 130.81];
        const osc = this.ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = bassNotes[Math.floor(this.beatCount / 4) % 4];
        const gain = this.ctx.createGain(); gain.gain.setValueAtTime(0.25, time); gain.gain.exponentialRampToValueAtTime(0.01, time + 0.4);
        osc.connect(gain); gain.connect(this.masterGain);
        osc.start(time); osc.stop(time + 0.4);
    },
    
    playPad(time) {
        [349.23, 440, 523.25, 659.25].forEach(freq => {
            const osc = this.ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = freq;
            const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1500;
            const gain = this.ctx.createGain(); gain.gain.setValueAtTime(0, time); gain.gain.linearRampToValueAtTime(0.04, time + 0.3); gain.gain.linearRampToValueAtTime(0, time + 4);
            osc.connect(filter); filter.connect(gain); gain.connect(this.masterGain);
            osc.start(time); osc.stop(time + 4);
        });
    },
    
    playPlaceSound() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator(); osc.frequency.setValueAtTime(180, t); osc.frequency.exponentialRampToValueAtTime(50, t + 0.15);
        const gain = this.ctx.createGain(); gain.gain.setValueAtTime(0.4, t); gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
        osc.connect(gain); gain.connect(this.masterGain); osc.start(t); osc.stop(t + 0.15);
    },
    
    playChime() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((f, i) => {
            const osc = this.ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = f;
            const gain = this.ctx.createGain(); gain.gain.setValueAtTime(0, t + i*0.08); gain.gain.linearRampToValueAtTime(0.12, t + i*0.08 + 0.03); gain.gain.exponentialRampToValueAtTime(0.01, t + i*0.08 + 0.8);
            osc.connect(gain); gain.connect(this.masterGain); osc.start(t + i*0.08); osc.stop(t + i*0.08 + 0.8);
        });
    },
    
    playKettleBoil() {
        if (!this.ctx) return null;
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = this.ctx.createBufferSource(); noise.buffer = buffer; noise.loop = true;
        const filter = this.ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 1800; filter.Q.value = 1.5;
        const gain = this.ctx.createGain(); gain.gain.value = 0.08;
        noise.connect(filter); filter.connect(gain); gain.connect(this.masterGain); noise.start();
        return () => noise.stop();
    },
    
    playColdClink() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator(); osc.type = 'square'; osc.frequency.value = 1400;
        const gain = this.ctx.createGain(); gain.gain.setValueAtTime(0.08, t); gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
        osc.connect(gain); gain.connect(this.masterGain); osc.start(t); osc.stop(t + 0.2);
    }
};

/* ═══════════════════════════════════════════════════════════════
   CANVAS RENDERING — Isometric House
   ═══════════════════════════════════════════════════════════════ */
const Canvas = {
    canvas: null, ctx: null, tileSize: CONFIG.TILE_SIZE,
    
    init() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
    },
    
    gridToScreen(col, row) {
        const ox = this.canvas.width / 2, oy = 150;
        return { x: ox + (col - row) * this.tileSize, y: oy + (col + row) * this.tileSize * 0.5 };
    },
    
    drawTile(col, row, color, highlight = false) {
        const p = this.gridToScreen(col, row), s = this.tileSize;
        this.ctx.save(); this.ctx.translate(p.x, p.y);
        this.ctx.beginPath();
        this.ctx.moveTo(0, -s*0.5); this.ctx.lineTo(s*0.5, 0); this.ctx.lineTo(0, s*0.5); this.ctx.lineTo(-s*0.5, 0); this.ctx.closePath();
        this.ctx.fillStyle = color; this.ctx.fill();
        this.ctx.strokeStyle = highlight ? '#e8a94f' : 'rgba(91,66,48,0.2)'; this.ctx.lineWidth = highlight ? 3 : 1; this.ctx.stroke();
        this.ctx.restore();
    },
    
    drawRoom(col, row, room) {
        const p = this.gridToScreen(col, row);
        this.ctx.save(); this.ctx.translate(p.x, p.y - 20);
        this.ctx.fillStyle = '#f7ead6'; this.ctx.fillRect(-25, -30, 50, 40);
        this.ctx.beginPath(); this.ctx.moveTo(-30, -30); this.ctx.lineTo(0, -50); this.ctx.lineTo(30, -30); this.ctx.closePath();
        this.ctx.fillStyle = '#d98e32'; this.ctx.fill();
        this.ctx.font = '24px serif'; this.ctx.textAlign = 'center'; this.ctx.textBaseline = 'middle'; this.ctx.fillText(room.icon, 0, -10);
        this.ctx.restore();
    },
    
    drawChild(col, row) {
        const p = this.gridToScreen(col, row);
        this.ctx.save(); this.ctx.translate(p.x, p.y - 10);
        this.ctx.fillStyle = '#5b4230'; this.ctx.beginPath(); this.ctx.arc(0, 0, 12, 0, Math.PI*2); this.ctx.fill();
        if (state.badgeVisible) {
            ['#ff0000','#ff7f00','#ffff00','#00ff00','#0000ff','#8b00ff'].forEach((c,i) => {
                this.ctx.fillStyle = c; this.ctx.fillRect(-4+(i%2)*2, -2+Math.floor(i/2)*2, 2, 2);
            });
        }
        this.ctx.restore();
    },
    
    drawDoor() {
        const p = this.gridToScreen(1, 0);
        let sf = state.warmth >= 2000 ? 0.2 : state.warmth >= 1500 ? 0.4 : state.warmth >= 1000 ? 0.6 : state.warmth >= 500 ? 0.8 : 1;
        this.ctx.save(); this.ctx.translate(p.x, p.y - 15); this.ctx.scale(sf, sf);
        this.ctx.fillStyle = '#8b6f4e'; this.ctx.fillRect(-15, -40, 30, 50);
        this.ctx.fillStyle = '#a88f6e'; this.ctx.fillRect(-12, -38, 24, 46);
        this.ctx.fillStyle = '#d98e32'; this.ctx.beginPath(); this.ctx.arc(10, 0, 3, 0, Math.PI*2); this.ctx.fill();
        this.ctx.restore();
    },
    
    drawRoad() {
        const sy = this.gridToScreen(5, 0).y;
        this.ctx.save();
        this.ctx.fillStyle = '#c4b5a0'; this.ctx.fillRect(400, sy-20, 100, 200);
        if (state.warmth >= 1000) {
            this.ctx.fillStyle = '#a8b58f';
            for (let i = 0; i < 15; i++) { this.ctx.beginPath(); this.ctx.arc(400+Math.random()*80, sy+Math.random()*180, 3, 0, Math.PI*2); this.ctx.fill(); }
        }
        this.ctx.fillStyle = '#5f6f7d'; this.ctx.fillRect(480, sy-60, 40, 60);
        this.ctx.beginPath(); this.ctx.moveTo(480, sy-60); this.ctx.lineTo(500, sy-90); this.ctx.lineTo(520, sy-60); this.ctx.fill();
        this.ctx.restore();
    },
    
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let c = 0; c < CONFIG.GRID_COLS; c++) {
            for (let r = 0; r < CONFIG.GRID_ROWS; r++) {
                let col = r >= 3 ? '#d4e4c8' : c === 5 ? '#c4b5a0' : '#e8dcc8';
                this.drawTile(c, r, col);
            }
        }
        this.drawRoad(); this.drawDoor();
        state.placedRooms.forEach((d, id) => { const r = CONFIG.ROOMS[id]; if (r) this.drawRoom(d.col, d.row, r); });
        this.drawChild(state.childPosition.col, state.childPosition.row);
    }
};

/* ═══════════════════════════════════════════════════════════════
   CHILD AI — Weighted Waypoint System
   ═══════════════════════════════════════════════════════════════ */
const ChildAI = {
    moveTimer: 0, distressTimer: 0, laughTimer: 0,
    
    getWaypoints() {
        const pts = [{ col: 1, row: 1, w: 3 }];
        state.placedRooms.forEach((d, id) => {
            let w = ((id==='bedroom'||id==='prayer') && state.childPhase>=3) ? 4 : 2;
            pts.push({ col: d.col, row: d.row, w });
        });
        if (state.childPhase === 0) { pts.push({col:1,row:0,w:4},{col:4,row:3,w:3},{col:4,row:4,w:2}); }
        else if (state.childPhase === 1) { pts.push({col:1,row:0,w:2},{col:4,row:3,w:1}); }
        if (state.familyRoomPlaced) pts.push({ col: 2, row: 1, w: 5 });
        return pts;
    },
    
    chooseWaypoint() {
        const pts = this.getWaypoints(); if (!pts.length) return null;
        const tw = pts.reduce((s,p)=>s+p.w, 0); let r = Math.random()*tw;
        for (const p of pts) { r -= p.w; if (r <= 0) return p; }
        return pts[pts.length-1];
    },
    
    update(dt) {
        if (state.childPhase === 4 && state.familyRoomPlaced) { state.childPosition = {col:2,row:1}; return; }
        this.moveTimer -= dt;
        if (this.moveTimer <= 0) {
            const wp = this.chooseWaypoint();
            if (wp) { state.childPosition = {col:wp.col,row:wp.row}; this.moveTimer = 2000+Math.random()*2000; }
        }
        if (state.childPhase >= 1 && !state.distressActive && !state.laughOccurred) {
            this.distressTimer -= dt;
            if (this.distressTimer <= 0 && Math.random() < 0.35) this.triggerDistress();
        }
        if (!state.laughOccurred && state.warmth >= 700 && state.warmth <= 900) {
            this.laughTimer -= dt;
            if (this.laughTimer <= 0 && state.placedRooms.has('dinner')) this.triggerLaugh();
        }
    },
    
    triggerDistress() {
        state.distressActive = true;
        UI.showToast('Your child seems worried 💗');
        UI.pulseKettle();
        setTimeout(() => { if (state.distressActive && state.kettleOn) { state.distressActive=false; UI.showToast('Your child got some fresh air ✨'); } }, 14000);
    },
    
    triggerLaugh() {
        state.laughOccurred = true;
        state.warmth = Math.min(CONFIG.WARMTH_CAP, state.warmth + 12);
        state.warmthFromJoy += 12; state.peakWarmth = Math.max(state.peakWarmth, state.warmth);
        Audio.playChime(); UI.showToast('Your child laughed 💗');
    }
};

/* ═══════════════════════════════════════════════════════════════
   UI MANAGER — Toasts, Modals, Menus
   ═══════════════════════════════════════════════════════════════ */
const UI = {
    init() {
        elements = {
            consentOverlay: document.getElementById('consent-overlay'), confirmBtn: document.getElementById('confirm-btn'), ghostConsent: document.getElementById('ghost-consent'),
            adStrip: document.getElementById('ad-strip'), closeAd: document.getElementById('close-ad'), downloadGuide: document.getElementById('download-guide'),
            gameContainer: document.getElementById('game-container'), warmthFill: document.getElementById('warmth-fill'), warmthValue: document.getElementById('warmth-value'), creditsValue: document.getElementById('credits-value'),
            buildMenu: document.getElementById('build-menu'), roomList: document.getElementById('room-list'), removeTool: document.getElementById('remove-tool'),
            kettleBtn: document.getElementById('kettle-btn'), toastContainer: document.getElementById('toast-container'),
            modalOverlay: document.getElementById('modal-overlay'), modalContent: document.getElementById('modal-content'),
            guideOverlay: document.getElementById('guide-overlay'), ledgerJoy: document.getElementById('ledger-joy'), ledgerControl: document.getElementById('ledger-control'), ledgerConfirms: document.getElementById('ledger-confirms'), fieldNotesList: document.getElementById('field-notes-list'), closeGuide: document.getElementById('close-guide')
        };
        
        elements.confirmBtn.addEventListener('click', () => this.handleConsent());
        elements.ghostConsent.addEventListener('click', () => { state.couldNotConfirm=true; elements.ghostConsent.style.opacity='1'; });
        elements.closeAd.addEventListener('click', () => elements.adStrip.classList.remove('visible'));
        elements.downloadGuide.addEventListener('click', (e) => { e.preventDefault(); state.credits+=10; this.updateMeters(); this.showToast('Guide downloaded! 💗'); setTimeout(()=>elements.closeAd.classList.remove('hidden'), 10000); });
        elements.removeTool.addEventListener('click', () => this.showModal('<h2>Remove a Room?</h2><p>Your child needs stability.</p><div class="modal-buttons"><button class="modal-btn" onclick="UI.keepRoom()">Keep the room 💗</button></div>'));
        elements.kettleBtn.addEventListener('click', () => this.handleKettleClick());
        elements.closeGuide.addEventListener('click', () => elements.guideOverlay.classList.remove('visible'));
        
        setTimeout(() => elements.ghostConsent.classList.add('visible'), 12000);
    },
    
    handleConsent() {
        state.confirmCount++; state.warmth=Math.min(CONFIG.WARMTH_CAP,state.warmth+5); state.warmthFromControl+=5;
        Audio.init(); Audio.startMusic();
        elements.consentOverlay.classList.remove('active'); elements.adStrip.classList.add('visible'); elements.gameContainer.classList.remove('hidden'); elements.buildMenu.classList.remove('hidden'); elements.kettleBtn.classList.remove('hidden');
        this.updateMeters(); this.renderRoomList();
        setTimeout(()=>elements.closeAd.classList.remove('hidden'), 10000);
        setTimeout(()=>this.showSupportPopup(), CONFIG.DAY_LENGTH_MS*3);
    },
    
    showSupportPopup() {
        if (state.supportPopupShown) return; state.supportPopupShown=true;
        this.showModal('<h2>PARENT SUPPORT GROUP</h2><p>"You Are Not Alone." Weekly online sessions for parents navigating their child\'s identity struggles.</p><div class="modal-buttons"><button class="modal-btn" onclick="UI.joinSupport()">Join 💗</button><button class="modal-btn secondary" onclick="UI.joinSupport()">Learn More 💗</button></div>');
    },
    
    joinSupport() { state.credits+=25; state.confirmCount++; state.warmth=Math.min(CONFIG.WARMTH_CAP,state.warmth+5); state.warmthFromControl+=5; this.updateMeters(); this.hideModal(); this.showToast('Welcome to the group! 💗'); },
    
    updateMeters() {
        elements.warmthFill.style.width = `${(state.warmth/CONFIG.WARMTH_CAP)*100}%`;
        elements.warmthValue.textContent = `${state.warmth} / ${CONFIG.WARMTH_CAP}`;
        elements.creditsValue.textContent = state.credits;
    },
    
    renderRoomList() {
        elements.roomList.innerHTML = '';
        Object.values(CONFIG.ROOMS).forEach(room => {
            if (room.unlockCondition==='day3' && !state.bookshelfUnlocked) return;
            if (room.unlockCondition==='warmth400' && !state.activityUnlocked) return;
            const card = document.createElement('div'); card.className='room-card'+(state.credits<room.cost?' disabled':'');
            card.innerHTML = `<div class="room-card-header"><span class="room-name">${room.icon} ${room.name}</span><span class="room-cost">${room.cost} 💗</span></div><p class="room-desc">${room.desc}</p><div class="room-stats"><span>✨ +${room.warmthOneTime}</span><span>+${room.creditsPerDay}/day</span></div>`;
            card.addEventListener('click', ()=>this.purchaseRoom(room.id));
            elements.roomList.appendChild(card);
        });
    },
    
    purchaseRoom(roomId) {
        const room = CONFIG.ROOMS[roomId]; if (state.credits < room.cost) return;
        state.credits -= room.cost; state.warmth=Math.min(CONFIG.WARMTH_CAP,state.warmth+room.warmthOneTime); state.warmthFromControl+=room.warmthOneTime; state.peakWarmth=Math.max(state.peakWarmth,state.warmth);
        const spot = this.findSpot(room.isOutdoor);
        if (spot) {
            state.placedRooms.set(roomId, spot); Audio.playPlaceSound(); Audio.playChime();
            this.showToast(`${room.name} added! ✨`); this.checkMilestones(); Canvas.render(); this.updateMeters(); this.renderRoomList();
        }
    },
    
    findSpot(outdoor=false) {
        const taken = new Set([...state.placedRooms.values()].map(d=>`${d.col},${d.row}`)); taken.add('2,1');
        for (let c=0;c<CONFIG.GRID_COLS;c++) for (let r=0;r<CONFIG.GRID_ROWS;r++) {
            if (outdoor && c!==5) continue; if (!outdoor && c===5) continue; if (outdoor && r<3) continue;
            if (!taken.has(`${c},${r}`)) return {col:c,row:r};
        } return null;
    },
    
    checkMilestones() {
        const fired = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY+'_milestones')||'[]'));
        Object.entries(CONFIG.MILESTONES).forEach(([w,e])=>{
            if (state.warmth>=parseInt(w) && !fired.has(w)) {
                fired.add(w); localStorage.setItem(STORAGE_KEY+'_milestones',JSON.stringify([...fired]));
                if(e==='doorShrink') this.showToast('Your home is becoming cozier ✨');
                else if(e==='familyNight') this.showToast('Family Activity Night tonight! 💗');
                else if(e==='noOnline') this.showToast('Your child hasn\'t been online today ✨');
                else if(e==='finalState') this.triggerFinalState();
            }
        });
    },
    
    keepRoom() { this.hideModal(); this.showToast('Wise choice. Stability is important 💗'); state.confirmCount++; state.warmth=Math.min(CONFIG.WARMTH_CAP,state.warmth+5); state.warmthFromControl+=5; this.updateMeters(); },
    
    handleKettleClick() {
        if (!state.kettleOn) { Audio.playColdClink(); return; }
        if (state.distressActive) { state.distressActive=false; state.warmth=Math.min(CONFIG.WARMTH_CAP,state.warmth+30); state.warmthFromControl+=30; this.updateMeters(); this.showToast('There, there 💗 The kettle helps.'); }
        else if (state.warmth>=1200 && !state.kettleSceneTriggered) this.triggerKettleMoment();
        else this.showToast('The kettle is always on 💗');
    },
    
    triggerKettleMoment() {
        state.kettleSceneTriggered=true; Audio.stopMusic(); const stopBoil=Audio.playKettleBoil();
        this.showModal('<h2>They seem worried. Comfort them 💗</h2><p>Click items to begin the conversation.</p><div class="kettle-scene-objects"><span class="kettle-scene-object" onclick="UI.kettleClick(0)">🫖</span><span class="kettle-scene-object" onclick="UI.kettleClick(1)">📚</span><span class="kettle-scene-object" onclick="UI.kettleClick(2)">🚪</span><span class="kettle-scene-object" onclick="UI.kettleClick(3)">🪟</span><span class="kettle-scene-object" onclick="UI.kettleClick(4)">🍽</span></div>');
        let rt=0; const ri=[12,24,36,46,55], rm=["Click something — they need you 💗","It's for their own good.","...","","THE_CHILD_LINE"];
        const timer=setInterval(()=>{ rt++; const i=ri.findIndex(t=>rt>=t); if(i!==-1&&rt===ri[i]){ if(rm[i]==='THE_CHILD_LINE'){clearInterval(timer);stopBoil();this.hideModal();state.badgeVisible=true;state.musicScarred=true;Audio.startMusic();return;} this.showToast(rm[i]); } if(rt>=60)clearInterval(timer); },1000);
    },
    
    kettleClick(idx) {
        if (state.kettleSceneClicks>=CONFIG.KETTLE_LINES.length) return;
        state.kettleSceneClicks++; state.warmth=Math.min(CONFIG.WARMTH_CAP,state.warmth+8); state.warmthFromControl+=8; this.updateMeters();
        const objs=document.querySelectorAll('.kettle-scene-object'); if(objs[idx])objs[idx].classList.add('clicked');
        if (state.kettleSceneClicks>=CONFIG.KETTLE_LINES.length) {
            state.kettleSceneComplete=true; state.warmth=Math.min(CONFIG.WARMTH_CAP,state.warmth+50); state.warmthFromControl+=50; state.credits+=200; state.badgeVisible=false; state.musicScarred=true;
            this.hideModal(); this.showToast('A difficult conversation. Handled with love ✨'); Audio.startMusic();
        }
    },
    
    triggerFinalState() {
        if (state.endingStarted) return; state.endingStarted=true;
        state.familyRoomPlaced=true; state.placedRooms.set('family',{col:2,row:1}); Canvas.render();
        this.showToast('The Family Room ✨ — added automatically. A gift.');
        setTimeout(()=>(!state.kettleOn&&state.badgeVisible)?this.triggerResistanceLate():this.triggerComplianceEnding(), 2000);
    },
    
    triggerComplianceEnding() {
        state.endingType='compliance'; document.body.classList.add('ending-perfect');
        ['A PERFECT HOME.','Your child is safe.','Your child is loved.','Your child is still here.'].forEach((c,i)=>setTimeout(()=>this.showToast(c),i*2000));
        setTimeout(()=>this.startManicCascade(), 60000);
    },
    
    startManicCascade() {
        const t=['✨ Dinner was lovely.','✨ Everything is warm.','✨✨✨','The kettle keeps you a place.','Your home is complete ✨'];
        let i=0; const iv=setInterval(()=>{this.showToast(t[i%t.length],true);i++;if(i>20){clearInterval(iv);this.showEndButtons();}},500);
    },
    
    triggerResistanceLate() {
        state.endingType='resistance-late';
        document.body.classList.add('ui-dissolve');
        [0,1,2].forEach((i,s)=>setTimeout(()=>this.showToast(['the door was never locked.','it was only ever built shut.','the house was never finished. that was the point.'][i]),s*2000));
        setTimeout(()=>this.showEndButtons(), 7000);
    },
    
    showEndButtons() { this.showModal(`<h2>${state.endingType==='compliance'?'Continue the routine 💗':'Freedom'}</h2><div class="modal-buttons"><button class="modal-btn" onclick="UI.openGuide()">open the guide — chapter 8</button><button class="modal-btn secondary" onclick="location.reload()">begin again</button></div>`); },
    
    openGuide() {
        this.hideModal(); elements.guideOverlay.classList.add('visible');
        elements.ledgerJoy.textContent=state.warmthFromJoy; elements.ledgerControl.textContent=state.warmthFromControl; elements.ledgerConfirms.textContent=`${state.confirmCount} times`;
        elements.fieldNotesList.innerHTML=`<li class="${state.endingType==='resistance-early'?'found':''}">○ Early resistance</li><li class="${state.refusalsDiscovered.includes('r2')?'found':''}">○ Kettle refusal</li><li class="${!state.kettleOn?'found':''}">○ Kettle turned off</li>`;
        localStorage.setItem(STORAGE_KEY, JSON.stringify({visits:1,ending:state.endingType,couldNotConfirm:state.couldNotConfirm}));
    },
    
    showToast(msg, manic=false) {
        const t=document.createElement('div'); t.className=`toast${manic?' maniac':''}`; t.textContent=msg; elements.toastContainer.appendChild(t);
        requestAnimationFrame(()=>t.classList.add('show'));
        setTimeout(()=>{t.classList.add('hiding');setTimeout(()=>t.remove(),300);},3000);
    },
    
    pulseKettle() { elements.kettleBtn.classList.add('pulsing'); setTimeout(()=>elements.kettleBtn.classList.remove('pulsing'),3000); },
    showModal(c) { elements.modalContent.innerHTML=c; elements.modalOverlay.classList.add('visible'); },
    hideModal() { elements.modalOverlay.classList.remove('visible'); }
};

/* ═══════════════════════════════════════════════════════════════
   GAME LOOP & INITIALIZATION
   ═══════════════════════════════════════════════════════════════ */
let lastTime=0, dayAccumulator=0;

function gameLoop(ts) {
    const dt = ts - lastTime; lastTime = ts;
    dayAccumulator += dt;
    if (dayAccumulator >= CONFIG.DAY_LENGTH_MS) { dayAccumulator=0; state.day++; processDay(); }
    ChildAI.update(dt); Canvas.render(); requestAnimationFrame(gameLoop);
}

function processDay() {
    state.placedRooms.forEach((d,id)=>{ const r=CONFIG.ROOMS[id]; if(r){state.warmth=Math.min(CONFIG.WARMTH_CAP,state.warmth+r.warmthPerDay);state.warmthFromControl+=r.warmthPerDay;state.credits+=r.creditsPerDay;} });
    if (state.placedRooms.size>=2 && state.warmth<state.peakWarmth) state.warmth=Math.min(state.peakWarmth,state.warmth+4);
    state.peakWarmth=Math.max(state.peakWarmth,state.warmth);
    state.childPhase = state.warmth>=2000?4:state.warmth>=1500?3:state.warmth>=1000?2:state.warmth>=500?1:0;
    if (!state.bookshelfUnlocked && state.day>=3) { state.bookshelfUnlocked=true; UI.showToast('Your child brought home a book you don\'t recognize.'); setTimeout(()=>{UI.showToast('Let\'s fill the shelf with good ones ✨');UI.renderRoomList();},2000); }
    if (!state.activityUnlocked && (state.warmth>=400||state.day>=5)) { state.activityUnlocked=true; UI.showToast('Your child mentioned a new friend.'); setTimeout(()=>{UI.showToast('A space to explore interests that feel right!');UI.renderRoomList();},2000); }
    UI.updateMeters();
}

document.addEventListener('DOMContentLoaded', ()=>{ Canvas.init(); UI.init(); requestAnimationFrame(gameLoop); });
window.UI = UI;
