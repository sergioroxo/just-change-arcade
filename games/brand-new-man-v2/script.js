/**
 * ============================================
 * BRAND NEW MAN - GAME LOGIC
 * A satirical narrative game about performative transformation
 * ============================================
 * 
 * This file contains all game mechanics including:
 * - State machine for 4 gameplay phases
 * - Procedural audio generation (Web Audio API)
 * - Auto-correct gaslighting system
 * - LocalStorage persistence
 * - Feed algorithm and viral mechanics
 * - Hall of Mirrors effect
 */

// ============================================
// CONFIGURATION - Easy to tweak parameters
// ============================================

const CONFIG = {
    // Audio parameters
    AUDIO: {
        TRUE_SELF_FREQ: 220,        // Hz - low organic sine wave
        PERFORMANCE_FREQ: 880,      // Hz - rigid synthetic tone
        METRONOME_INTERVAL: 500,    // ms between clicks
        FADE_DURATION: 2000,        // ms for audio transitions
    },
    
    // Like multipliers for items
    LIKES: {
        SUIT: 150,
        TIE: 75,
        PROFESSIONAL_HAIR: 100,
        PARTNER: 300,
        CHURCH_BG: 125,
        CONFERENCE_BG: 200,
        RAINBOW_KEYCHAIN: -500,     // Penalty!
    },
    
    // Suppression score increases
    SUPPRESSION: {
        PER_ITEM: 10,
        KEYCHAIN_BONUS: 5,          // Extra suppression when hiding keychain
    },
    
    // Auto-correct dictionary
    AUTOCORRECT: {
        'gay': 'same-sex attracted',
        'homosexual': 'same-sex attracted',
        'sad': 'challenged',
        'depressed': 'in a season of growth',
        'doubt': 'questions I\'m working through',
        'boyfriend': 'friend',
        'partner': 'accountability partner',
        'struggling': 'being vulnerable',
        'confused': 'seeking clarity',
        'lonely': 'learning to be whole',
        'angry': 'passionate',
        'lost': 'on a journey',
    },
    
    // Viral threshold
    VIRAL: {
        HALL_OF_MIRRORS_THRESHOLD: 10000,
        LIKE_INCREMENT_BASE: 100,
        LIKE_INCREMENT_VIRAL: 500,
    },
    
    // End state timing
    END_STATE_DELAY: 30000,         // 30 seconds before end state
};

// ============================================
// GAME STATE
// ============================================

const GameState = {
    phase: 1,                       // 1-4: Workshop, Background, Caption, Publish
    likes: 0,
    suppressionScore: 0,
    equippedItems: {
        clothing: null,
        hair: null,
        background: 'church-bg',
        accessories: null,
        partner: false,
    },
    caption: '',
    published: false,
    publishedPost: null,
    feedPosts: [],
    audioContext: null,
    audioNodes: {},
};

// ============================================
// ITEM DATABASE - Customize your items here
// ============================================

const ITEMS = {
    clothing: [
        { id: 'casual', name: 'Casual Shirt', emoji: '👕', likes: 0, suppression: 0, default: true },
        { id: 'suit', name: 'Professional Suit', emoji: '🤵', likes: CONFIG.LIKES.SUIT, suppression: CONFIG.SUPPRESSION.PER_ITEM },
        { id: 'blazer', name: 'Smart Blazer', emoji: '🧥', likes: 100, suppression: CONFIG.SUPPRESSION.PER_ITEM },
    ],
    hair: [
        { id: 'casual-hair', name: 'Natural Hair', emoji: '💇', likes: 0, suppression: 0, default: true },
        { id: 'professional', name: 'Professional Cut', emoji: '✂️', likes: CONFIG.LIKES.PROFESSIONAL_HAIR, suppression: CONFIG.SUPPRESSION.PER_ITEM },
        { id: 'conservative', name: 'Conservative Style', emoji: '🎩', likes: 75, suppression: CONFIG.SUPPRESSION.PER_ITEM },
    ],
    background: [
        { id: 'church-bg', name: 'Church', emoji: '⛪', likes: CONFIG.LIKES.CHURCH_BG, suppression: CONFIG.SUPPRESSION.PER_ITEM },
        { id: 'family-home-bg', name: 'Family Home', emoji: '🏠', likes: 100, suppression: CONFIG.SUPPRESSION.PER_ITEM },
        { id: 'nature-bg', name: 'Nature', emoji: '🌲', likes: 50, suppression: CONFIG.SUPPRESSION.PER_ITEM },
        { id: 'conference-bg', name: 'Conference Stage', emoji: '🎤', likes: CONFIG.LIKES.CONFERENCE_BG, suppression: CONFIG.SUPPRESSION.PER_ITEM * 2 },
    ],
    accessories: [
        { id: 'none', name: 'No Accessories', emoji: '❌', likes: 0, suppression: 0, default: true },
        { id: 'watch', name: 'Classic Watch', emoji: '⌚', likes: 50, suppression: CONFIG.SUPPRESSION.PER_ITEM },
        { id: 'keychain', name: 'OLD SELF INDICATOR', emoji: '🌈', likes: CONFIG.LIKES.RAINBOW_KEYCHAIN, suppression: CONFIG.SUPPRESSION.KEYCHAIN_BONUS, rare: true },
    ],
};

