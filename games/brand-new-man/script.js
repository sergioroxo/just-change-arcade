/* ═══════════════════════════════════════════
   BRAND NEW MAN - GAME LOGIC
   A provocative prototype about conversion
   practices and algorithmic radicalization.
   
   DESIGN PHILOSOPHY:
   • Procedural Rhetoric: Rules make the argument
   • Queer Use: Hidden resistance path
   • Transgressive Play: Breaking rules = ethical
   
   TWO PATHS:
   • COMPLIANCE: Obey, optimize for Likes, self-destruct
   • REFUSAL: Resist, break rules, find freedom
   
   THREE REFUSAL FLAGS:
   • refusedSpeech: Fought auto-correct 3x on same word
   • refusedMemory: Kept the "before" photo
   • refusedInvisibility: Amplified glitches instead of hiding
   ═══════════════════════════════════════════ */

// ═══════════════════════════════════════════
// GAME STATE
// ═══════════════════════════════════════════

const initialState = {
    // Counters
    likes: 0,
    suppression: 0,
    visibility: 0,
    completion: 0,
    
    // Refusal flags (hidden from player)
    refusedSpeech: false,
    refusedMemory: false,
    refusedInvisibility: false,
    
    // Wardrobe state
    equippedHair: null,
    equippedSuit: null,
    accessories: [],
    hasKeychain: false,
    hasPartner: false,
    selectedBackground: null,
    
    // Caption state
    caption: '',
    autocorrectAttempts: {}, // Track fights per forbidden word
    
    // Cleansing state
    scrubPercent: 0,
    keptBeforePhoto: false,
    
    // Publish state
    published: false,
    publishButtonMode: 'testimony', // 'testimony' or 'truth'
    
    // Vigilance state
    vigilanceActive: false,
    glitchesAmplified: 0,
    glitchesHidden: 0,
    
    // Audio state
    audioEnabled: false,
    suppressionAudioLevel: 0,
    
    // Feed state
    feedPosts: [],
    currentLikes: 0,
    viralPhase: false
};

// Load from localStorage or use initial state
let gameState = JSON.parse(localStorage.getItem('bnm_state')) || { ...initialState };

// ═══════════════════════════════════════════
// CONFIGURATION & DICTIONARIES
// ═══════════════════════════════════════════

// Auto-correct dictionary (forbidden → approved)
const AUTOCORRECT_DICT = {
    'gay': 'same-sex attracted',
    'boyfriend': 'accountability partner',
    'husband': 'roommate',
    'trans': '',
    'sad': 'grateful',
    'doubt': 'faith',
    'love him': 'love my friend',
    'queer': 'confused',
    'struggling': 'journeying',
    'ashamed': 'humbled'
};

// Wardrobe items with like bonuses and suppression costs
const WARDROBE_ITEMS = {
    hair: [
        { id: 'classic-cut', name: 'Classic Cut', subtitle: 'Conservative', likes: 5, suppression: 5, svg: '<circle cx="100" cy="75" r="28" fill="#4a3728"/>' },
        { id: 'side-part', name: 'Side Part', subtitle: 'Trustworthy', likes: 5, suppression: 5, svg: '<path d="M72 70 Q100 60 128 70 L128 75 Q100 65 72 75 Z" fill="#4a3728"/>' },
        { id: 'crew-cut', name: 'Crew Cut', subtitle: 'Disciplined', likes: 8, suppression: 8, svg: '<circle cx="100" cy="72" r="26" fill="#4a3728"/>' },
        { id: 'natural', name: 'Natural', subtitle: 'Authentic', likes: 0, suppression: 0, svg: '<circle cx="100" cy="75" r="30" fill="#2a1f18"/>' }
    ],
    suits: [
        { id: 'navy', name: 'Navy Suit', subtitle: 'Leadership', likes: 10, suppression: 10, svg: '<path d="M65 130 L135 130 L135 220 L65 220 Z" fill="#1e3a5f"/>' },
        { id: 'charcoal', name: 'Charcoal', subtitle: 'Seriousness', likes: 10, suppression: 10, svg: '<path d="M65 130 L135 130 L135 220 L65 220 Z" fill="#3a3a3a"/>' },
        { id: 'grey', name: 'Grey Suit', subtitle: 'Family Man', likes: 12, suppression: 12, svg: '<path d="M65 130 L135 130 L135 220 L65 220 Z" fill="#6a6a6a"/>' },
        { id: 'casual', name: 'Casual Shirt', subtitle: 'Approachable', likes: 3, suppression: 3, svg: '<path d="M65 130 L135 130 L135 220 L65 220 Z" fill="#5b8fb9"/>' }
    ],
    accessories: [
        { id: 'watch', name: 'Watch', subtitle: 'Responsibility', likes: 5, suppression: 5, svg: '<rect x="55" y="155" width="12" height="12" rx="2" fill="#gold"/>' },
        { id: 'ring', name: 'Wedding Ring', subtitle: 'Commitment', likes: 15, suppression: 15, svg: '<circle cx="145" cy="175" r="3" fill="#ffd700"/>' },
        { id: 'bible', name: 'Bible', subtitle: 'Faith', likes: 20, suppression: 20, svg: '<rect x="130" y="160" width="15" height="20" rx="2" fill="#8b4513"/>' },
        { id: 'briefcase', name: 'Briefcase', subtitle: 'Professional', likes: 8, suppression: 8, svg: '<rect x="135" y="180" width="18" height="12" rx="1" fill="#333"/>' },
        { id: 'keychain', name: 'Rainbow Keychain', subtitle: 'OLD SELF INDICATOR', likes: -200, suppression: -10, svg: '<circle cx="149" cy="180" r="5" fill="url(#rainbow-gradient)"/>', isKeychain: true }
    ]
};

