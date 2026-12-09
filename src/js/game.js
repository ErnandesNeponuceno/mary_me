/**
 * MARRY ME - Jogo de Corrida e Plataforma 2D (estilo RPG clássico)
 * Lógica, física, geração de fase e cena final. Os desenhos ficam em sprites.js
 */

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const wrapper = document.getElementById('game-wrapper');

// Elementos de Interface
const startScreen = document.getElementById('start-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const winScreen = document.getElementById('win-screen');
const hudEl = document.getElementById('hud');
const ringsCountEl = document.getElementById('rings-count');
const scoreCountEl = document.getElementById('score-count');
const livesCountEl = document.getElementById('lives-count');
const loveBarFill = document.getElementById('love-bar-fill');
const powerBadge = document.getElementById('power-badge');
const powerBarFill = document.getElementById('power-bar-fill');
const gameoverTitle = document.getElementById('gameover-title');
const gameoverMsg = document.getElementById('gameover-msg');
const winStats = document.getElementById('win-stats');
const winTitle = document.getElementById('win-title');
const winIcons = document.getElementById('win-icons');

// Configuração de Casal Selecionado ('hetero', 'gay', 'lesbian')
let selectedCouple = 'hetero';

// Canvas em resolução fixa (escala via CSS, com pixels nítidos)
const width = 960;
const height = 540;
canvas.width = width;
canvas.height = height;

// Textos do canvas ficam maiores quando o jogo aparece pequeno (celular)
function updateTextScale() {
    const cw = canvas.clientWidth || width;
    TEXT_SCALE = Math.min(1.8, Math.max(1, (width / cw) * 0.8));
}
window.addEventListener('resize', updateTextScale);
window.addEventListener('orientationchange', () => setTimeout(updateTextScale, 200));
updateTextScale();

// Constantes do jogo
const GRAVITY = 0.65;
const LEVEL_LENGTH = LEVEL_W; // 8640: 20% mais longa que a fase original (7200). Definido em sprites.js
const GROUND_Y = GROUND_LINE; // definido em sprites.js (terreno 20% mais baixo)
const CASTLE_X = LEVEL_LENGTH + 40;   // centro da porta do castelo
const MAX_LIVES = 5;
const POWER_DURATION = 600; // 10 segundos de Poder do Buquê

let gameState = 'START'; // START, PLAYING, PROPOSAL, WIN, GAMEOVER
let cameraX = 0;
let frameCount = 0;
let proposalTimer = 0;
let proposalCelebrated = false;
let shakeTimer = 0;

// Controles de Teclado e Toque
const keys = { left: false, right: false, up: false, shoot: false };

// Entidades do Jogo
let player = {};
let bride = {};
let platforms = [];
let rings = [];
let items = [];
let enemies = [];
let projectiles = [];
let particles = [];
let popups = [];

// ==========================================
// CRIAÇÃO DA FASE
// ==========================================

// Altura (y do topo) do terreno em x, ou null se ali houver um buraco
function groundTopAt(x) {
    for (const p of platforms) {
        if (p.type === 'ground' && x >= p.x && x < p.x + p.w) return p.y;
    }
    return null;
}

function resetGame() {
    cameraX = 0;
    frameCount = 0;
    proposalTimer = 0;
    proposalCelebrated = false;
    shakeTimer = 0;

    // Personagem 1: quem faz o pedido
    player = {
        x: 120, y: 350, w: 38, h: 54,
        vx: 0, vy: 0,
        speed: 6.2, jumpPower: -13.5,
        grounded: false, facing: 1,
        rings: 0, score: 0, lives: 3,
        invulnTimer: 0, shootCooldown: 0, castTimer: 0,
        power: 0, emoteTimer: 0,
        runCycle: 0, pose: null, expr: null, ringBox: false, hop: 0,
        gender: selectedCouple === 'lesbian' ? 'female' : 'male'
    };

    // Personagem 2: quem recebe o pedido (corre na frente até o altar)
    bride = {
        x: 420, y: 350, w: 38, h: 54,
        vx: 4.55, vy: 0, grounded: false, facing: 1,
        runCycle: 0, pose: null, expr: null, hop: 0,
        speechText: 'CALMA, AINDA NÃO!', speechTimer: 180, charmed: false,
        gender: selectedCouple === 'gay' ? 'male' : 'female'
    };

    initScenery();

    // Terreno com abismos
    platforms = [];
    // lift = quanto o terreno sobe acima do chão base. Segmentos que se encostam formam
    // degraus e colinas; os que têm espaço entre eles são buracos com água.
    const groundSegments = [
        { start: 0,    end: 860,  lift: 0 },
        { start: 860,  end: 1150, lift: 48 },
        { start: 1270, end: 1900, lift: 0 },
        { start: 1900, end: 2350, lift: 64 },
        { start: 2490, end: 3050, lift: 0 },
        { start: 3050, end: 3350, lift: 48 },
        { start: 3350, end: 3650, lift: 0 },
        { start: 3800, end: 4300, lift: 0 },
        { start: 4300, end: 4700, lift: 64 },
        { start: 4700, end: 5100, lift: 0 },
        { start: 5240, end: 6300, lift: 0 },
        { start: 6300, end: 6600, lift: 48 },       // colina: sobe em dois degraus...
        { start: 6600, end: 7200, lift: 96 },       // ...topo...
        { start: 7200, end: 7450, lift: 48 },       // ...e desce
        { start: 7450, end: 7700, lift: 0 },
        { start: 7860, end: LEVEL_LENGTH + 600, lift: 0 }
    ];
    groundSegments.forEach((seg, i) => {
        const prev = groundSegments[i - 1], next = groundSegments[i + 1];
        const top = GROUND_Y - seg.lift;
        platforms.push({
            x: seg.start, y: top, w: seg.end - seg.start, h: height - top + 60, type: 'ground',
            touchL: !!prev && prev.end === seg.start,
            touchR: !!next && next.start === seg.end,
            // altura da parede exposta do degrau (0 se o vizinho é igual ou mais alto)
            stepL: (prev && prev.end === seg.start) ? Math.max(0, seg.lift - prev.lift) : 0,
            stepR: (next && next.start === seg.end) ? Math.max(0, seg.lift - next.lift) : 0
        });
    });

    // Plataformas flutuantes: blocos de bolo de casamento e nuvens
    const floatingPlats = [
        { x: 350, y: 340, w: 140, h: 28, type: 'brick' },
        { x: 620, y: 270, w: 160, h: 28, type: 'brick' },
        { x: 920, y: 310, w: 120, h: 28, type: 'brick' },
        { x: 1165, y: 360, w: 120, h: 28, type: 'cloud' },
        { x: 1450, y: 320, w: 180, h: 28, type: 'brick' },
        { x: 1750, y: 240, w: 150, h: 28, type: 'brick' },
        { x: 2050, y: 300, w: 160, h: 28, type: 'brick' },
        { x: 2360, y: 350, w: 120, h: 28, type: 'cloud' },
        { x: 2680, y: 310, w: 200, h: 28, type: 'brick' },
        { x: 3020, y: 230, w: 160, h: 28, type: 'brick' },
        { x: 3350, y: 320, w: 180, h: 28, type: 'brick' },
        { x: 3670, y: 350, w: 120, h: 28, type: 'cloud' },
        { x: 4000, y: 300, w: 200, h: 28, type: 'brick' },
        { x: 4350, y: 220, w: 180, h: 28, type: 'brick' },
        { x: 4700, y: 310, w: 200, h: 28, type: 'brick' },
        { x: 5110, y: 350, w: 120, h: 28, type: 'cloud' },
        { x: 5420, y: 340, w: 220, h: 28, type: 'brick' },
        { x: 5800, y: 250, w: 220, h: 28, type: 'brick' },
        // trecho novo (colina e reta final)
        { x: 6700, y: 255, w: 200, h: 28, type: 'brick' },
        { x: 7050, y: 250, w: 180, h: 28, type: 'brick' },
        { x: 7330, y: 300, w: 140, h: 28, type: 'brick' },
        { x: 7730, y: 350, w: 120, h: 28, type: 'cloud' },
        { x: 8000, y: 340, w: 200, h: 28, type: 'brick' },
        { x: 8300, y: 290, w: 180, h: 28, type: 'brick' }
    ];
    // acompanham a descida do chão, mantendo a mesma altura de pulo
    floatingPlats.forEach(p => { p.y += DROP; });
    platforms.push(...floatingPlats);

    // Alianças (somam pontos)
    rings = [];
    floatingPlats.forEach(p => {
        const count = Math.floor(p.w / 45);
        for (let i = 0; i < count; i++) {
            rings.push({ x: p.x + 25 + i * 42, y: p.y - 40, r: 13, collected: false, bobOffset: i * 0.5 });
        }
    });
    for (let x = 500; x < LEVEL_LENGTH - 500; x += 480) {
        const gy = groundTopAt(x);
        if (gy !== null) rings.push({ x, y: gy - 38, r: 13, collected: false, bobOffset: x * 0.01 });
    }

    // Itens especiais: buquês (poder) e corações (vida extra)
    items = [
        { type: 'bouquet', x: 1825, y: 155 },
        { type: 'bouquet', x: 3100, y: 145 },
        { type: 'bouquet', x: 4440, y: 135 },
        { type: 'bouquet', x: 5910, y: 165 },
        { type: 'bouquet', x: 6800, y: 170 },
        { type: 'heart', x: 8390, y: 210 },
        { type: 'heart', x: 700, y: 190 },
        { type: 'heart', x: 2780, y: 230 },
        { type: 'heart', x: 4100, y: 220 },
        { type: 'heart', x: 5530, y: 260 }
    ].map(i => ({ ...i, y: i.y + DROP, collected: false }));

    // Vilões: boletos, chefes de trabalho e parentes chatos
    enemies = [];
    const enemySpots = [
        // cada vilão patrulha dentro de um único trecho de terreno (mesma altura)
        { x: 750, minX: 600, maxX: 850, type: 'boleto' },
        { x: 1600, minX: 1400, maxX: 1850, type: 'parente' },
        { x: 2150, minX: 1950, maxX: 2300, type: 'boleto' },
        { x: 2900, minX: 2600, maxX: 3000, type: 'chefe' },
        { x: 3450, minX: 3400, maxX: 3620, type: 'parente' },
        { x: 4000, minX: 3850, maxX: 4250, type: 'chefe' },
        { x: 4850, minX: 4750, maxX: 5050, type: 'boleto' },
        { x: 5650, minX: 5400, maxX: 6100, type: 'parente' },
        { x: 6100, minX: 6000, maxX: 6280, type: 'chefe' },
        { x: 6700, minX: 6620, maxX: 6880, type: 'boleto' },
        { x: 7330, minX: 7220, maxX: 7430, type: 'chefe' },
        { x: 8100, minX: 7900, maxX: 8250, type: 'parente' }
    ];
    enemySpots.forEach((spot, idx) => {
        const def = ENEMY_DEFS[spot.type];
        const gy = groundTopAt(spot.x) ?? GROUND_Y;
        enemies.push({
            id: idx, type: spot.type, groundY: gy,
            x: spot.x, y: gy - def.h, w: def.w, h: def.h,
            vx: -def.speed, vy: 0,
            minX: spot.minX, maxX: spot.maxX,
            hp: def.hp, alive: true, deadT: 0, flash: 0, iframes: 0,
            line: def.lines[idx % def.lines.length]
        });
    });

    projectiles = [];
    particles = [];
    popups = [];
    updateHUD();
}

// ==========================================
// HUD E EFEITOS
// ==========================================

function updateHUD() {
    ringsCountEl.textContent = player.rings;
    scoreCountEl.textContent = String(player.score).padStart(6, '0');
    livesCountEl.textContent = player.lives;

    const progress = Math.min(100, Math.max(0, (player.x / (LEVEL_LENGTH - 300)) * 100));
    loveBarFill.style.width = `${progress}%`;

    if (player.power > 0) {
        powerBadge.classList.remove('hidden');
        powerBarFill.style.width = `${(player.power / POWER_DURATION) * 100}%`;
    } else {
        powerBadge.classList.add('hidden');
    }
}

function addScore(points, x, y, text, color) {
    player.score += points;
    popups.push({ x, y, text: text || ('+' + points), color: color || '#ffd166', life: 50, maxLife: 50 });
}

function spawnParticles(x, y, color, count, kind = 'dot', opts = {}) {
    const sp = opts.speed || 7;
    for (let i = 0; i < count; i++) {
        particles.push({
            x, y,
            vx: (Math.random() - 0.5) * sp,
            vy: (Math.random() - 1) * sp,
            life: 35 + Math.random() * 20, maxLife: 55,
            color, kind,
            size: kind === 'heart' ? 0.5 + Math.random() * 0.5 : 2 + Math.random() * 3,
            g: opts.g !== undefined ? opts.g : 0.15,
            rot: Math.random() * 6
        });
    }
}

function spawnFirework(x, y) {
    const cols = ['#ff4d6d', '#ffd166', '#ffffff', '#ff9ec4', '#9ae0ff'];
    const col = cols[Math.floor(Math.random() * cols.length)];
    for (let i = 0; i < 44; i++) {
        const ang = (i / 44) * Math.PI * 2;
        const sp = 2 + Math.random() * 3.5;
        particles.push({
            x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
            life: 55 + Math.random() * 20, maxLife: 75,
            color: col, kind: 'firework', size: 3, g: 0.05, rot: 0
        });
    }
    playSound('firework');
}

function spawnConfetti(count, topY) {
    const cols = ['#ff4d6d', '#ffd166', '#ffffff', '#ff9ec4', '#9ae0ff', '#b8f2a0'];
    for (let i = 0; i < count; i++) {
        particles.push({
            x: cameraX + 60 + Math.random() * (width - 120), y: topY + Math.random() * 20,
            vx: (Math.random() - 0.5) * 1.5, vy: 1.2 + Math.random() * 1.5,
            life: 240, maxLife: 240,
            color: cols[Math.floor(Math.random() * cols.length)],
            kind: Math.random() < 0.3 ? 'petal' : 'confetti', size: 3, g: 0, rot: Math.random() * 6
        });
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx + ((pt.kind === 'confetti' || pt.kind === 'petal') ? Math.sin(pt.life * 0.1 + pt.rot) * 0.8 : 0);
        pt.y += pt.vy;
        pt.vy += pt.g;
        pt.life--;
        if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
        const pp = popups[i];
        pp.y -= 0.8;
        pp.life--;
        if (pp.life <= 0) popups.splice(i, 1);
    }
}

// ==========================================
// AÇÕES
// ==========================================

function shootLoveHeart() {
    if (gameState !== 'PLAYING' || player.shootCooldown > 0) return;
    projectiles.push({
        x: player.x + (player.facing === 1 ? player.w : -10),
        y: player.y + 20,
        vx: player.facing * 10.5, vy: -1.2, radius: 10, life: 70
    });
    player.shootCooldown = 25;
    player.castTimer = 12;
    playSound('heart');
}

function checkAABB(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function damagePlayer(reason) {
    if (player.invulnTimer > 0 || player.power > 0) return;
    player.lives--;
    player.invulnTimer = 75;
    player.vy = -9;
    shakeTimer = 12;
    playSound('hit');
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, 'red', 8, 'broken');
    updateHUD();
    if (player.lives <= 0) {
        endGame(false, reason || 'Você perdeu todos os seus corações antes de alcançar o altar!');
    }
}

// Aplica dano a um vilão. Retorna true se ele foi derrotado.
function hurtEnemy(e) {
    if (!e.alive || e.iframes > 0) return false;
    e.hp--;
    e.iframes = 28;
    e.flash = 24;
    playSound('stomp');
    const def = ENEMY_DEFS[e.type];
    if (e.hp <= 0) {
        e.alive = false;
        e.deadT = 28;
        addScore(def.score, e.x + e.w / 2, e.y - 6);
        spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ffd166', 12, 'burst');
        spawnParticles(e.x + e.w / 2, e.y + e.h / 2, 'pink', 3, 'heart');
        return true;
    }
    e.vx = -e.vx;
    popups.push({ x: e.x + e.w / 2, y: e.y - 6, text: 'AI!', color: '#ffffff', life: 40, maxLife: 40 });
    spawnParticles(e.x + e.w / 2, e.y + e.h / 3, '#ffffff', 8, 'burst');
    return false;
}

function endGame(won, message = '') {
    if (won) {
        gameState = 'WIN';
        const bonus = player.lives * 1000;
        player.score += bonus;
        updateHUD();
        if (selectedCouple === 'gay') {
            winTitle.textContent = 'ELE DISSE SIM!';
            winIcons.textContent = '🧎‍♂️💍🤵🏻‍♂️💖';
        } else {
            winTitle.textContent = 'ELA DISSE SIM!';
            winIcons.textContent = selectedCouple === 'lesbian' ? '🧎‍♀️💍👰🏻‍♀️💖' : '🧎‍♂️💍👰‍♀️💖';
        }
        winStats.textContent = `Você coletou ${player.rings} alianças e fez ${player.score} pontos (bônus de vidas: ${bonus}). Felizes para sempre!`;
        winScreen.classList.remove('hidden');
    } else {
        gameState = 'GAMEOVER';
        gameoverTitle.textContent = selectedCouple === 'gay' ? 'ELE ESCAPOU!' : 'ELA ESCAPOU!';
        gameoverMsg.textContent = message;
        gameoverScreen.classList.remove('hidden');
    }
}

// ==========================================
// CENA DO PEDIDO DE CASAMENTO
// ==========================================

const PROPOSAL_SCRIPT = [
    { t: 120, who: 'VOCÊ', text: 'Atravessei boletos, chefes e tias curiosas...' },
    { t: 230, who: 'VOCÊ', text: 'Tudo para te fazer uma pergunta.' },
    { t: 330, who: 'VOCÊ', text: 'Quer casar comigo?' },
    { t: 450, who: 'AMOR', text: 'SIM! MIL VEZES SIM!' }
];
const PROPOSAL_KNEEL = 100;
const PROPOSAL_YES = 450;
const PROPOSAL_END = 700;

function startProposal() {
    gameState = 'PROPOSAL';
    proposalTimer = 0;
    player.vx = 0;
    bride.vx = 0;
    bride.vy = 0;
    bride.facing = -1;
    bride.pose = 'idle';
    bride.speechText = '';
    player.x = Math.max(0, bride.x - 64);
    player.y = bride.y;
    player.vy = 0;
    player.facing = 1;
    player.pose = 'idle';
    player.power = 0;
    projectiles = [];
    hudEl.style.opacity = '0';
    powerBadge.classList.add('hidden');
    spawnParticles(bride.x + 19, bride.y - 10, 'red', 10, 'heart', { speed: 5, g: -0.02 });
}

function updateProposal() {
    proposalTimer++;
    const t = proposalTimer;
    const midX = (player.x + bride.x) / 2 + 19;

    // Câmera centraliza o casal
    const targetCam = midX - width / 2;
    cameraX += (targetCam - cameraX) * 0.06;
    cameraX = Math.max(0, Math.min(cameraX, LEVEL_LENGTH + 520 - width));

    if (t === 1) playSound('proposal');

    if (t < PROPOSAL_KNEEL) {
        player.pose = 'idle';
        player.expr = 'normal';
        bride.expr = 'surprised';
    } else if (t < PROPOSAL_YES) {
        player.pose = 'kneel';
        player.ringBox = true;
        player.expr = 'blush';
        bride.expr = t < 330 ? 'blush' : 'surprised';
    } else {
        if (!proposalCelebrated) {
            proposalCelebrated = true;
            player.pose = 'happy';
            player.ringBox = false;
            player.expr = 'joy';
            bride.pose = 'happy';
            bride.expr = 'joy';
            bride.noBouquet = true;
            playSound('win');
            spawnParticles(midX, bride.y, 'red', 24, 'heart', { speed: 10, g: -0.03 });
        }
        // Os dois se aproximam e pulam de alegria
        const targetX = bride.x - 34;
        player.x += (targetX - player.x) * 0.08;
        bride.hop = Math.abs(Math.sin(t * 0.16)) * 12;
        player.hop = Math.abs(Math.sin(t * 0.16 + 0.6)) * 12;
    }

    // Efeitos
    if (t < PROPOSAL_YES) {
        if (t % 24 === 0) {
            spawnParticles(midX + (Math.random() - 0.5) * 70, bride.y - 10, Math.random() < 0.5 ? 'pink' : 'red', 1, 'heart', { speed: 1.5, g: -0.02 });
        }
        if (t >= PROPOSAL_KNEEL && t % 12 === 0) {
            spawnParticles(player.x + player.w / 2 + 28, player.y + 34, '#fff3b8', 1, 'spark', { speed: 3, g: 0 });
        }
    } else {
        if (t % 16 === 0) {
            spawnFirework(midX + (Math.random() - 0.5) * 560, GROUND_Y - 360 + Math.random() * 120);
        }
        if (t < PROPOSAL_END - 40) spawnConfetti(2, GROUND_Y - 330);
        if (t % 9 === 0) {
            spawnParticles(midX + (Math.random() - 0.5) * 100, bride.y - 30, Math.random() < 0.5 ? 'pink' : 'gold', 1, 'heart', { speed: 3, g: -0.04 });
        }
    }

    updateParticles();
    if (t >= PROPOSAL_END) {
        endGame(true);
    }
}

// ==========================================
// ATUALIZAÇÃO PRINCIPAL
// ==========================================

function update() {
    frameCount++;
    if (shakeTimer > 0) shakeTimer--;

    if (gameState === 'PROPOSAL') {
        updateProposal();
        return;
    }
    if (gameState === 'WIN') {
        proposalTimer++;
        if (frameCount % 16 === 0) spawnFirework(cameraX + 200 + Math.random() * 560, 130 + Math.random() * 120);
        if (frameCount % 4 === 0) spawnConfetti(1, GROUND_Y - 330);
        bride.hop = Math.abs(Math.sin(proposalTimer * 0.16)) * 12;
        player.hop = Math.abs(Math.sin(proposalTimer * 0.16 + 0.6)) * 12;
        updateParticles();
        return;
    }
    if (gameState !== 'PLAYING') return;

    // --- 1. JOGADOR ---
    const spd = player.speed * (player.power > 0 ? 1.25 : 1);
    if (keys.left) {
        player.vx = -spd;
        player.facing = -1;
        player.runCycle += 0.28;
    } else if (keys.right) {
        player.vx = spd;
        player.facing = 1;
        player.runCycle += 0.28;
    } else {
        player.vx *= 0.8;
        if (Math.abs(player.vx) < 0.2) player.vx = 0;
    }

    if (keys.up && player.grounded) {
        player.vy = player.jumpPower;
        player.grounded = false;
        playSound('jump');
        spawnParticles(player.x + player.w / 2, player.y + player.h, '#ffffff', 6);
    }
    if (keys.shoot) shootLoveHeart();

    if (player.invulnTimer > 0) player.invulnTimer--;
    if (player.shootCooldown > 0) player.shootCooldown--;
    if (player.castTimer > 0) player.castTimer--;
    if (player.emoteTimer > 0) player.emoteTimer--;
    if (player.power > 0) {
        player.power--;
        if (frameCount % 4 === 0) {
            spawnParticles(player.x + player.w / 2, player.y + player.h / 2, Math.random() < 0.5 ? '#ff8fb1' : '#ffffff', 1, 'petal', { speed: 2, g: 0.05 });
        }
    }

    player.x += player.vx;
    if (player.x < 0) player.x = 0;
    platforms.forEach(plat => {
        if (checkAABB(player, plat)) {
            if (player.vx > 0) player.x = plat.x - player.w;
            else if (player.vx < 0) player.x = plat.x + plat.w;
        }
    });

    player.vy += GRAVITY;
    player.y += player.vy;
    player.grounded = false;
    platforms.forEach(plat => {
        if (checkAABB(player, plat)) {
            if (player.vy > 0) {
                player.y = plat.y - player.h;
                player.vy = 0;
                player.grounded = true;
            } else if (player.vy < 0) {
                player.y = plat.y + plat.h;
                player.vy = 0;
            }
        }
    });

    // Queda em abismo
    if (player.y > height + 60) {
        player.lives--;
        shakeTimer = 12;
        updateHUD();
        if (player.lives <= 0) {
            endGame(false, 'Você caiu em um abismo no caminho para o altar!');
            return;
        }
        player.x = Math.max(100, cameraX + 80);
        player.y = 120;
        player.vy = 0;
        player.invulnTimer = 80;
        playSound('hit');
    }

    // --- 2. PARCEIRO(A) ---
    const distToBride = bride.x - player.x;
    if (bride.speechTimer > 0) {
        bride.speechTimer--;
    } else {
        const phrases = [
            'VOCÊ PRECISA ME ALCANÇAR!',
            'E A FESTA DE CASAMENTO?!',
            'QUERO VER UMA ALIANÇA!',
            'CORRE, AMOR, CORRE!',
            'O ALTAR ESTÁ LOGO ALI!'
        ];
        bride.speechText = phrases[Math.floor(Math.random() * phrases.length)];
        bride.speechTimer = 220;
        bride.charmed = false;
    }

    if (bride.x < CASTLE_X - 10) { // para na frente da porta; o jogador fica à esquerda dela, o casal centrado na porta
        let targetBrideSpeed = 4.6;
        if (distToBride > 520) targetBrideSpeed = 2.8;
        if (distToBride < 160) targetBrideSpeed = 5.1;
        bride.vx += (targetBrideSpeed - bride.vx) * 0.05;
        bride.x += bride.vx;
        bride.runCycle += 0.5; // pernas rápidas o bastante para não parecer que desliza

        // Degraus do terreno: não atravessa a parede, empurrando-se para fora dela
        platforms.forEach(p => {
            if (p.type === 'ground' && checkAABB(bride, p) && bride.y + bride.h > p.y + 6) {
                bride.x = p.x - bride.w;
            }
        });

        // Olha à frente: pula buracos e degraus
        const lookAheadX = bride.x + bride.w + 35;
        const lookStepX = bride.x + bride.w + 60;
        let groundAhead = false;
        let stepAhead = false;
        platforms.forEach(p => {
            if (p.type !== 'ground') return;
            if (lookAheadX >= p.x && lookAheadX <= p.x + p.w) groundAhead = true;
            if (lookStepX >= p.x && lookStepX <= p.x + p.w && p.y < bride.y + bride.h - 8) stepAhead = true;
        });
        if ((!groundAhead || stepAhead) && bride.grounded) {
            bride.vy = -13.5;
            bride.grounded = false;
        }
    } else {
        bride.vx = 0;
        bride.speechText = 'ESTOU ESPERANDO NO ALTAR!';
    }

    bride.vy += GRAVITY;
    bride.y += bride.vy;
    bride.grounded = false;
    platforms.forEach(plat => {
        if (checkAABB(bride, plat)) {
            if (bride.vy > 0) {
                bride.y = plat.y - bride.h;
                bride.vy = 0;
                bride.grounded = true;
            }
        }
    });
    if (bride.y > GROUND_Y - bride.h) {
        bride.y = GROUND_Y - bride.h;
        bride.vy = 0;
        bride.grounded = true;
    }

    // --- 3. ALCANÇOU O AMOR: COMEÇA O PEDIDO ---
    if (bride.grounded && checkAABB(player, bride)) {
        startProposal();
        return;
    }

    // --- 4. ALIANÇAS (somam pontos) ---
    rings.forEach(ring => {
        if (ring.collected) return;
        const dx = (player.x + player.w / 2) - ring.x;
        const dy = (player.y + player.h / 2) - ring.y;
        if (Math.hypot(dx, dy) < ring.r + 24) {
            ring.collected = true;
            player.rings++;
            addScore(100, ring.x, ring.y - 10);
            playSound('ring');
            spawnParticles(ring.x, ring.y, '#ffd166', 6, 'spark', { speed: 6, g: 0.05 });
            updateHUD();
        }
    });

    // --- 5. ITENS ESPECIAIS ---
    items.forEach(item => {
        if (item.collected) return;
        const dx = (player.x + player.w / 2) - item.x;
        const dy = (player.y + player.h / 2) - item.y;
        if (Math.hypot(dx, dy) > 38) return;
        item.collected = true;
        player.emoteTimer = 50;
        if (item.type === 'bouquet') {
            player.power = POWER_DURATION;
            addScore(300, item.x, item.y - 20, 'PODER DO BUQUÊ!', '#ff8fb1');
            playSound('bouquet');
            spawnParticles(item.x, item.y, '#ff8fb1', 14, 'petal', { speed: 9, g: 0.05 });
        } else {
            if (player.lives < MAX_LIVES) {
                player.lives++;
                popups.push({ x: item.x, y: item.y - 20, text: '+1 VIDA', color: '#ff6f91', life: 55, maxLife: 55 });
            } else {
                addScore(500, item.x, item.y - 20);
            }
            playSound('life');
            spawnParticles(item.x, item.y, 'red', 8, 'heart', { speed: 8, g: -0.02 });
        }
        updateHUD();
    });

    // --- 6. VILÕES ---
    enemies.forEach(enemy => {
        if (enemy.deadT > 0) enemy.deadT--;
        if (!enemy.alive) return;
        if (enemy.flash > 0) enemy.flash--;
        if (enemy.iframes > 0) enemy.iframes--;

        enemy.x += enemy.vx;
        if (enemy.x <= enemy.minX || enemy.x + enemy.w >= enemy.maxX) enemy.vx *= -1;

        // Parentes dão pulinhos enquanto reclamam
        if (enemy.type === 'parente') {
            enemy.vy += GRAVITY * 0.7;
            enemy.y += enemy.vy;
            if (enemy.y >= enemy.groundY - enemy.h) {
                enemy.y = enemy.groundY - enemy.h;
                enemy.vy = 0;
                if (Math.random() < 0.012) enemy.vy = -8;
            }
        }
        // Balão de fala quando o jogador chega perto
        const nowNear = Math.abs(enemy.x - player.x) < 300;
        if (nowNear && !enemy.near) {
            const lines = ENEMY_DEFS[enemy.type].lines;
            enemy.line = lines[Math.floor(Math.random() * lines.length)];
        }
        enemy.near = nowNear;

        if (enemy.iframes > 0 || !checkAABB(player, enemy)) return;

        if (player.power > 0) {
            enemy.hp = 1;
            hurtEnemy(enemy);
            return;
        }
        const isStomping = player.vy > 0 && (player.y + player.h - player.vy) <= enemy.y + 16;
        if (isStomping) {
            hurtEnemy(enemy);
            player.vy = -10.5;
        } else {
            damagePlayer('Um obstáculo atrapalhou seu caminho até o altar!');
        }
    });

    // --- 7. BEIJOS ---
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const p = projectiles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.life--;
        if (frameCount % 3 === 0) spawnParticles(p.x, p.y, '#ffb3d1', 1, 'dot', { speed: 1, g: 0 });

        enemies.forEach(enemy => {
            if (enemy.alive && p.life > 0 &&
                p.x > enemy.x && p.x < enemy.x + enemy.w &&
                p.y > enemy.y && p.y < enemy.y + enemy.h) {
                if (enemy.iframes <= 0) {
                    p.life = 0;
                    hurtEnemy(enemy);
                    spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, 'pink', 4, 'heart');
                }
            }
        });

        if (p.x > bride.x && p.x < bride.x + bride.w && p.y > bride.y && p.y < bride.y + bride.h) {
            bride.vx = 1.2;
            bride.speechText = 'OWNN! QUE FOFO!';
            bride.speechTimer = 110;
            bride.charmed = true;
            p.life = 0;
            playSound('ring');
            spawnParticles(bride.x + 19, bride.y, 'red', 6, 'heart', { speed: 6, g: -0.02 });
        }
        if (p.life <= 0) projectiles.splice(i, 1);
    }

    // --- 8. CÂMERA ---
    const targetCamX = player.x - width * 0.3;
    cameraX += (targetCamX - cameraX) * 0.12;
    cameraX = Math.max(0, Math.min(cameraX, LEVEL_LENGTH - width + 200));

    if (bride.vx > 0.5) bride.facing = 1;
    updateParticles();
    updateHUD();
}

