// CONFIGURATION
const CONFIG = {
    startSpeed: 0.4,
    maxSpeed: 1.5,
    pathLength: 300,
    startWidth: 14,
    endWidth: 0.1,
    colors: {
        skyTop: 0x1a0b2e,
        skyBottom: 0x4a1c6e,
        pathBase: 0x222222,
        pathGlow: 0xff00de,
        playerStart: 0x888888, // Grey/Suppressed
        playerEnd: 0xffffff,   // White/Rainbow reflection
        obstacleGlow: 0x00ff00
    }
};

// STATE
let scene, camera, renderer;
let player, pathMesh, leftEdge, rightEdge;
let obstacles = [];
let particles = []; // Rainbow sakura
let botMesh;
let gameActive = false;
let frameId;
let score = 0;
let collisions = 0;
let currentSpeed = CONFIG.startSpeed;
let currentWidth = CONFIG.startWidth;
let targetX = 0;
let phaseIndex = 0;
let time = 0;

// DOM ELEMENTS
const startScreen = document.getElementById('start-screen');
const endScreen = document.getElementById('end-screen');
const hud = document.getElementById('hud');
const startBtn = document.getElementById('start-btn');
const purityDisplay = document.getElementById('purity-display');
const widthDisplay = document.getElementById('width-display');
const collisionDisplay = document.getElementById('collision-display');
const lyricLine = document.getElementById('lyric-line');
const botText = document.getElementById('bot-text');
const botAvatar = document.querySelector('.bot-avatar');

// NARRATIVE DATA
const lyrics = [
    "Silver cross, heavy on my collar...",
    "Walking on the narrow path they gave me...",
    "I don't look back...",
    "Leaving the colors in the grey...",
    "Changing my heart...",
    "Focus on the pavement, not the faces...",
    "Safe now, I am safe now...",
    "Holding my breath till it stops hurting..."
];

// The Bot gets more frantic as collisions increase
const botMessages = [
    "Stay focused. The world is dangerous out there.",
    "Why are you looking at that? Look away!",
    "That is a trap. Do not engage.",
    "WARNING: Purity levels dropping.",
    "STOP LOOKING AT THE RAINBOWS.",
    "YOU ARE DEVIATING FROM THE PATH.",
    "SYSTEM ERROR: TOO MUCH COLOR.",
    "DON'T LEAVE ME HERE ALONE.",
    "IT WAS SUPPOSED TO BE SAFE.",
    "ERROR. ERROR. ERROR."
];

const obstacleTypes = ['🏳️‍🌈', '❤️', '🦄', '✨', '🌈', '💖', '🔮', '🍭'];

function init() {
    // Scene Setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(CONFIG.colors.skyTop);
    scene.fog = new THREE.FogExp2(CONFIG.colors.skyTop, 0.02);

    // Camera
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 4, 8);
    camera.lookAt(0, 0, -5);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.getElementById('game-container').appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffaa00, 0.8);
    dirLight.position.set(10, 20, 10);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Dynamic Neon Light (follows player slightly)
    const playerLight = new THREE.PointLight(0xff00de, 1, 20);
    playerLight.position.set(0, 2, -2);
    scene.add(playerLight);

    createWorld();
    createPlayer();
    createBot();

    // Events
    window.addEventListener('resize', onWindowResize, false);
    document.addEventListener('keydown', handleInput);
    startBtn.addEventListener('click', startGame);
}

function createWorld() {
    // The Path (Grid-like synthetic floor)
    const pathGeo = new THREE.PlaneGeometry(CONFIG.startWidth, CONFIG.pathLength, 40, 40);
    const pathMat = new THREE.MeshStandardMaterial({ 
        color: CONFIG.colors.pathBase,
        roughness: 0.1,
        metalness: 0.9,
        wireframe: false
    });
    pathMesh = new THREE.Mesh(pathGeo, pathMat);
    pathMesh.rotation.x = -Math.PI / 2;
    pathMesh.position.z = -CONFIG.pathLength / 2 + 5;
    pathMesh.receiveShadow = true;
    scene.add(pathMesh);

    // Glowing Edges
    const edgeGeo = new THREE.BoxGeometry(0.2, 0.2, CONFIG.pathLength);
    const edgeMat = new THREE.MeshBasicMaterial({ color: CONFIG.colors.pathGlow });
    
    leftEdge = new THREE.Mesh(edgeGeo, edgeMat);
    leftEdge.position.set(-CONFIG.startWidth/2, 0.1, -CONFIG.pathLength/2 + 5);
    scene.add(leftEdge);

    rightEdge = new THREE.Mesh(edgeGeo, edgeMat);
    rightEdge.position.set(CONFIG.startWidth/2, 0.1, -CONFIG.pathLength/2 + 5);
    scene.add(rightEdge);

    // Background City (Abstract Silhouettes)
    const boxGeo = new THREE.BoxGeometry(2, 10, 2);
    const cityMat = new THREE.MeshBasicMaterial({ color: 0x110524 });
    
    for(let i=0; i<60; i++) {
        const mesh = new THREE.Mesh(boxGeo, cityMat);
        const side = Math.random() > 0.5 ? 1 : -1;
        mesh.position.set(
            side * (10 + Math.random() * 20),
            5,
            -Math.random() * CONFIG.pathLength
        );
        mesh.scale.y = Math.random() * 2 + 0.5;
        scene.add(mesh);
    }
}