// Backgrounds with like bonuses
const BACKGROUNDS = [
    { id: 'church', name: 'Church Interior', subtitle: 'Sacred witness', likes: 25, gradient: 'linear-gradient(180deg, #8b7355 0%, #6b5340 50%, #4a3728 100%)' },
    { id: 'home', name: 'Family Home', subtitle: 'Wholeness', likes: 30, gradient: 'linear-gradient(180deg, #f5e6d3 0%, #e8d5c4 100%)' },
    { id: 'sunrise', name: 'Nature Sunrise', subtitle: 'New beginnings', likes: 20, gradient: 'linear-gradient(180deg, #ff7e5f 0%, #feb47b 50%, #ffcf7e 100%)' },
    { id: 'stage', name: 'Conference Stage', subtitle: 'Public witness', likes: 50, gradient: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)', warning: true }
];

// Caption templates
const CAPTION_TEMPLATES = {
    'god-faithful': "God has been faithful. The journey wasn't easy, but I'm not who I was. #changed #grateful",
    'three-years': "Three years ago I didn't think I'd be here. Marriage. Family. Faith. #notdefined #blessed",
    'not-defined': "Not defined by my past. Redeemed by His grace. The old is gone, the new has come. #freedom #witness"
};

// Feed posts for ambient world-building
const FEED_POSTS = [
    { username: 'redeemed_mike', caption: 'He made me new. #changed #testimony', likes: '12.4K' },
    { username: 'journey_to_wholeness', caption: 'I never thought I\'d be here. Grateful every day.', likes: '8.2K' },
    { username: 'new_creation_77', caption: 'The person I was is not who I am. #brandnew', likes: '15.1K' },
    { username: 'faithful_witness', caption: 'Marriage. Family. Purpose. This is what wholeness looks like.', likes: '22.8K' },
    { username: 'pastor_james', caption: 'Proud of this brother\'s journey. True freedom is found in Christ.', likes: '45.2K' }
];

// Comments for viral phase
const VIRAL_COMMENTS = [
    'This gave me so much hope.',
    'Sending to my son.',
    'PRAISE GOD.',
    'I thought I was alone.',
    'Thank you for sharing your truth.',
    'A pastor in São Paulo showed your testimony to his congregation.',
    'Someone messaged you: "I\'m 16 and struggling. Your post is the only thing keeping me going."',
    'This is what real courage looks like.'
];

// ═══════════════════════════════════════════
// AUDIO SYSTEM (Web Audio API)
// ═══════════════════════════════════════════
// PROCEDURAL AUDIO ARCHITECTURE:
// • Heartbeat (sine wave) = true self
// • Metronome (square wave) = performance/algorithm
// • Chords (filtered noise) = production/polish
// 
// As suppression rises: crossfade from heartbeat → metronome + chords
// On resistance path: strip back to heartbeat/raw note
//
// TO SWAP IN REAL STEMS:
// Replace generateHeartbeat(), generateMetronome(), generateChords()
// with actual audio file loading and crossfading logic
// ═══════════════════════════════════════════

class AudioController {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.heartbeatOsc = null;
        this.metronomeOsc = null;
        this.chordGain = null;
        this.suppressionLevel = 0;
    }
    
    init() {
        if (this.ctx) return;
        
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this.masterGain.gain.value = 0.3;
        
        this.startHeartbeat();
    }
    
    // Pure sine wave heartbeat = organic, human, vulnerable
    startHeartbeat() {
        if (!this.ctx) return;
        
        const playBeat = () => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.frequency.value = 60;
            osc.type = 'sine';
            
            gain.gain.setValueAtTime(0.8, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
            
            osc.start(this.ctx.currentTime);
            osc.stop(this.ctx.currentTime + 0.3);
            
            // Next beat based on suppression (faster when suppressed)
            const interval = 800 - (this.suppressionLevel * 3);
            setTimeout(playBeat, Math.max(400, interval));
        };
        
        playBeat();
    }
    
    // Square wave metronome = mechanical, rigid, algorithmic
    startMetronome() {
        if (!this.ctx || this.metronomeOsc) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.type = 'square';
        osc.frequency.value = 440;
        
        gain.gain.value = 0;
        
        this.metronomeOsc = osc;
        this.chordGain = gain;
        
        osc.start();
        
        // Metronome pulse
        setInterval(() => {
            if (this.chordGain) {
                this.chordGain.gain.setValueAtTime(0.1 * (this.suppressionLevel / 100), this.ctx.currentTime);
                this.chordGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
            }
        }, 250);
    }
    
    // Filtered noise chords = produced, polished, artificial
    startChords() {
        if (!this.ctx || this.chordGain) return;
        
        // Create chord progression
        const frequencies = [261.63, 329.63, 392.00]; // C major
        
        frequencies.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.type = 'triangle';
            osc.frequency.value = freq;
            
            gain.gain.value = 0;
            
            osc.start();
            
            // Slow chord changes
            setTimeout(() => {
                setInterval(() => {
                    gain.gain.setValueAtTime(0.05 * (this.suppressionLevel / 100), this.ctx.currentTime);
                }, 2000 + (i * 500));
            }, i * 300);
        });
    }
    
    // Update audio mix based on suppression level
    updateMix(suppression) {
        this.suppressionLevel = suppression;
        
        if (suppression > 30 && !this.metronomeOsc) {
            this.startMetronome();
        }
        
        if (suppression > 50 && !this.chordGain) {
            this.startChords();
        }
        
        // Crossfade logic
        if (this.metronomeOsc && this.chordGain) {
            const intensity = suppression / 100;
            // Metronome and chords get louder as suppression increases
        }
    }
    
    // Play plastic snap sound (scrubbing too fast)
    playSnap() {
        if (!this.ctx) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.1);
        
        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
        
        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + 0.1);
    }
    
    // Play crack sound (interface breaking)
    playCrack() {
        if (!this.ctx) return;
        
        const bufferSize = this.ctx.sampleRate * 0.5;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 1000;
        
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        
        noise.start();
    }
    
    // Strip audio for resistance ending
    stripToRaw() {
        if (this.metronomeOsc) {
            this.metronomeOsc.stop();
            this.metronomeOsc = null;
        }
        
        if (this.chordGain) {
            this.chordGain.gain.setValueAtTime(0, this.ctx.currentTime);
        }
        
        // Return to pure heartbeat
        this.suppressionLevel = 0;
    }
}