// ==========================================
// RENDERIZAÇÃO
// ==========================================

function easeOut(x) { return 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3); }

function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    ctx.save();

    // Zoom na cena do pedido
    const finale = gameState === 'PROPOSAL' || gameState === 'WIN';
    if (finale) {
        const z = 1 + 0.45 * easeOut(proposalTimer / 90);
        const px = (player.x + bride.x) / 2 + 19 - cameraX;
        ctx.translate(px, 410);
        ctx.scale(z, z);
        ctx.translate(-px, -410);
    }
    if (shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }

    drawScene(ctx, cameraX, frameCount);

    ctx.save();
    ctx.translate(-Math.round(cameraX), 0);

    // A porta do castelo se abre quando ela diz "SIM!"
    const castleOpen = gameState === 'WIN' || (gameState === 'PROPOSAL' && proposalTimer >= PROPOSAL_YES);
    drawCastle(ctx, CASTLE_X, GROUND_Y, frameCount, castleOpen);

    drawPitWater(ctx, platforms, Math.round(cameraX), frameCount);

    platforms.forEach(plat => {
        if (plat.x + plat.w < cameraX - 50 || plat.x > cameraX + width + 50) return;
        drawPlatform(ctx, plat, cameraX, frameCount);
    });


    rings.forEach(ring => {
        if (ring.collected || ring.x < cameraX - 50 || ring.x > cameraX + width + 50) return;
        drawRing(ctx, ring, frameCount);
    });

    items.forEach(item => {
        if (item.collected || item.x < cameraX - 60 || item.x > cameraX + width + 60) return;
        drawItem(ctx, item, frameCount);
    });

    enemies.forEach(enemy => {
        if (!enemy.alive && enemy.deadT <= 0) return;
        if (enemy.x < cameraX - 80 || enemy.x > cameraX + width + 80) return;
        drawEnemy(ctx, enemy, frameCount, enemy.near && enemy.alive);
    });

    // Casal
    drawPartner(ctx, bride, frameCount);
    drawProposer(ctx, player, frameCount);

    // Caixinha de aliança brilhando durante o pedido
    if (player.ringBox) {
        const bx = player.x + player.w / 2 + 28;
        const by = player.y + 34;
        drawGlow(ctx, bx, by, 36, '#fff3b8', 0.55 + Math.sin(frameCount * 0.2) * 0.25);
        if (Math.floor(frameCount / 6) % 2) drawStar(ctx, bx + 2, by - 8, 6, '#fff3b8');
    }

    // Coração gigante sobre o casal após o "SIM"
    if (finale && proposalTimer >= PROPOSAL_YES) {
        const hx = (player.x + bride.x) / 2 + 19;
        const hy = bride.y - 54 - Math.sin(proposalTimer * 0.08) * 6;
        const pulse = 1 + Math.sin(proposalTimer * 0.2) * 0.1;
        drawGlow(ctx, hx, hy, 70, '#ff8fb1', 0.6);
        blit(ctx, heartSprite('red', 5), hx, hy + 24, false, pulse, pulse);
    }

    // Fala do pedido em balão, acima de quem está falando
    if (gameState === 'PROPOSAL') {
        let line = null;
        PROPOSAL_SCRIPT.forEach(s => { if (proposalTimer >= s.t) line = s; });
        if (line) {
            const typed = Math.floor((proposalTimer - line.t) * 0.7);
            const speaker = line.who === 'AMOR' ? bride : player;
            // topo da cabeça de quem fala; o balão fica acima dele, com folga
            let headTop = speaker.y;
            if (speaker === bride) {
                const imgH = partnerImageHeight(bride);
                if (imgH > 0) headTop = bride.y + bride.h + 1 - imgH;
            }
            if (speaker === player) {
                const imgH = proposerImageHeight(player);
                if (imgH > 0) {
                    headTop = player.y + player.h + 1 - imgH;             // jogador em imagem (mais alto)
                } else if (player.pose === 'kneel') {
                    headTop = player.y + 9;
                }
            }
            let bottom = headTop - 12;
            if (proposalTimer >= PROPOSAL_YES) bottom = speaker.y - 105; // acima do coração
            const isBride = speaker === bride;
            drawSpeechBubble(ctx, line.text, typed, speaker.x + speaker.w / 2, bottom, {
                name: line.who,
                color: isBride ? '#e0527e' : '#2f7fc4',
                frame: frameCount
            });
        }
    }

    projectiles.forEach(p => drawKiss(ctx, p, frameCount));
    particles.forEach(pt => drawParticle(ctx, pt));
    popups.forEach(pp => drawPopup(ctx, pp));

    // Balão de fala do parceiro(a) enquanto corre
    if (gameState === 'PLAYING' && bride.speechTimer > 0 && bride.speechText) {
        drawBubble(ctx, bride.speechText, bride.x + bride.w / 2, bride.y - 6);
    }

    ctx.restore();
    drawAmbient(ctx, frameCount);
    ctx.restore();

    if (finale) drawFinaleOverlay();
    if (gameState === 'PLAYING') hudEl.style.opacity = '1';
}