function createPlayer() {
    // Player starts as a dull grey box
    const geometry = new THREE.BoxGeometry(0.8, 1.2, 0.8);
    const material = new THREE.MeshStandardMaterial({ 
        color: CONFIG.colors.playerStart,
        roughness: 0.5,
        metalness: 0.1
    });
    player = new THREE.Mesh(geometry, material);
    player.position.y = 0.6;
    player.castShadow = true;
    scene.add(player);
}

function createBot() {
    // The Accountability Eye/Bot
    const geo = new THREE.OctahedronGeometry(0.5);
    const mat = new THREE.MeshBasicMaterial({ color: 0xff0000, wireframe: true });
    botMesh = new THREE.Mesh(geo, mat);
    botMesh.position.set(4, 3, -2);
    scene.add(botMesh);
}

function spawnObstacle() {
    if (!gameActive) return;

    // Create Canvas Texture for Emoji
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    
    // Glow effect behind emoji
    const gradient = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 0, 222, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);

    ctx.font = '80px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const emoji = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
    ctx.fillText(emoji, 64, 64);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(material);
    
    // Random X within current path width
    const limit = (currentWidth / 2) - 1;
    const xPos = (Math.random() * (limit * 2)) - limit;
    
    sprite.position.set(xPos, 1.5, -CONFIG.pathLength + 10);
    sprite.scale.set(2.5, 2.5, 1);
    
    scene.add(sprite);
    obstacles.push(sprite);
}

function createRainbowExplosion(pos) {
    const particleCount = 20;
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const velocities = [];
    const colors = [];

    const colorPalette = [0xff0000, 0xff7f00, 0xffff00, 0x00ff00, 0x0000ff, 0x4b0082, 0x9400d3];

    for (let i = 0; i < particleCount; i++) {
        positions.push(pos.x, pos.y, pos.z);
        
        // Random velocity outward
        velocities.push(
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5 + 0.2, // Upward bias
            (Math.random() - 0.5) * 0.5
        );

        const col = new THREE.Color(colorPalette[Math.floor(Math.random() * colorPalette.length)]);
        colors.push(col.r, col.g, col.b);
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({ 
        size: 0.3, 
        vertexColors: true,
        transparent: true,
        opacity: 1
    });

    const particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);

    particles.push({
        mesh: particleSystem,
        velocities: velocities,
        age: 0
    });
}

function startGame() {
    startScreen.style.display = 'none';
    endScreen.style.display = 'none';
    hud.style.display = 'flex';
    gameActive = true;
    
    // Start Loops
    animate();
    
    setInterval(() => {
        if(gameActive) spawnObstacle();
    }, 800); // Spawn rate
    
    setInterval(updateNarrative, 4000);
}

function updateNarrative() {
    if(!gameActive) return;
    
    // Lyrics
    const lIndex = Math.floor((Date.now() / 4000) % lyrics.length);
    lyricLine.innerText = lyrics[lIndex];
    
    // Bot Logic based on Collisions (The more you hit truth, the angrier it gets)
    let msgIndex = Math.min(Math.floor(collisions / 3), botMessages.length - 1);
    
    // If path is very narrow, bot panics regardless
    if (currentWidth < 2) msgIndex = botMessages.length - 1;
    
    botText.innerText = `"${botMessages[msgIndex]}"`;
    
    // Visual glitch for bot
    if (msgIndex > 5) {
        botAvatar.style.filter = `hue-rotate(${Math.random() * 360}deg) drop-shadow(0 0 10px red)`;
        botMesh.rotation.z = Math.random();
    } else {
        botAvatar.style.filter = 'none';
        botMesh.rotation.z = 0;
    }

    // Update Stats
    const purity = Math.max(0, 100 - (collisions * 5));
    purityDisplay.innerText = purity + "%";
    purityDisplay.style.color = purity < 50 ? '#ff0000' : '#00f0ff';
    
    collisionDisplay.innerText = collisions;
    
    const widthPercent = Math.floor((currentWidth / CONFIG.startWidth) * 100);
    widthDisplay.innerText = widthPercent + "%";
}