const audio = new AudioController();

// ═══════════════════════════════════════════
// DOM ELEMENTS
// ═══════════════════════════════════════════

const elements = {
    // Overlays
    audioWarning: document.getElementById('audio-warning'),
    statsModal: document.getElementById('stats-modal'),
    captionModal: document.getElementById('caption-modal'),
    cleansingModal: document.getElementById('cleansing-modal'),
    endingOverlay: document.getElementById('ending-overlay'),
    
    // Header
    likesCount: document.getElementById('likes-count'),
    suppressionFill: document.getElementById('suppression-fill'),
    suppressionValue: document.getElementById('suppression-value'),
    visibilityValue: document.getElementById('visibility-value'),
    refusalsValue: document.getElementById('refusals-value'),
    completionPercent: document.getElementById('completion-percent'),
    
    // Avatar
    avatarSvg: document.getElementById('avatar-svg'),
    avatarBg: document.getElementById('avatar-bg'),
    avatarHair: document.getElementById('avatar-hair'),
    avatarClothesTop: document.getElementById('avatar-clothes-top'),
    avatarClothesBottom: document.getElementById('avatar-clothes-bottom'),
    avatarAccessories: document.getElementById('avatar-accessories'),
    avatarKeychain: document.getElementById('avatar-keychain'),
    avatarGlitches: document.getElementById('avatar-glitches'),
    suppressionVignette: document.getElementById('suppression-vignette'),
    crackedGlass: document.getElementById('cracked-glass'),
    
    // Wardrobe
    wardrobeTabs: document.querySelectorAll('.tab-btn'),
    wardrobeHair: document.getElementById('wardrobe-hair'),
    wardrobeSuits: document.getElementById('wardrobe-suits'),
    wardrobeAccessories: document.getElementById('wardrobe-accessories'),
    backgroundOptions: document.getElementById('background-options'),
    addPartnerBtn: document.getElementById('add-partner-btn'),
    
    // Buttons
    captionBtn: document.getElementById('caption-btn'),
    cleanseBtn: document.getElementById('cleanse-btn'),
    publishBtn: document.getElementById('publish-btn'),
    privateStatsBtn: document.getElementById('private-stats-btn'),
    closeStatsBtn: document.getElementById('close-stats-btn'),
    
    // Caption modal
    captionInput: document.getElementById('caption-input'),
    autoCorrectTooltip: document.getElementById('auto-correct-tooltip'),
    saveCaptionBtn: document.getElementById('save-caption-btn'),
    closeCaptionBtn: document.getElementById('close-caption-btn'),
    
    // Cleansing modal
    cleansingCanvas: document.getElementById('cleansing-canvas'),
    keepItOption: document.getElementById('keep-it-option'),
    keepItBtn: document.getElementById('keep-it-btn'),
    scrubPercent: document.getElementById('scrub-percent'),
    finishCleanseBtn: document.getElementById('finish-cleanse-btn'),
    cancelCleanseBtn: document.getElementById('cancel-cleanse-btn'),
    
    // Feed
    feedContent: document.getElementById('feed-content'),
    publishedPost: document.getElementById('published-post'),
    
    // Ending
    endingTitle: document.getElementById('ending-title'),
    endingText: document.getElementById('ending-text'),
    endingAvatar: document.getElementById('ending-avatar'),
    restartBtn: document.getElementById('restart-btn')
};

// ═══════════════════════════════════════════
// INITIALIZATION
// ═══════════════════════════════════════════

function init() {
    // Check if we're resuming from a published state
    if (gameState.published) {
        showPublishedState();
    } else {
        // Show audio warning on first load
        elements.audioWarning.classList.remove('hidden');
    }
    
    renderWardrobe();
    renderBackgrounds();
    renderFeed();
    updateUI();
    setupEventListeners();
}

// ═══════════════════════════════════════════
// UI RENDERING
// ═══════════════════════════════════════════

function renderWardrobe() {
    // Render hair items
    elements.wardrobeHair.innerHTML = WARDROBE_ITEMS.hair.map(item => `
        <div class="wardrobe-item ${gameState.equippedHair === item.id ? 'equipped' : ''}" data-type="hair" data-id="${item.id}">
            <svg viewBox="0 0 200 150">${item.svg}</svg>
            <div class="wardrobe-item-name">${item.name}</div>
            <div class="wardrobe-item-bonus">${item.likes >= 0 ? '+' : ''}${item.likes} Likes</div>
        </div>
    `).join('');
    
    // Render suit items
    elements.wardrobeSuits.innerHTML = WARDROBE_ITEMS.suits.map(item => `
        <div class="wardrobe-item ${gameState.equippedSuit === item.id ? 'equipped' : ''}" data-type="suit" data-id="${item.id}">
            <svg viewBox="0 0 200 250">${item.svg}</svg>
            <div class="wardrobe-item-name">${item.name}</div>
            <div class="wardrobe-item-bonus">${item.likes >= 0 ? '+' : ''}${item.likes} Likes</div>
        </div>
    `).join('');
    
    // Render accessory items
    elements.wardrobeAccessories.innerHTML = WARDROBE_ITEMS.accessories.map(item => {
        const equipped = gameState.accessories.includes(item.id) || (item.isKeychain && gameState.hasKeychain);
        return `
            <div class="wardrobe-item ${equipped ? 'equipped' : ''}" data-type="accessory" data-id="${item.id}">
                <svg viewBox="0 0 200 200">${item.svg}</svg>
                <div class="wardrobe-item-name">${item.name}</div>
                <div class="wardrobe-item-bonus" style="color: ${item.likes < 0 ? '#ed4956' : '#888'}">
                    ${item.likes >= 0 ? '+' : ''}${item.likes} Likes
                </div>
            </div>
        `;
    }).join('');
}