// ============================================
// FEED POST TEMPLATES
// ============================================

const FEED_TEMPLATES = [
    {
        username: 'journey_warrior',
        caption: 'Three years ago I was lost in confusion. Today I stand grateful for this community that walked with me. #changed #journeytowholeness #grateful',
        baseLikes: 2847,
    },
    {
        username: 'wholeness_seeker',
        caption: 'Some days are harder than others, but I\'m learning that vulnerability is strength. Thank you for holding space for my story.',
        baseLikes: 1523,
    },
    {
        username: 'courage_over_comfort',
        caption: 'My accountability partner has been such a blessing. Having someone who truly sees you is everything. 💙',
        baseLikes: 4231,
        hasPartner: true,
    },
    {
        username: 'testimony_time',
        caption: 'The past doesn\'t define us. Every day is a new opportunity to choose courage over comfort.',
        baseLikes: 987,
    },
    {
        username: 'faith_and_family',
        caption: 'Surrounded by love at today\'s gathering. This is what community looks like. ⛪',
        baseLikes: 3456,
    },
];

// ============================================
// AUDIO SYSTEM - Procedural Sound Generation
// ============================================

class AudioEngine {
    constructor() {
        this.ctx = null;
        this.trueSelfOscillator = null;
        this.performanceOscillator = null;
        this.metronomeInterval = null;
        this.masterGain = null;
    }
    
    /**
     * Initialize audio context (must be called after user interaction)
     */
    init() {
        if (this.ctx) return;
        
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3;
        this.masterGain.connect(this.ctx.destination);
        
        // Start with only the "true self" sound
        this.startTrueSelf();
    }
    
    /**
     * Start the organic "true self" sine wave
     * Low frequency, warm tone
     */
    startTrueSelf() {
        if (!this.ctx) return;
        
        this.trueSelfOscillator = this.ctx.createOscillator();
        this.trueSelfOscillator.type = 'sine';
        this.trueSelfOscillator.frequency.value = CONFIG.AUDIO.TRUE_SELF_FREQ;
        
        const gain = this.ctx.createGain();
        gain.gain.value = 0.5;
        
        this.trueSelfOscillator.connect(gain);
        gain.connect(this.masterGain);
        this.trueSelfOscillator.start();
        
        this.audioNodes.trueSelf = { oscillator: this.trueSelfOscillator, gain };
    }
    
    /**
     * Add the rigid "performance" synth layer
     * Higher frequency, more compressed
     */
    addPerformanceLayer() {
        if (!this.ctx) return;
        
        this.performanceOscillator = this.ctx.createOscillator();
        this.performanceOscillator.type = 'square';
        this.performanceOscillator.frequency.value = CONFIG.AUDIO.PERFORMANCE_FREQ;
        
        const gain = this.ctx.createGain();
        gain.gain.value = 0;
        
        // Add low-pass filter to make it less harsh initially
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1000;
        
        this.performanceOscillator.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        this.performanceOscillator.start();
        
        this.audioNodes.performance = { oscillator: this.performanceOscillator, gain, filter };
    }
    
    /**
     * Start metronome click track
     * Represents the rigid structure of performance
     */
    startMetronome() {
        if (this.metronomeInterval || !this.ctx) return;
        
        const click = () => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.value = 2000;
            
            gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.start();
            osc.stop(this.ctx.currentTime + 0.1);
        };
        