function handleInput(event) {
    if(!gameActive) return;
    
    const moveSpeed = 1.2;
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        targetX -= moveSpeed;
    } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        targetX += moveSpeed;
    }
}

function updatePhysics() {
    time += 0.05;
    
    // Player Movement (Smooth Lerp)
    player.position.x += (targetX - player.position.x) * 0.1;
    
    // Bobbing animation
    player.position.y = 0.6 + Math.sin(time) * 0.1;
    player.rotation.z = (targetX - player.position.x) * -0.1; // Tilt when moving

    // Path Narrowing Logic
    const progress = Math.min(score / 600, 1); // Speed of narrowing
    currentWidth = CONFIG.startWidth * (1 - progress) + CONFIG.endWidth * progress;
    
    // Update Path Visuals
    pathMesh.scale.x = currentWidth / CONFIG.startWidth;
    leftEdge.position.x = -currentWidth/2;
    rightEdge.position.x = currentWidth/2;
    
    // Move Obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        obs.position.z += currentSpeed;
        
        // Collision Detection
        const dist = player.position.distanceTo(obs.position);
        if (dist < 1.2) {
            handleCollision(obs, i);
        }
        
        // Remove if passed camera
        if (obs.position.z > 5) {
            scene.remove(obs);
            obstacles.splice(i, 1);
            score++;
        }
    }
    
    // Update Particles (Rainbow Sakura)
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        const positions = p.mesh.geometry.attributes.position.array;
        
        for (let j = 0; j < p.velocities.length; j+=3) {
            positions[j] += p.velocities[j];
            positions[j+1] += p.velocities[j+1];
            positions[j+2] += p.velocities[j+2];
            
            // Gravity
            p.velocities[j+1] -= 0.01;
        }
        
        p.mesh.geometry.attributes.position.needsUpdate = true;
        p.age++;
        
        if (p.age > 100) {
            scene.remove(p.mesh);
            particles.splice(i, 1);
        }
    }
    
    // Bot Follow Logic
    botMesh.position.x = player.position.x + 3;
    botMesh.position.y = 3 + Math.sin(time * 2) * 0.5;
    botMesh.rotation.y += 0.05;
    botMesh.rotation.x += 0.02;

    // End Game Condition: Path is too narrow to exist
    if (currentWidth <= 0.2 && score > 200) {
        endGame();
    }
    
    // Increase speed slowly
    if (currentSpeed < CONFIG.maxSpeed) currentSpeed += 0.0005;
}

function handleCollision(obs, index) {
    collisions++;
    
    // VISUAL REWARD: Explosion of color
    createRainbowExplosion(obs.position);
    
    // Remove obstacle
    scene.remove(obs);
    obstacles.splice(index, 1);
    
    // Player Color Shift (Getting more vibrant)
    const hue = (collisions * 20) % 360;
    player.material.color.setHSL(hue / 360, 1, 0.5);
    player.material.emissive.setHSL(hue / 360, 1, 0.5);
    player.material.emissiveIntensity = 0.8;
    
    // Camera Shake
    camera.position.x = (Math.random() - 0.5) * 0.5;
    setTimeout(() => { camera.position.x = 0; }, 100);
}

function endGame() {
    gameActive = false;
    cancelAnimationFrame(frameId);
    hud.style.display = 'none';
    
    // Final visual: Explode everything
    for(let i=0; i<20; i++) {
        createRainbowExplosion({
            x: (Math.random()-0.5)*10, 
            y: Math.random()*5, 
            z: -Math.random()*20
        });
    }
    
    setTimeout(() => {
        endScreen.style.display = 'block';
    }, 1000);
}

function animate() {
    if (!gameActive) {
        // Still render particles for the explosion effect at the end
        if(particles.length > 0) {
             for (let i = particles.length - 1; i >= 0; i--) {
                let p = particles[i];
                const positions = p.mesh.geometry.attributes.position.array;
                for (let j = 0; j < p.velocities.length; j+=3) {
                    positions[j] += p.velocities[j];
                    positions[j+1] += p.velocities[j+1];
                    positions[j+2] += p.velocities[j+2];
                    p.velocities[j+1] -= 0.01;
                }
                p.mesh.geometry.attributes.position.needsUpdate = true;
                p.age++;
                if (p.age > 100) {
                    scene.remove(p.mesh);
                    particles.splice(i, 1);
                }
            }
            renderer.render(scene, camera);
            requestAnimationFrame(animate);
        }
        return;
    }
    
    frameId = requestAnimationFrame(animate);
    updatePhysics();
    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Initialize
init();