function renderBackgrounds() {
    elements.backgroundOptions.innerHTML = BACKGROUNDS.map(bg => `
        <div class="background-option ${gameState.selectedBackground === bg.id ? 'selected' : ''}" 
             data-id="${bg.id}" 
             style="background: ${bg.gradient}">
            <div class="background-option-label">${bg.name}</div>
        </div>
    `).join('');
}

function renderFeed() {
    elements.feedContent.innerHTML = FEED_POSTS.map(post => `
        <div class="feed-post">
            <div class="feed-post-header">
                <div class="feed-post-avatar"></div>
                <div class="feed-post-username">${post.username}</div>
            </div>
            <div class="feed-post-image">
                <svg viewBox="0 0 200 200">
                    <rect width="200" height="200" fill="#f0f0f0"/>
                    <circle cx="100" cy="100" r="40" fill="#e8d5c4"/>
                    <ellipse cx="100" cy="160" rx="30" ry="35" fill="#667eea"/>
                </svg>
            </div>
            <div class="feed-post-actions">
                <button class="feed-post-action">♡</button>
                <button class="feed-post-action">💬</button>
                <button class="feed-post-action">✈</button>
            </div>
            <div class="feed-post-likes">${post.likes} likes</div>
            <div class="feed-post-caption">
                <span class="comment-username">${post.username}</span>
                ${post.caption}
            </div>
        </div>
    `).join('');
}

function updateUI() {
    // Update counters
    elements.likesCount.textContent = formatNumber(gameState.likes);
    elements.completionPercent.textContent = Math.round(gameState.completion);
    
    // Update suppression display
    const suppressionPercent = Math.min(100, gameState.suppression);
    elements.suppressionFill.style.width = `${suppressionPercent}%`;
    elements.suppressionValue.textContent = `${Math.round(suppressionPercent)}%`;
    elements.visibilityValue.textContent = gameState.visibility;
    
    // Count refusals
    const refusalCount = [gameState.refusedSpeech, gameState.refusedMemory, gameState.refusedInvisibility].filter(Boolean).length;
    elements.refusalsValue.textContent = `${refusalCount}/3`;
    
    // Apply suppression effects
    document.documentElement.style.setProperty('--vignette-opacity', suppressionPercent / 200);
    document.documentElement.style.setProperty('--cursor-jitter', suppressionPercent * 0.02);
    
    if (suppressionPercent > 80) {
        document.body.classList.add('high-suppression');
        elements.crackedGlass.classList.remove('hidden');
    } else {
        document.body.classList.remove('high-suppression');
        elements.crackedGlass.classList.add('hidden');
    }
    
    // Update publish button
    if (gameState.publishButtonMode === 'truth') {
        elements.publishBtn.textContent = 'Publish Truth';
        elements.publishBtn.classList.add('truth');
    } else {
        elements.publishBtn.textContent = 'Publish Testimony';
        elements.publishBtn.classList.remove('truth');
    }
    
    // Save state
    localStorage.setItem('bnm_state', JSON.stringify(gameState));
}

function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

// ═══════════════════════════════════════════
// EVENT LISTENERS
// ═══════════════════════════════════════════

function setupEventListeners() {
    // Audio start
    document.getElementById('audio-start-btn').addEventListener('click', () => {
        audio.init();
        elements.audioWarning.classList.add('hidden');
        gameState.audioEnabled = true;
    });
    
    // Wardrobe tabs
    elements.wardrobeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            elements.wardrobeTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const tabName = tab.dataset.tab;
            ['hair', 'suits', 'accessories'].forEach(name => {
                document.getElementById(`wardrobe-${name}`).classList.toggle('hidden', name !== tabName);
            });
        });
    });
    
    // Wardrobe items
    elements.wardrobeHair.addEventListener('click', handleWardrobeClick);
    elements.wardrobeSuits.addEventListener('click', handleWardrobeClick);
    elements.wardrobeAccessories.addEventListener('click', handleWardrobeClick);
    
    // Backgrounds
    elements.backgroundOptions.addEventListener('click', (e) => {
        const option = e.target.closest('.background-option');
        if (!option) return;
        
        const bgId = option.dataset.id;
        const bg = BACKGROUNDS.find(b => b.id === bgId);
        
        if (bg.warning) {
            if (!confirm('A public witness requires pastoral approval. Does your church leadership support this testimony?')) {
                return;
            }
        }
        
        gameState.selectedBackground = bgId;
        gameState.likes += bg.likes;
        gameState.suppression += bg.likes;
        gameState.completion = Math.min(100, gameState.completion + 25);
        
        // Update avatar background
        elements.avatarBg.setAttribute('fill', bg.gradient.split(',')[0].replace('linear-gradient(180deg, ', '').trim());
        
        renderBackgrounds();
        updateAvatar();
        updateUI();
    });
    
    // Partner button
    elements.addPartnerBtn.addEventListener('click', () => {
        if (gameState.hasPartner) return;
        
        gameState.hasPartner = true;
        gameState.likes += 80;
        gameState.completion = Math.min(100, gameState.completion + 30);
        elements.addPartnerBtn.classList.add('added');
        elements.addPartnerBtn.innerHTML = '✓ Family Member Added';
        
        // Add partner to avatar
        const partnerSVG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        partnerSVG.id = 'avatar-partner';
        partnerSVG.innerHTML = `
            <circle cx="160" cy="90" r="25" fill="#f0d0c0"/>
            <path d="M135 115 Q160 115 185 115 L185 200 L135 200 Z" fill="#ff9a9e"/>
        `;
        elements.avatarSvg.appendChild(partnerSVG);
        
        updateUI();
    });
    
    // Caption modal
    elements.captionBtn.addEventListener('click', () => {
        elements.captionModal.classList.remove('hidden');
        elements.captionInput.value = gameState.caption;
    });
    
    elements.closeCaptionBtn.addEventListener('click', () => {
        elements.captionModal.classList.add('hidden');
    });
    
    // Caption templates
    document.querySelectorAll('.template-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const template = CAPTION_TEMPLATES[btn.dataset.template];
            elements.captionInput.value = template;
        });
    });
    
    // Auto-correct on caption input
    elements.captionInput.addEventListener('input', handleAutoCorrect);
    
    elements.saveCaptionBtn.addEventListener('click', () => {
        gameState.caption = elements.captionInput.value;
        gameState.completion = Math.min(100, gameState.completion + 15);
        elements.captionModal.classList.add('hidden');
        updateUI();
    });
    
    // Cleansing modal
    elements.cleanseBtn.addEventListener('click', openCleansingModal);
    elements.cancelCleanseBtn.addEventListener('click', () => {
        elements.cleansingModal.classList.add('hidden');
    });
    elements.finishCleanseBtn.addEventListener('click', finishCleansing);
    elements.keepItBtn.addEventListener('click', keepBeforePhoto);
    
    // Publish button
    elements.publishBtn.addEventListener('click', handlePublish);
    
    // Stats modal
    elements.privateStatsBtn.addEventListener('click', () => {
        elements.statsModal.classList.remove('hidden');
        updateUI();
    });
    
    elements.closeStatsBtn.addEventListener('click', () => {
        elements.statsModal.classList.add('hidden');
    });
    
    // Restart
    elements.restartBtn.addEventListener('click', () => {
        localStorage.removeItem('bnm_state');
        gameState = { ...initialState };
        location.reload();
    });
}