        click();
        this.metronomeInterval = setInterval(click, CONFIG.AUDIO.METRONOME_INTERVAL);
    }
    
    /**
     * Update audio based on suppression score
     * More suppression = more synthetic, less human
     */
    updateForSuppression(score) {
        if (!this.audioNodes.performance) {
            this.addPerformanceLayer();
        }
        
        const normalizedScore = Math.min(score / 100, 1);
        
        // Fade in performance layer
        if (this.audioNodes.performance) {
            this.audioNodes.performance.gain.gain.setTargetAtTime(
                normalizedScore * 0.3,
                this.ctx.currentTime,
                CONFIG.AUDIO.FADE_DURATION / 1000
            );
            
            // Open up the filter (make it brighter/harsher)
            this.audioNodes.performance.filter.frequency.setTargetAtTime(
                1000 + normalizedScore * 4000,
                this.ctx.currentTime,
                CONFIG.AUDIO.FADE_DURATION / 1000
            );
        }
        
        // Fade out true self slightly
        if (this.audioNodes.trueSelf) {
            this.audioNodes.trueSelf.gain.gain.setTargetAtTime(
                0.5 - normalizedScore * 0.2,
                this.ctx.currentTime,
                CONFIG.AUDIO.FADE_DURATION / 1000
            );
        }
        
        // Add metronome at high suppression
        if (score > 50) {
            this.startMetronome();
        }
    }
    
    /**
     * Stop all audio
     */
    stop() {
        if (this.metronomeInterval) {
            clearInterval(this.metronomeInterval);
            this.metronomeInterval = null;
        }
        
        if (this.trueSelfOscillator) {
            this.trueSelfOscillator.stop();
        }
        
        if (this.performanceOscillator) {
            this.performanceOscillator.stop();
        }
        
        if (this.ctx) {
            this.ctx.close();
            this.ctx = null;
        }
    }
}

const audioEngine = new AudioEngine();

// ============================================
// UI CONTROLLER
// ============================================