function drawFinaleOverlay() {
    const t = proposalTimer;

    // Vinheta rosada: só as bordas escurecem, o centro (casal) fica limpo
    const k = easeOut(t / 90);
    const vx = Math.min(width - 200, Math.max(200, (player.x + bride.x) / 2 + 19 - cameraX));
    const vg = ctx.createRadialGradient(vx, 380, 120, vx, 380, 620);
    vg.addColorStop(0, 'rgba(120, 20, 80, 0)');
    vg.addColorStop(0.6, `rgba(150, 30, 100, ${0.18 * k})`);
    vg.addColorStop(1, `rgba(90, 10, 70, ${0.55 * k})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, width, height);

    // Clarão no "SIM!"
    if (t >= PROPOSAL_YES && t < PROPOSAL_YES + 24) {
        ctx.fillStyle = `rgba(255,255,255,${1 - (t - PROPOSAL_YES) / 24})`;
        ctx.fillRect(0, 0, width, height);
    }

    if (gameState === 'PROPOSAL') {
        if (t >= PROPOSAL_YES + 10) {
            const title = selectedCouple === 'gay' ? 'ELE DISSE SIM!' : 'ELA DISSE SIM!';
            const pulse = 1 + Math.sin(t * 0.15) * 0.06;
            ctx.save();
            ctx.translate(width / 2, 130);
            ctx.scale(pulse, pulse);
            drawOutlinedText(ctx, title, 0, 0, 30, '#ffffff', '#c9184a');
            ctx.restore();
        }
        if (t > 60) {
            ctx.save();
            ctx.font = '8px "Press Start 2P", monospace';
            ctx.textAlign = 'right';
            ctx.fillStyle = '#b9c1ff';
            ctx.fillText('ENTER: PULAR', width - 16, height - 20);
            ctx.restore();
        }
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// ==========================================
// CONTROLES (TECLADO, TOQUE, MOUSE)
// ==========================================

window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        e.preventDefault();
        keys.up = true;
    }
    if (e.code === 'KeyZ' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX') {
        keys.shoot = true;
    }
    if (e.code === 'Enter' && gameState === 'PROPOSAL' && proposalTimer > 60) {
        // Pula direto para o final da cena
        proposalTimer = Math.max(proposalTimer, PROPOSAL_END - 1);
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') keys.up = false;
    if (e.code === 'KeyZ' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX') {
        keys.shoot = false;
    }
});

function bindButton(btnId, keyProp, immediateAction = null) {
    const btn = document.getElementById(btnId);
    const press = (e) => {
        e.preventDefault();
        initAudio();
        keys[keyProp] = true;
        btn.classList.add('pressed');
        if (immediateAction) immediateAction();
    };
    const release = (e) => {
        e.preventDefault();
        keys[keyProp] = false;
        btn.classList.remove('pressed');
    };
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('touchcancel', release, { passive: false });
    // evita o menu de "segurar" do celular em cima dos botões
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
}

bindButton('btn-left', 'left');
bindButton('btn-right', 'right');
bindButton('btn-jump', 'up');
bindButton('btn-love', 'shoot', shootLoveHeart);

// Fluxo de telas
function startNewGame() {
    initAudio();
    startScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    winScreen.classList.add('hidden');
    resetGame();
    hudEl.style.opacity = '1';
    gameState = 'PLAYING';
}

function returnToCoupleSelection() {
    gameoverScreen.classList.add('hidden');
    winScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    gameState = 'START';
    resetGame();
    hudEl.style.opacity = '1';
}

document.querySelectorAll('.couple-card').forEach(card => {
    const selectCouple = (e) => {
        e.preventDefault();
        document.querySelectorAll('.couple-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedCouple = card.getAttribute('data-couple');
        resetGame();
    };
    card.addEventListener('click', selectCouple);
    card.addEventListener('touchend', selectCouple);
});

document.getElementById('btn-start').addEventListener('click', startNewGame);
document.getElementById('btn-restart').addEventListener('click', startNewGame);
document.getElementById('btn-play-again').addEventListener('click', startNewGame);
document.getElementById('btn-change-couple-go').addEventListener('click', returnToCoupleSelection);
document.getElementById('btn-change-couple-win').addEventListener('click', returnToCoupleSelection);

window.onload = function () {
    resetGame();

    // Capa de carregamento: cobre o jogo até as imagens estarem prontas
    const loadingScreen = document.getElementById('loading-screen');
    const loadingFill = document.getElementById('loading-fill');
    const startedAt = Date.now();
    let opened = false;

    const openGame = () => {
        if (opened) return;
        opened = true;
        gameLoop();
        loadingScreen.classList.add('fade-out');
        setTimeout(() => loadingScreen.classList.add('hidden'), 450);
    };

    preloadAssets(p => { loadingFill.style.width = Math.round(p * 100) + '%'; })
        .catch(() => {})
        .then(() => {
            // mostra a capa por pelo menos meio segundo, para não piscar
            setTimeout(openGame, Math.max(0, 500 - (Date.now() - startedAt)));
        });

    // segurança: se algo demorar demais, abre o jogo mesmo assim
    setTimeout(openGame, 15000);
};