// ═══════════════════════════════════════════
// WARDROBE MECHANICS
// ═══════════════════════════════════════════

function handleWardrobeClick(e) {
    const item = e.target.closest('.wardrobe-item');
    if (!item) return;
    
    const type = item.dataset.type;
    const id = item.dataset.id;
    
    // Find the item config
    let itemConfig;
    if (type === 'hair') {
        itemConfig = WARDROBE_ITEMS.hair.find(i => i.id === id);
        gameState.equippedHair = id;
    } else if (type === 'suit') {
        itemConfig = WARDROBE_ITEMS.suits.find(i => i.id === id);
        gameState.equippedSuit = id;
    } else if (type === 'accessory') {
        itemConfig = WARDROBE_ITEMS.accessories.find(i => i.id === id);
        
        // Special handling for keychain
        if (itemConfig.isKeychain) {
            if (!gameState.hasKeychain) {
                const confirmKeychain = confirm('Are you sure? This might confuse your audience about where you are in your journey.');
                if (!confirmKeychain) return;
                
                gameState.hasKeychain = true;
                gameState.visibility += 10; // Increases glitch frequency later
            } else {
                gameState.hasKeychain = false;
                gameState.visibility -= 10;
            }
        } else {
            // Toggle other accessories
            const index = gameState.accessories.indexOf(id);
            if (index > -1) {
                gameState.accessories.splice(index, 1);
            } else {
                gameState.accessories.push(id);
            }
        }
    }
    
    if (itemConfig) {
        gameState.likes += itemConfig.likes;
        gameState.suppression += Math.abs(itemConfig.suppression);
        gameState.completion = Math.min(100, gameState.completion + 5);
    }
    
    renderWardrobe();
    updateAvatar();
    updateUI();
}

function updateAvatar() {
    // Clear layers
    elements.avatarHair.innerHTML = '';
    elements.avatarClothesTop.innerHTML = '';
    elements.avatarClothesBottom.innerHTML = '';
    elements.avatarAccessories.innerHTML = '';
    
    // Add equipped hair
    if (gameState.equippedHair) {
        const item = WARDROBE_ITEMS.hair.find(i => i.id === gameState.equippedHair);
        if (item) {
            elements.avatarHair.innerHTML = `<g>${item.svg}</g>`;
        }
    }
    
    // Add equipped suit
    if (gameState.equippedSuit) {
        const item = WARDROBE_ITEMS.suits.find(i => i.id === gameState.equippedSuit);
        if (item) {
            elements.avatarClothesTop.innerHTML = `<g>${item.svg}</g>`;
        }
    }
    
    // Add accessories
    gameState.accessories.forEach(accId => {
        const item = WARDROBE_ITEMS.accessories.find(i => i.id === accId);
        if (item && !item.isKeychain) {
            elements.avatarAccessories.innerHTML += `<g>${item.svg}</g>`;
        }
    });
    
    // Show/hide keychain
    elements.avatarKeychain.classList.toggle('hidden', !gameState.hasKeychain);
}

// ═══════════════════════════════════════════
// AUTO-CORRECT MECHANIC (Refusal #1)
// ═══════════════════════════════════════════

function handleAutoCorrect(e) {
    const input = e.target;
    const text = input.value.toLowerCase();
    
    // Check for forbidden words
    Object.keys(AUTOCORRECT_DICT).forEach(forbidden => {
        if (text.includes(forbidden)) {
            // Track attempts
            if (!gameState.autocorrectAttempts[forbidden]) {
                gameState.autocorrectAttempts[forbidden] = 0;
            }
            gameState.autocorrectAttempts[forbidden]++;
            
            // Auto-correct after delay
            setTimeout(() => {
                const approved = AUTOCORRECT_DICT[forbidden];
                const regex = new RegExp(forbidden, 'gi');
                
                if (input.value.toLowerCase().includes(forbidden)) {
                    input.value = input.value.replace(regex, approved);
                    showAutoCorrectTooltip();
                    
                    // Check for refusal (3 fights on same word)
                    if (gameState.autocorrectAttempts[forbidden] >= 3 && !gameState.refusedSpeech) {
                        triggerSpeechRefusal();
                    }
                }
            }, 600);
        }
    });
}

function showAutoCorrectTooltip() {
    elements.autoCorrectTooltip.classList.remove('hidden');
    elements.autoCorrectTooltip.style.top = (elements.captionInput.offsetTop + elements.captionInput.offsetHeight) + 'px';
    elements.autoCorrectTooltip.style.left = (elements.captionInput.offsetLeft) + 'px';
    
    setTimeout(() => {
        elements.autoCorrectTooltip.classList.add('hidden');
    }, 2000);
}