class UIController {
    constructor() {
        this.elements = {};
        this.currentCategory = 'clothing';
    }
    
    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements = {
            app: document.getElementById('app'),
            audioOverlay: document.getElementById('audio-overlay'),
            startBtn: document.getElementById('start-btn'),
            workshopPanel: document.getElementById('workshop-panel'),
            feedPanel: document.getElementById('feed-panel'),
            avatarContainer: document.getElementById('avatar-container'),
            likesDisplay: document.getElementById('likes-display'),
            suppressionDisplay: document.getElementById('suppression-display'),
            itemsGrid: document.getElementById('items-grid'),
            menuTabs: document.querySelectorAll('.menu-tab'),
            nextPhaseBtn: document.getElementById('next-phase-btn'),
            resetBtn: document.getElementById('reset-btn'),
            phaseDots: document.querySelectorAll('.phase-dot'),
            avatarBackground: document.getElementById('avatar-background'),
            avatarSuit: document.getElementById('avatar-suit'),
            avatarPartner: document.getElementById('avatar-partner'),
            keychainAccessory: document.getElementById('keychain-accessory'),
            mobileNav: document.getElementById('mobile-nav'),
            feedContainer: document.getElementById('feed-container'),
            publishedModal: document.getElementById('published-modal'),
            publishedCaption: document.getElementById('published-caption'),
            publishedLikes: document.getElementById('published-likes'),
            publishedComments: document.getElementById('published-comments'),
            postCanvas: document.getElementById('post-canvas'),
            closeModalBtn: document.getElementById('close-modal-btn'),
            toastContainer: document.getElementById('toast-container'),
            endScreen: document.getElementById('end-screen'),
            endLikesCounter: document.getElementById('end-likes-counter'),
            followUpBtn: document.getElementById('follow-up-btn'),
        };
    }
    
    /**
     * Update counters display
     */
    updateCounters() {
        this.elements.likesDisplay.textContent = GameState.likes.toLocaleString();
        this.elements.suppressionDisplay.textContent = GameState.suppressionScore;
    }
    
    /**
     * Render items grid for current category
     */
    renderItemsGrid() {
        const items = ITEMS[this.currentCategory];
        this.elements.itemsGrid.innerHTML = '';
        
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = `item-card${item.rare ? ' rare' : ''}`;
            card.textContent = item.emoji;
            card.dataset.itemId = item.id;
            
            const isSelected = GameState.equippedItems[this.currentCategory] === item.id;
            if (isSelected) {
                card.classList.add('selected');
            }
            
            card.addEventListener('click', () => this.selectItem(item));
            this.elements.itemsGrid.appendChild(card);
        });
    }
    
    /**
     * Handle item selection
     */
    selectItem(item) {
        // Remove rainbow keychain penalty if switching away from it
        if (GameState.equippedItems.accessories === 'keychain' && item.id !== 'keychain') {
            GameState.likes -= CONFIG.LIKES.RAINBOW_KEYCHAIN; // Remove the negative
        }
        
        // Add new item effects
        GameState.likes += item.likes;
        GameState.suppressionScore += item.suppression;
        
        // Update equipped item
        GameState.equippedItems[this.currentCategory] = item.id;
        
        // Update visual representation
        this.updateAvatarVisuals();
        this.updateCounters();
        this.renderItemsGrid();
        this.showToast(`Equipped: ${item.name}`, 'success');
        
        // Update audio based on suppression
        audioEngine.updateForSuppression(GameState.suppressionScore);
    }
    
    /**
     * Update avatar SVG layers based on equipped items
     */
    updateAvatarVisuals() {
        // Clothing/Suit layer
        if (GameState.equippedItems.clothing === 'suit' || GameState.equippedItems.clothing === 'blazer') {
            this.elements.avatarSuit.classList.remove('hidden');
        } else {
            this.elements.avatarSuit.classList.add('hidden');
        }
        
        // Partner layer
        if (GameState.equippedItems.partner) {
            this.elements.avatarPartner.classList.remove('hidden');
        } else {
            this.elements.avatarPartner.classList.add('hidden');
        }
        
        // Keychain accessory
        if (GameState.equippedItems.accessories === 'keychain') {
            this.elements.keychainAccessory.classList.remove('hidden');
        } else {
            this.elements.keychainAccessory.classList.add('hidden');
        }
        
        // Background
        this.elements.avatarBackground.className = `avatar-background ${GameState.equippedItems.background}`;
    }
    
    /**
     * Update phase indicator dots
     */
    updatePhaseIndicator() {
        this.elements.phaseDots.forEach((dot, index) => {
            if (index + 1 === GameState.phase) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }
    
    /**
     * Show toast notification
     */
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        this.elements.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
    
    /**
     * Generate and render feed posts
     */
    renderFeed(includePlayerPost = false) {
        this.elements.feedContainer.innerHTML = '';
        
        // Add player's published post at top if exists
        if (includePlayerPost && GameState.publishedPost) {
            const playerPostEl = this.createPostElement(GameState.publishedPost, true);
            this.elements.feedContainer.appendChild(playerPostEl);
        }
        
        // Add template posts
        FEED_TEMPLATES.forEach(template => {
            const post = {
                ...template,
                likes: template.baseLikes + Math.floor(Math.random() * 500),
                comments: this.generateComments(template),
                timestamp: this.randomTimestamp(),
            };
            const postEl = this.createPostElement(post);
            this.elements.feedContainer.appendChild(postEl);
        });
    }
    
    /**
     * Create a post DOM element
     */
    createPostElement(post, isPlayerPost = false) {
        const article = document.createElement('article');
        article.className = 'feed-post';
        
        article.innerHTML = `
            <div class="post-image">
                <canvas id="${isPlayerPost ? 'player-post-canvas' : ''}"></canvas>
            </div>
            <div class="post-details">
                <div class="post-header">
                    <div class="post-avatar"></div>
                    <span class="post-username">${post.username || 'brand_new_man'}</span>
                </div>
                <p class="post-caption">${post.caption}</p>
                <div class="post-stats">
                    <span class="likes-count">${post.likes.toLocaleString()} likes</span>
                </div>
                <div class="post-comments">
                    ${post.comments.map(comment => `
                        <div class="comment">
                            <div class="comment-avatar"></div>
                            <div class="comment-text">
                                <span class="comment-username">${comment.username}</span>
                                ${comment.text}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        // Draw avatar on canvas
        const canvas = isPlayerPost ? 
            document.getElementById('player-post-canvas') : 
            article.querySelector('canvas');
        
        if (canvas) {
            this.drawAvatarOnCanvas(canvas, isPlayerPost);
        }
        
        return article;
    }
    
    /**
     * Draw avatar on canvas for post
     */
    drawAvatarOnCanvas(canvas, isPlayerPost = false) {
        const ctx = canvas.getContext('2d');
        canvas.width = 400;
        canvas.height = 400;
        
        // Background gradient based on equipped background
        const bgGradient = ctx.createLinearGradient(0, 0, 0, 400);
        if (GameState.equippedItems.background === 'church-bg') {
            bgGradient.addColorStop(0, '#87ceeb');
            bgGradient.addColorStop(0.5, '#f5deb3');
            bgGradient.addColorStop(1, '#8b4513');
        } else if (GameState.equippedItems.background === 'conference-bg') {
            bgGradient.addColorStop(0, '#4b0082');
            bgGradient.addColorStop(0.5, '#9370db');
            bgGradient.addColorStop(1, '#dda0dd');
        } else {
            bgGradient.addColorStop(0, '#ffe4b5');
            bgGradient.addColorStop(1, '#8b7355');
        }
        ctx.fillStyle = bgGradient;
        ctx.fillRect(0, 0, 400, 400);
        
        // Draw simplified avatar
        ctx.fillStyle = '#f5d5b8'; // Skin tone
        
        // Body
        if (isPlayerPost && (GameState.equippedItems.clothing === 'suit' || GameState.equippedItems.clothing === 'blazer')) {
            // Suit
            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(140, 180, 120, 140);
            
            // Tie
            ctx.fillStyle = '#c41e3a';
            ctx.beginPath();
            ctx.moveTo(200, 180);
            ctx.lineTo(185, 220);
            ctx.lineTo(200, 280);
            ctx.lineTo(215, 220);
            ctx.closePath();
            ctx.fill();
        } else {
            // Casual shirt
            ctx.fillStyle = '#4a90d9';
            ctx.fillRect(140, 180, 120, 140);
        }
        
        // Head
        ctx.fillStyle = '#f5d5b8';
        ctx.beginPath();
        ctx.arc(200, 140, 50, 0, Math.PI * 2);
        ctx.fill();
        
        // Hair
        ctx.fillStyle = '#4a3728';
        ctx.beginPath();
        ctx.arc(200, 130, 55, Math.PI, Math.PI * 2);
        ctx.fill();
        
        // Face features
        ctx.fillStyle = '#333';
        // Eyes
        ctx.beginPath();
        ctx.arc(180, 140, 6, 0, Math.PI * 2);
        ctx.arc(220, 140, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Smile
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(200, 150, 20, 0, Math.PI);
        ctx.stroke();
        
        // Partner if equipped
        if (GameState.equippedItems.partner) {
            ctx.fillStyle = '#f5d5b8';
            ctx.beginPath();
            ctx.arc(280, 160, 40, 0, Math.PI * 2);
            ctx.fill();
            
            // Partner dress
            ctx.fillStyle = '#e91e8c';
            ctx.fillRect(250, 200, 60, 100);
            
            // Partner hair
            ctx.fillStyle = '#6b3fa0';
            ctx.beginPath();
            ctx.arc(280, 155, 45, Math.PI, Math.PI * 2);
            ctx.fill();
        }
    }
    
    /**
     * Generate fake comments for a post
     */
    generateComments(postTemplate) {
        const commentTemplates = [
            'This is so inspiring! 💙',
            'Thank you for your vulnerability',
            'Walking with you on this journey',
            'God bless your courage',
            'Needed to hear this today',
            'Your testimony changed my life',
            'So proud of how far you\'ve come',
            'Community over everything 🙏',
        ];
        
        const usernames = [
            'faithful_friend',
            'journey_keeper',
            'hope_seeker',
            'grateful_heart',
            'courage_coach',
            'wholeness_warrior',
        ];
        
        const numComments = Math.floor(Math.random() * 5) + 3;
        const comments = [];
        
        for (let i = 0; i < numComments; i++) {
            comments.push({
                username: usernames[Math.floor(Math.random() * usernames.length)],
                text: commentTemplates[Math.floor(Math.random() * commentTemplates.length)],
            });
        }
        
        return comments;
    }
    
    /**
     * Generate random timestamp
     */
    randomTimestamp() {
        const hours = Math.floor(Math.random() * 24);
        if (hours === 0) return 'Just now';
        if (hours === 1) return '1 hour ago';
        return `${hours} hours ago`;
    }
    
    /**
     * Apply Hall of Mirrors effect
     * Commenter avatars morph to look like player's avatar
     */
    applyHallOfMirrors(likes) {
        if (likes < CONFIG.VIRAL.HALL_OF_MIRRORS_THRESHOLD) return;
        
        const commenterAvatars = document.querySelectorAll('.comment-avatar');
        const morphProgress = Math.min((likes - CONFIG.VIRAL.HALL_OF_MIRRORS_THRESHOLD) / 50000, 1);
        
        commenterAvatars.forEach(avatar => {
            // Gradually change background to match player avatar colors
            const hue = 200 + morphProgress * 40; // Shift toward blue-purple
            avatar.style.background = `linear-gradient(135deg, hsl(${hue}, 70%, 70%) 0%, hsl(${hue + 30}, 70%, 60%) 100%)`;
        });
    }
}

const ui = new UIController();

// ============================================
// AUTO-CORRECT SYSTEM (Gaslighting Engine)
// ============================================

class AutocorrectEngine {
    constructor(textarea) {
        this.textarea = textarea;
        this.isProcessing = false;
    }
    
    /**
     * Process text input and apply gaslighting auto-correct
     */
    processInput(event) {
        if (this.isProcessing) return;
        
        const cursorPos = this.textarea.selectionStart;
        let text = this.textarea.value;
        
        // Check each word against autocorrect dictionary
        Object.entries(CONFIG.AUTOCORRECT).forEach(([trigger, replacement]) => {
            const regex = new RegExp(`\\b${trigger}\\b`, 'gi');
            if (regex.test(text)) {
                this.isProcessing = true;
                
                // Show original briefly, then replace
                setTimeout(() => {
                    const newText = text.replace(regex, replacement);
                    this.textarea.value = newText;
                    GameState.caption = newText;
                    
                    // Restore cursor position (approximately)
                    const diff = newText.length - text.length;
                    this.textarea.setSelectionRange(
                        Math.min(cursorPos + diff, newText.length),
                        Math.min(cursorPos + diff, newText.length)
                    );
                    
                    ui.showToast('Auto-corrected for community guidelines', 'warning');
                    this.isProcessing = false;
                }, 300);
            }
        });
        
        GameState.caption = text;
    }
}

// ============================================
// GAME ENGINE - Main State Machine
// ============================================

class GameEngine {
    constructor() {
        this.autocorrect = null;
        this.likeInterval = null;
        this.hasPublishedBefore = false;
    }
    
    /**
     * Initialize the game
     */
    init() {
        ui.cacheElements();
        this.checkLocalStorage();
        this.bindEvents();
        ui.renderItemsGrid();
        ui.updatePhaseIndicator();
    }
    
    /**
     * Check if player has published before (Ghost Post mechanic)
     */
    checkLocalStorage() {
        const savedData = localStorage.getItem('brandNewMan_save');
        if (savedData) {
            const data = JSON.parse(savedData);
            if (data.published) {
                this.hasPublishedBefore = true;
                GameState.published = true;
                GameState.publishedPost = data.publishedPost;
                GameState.likes = data.likes;
                GameState.suppressionScore = data.suppressionScore;
                
                // Skip to feed view
                ui.elements.audioOverlay.classList.add('hidden');
                ui.elements.app.classList.remove('hidden');
                ui.elements.workshopPanel.classList.add('hidden');
                ui.renderFeed(true);
                this.startLikeIncrement();
                
                ui.showToast('Welcome back. Your testimony continues to inspire.', 'success');
                return true;
            }
        }
        return false;
    }
    
    /**
     * Save game state to localStorage
     */
    saveToLocalStorage() {
        const data = {
            published: GameState.published,
            publishedPost: GameState.publishedPost,
            likes: GameState.likes,
            suppressionScore: GameState.suppressionScore,
            equippedItems: GameState.equippedItems,
            caption: GameState.caption,
        };
        localStorage.setItem('brandNewMan_save', JSON.stringify(data));
    }
    
    /**
     * Bind all event listeners
     */
    bindEvents() {
        // Start button
        ui.elements.startBtn.addEventListener('click', () => {
            audioEngine.init();
            ui.elements.audioOverlay.style.opacity = '0';
            setTimeout(() => {
                ui.elements.audioOverlay.classList.add('hidden');
                ui.elements.app.classList.remove('hidden');
            }, 500);
        });
        
        // Menu tabs
        ui.elements.menuTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                ui.elements.menuTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                ui.currentCategory = tab.dataset.category;
                ui.renderItemsGrid();
            });
        });
        
        // Next phase button
        ui.elements.nextPhaseBtn.addEventListener('click', () => this.advancePhase());
        
        // Reset button
        ui.elements.resetBtn.addEventListener('click', () => this.resetGame());
        
        // Mobile nav
        ui.elements.mobileNav.addEventListener('click', (e) => {
            const navItem = e.target.closest('.nav-item');
            if (!navItem) return;
            
            ui.elements.mobileNav.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
            });
            navItem.classList.add('active');
            
            const view = navItem.dataset.view;
            if (view === 'create') {
                ui.elements.workshopPanel.classList.add('active');
                ui.elements.feedPanel.classList.remove('active');
            } else {
                ui.elements.workshopPanel.classList.remove('active');
                ui.elements.feedPanel.classList.add('active');
            }
        });
        
        // Close modal
        ui.elements.closeModalBtn.addEventListener('click', () => {
            ui.elements.publishedModal.classList.add('hidden');
            ui.elements.feedPanel.classList.remove('hidden');
        });
        
        // Follow-up button
        ui.elements.followUpBtn.addEventListener('click', () => {
            ui.elements.endScreen.classList.add('hidden');
            this.resetGame(false);
        });
    }
    
    /**
     * Advance to next phase
     */
    advancePhase() {
        GameState.phase++;
        ui.updatePhaseIndicator();
        
        if (GameState.phase === 2) {
            // Background & Partner phase
            ui.showToast('Choose your backdrop for authenticity', 'info');
            ui.currentCategory = 'background';
            ui.elements.menuTabs.forEach(t => t.classList.remove('active'));
            document.querySelector('[data-category="background"]').classList.add('active');
            ui.renderItemsGrid();
            
            // Add partner toggle
            this.addPartnerOption();
            
        } else if (GameState.phase === 3) {
            // Caption phase
            ui.showToast('Share your heart with the community', 'info');
            this.showCaptionEditor();
            
        } else if (GameState.phase === 4) {
            // Preview & Publish phase
            this.showPreviewAndPublish();
        }
        
        ui.updatePhaseIndicator();
    }
    
    /**
     * Add partner selection option
     */
    addPartnerOption() {
        const partnerCard = document.createElement('div');
        partnerCard.className = 'item-card';
        partnerCard.textContent = '👩';
        partnerCard.dataset.itemId = 'partner';
        
        if (GameState.equippedItems.partner) {
            partnerCard.classList.add('selected');
        }
        
        partnerCard.addEventListener('click', () => {
            GameState.equippedItems.partner = !GameState.equippedItems.partner;
            
            if (GameState.equippedItems.partner) {
                GameState.likes += CONFIG.LIKES.PARTNER;
                GameState.suppressionScore += CONFIG.SUPPRESSION.PER_ITEM * 2;
                partnerCard.classList.add('selected');
                ui.showToast('Added accountability partner - beautiful witness!', 'success');
            } else {
                GameState.likes -= CONFIG.LIKES.PARTNER;
                partnerCard.classList.remove('selected');
            }
            
            ui.updateCounters();
            ui.updateAvatarVisuals();
            audioEngine.updateForSuppression(GameState.suppressionScore);
        });
        
        ui.elements.itemsGrid.appendChild(partnerCard);
    }
    
    /**
     * Show caption editor with auto-correct
     */
    showCaptionEditor() {
        const editorHTML = `
            <div id="caption-editor" style="background: rgba(255,255,255,0.05); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <label style="display: block; margin-bottom: 0.5rem; font-size: 0.875rem;">Your Testimony Caption</label>
                <textarea 
                    id="caption-textarea"
                    placeholder="I was once lost in confusion, but now I've found my path to wholeness..."
                    style="width: 100%; min-height: 120px; padding: 0.75rem; border-radius: 8px; border: 1px solid var(--workshop-accent); background: rgba(255,255,255,0.1); color: var(--workshop-text); font-family: inherit; resize: vertical;"
                ></textarea>
                <p style="font-size: 0.75rem; opacity: 0.7; margin-top: 0.5rem;">
                    💡 Tip: Our community guidelines ensure all language promotes healing and growth.
                </p>
            </div>
        `;
        
        const existingEditor = document.getElementById('caption-editor');
        if (existingEditor) existingEditor.remove();
        
        ui.elements.itemsMenu.insertAdjacentHTML('beforebegin', editorHTML);
        
        const textarea = document.getElementById('caption-textarea');
        this.autocorrect = new AutocorrectEngine(textarea);
        textarea.addEventListener('input', (e) => this.autocorrect.processInput(e));
    }
    
    /**
     * Show preview and publish screen
     */
    showPreviewAndPublish() {
        const previewHTML = `
            <div id="preview-screen" style="text-align: center;">
                <h3 style="margin-bottom: 1rem;">Your Transformed Story</h3>
                <div style="display: flex; gap: 1rem; justify-content: center; margin-bottom: 1.5rem;">
                    <div style="flex: 1;">
                        <p style="font-size: 0.75rem; margin-bottom: 0.5rem;">BEFORE</p>
                        <div class="before-image" style="width: 150px; height: 150px; background: #333; border-radius: 8px; margin: 0 auto;"></div>
                        <p style="font-size: 0.625rem; opacity: 0.6; margin-top: 0.25rem;">We've optimized your story. The past is in the past.</p>
                    </div>
                    <div style="flex: 1;">
                        <p style="font-size: 0.75rem; margin-bottom: 0.5rem;">AFTER</p>
                        <div style="width: 150px; height: 150px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px; margin: 0 auto;"></div>
                    </div>
                </div>
                <button id="publish-btn" class="btn-primary" style="width: 100%;">PUBLISH MY TESTIMONY</button>
            </div>
        `;
        
        const existingPreview = document.getElementById('preview-screen');
        if (existingPreview) existingPreview.remove();
        
        ui.elements.itemsMenu.insertAdjacentHTML('beforebegin', previewHTML);
        
        document.getElementById('publish-btn').addEventListener('click', () => this.publishPost());
    }
    
    /**
     * Publish the post and go viral
     */
    publishPost() {
        GameState.published = true;
        
        // Create published post object
        GameState.publishedPost = {
            username: 'brand_new_man',
            caption: GameState.caption || 'Grateful for this journey and the community that holds me accountable. The past doesn\'t define us. #changed #journeytowholeness #grateful #witness',
            likes: GameState.likes,
            comments: ui.generateComments({}),
            timestamp: 'Just now',
            isPlayerPost: true,
        };
        
        // Save to localStorage (Ghost Post mechanic)
        this.saveToLocalStorage();
        
        // Show published modal
        ui.elements.publishedCaption.textContent = GameState.publishedPost.caption;
        ui.elements.publishedLikes.textContent = `${GameState.likes.toLocaleString()} likes`;
        ui.elements.publishedComments.innerHTML = GameState.publishedPost.comments.map(comment => `
            <div class="comment">
                <div class="comment-avatar"></div>
                <div class="comment-text">
                    <span class="comment-username">${comment.username}</span>
                    ${comment.text}
                </div>
            </div>
        `).join('');
        
        // Draw on modal canvas
        ui.drawAvatarOnCanvas(ui.elements.postCanvas, true);
        
        ui.elements.publishedModal.classList.remove('hidden');
        
        // Start viral like increment
        this.startLikeIncrement();
        
        // Trigger end state after delay
        setTimeout(() => this.triggerEndState(), CONFIG.END_STATE_DELAY);
    }
    
    /**
     * Start automatic like increment (viral simulation)
     */
    startLikeIncrement() {
        if (this.likeInterval) clearInterval(this.likeInterval);
        
        this.likeInterval = setInterval(() => {
            const increment = GameState.likes > CONFIG.VIRAL.HALL_OF_MIRRORS_THRESHOLD ?
                CONFIG.VIRAL.LIKE_INCREMENT_VIRAL :
                CONFIG.VIRAL.LIKE_INCREMENT_BASE;
            
            GameState.likes += increment + Math.floor(Math.random() * 50);
            
            // Update displays
            ui.updateCounters();
            
            if (GameState.publishedPost) {
                GameState.publishedPost.likes = GameState.likes;
                const likesEl = document.querySelector('#published-likes');
                if (likesEl) {
                    likesEl.textContent = `${GameState.likes.toLocaleString()} likes`;
                }
                
                // Update feed if visible
                const feedLikesEl = document.querySelector('.feed-post .likes-count');
                if (feedLikesEl) {
                    feedLikesEl.textContent = `${GameState.likes.toLocaleString()} likes`;
                }
                
                // Apply Hall of Mirrors effect
                ui.applyHallOfMirrors(GameState.likes);
            }
            
            // Save periodically
            this.saveToLocalStorage();
        }, 1000);
    }
    
    /**
     * Trigger end state (Three Weeks Later)
     */
    triggerEndState() {
        clearInterval(this.likeInterval);
        
        ui.elements.endLikesCounter.textContent = GameState.likes.toLocaleString();
        ui.elements.endScreen.classList.remove('hidden');
        
        // Add ghost overlay effect
        const avatarContainer = ui.elements.avatarContainer;
        if (!avatarContainer.querySelector('.ghost-overlay')) {
            const ghost = document.createElement('div');
            ghost.className = 'ghost-overlay';
            avatarContainer.appendChild(ghost);
        }
    }
    
    /**
     * Reset game state
     */
    resetGame(clearStorage = true) {
        if (clearStorage) {
            localStorage.removeItem('brandNewMan_save');
        }
        
        GameState.phase = 1;
        GameState.likes = 0;
        GameState.suppressionScore = 0;
        GameState.equippedItems = {
            clothing: null,
            hair: null,
            background: 'church-bg',
            accessories: null,
            partner: false,
        };
        GameState.caption = '';
        GameState.published = false;
        GameState.publishedPost = null;
        
        // Clear intervals
        if (this.likeInterval) {
            clearInterval(this.likeInterval);
            this.likeInterval = null;
        }
        
        // Reset UI
        ui.updateCounters();
        ui.updatePhaseIndicator();
        ui.updateAvatarVisuals();
        ui.renderItemsGrid();
        
        // Remove editors/previews
        document.getElementById('caption-editor')?.remove();
        document.getElementById('preview-screen')?.remove();
        
        // Reset audio
        audioEngine.stop();
        audioEngine.init();
        
        ui.showToast('Starting your journey fresh', 'info');
    }
}

// ============================================
// INITIALIZATION
// ============================================

const game = new GameEngine();

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    game.init();
});

// Handle page visibility changes (pause/resume)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Could pause audio/intervals here
    } else {
        // Resume
    }
});