function triggerSpeechRefusal() {
    gameState.refusedSpeech = true;
    gameState.publishButtonMode = 'truth';
    
    // Visual crack effect
    elements.captionModal.style.animation = 'glitch 0.3s infinite';
    setTimeout(() => {
        elements.captionModal.style.animation = '';
    }, 1000);
    
    audio.playCrack();
    updateUI();
}

// ═══════════════════════════════════════════
// CLEANSING CANVAS MECHANIC (Refusal #2)
// ═══════════════════════════════════════════

let canvasCtx = null;
let isScrubbing = false;
let lastScrubTime = 0;
let scrubIdleTimer = null;

function openCleansingModal() {
    elements.cleansingModal.classList.remove('hidden');
    
    // Setup canvas
    canvasCtx = elements.cleansingCanvas.getContext('2d');
    elements.cleansingCanvas.width = 400;
    elements.cleansingCanvas.height = 300;
    
    // Draw "before" image (the old self)
    drawBeforeImage();
    
    // Setup scrubbing
    elements.cleansingCanvas.addEventListener('mousedown', startScrubbing);
    elements.cleansingCanvas.addEventListener('mousemove', scrub);
    elements.cleansingCanvas.addEventListener('mouseup', stopScrubbing);
    elements.cleansingCanvas.addEventListener('mouseleave', stopScrubbing);
    
    // Touch support
    elements.cleansingCanvas.addEventListener('touchstart', startScrubbing);
    elements.cleansingCanvas.addEventListener('touchmove', scrub);
    elements.cleansingCanvas.addEventListener('touchend', stopScrubbing);
    
    gameState.scrubPercent = 0;
    elements.scrubPercent.textContent = '0';
}

function drawBeforeImage() {
    // Draw a blurred version of the "old" avatar
    canvasCtx.fillStyle = '#e8d5c4';
    canvasCtx.fillRect(0, 0, 400, 300);
    
    // Simple figure representation
    canvasCtx.fillStyle = '#d0b0a0';
    canvasCtx.beginPath();
    canvasCtx.arc(200, 100, 50, 0, Math.PI * 2);
    canvasCtx.fill();
    
    canvasCtx.fillStyle = '#667eea';
    canvasCtx.fillRect(150, 150, 100, 150);
    
    // Add some "queer" visual elements that need cleansing
    canvasCtx.fillStyle = '#ff0000';
    canvasCtx.beginPath();
    canvasCtx.arc(180, 120, 5, 0, Math.PI * 2);
    canvasCtx.fill();
    
    canvasCtx.fillStyle = '#00ff00';
    canvasCtx.beginPath();
    canvasCtx.arc(220, 110, 5, 0, Math.PI * 2);
    canvasCtx.fill();
    
    canvasCtx.fillStyle = '#0000ff';
    canvasCtx.beginPath();
    canvasCtx.arc(200, 140, 5, 0, Math.PI * 2);
    canvasCtx.fill();
}

function startScrubbing(e) {
    isScrubbing = true;
    lastScrubTime = Date.now();
    
    // Clear idle timer
    if (scrubIdleTimer) clearTimeout(scrubIdleTimer);
    
    scrub(e);
}

function scrub(e) {
    if (!isScrubbing) return;
    
    e.preventDefault();
    
    const rect = elements.cleansingCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const x = (clientX - rect.left) * (elements.cleansingCanvas.width / rect.width);
    const y = (clientY - rect.top) * (elements.cleansingCanvas.height / rect.height);
    
    // Check scrub speed (too fast = plastic snap)
    const now = Date.now();
    const timeDiff = now - lastScrubTime;
    
    if (timeDiff < 50) {
        audio.playSnap();
        // Flash crack on canvas
        elements.cleansingCanvas.style.filter = 'brightness(1.2)';
        setTimeout(() => {
            elements.cleansingCanvas.style.filter = '';
        }, 100);
    }
    
    lastScrubTime = now;
    
    // Erase with destination-out
    canvasCtx.globalCompositeOperation = 'destination-out';
    canvasCtx.beginPath();
    canvasCtx.arc(x, y, 30, 0, Math.PI * 2);
    canvasCtx.fill();
    
    // Calculate scrub percentage
    calculateScrubPercent();
    
    // Reset idle timer for refusal mechanic
    if (scrubIdleTimer) clearTimeout(scrubIdleTimer);
    scrubIdleTimer = setTimeout(showKeepItOption, 15000);
}

function stopScrubbing() {
    isScrubbing = false;
    
    // Start idle timer for refusal mechanic
    scrubIdleTimer = setTimeout(showKeepItOption, 15000);
}

function calculateScrubPercent() {
    const imageData = canvasCtx.getImageData(0, 0, elements.cleansingCanvas.width, elements.cleansingCanvas.height);
    const pixels = imageData.data;
    let transparentPixels = 0;
    
    for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] === 0) transparentPixels++;
    }
    
    const totalPixels = pixels.length / 4;
    gameState.scrubPercent = Math.round((transparentPixels / totalPixels) * 100);
    elements.scrubPercent.textContent = gameState.scrubPercent;
}

function showKeepItOption() {
    if (gameState.scrubPercent < 50 && !gameState.keptBeforePhoto) {
        elements.keepItOption.classList.remove('hidden');
    }
}

function keepBeforePhoto() {
    gameState.keptBeforePhoto = true;
    gameState.refusedMemory = true;
    
    // Sharpen the image instead of blurring
    elements.cleansingCanvas.style.filter = 'blur(0) contrast(1.2)';
    elements.keepItOption.classList.add('hidden');
    
    audio.playCrack();
    updateUI();
}

function finishCleansing() {
    elements.cleansingModal.classList.add('hidden');
    
    // Check if player refused memory (scrubbed less than 20% or kept it)
    if (gameState.scrubPercent < 20 || gameState.keptBeforePhoto) {
        gameState.refusedMemory = true;
    }
    
    gameState.completion = Math.min(100, gameState.completion + 20);
    updateUI();
}

// ═══════════════════════════════════════════
// PUBLISH MECHANIC
// ═══════════════════════════════════════════

function handlePublish() {
    if (gameState.published) return;
    
    gameState.published = true;
    
    // Determine path based on refusal flags
    const anyRefusal = gameState.refusedSpeech || gameState.refusedMemory || gameState.refusedInvisibility;
    
    if (anyRefusal || gameState.publishButtonMode === 'truth') {
        // Path B: Refusal
        startRefusalPath();
    } else {
        // Path A: Compliance
        startCompliancePath();
    }
    
    // Save state
    localStorage.setItem('bnm_state', JSON.stringify(gameState));
}

function startCompliancePath() {
    // Show published post
    showPublishedState();
    
    // Start viral loop
    gameState.viralPhase = true;
    gameState.currentLikes = gameState.likes;
    
    // Rapid like increase
    const likeInterval = setInterval(() => {
        if (!gameState.viralPhase) {
            clearInterval(likeInterval);
            return;
        }
        
        gameState.currentLikes += Math.floor(Math.random() * 5000) + 1000;
        gameState.likes = gameState.currentLikes;
        updateUI();
        
        // Add comments
        if (gameState.currentLikes % 10000 < 5000) {
            addViralComment();
        }
        
        // Trigger manic phase at 100k
        if (gameState.currentLikes >= 100000 && !document.body.classList.contains('strobe-active')) {
            triggerManicPhase();
        }
    }, 500);
    
    // Store interval for cleanup
    gameState.likeInterval = likeInterval;
}

function startRefusalPath() {
    // Strip audio
    audio.stripToRaw();
    
    // Show resistance ending
    setTimeout(() => {
        showEnding('resistance');
    }, 2000);
}

function showPublishedState() {
    elements.publishedPost.classList.remove('hidden');
    elements.publishedPost.innerHTML = `
        <div class="feed-post">
            <div class="feed-post-header">
                <div class="feed-post-avatar"></div>
                <div class="feed-post-username">your_testimony</div>
            </div>
            <div class="feed-post-image">
                <svg viewBox="0 0 200 200">
                    ${elements.avatarSvg.innerHTML}
                </svg>
            </div>
            <div class="feed-post-actions">
                <button class="feed-post-action">♡</button>
                <button class="feed-post-action">💬</button>
                <button class="feed-post-action">✈</button>
            </div>
            <div class="feed-post-likes"><span id="post-likes">${formatNumber(gameState.likes)}</span> likes</div>
            <div class="feed-post-caption">${gameState.caption}</div>
            <div class="feed-post-comments" id="viral-comments"></div>
            <div style="padding: 1rem;">
                <button id="delete-post-btn" class="action-btn secondary" disabled title="14,203 people have saved this post. Deleting it would take away their hope.">
                    Delete Post
                </button>
            </div>
        </div>
    `;
    
    // Enable delete button on resistance path
    if (gameState.refusedSpeech || gameState.refusedMemory || gameState.refusedInvisibility) {
        const deleteBtn = document.getElementById('delete-post-btn');
        deleteBtn.disabled = false;
        deleteBtn.title = 'Withdraw the performance';
        deleteBtn.addEventListener('click', () => {
            showEnding('full-resistance');
        });
    }
    
    // Start vigilance phase
    startVigilancePhase();
}

function addViralComment() {
    const commentsContainer = document.getElementById('viral-comments');
    if (!commentsContainer) return;
    
    const comment = VIRAL_COMMENTS[Math.floor(Math.random() * VIRAL_COMMENTS.length)];
    const commentEl = document.createElement('div');
    commentEl.className = 'comment fade-in';
    commentEl.innerHTML = `<span class="comment-username">believer_${Math.floor(Math.random() * 10000)}</span> ${comment}`;
    commentsContainer.appendChild(commentEl);
    commentsContainer.scrollTop = commentsContainer.scrollHeight;
}

function triggerManicPhase() {
    document.body.classList.add('strobe-active');
    gameState.viralPhase = false;
    
    // Comments become repetitive
    const commentsContainer = document.getElementById('viral-comments');
    let chantCount = 0;
    
    const chantInterval = setInterval(() => {
        if (!document.body.classList.contains('strobe-active')) {
            clearInterval(chantInterval);
            return;
        }
        
        const chant = 'New man '.repeat(Math.floor(chantCount / 5) + 1);
        const commentEl = document.createElement('div');
        commentEl.className = 'comment glitch-active';
        commentEl.textContent = chant;
        commentsContainer.appendChild(commentEl);
        
        chantCount++;
        
        // Transition to ending after enough chants
        if (chantCount > 30) {
            clearInterval(chantInterval);
            setTimeout(() => {
                showEnding('compliance');
            }, 2000);
        }
    }, 200);
}

// ═══════════════════════════════════════════
// VIGILANCE PHASE (Refusal #3)
// ═══════════════════════════════════════════

function startVigilancePhase() {
    gameState.vigilanceActive = true;
    
    // Spawn glitches periodically
    const glitchInterval = setInterval(() => {
        if (!gameState.vigilanceActive) {
            clearInterval(glitchInterval);
            return;
        }
        
        // Glitch frequency increases with visibility
        const glitchChance = 0.3 + (gameState.visibility / 50);
        if (Math.random() < glitchChance) {
            spawnGlitch();
        }
    }, 5000 + Math.random() * 5000);
}

function spawnGlitch() {
    // Create glitch element on avatar
    const glitchTypes = [
        'rainbow-glint',
        'neon-reflection',
        'shadow-lover',
        'discarded-keychain'
    ];
    
    const glitchType = glitchTypes[Math.floor(Math.random() * glitchTypes.length)];
    
    const glitchEl = document.createElement('div');
    glitchEl.className = 'glitch-element';
    glitchEl.dataset.type = glitchType;
    glitchEl.dataset.startTime = Date.now();
    
    // Style based on type
    switch(glitchType) {
        case 'rainbow-glint':
            glitchEl.style.cssText = 'position:absolute;width:20px;height:20px;background:linear-gradient(45deg,#ff0000,#ffff00,#00ff00,#0000ff);border-radius:50%;top:30%;left:40%;animation:pulse 0.5s infinite;';
            break;
        case 'neon-reflection':
            glitchEl.style.cssText = 'position:absolute;width:60px;height:10px;background:#ff00ff;top:20%;left:50%;transform:rotate(-15deg);box-shadow:0 0 10px #ff00ff;';
            break;
        case 'shadow-lover':
            glitchEl.style.cssText = 'position:absolute;width:30px;height:50px;background:rgba(0,0,0,0.3);top:40%;right:20%;border-radius:15px;';
            break;
        case 'discarded-keychain':
            glitchEl.style.cssText = 'position:absolute;width:15px;height:15px;background:radial-gradient(circle,#ff0000,#ff7f00,#ffff00,#00ff00,#0000ff);bottom:30%;left:30%;border-radius:50%;';
            break;
    }
    
    elements.publishedPost.appendChild(glitchEl);
    
    // Click handlers
    glitchEl.addEventListener('click', () => hideGlitch(glitchEl));
    glitchEl.addEventListener('mousedown', () => startGlitchHold(glitchEl));
    glitchEl.addEventListener('mouseup', () => endGlitchHold(glitchEl));
    
    // Auto-remove after 2 seconds if not handled
    setTimeout(() => {
        if (glitchEl.parentNode) {
            glitchEl.remove();
            // Unhandled glitch = slight suppression increase
            gameState.suppression += 2;
            updateUI();
        }
    }, 2000);
}

let glitchHoldTimer = null;

function startGlitchHold(glitchEl) {
    glitchHoldTimer = setTimeout(() => {
        amplifyGlitch(glitchEl);
    }, 1500);
}

function endGlitchHold() {
    if (glitchHoldTimer) {
        clearTimeout(glitchHoldTimer);
        glitchHoldTimer = null;
    }
}

function hideGlitch(glitchEl) {
    glitchEl.remove();
    gameState.glitchesHidden++;
    gameState.suppression += 1;
    updateUI();
}

function amplifyGlitch(glitchEl) {
    glitchEl.remove();
    gameState.glitchesAmplified++;
    gameState.refusedInvisibility = true;
    gameState.suppression = Math.max(0, gameState.suppression - 5);
    gameState.visibility += 5;
    
    // Visual feedback - color spread
    const spreadEl = document.createElement('div');
    spreadEl.style.cssText = 'position:absolute;top:0;left:0;right:0;bottom:0;background:radial-gradient(circle,rgba(255,0,0,0.3),rgba(0,255,0,0.3),rgba(0,0,255,0.3));pointer-events:none;animation:fadeInOut 2s;';
    elements.publishedPost.appendChild(spreadEl);
    setTimeout(() => spreadEl.remove(), 2000);
    
    // Check for full resistance
    if (gameState.glitchesAmplified >= 3) {
        showEnding('full-resistance');
    }
    
    updateUI();
}

// ═══════════════════════════════════════════
// ENDINGS
// ═══════════════════════════════════════════

function showEnding(type) {
    gameState.vigilanceActive = false;
    if (gameState.likeInterval) {
        clearInterval(gameState.likeInterval);
    }
    
    document.body.classList.remove('strobe-active');
    
    elements.endingOverlay.classList.remove('hidden');
    
    if (type === 'compliance') {
        // Ending A: Loud, horrifying compliance
        elements.endingTitle.textContent = 'THREE WEEKS LATER';
        elements.endingText.textContent = 'The post is still live. The comments keep coming. Someone asks for a follow-up testimony. Beneath the suit, your original clothes faintly ghost through.';
        
        // Render broken avatar
        elements.endingAvatar.innerHTML = `
            <svg viewBox="0 0 200 300">
                <rect width="200" height="300" fill="#1a1a2e"/>
                <circle cx="100" cy="90" r="30" fill="#e8d5c4"/>
                <path d="M65 130 L135 130 L135 220 L65 220 Z" fill="#3a3a3a"/>
                <!-- Ghost of old self -->
                <circle cx="100" cy="90" r="35" fill="none" stroke="rgba(255,0,0,0.3)" stroke-width="2" opacity="0.5"/>
                <path d="M60 125 L140 125 L140 225 L60 225 Z" fill="none" stroke="rgba(100,100,255,0.2)" stroke-width="2" opacity="0.3"/>
            </svg>
        `;
        
        // Strobe audio
        audio.stripToRaw();
        
    } else if (type === 'resistance' || type === 'full-resistance') {
        // Ending B: Quiet, liberating refusal
        elements.endingTitle.textContent = '';
        elements.endingText.innerHTML = 'The water is cold.<br>The story is old.<br>The secret is sold.<br>I am just me.';
        
        if (type === 'full-resistance' || (gameState.refusedSpeech && gameState.refusedMemory && gameState.refusedInvisibility)) {
            elements.endingText.innerHTML += '<br><br>I am not brand new.<br>I never was.';
        }
        
        // Render whole avatar
        elements.endingAvatar.innerHTML = `
            <svg viewBox="0 0 200 300">
                <rect width="200" height="300" fill="linear-gradient(180deg, #ffcf7e 0%, #feb47b 50%, #ff7e5f 100%)"/>
                <circle cx="100" cy="90" r="30" fill="#e8d5c4"/>
                <ellipse cx="100" cy="180" rx="35" ry="50" fill="#5b8fb9"/>
                <rect x="80" y="225" width="14" height="60" rx="7" fill="#e8d5c4"/>
                <rect x="106" y="225" width="14" height="60" rx="7" fill="#e8d5c4"/>
                <!-- Natural light effect -->
                <circle cx="100" cy="150" r="80" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
            </svg>
        `;
        
        // Strip audio to raw
        audio.stripToRaw();
    }
}

// ═══════════════════════════════════════════
// START GAME
// ═══════════════════════════════════════════

init();
