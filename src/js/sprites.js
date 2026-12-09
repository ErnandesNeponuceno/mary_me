/**
 * MARRY ME - Sprites e cenário em pixel art, desenhados por código.
 * Nada de imagens externas: tudo é montado com retângulos e sprites em cache.
 */

const OUTLINE = '#1a0f1f';
// Aumenta os textos do canvas quando o jogo é exibido pequeno (celular)
let TEXT_SCALE = 1;
// Altura da linha do chão (o terreno visível tem 540 - GROUND_LINE px)
const GROUND_LINE = 476;
const LEVEL_W = 8640; // comprimento da fase em pixels (o cenário usa o mesmo valor)
const DROP = GROUND_LINE - 460; // quanto o mundo desceu em relação ao desenho original
const SCREEN_W = 960;
const SCREEN_H = 540;

// ==========================================
// UTILITÁRIOS
// ==========================================

function rng(seed) {
    return function () {
        seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function hash(n) {
    n = (n | 0) * 374761393;
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0);
}

function rect(c, x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Cria (e guarda em cache) um sprite a partir de linhas de texto + paleta.
const SPR = {};
function makeSprite(key, rows, pal, u, outline) {
    if (SPR[key]) return SPR[key];
    const w = Math.max(...rows.map(r => r.length));
    const h = rows.length;
    const pad = outline ? 1 : 0;
    const cv = document.createElement('canvas');
    cv.width = (w + pad * 2) * u;
    cv.height = (h + pad * 2) * u;
    const c = cv.getContext('2d');
    const filled = (x, y) => {
        const ch = rows[y] && rows[y][x];
        return ch && ch !== '.' && ch !== ' ';
    };
    if (outline) {
        c.fillStyle = outline;
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                if (!filled(x, y)) continue;
                const px = (x + pad) * u, py = (y + pad) * u;
                c.fillRect(px - u, py, u, u);
                c.fillRect(px + u, py, u, u);
                c.fillRect(px, py - u, u, u);
                c.fillRect(px, py + u, u, u);
            }
        }
    }
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            if (!filled(x, y)) continue;
            c.fillStyle = pal[rows[y][x]] || '#ff00ff';
            c.fillRect((x + pad) * u, (y + pad) * u, u, u);
        }
    }
    cv.pad = pad * u;
    SPR[key] = cv;
    return cv;
}

// Desenha um sprite centralizado em cx, com a base em bottomY.
function blit(c, spr, cx, bottomY, flip, sx, sy) {
    sx = sx === undefined ? 1 : sx;
    sy = sy === undefined ? 1 : sy;
    c.save();
    c.translate(Math.round(cx), Math.round(bottomY + spr.pad * sy));
    c.scale((flip ? -1 : 1) * sx, sy);
    c.drawImage(spr, -spr.width / 2, -spr.height);
    c.restore();
}

// Brilho suave (cache de gradiente radial)
const GLOWS = {};
function drawGlow(c, x, y, r, color, alpha) {
    const key = color + r;
    if (!GLOWS[key]) {
        const cv = document.createElement('canvas');
        cv.width = cv.height = r * 2;
        const g = cv.getContext('2d');
        const grad = g.createRadialGradient(r, r, 0, r, r, r);
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, r * 2, r * 2);
        GLOWS[key] = cv;
    }
    c.save();
    c.globalAlpha = alpha;
    c.drawImage(GLOWS[key], Math.round(x - r), Math.round(y - r));
    c.restore();
}

function drawStar(c, x, y, r, color) {
    rect(c, x - 1, y - r, 2, r * 2, color);
    rect(c, x - r, y - 1, r * 2, 2, color);
    rect(c, x - 1, y - 1, 2, 2, '#ffffff');
}

// ==========================================
// PADRÕES DE SPRITES (ITENS)
// ==========================================

const HEART_ROWS = [
    '.rrr..rrr.',
    'rLLrrrrrrR',
    'rLrrrrrrrR',
    'rrrrrrrrrR',
    '.rrrrrrrR.',
    '..rrrrrR..',
    '...rrrR...',
    '....rR....'
];

const HEART_COLORS = {
    red:  { r: '#ff3b6b', L: '#ffc2d1', R: '#c9184a' },
    pink: { r: '#ff8fb1', L: '#ffe0ea', R: '#e0527e' },
    gold: { r: '#ffd166', L: '#fff3c4', R: '#d99a1e' },
    white:{ r: '#ffffff', L: '#ffffff', R: '#e6d2e0' },
    dark: { r: '#7a6a8a', L: '#a090b0', R: '#4a3a5a' }
};

function heartSprite(name, u) {
    name = HEART_COLORS[name] ? name : 'red';
    return makeSprite('heart_' + name + '_' + u, HEART_ROWS, HEART_COLORS[name], u, OUTLINE);
}

const RING_ROWS = [
    '...CWC....',
    '..CWWWC...',
    '...CCC....',
    '..gGGGGD..',
    '.gG....GD.',
    '.GG....GD.',
    '.GG....DD.',
    '.gG....GD.',
    '..GGGGGD..',
    '...DDDD...'
];
const RING_PAL = { C: '#8fe3ff', W: '#ffffff', g: '#fff1a8', G: '#ffd166', D: '#c98a12' };

const BOUQUET_ROWS = [
    '...pp..ww...',
    '..pyyp.wyw..',
    '..pppp.www..',
    '.g..RRRR.g..',
    '..g.RyyR.g..',
    '..gg.RR.gg..',
    '...gggggg...',
    '..wwwwwwww..',
    '..wrrrrrrw..',
    '...wrRRrw...',
    '...WWWWWW...',
    '....WWWW....',
    '.....WW.....'
];
const BOUQUET_PAL = {
    p: '#ff8fb1', y: '#ffd166', w: '#fff4f0', W: '#e8d5df',
    R: '#e63946', r: '#ff4d6d', g: '#4caf50'
};

// ==========================================
// CENÁRIO (PARALAXE ROMÂNTICA)
// ==========================================

const SKY_BANDS = [
    '#e58aa7', '#e88fa8', '#ec97a9', '#f09faa', '#f4a8a8', '#f6b2a4',
    '#f8bc9f', '#f9c79c', '#fbd39b', '#fcdfa3', '#fde8b0', '#fdeec0'
];

const CLOUD_ROWS = [
    '......ww..........',
    '....wwwwww...ww...',
    '..wwwwwwwwwwwwwww.',
    '.wwwwwwwwwwwwwwwww',
    'mmmmmmmmmmmmmmmmmm',
    '.ssssssssssssssss.'
];
const CLOUD_PINK = { w: '#ffe4e8', m: '#f9c6cf', s: '#eaa2b4' };
const CLOUD_GOLD = { w: '#fff6d2', m: '#fbe3a6', s: '#f2c98a' };

// --- Vegetação em imagens (img/vegetacao): árvores, pinheiros, arbustos e mato ---
// crop = área útil da imagem (sem a margem transparente); h = altura de desenho no jogo (px)
const VEG_DEFS = {
    'arvore-grande':        { crop: { x: 92,  y: 106, w: 1860, h: 1867 }, h: 230 },
    'arvore-grande-flores': { crop: { x: 92,  y: 106, w: 1860, h: 1867 }, h: 230 },
    'arvore-pequena':       { crop: { x: 379, y: 288, w: 1286, h: 1636 }, h: 150 },
    'arvore-seca-flores':   { crop: { x: 218, y: 218, w: 1573, h: 1720 }, h: 190 },
    'pinheiro-alto':        { crop: { x: 463, y: 106, w: 1125, h: 1867 }, h: 250 },
    'pinheiro-medio':       { crop: { x: 414, y: 190, w: 1223, h: 1762 }, h: 190 },
    'arbusto-longo':        { crop: { x: 92,  y: 302, w: 1860, h: 516  }, h: 40  },
    'arbusto-redondo':      { crop: { x: 379, y: 92,  w: 1286, h: 887  }, h: 56  },
    'arbusto-flores':       { crop: { x: 400, y: 78,  w: 1252, h: 902  }, h: 56  },
    'arbusto-pequeno':      { crop: { x: 252, y: 123, w: 520,  h: 345  }, h: 38  },
    'mato-alto':            { crop: { x: 82,  y: 106, w: 338,  h: 370  }, h: 22  },
    'flores-chao':          { crop: { x: 90,  y: 130, w: 322,  h: 346  }, h: 22  },
    // construções (img/construcoes)
    'templo-capela':        { dir: 'construcoes', crop: { x: 159, y: 129, w: 1727, h: 1752 }, h: 170 },
    'templo-caramanchao':   { dir: 'construcoes', crop: { x: 114, y: 174, w: 1822, h: 1752 }, h: 130 },
    'arco1':                { dir: 'construcoes', crop: { x: 156, y: 87, w: 708, h: 900 }, h: 190 },
    'arco2':                { dir: 'construcoes', crop: { x: 156, y: 87, w: 708, h: 900 }, h: 190 },
    'castelo-fechado':      { dir: 'construcoes', file: 'Castelo-1', crop: { x: 144, y: 74, w: 1757, h: 1942 }, h: 380 },
    'castelo-aberto':       { dir: 'construcoes', file: 'Castelo-2', crop: { x: 144, y: 74, w: 1757, h: 1942 }, h: 380 }
};
const TEMPLE_KEYS = ['templo-capela', 'templo-caramanchao'];
const ARCH_KEYS = ['arco1', 'arco2'];
const TREE_KEYS = ['arvore-grande', 'arvore-grande', 'arvore-grande-flores', 'pinheiro-alto', 'pinheiro-alto',
                   'pinheiro-medio', 'pinheiro-medio', 'arvore-pequena', 'arvore-pequena', 'arvore-seca-flores'];
const BUSH_KEYS = ['arbusto-redondo', 'arbusto-flores', 'arbusto-longo', 'arbusto-pequeno', 'arbusto-redondo', 'arbusto-flores'];
const VEG_IMGS = {};
Object.keys(VEG_DEFS).forEach(k => {
    const def = VEG_DEFS[k];
    const im = new Image();
    im.src = 'img/' + (def.dir || 'vegetacao') + '/' + (def.file || k) + '.png';
    VEG_IMGS[k] = im;
});
const VEG_CACHE = {};

// Retorna a imagem já reduzida para a altura h (ou null se ainda não carregou)
function vegImage(key, h) {
    const im = VEG_IMGS[key];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    const ck = key + '@' + h;
    if (!VEG_CACHE[ck]) {
        const crop = VEG_DEFS[key].crop;
        VEG_CACHE[ck] = scaledCrop(im, crop, Math.round(h * crop.w / crop.h), h);
    }
    return VEG_CACHE[ck];
}

let SCN = null;

function initScenery() {
    const r = rng(2026);
    SCN = { clouds: [], trees: [], arches: [], chapels: [], posts: [], bushes: [], balloons: [], petals: [] };

    // Nuvens: rosadas no alto (lentas) e douradas perto do horizonte
    for (let i = 0; i < 26; i++) {
        SCN.clouds.push({ x: i * 340 + r() * 200, y: 25 + r() * 110, u: 4 + Math.floor(r() * 4), f: 0.08, gold: false });
    }
    for (let i = 0; i < 26; i++) {
        SCN.clouds.push({ x: i * 330 + r() * 160, y: 250 + r() * 60, u: 6 + Math.floor(r() * 4), f: 0.2, gold: true });
    }

    // Camada média (0.5): árvores em flor, arcos de casamento e capelas
    // A ordem é fixa (e não sorteada) para arcos e templos sempre aparecerem no trecho jogável.
    const SLOT_KINDS = ['tree', 'tree', 'arch', 'tree', 'temple', 'tree', 'arch', 'tree'];
    let slot = 0;
    for (let x = 80; x < LEVEL_W * 0.5 + 1200; x += 170 + r() * 150) {
        const kind = SLOT_KINDS[slot++ % SLOT_KINDS.length];
        // ~15% das árvores deixam de aparecer (espaço vazio no cenário)
        if (kind === 'tree' && hash(slot * 7 + 3) % 100 < 15) continue;
        if (kind === 'tree') {
            const key = TREE_KEYS[Math.floor(r() * TREE_KEYS.length)];
            const hMul = [0.9, 1, 1.1][Math.floor(r() * 3)];
            SCN.trees.push({
                x, s: 0.8 + r() * 0.5, v: Math.floor(r() * 3), pine: r() < 0.45, // pine/s/v: desenho por código (reserva)
                key, h: Math.round(VEG_DEFS[key].h * hMul)
            });
        }
        else if (kind === 'arch') SCN.arches.push({ x, key: ARCH_KEYS[SCN.arches.length % ARCH_KEYS.length] });
        else SCN.chapels.push({ x, key: TEMPLE_KEYS[SCN.chapels.length % TEMPLE_KEYS.length] });
    }

    // Camada próxima (0.75): postes com bandeirolas, arbustos floridos e balões de coração
    for (let x = 40; x < LEVEL_W * 0.75 + 1200; x += 300 + r() * 120) {
        SCN.posts.push({ x, span: 300 });
    }
    // cada varal vai até o próximo poste
    for (let i = 0; i < SCN.posts.length - 1; i++) {
        SCN.posts[i].span = SCN.posts[i + 1].x - SCN.posts[i].x;
    }
    for (let x = 0; x < LEVEL_W * 0.75 + 1200; x += 90 + r() * 130) {
        const key = BUSH_KEYS[Math.floor(r() * BUSH_KEYS.length)];
        const hMul = [0.9, 1, 1.1][Math.floor(r() * 3)];
        SCN.bushes.push({
            x, s: 0.8 + r() * 0.6, flower: r() < 0.6 ? '#ff8fb1' : '#fff4f0', // reserva (desenho por código)
            key, h: Math.round(VEG_DEFS[key].h * hMul)
        });
    }
    const balloonColors = ['red', 'pink', 'gold', 'white'];
    for (let x = 200; x < LEVEL_W * 0.6 + 1200; x += 260 + r() * 200) {
        SCN.balloons.push({ x, y: 120 + r() * 160, c: balloonColors[Math.floor(r() * 4)], ph: r() * 6 });
    }

    // Pétalas soltas no ar (espaço de tela)
    for (let i = 0; i < 34; i++) {
        SCN.petals.push({
            x: r() * SCREEN_W, y: r() * SCREEN_H, vx: -0.4 - r() * 0.9, vy: 0.3 + r() * 0.7,
            ph: r() * 6, col: ['#ffc2d1', '#ff8fb1', '#ffffff'][Math.floor(r() * 3)]
        });
    }
}

function drawSkyAndSun(c, cameraX) {
    const bh = Math.ceil(SCREEN_H / SKY_BANDS.length);
    SKY_BANDS.forEach((col, i) => rect(c, 0, i * bh, SCREEN_W, bh + 1, col));
    // Sol baixo e suave
    const sx = 690 - cameraX * 0.02;
    drawGlow(c, sx, 300, 150, '#fff6c8', 0.7);
    rect(c, sx - 36, 264, 72, 72, '#fff3b8');
    rect(c, sx - 48, 276, 96, 48, '#fff3b8');
    rect(c, sx - 24, 252, 48, 96, '#fff3b8');
}

function drawClouds(c, cameraX, gold) {
    SCN.clouds.forEach(cl => {
        if (cl.gold !== gold) return;
        const x = cl.x - cameraX * cl.f;
        if (x < -220 || x > SCREEN_W + 40) return;
        const spr = makeSprite('cloud_' + (gold ? 'g' : 'p') + cl.u, CLOUD_ROWS, gold ? CLOUD_GOLD : CLOUD_PINK, cl.u, null);
        c.drawImage(spr, Math.round(x), Math.round(cl.y));
    });
}

function drawMountains(c, cameraX) {
    const colW = 8;
    const layers = [
        { f: 0.14, base: 430 + DROP, col: '#d7a3b5', cap: '#e8c0cc', amp: 90, k: 0.0042 },
        { f: 0.28, base: 450 + DROP, col: '#c9a1a8', cap: '#dcbcc0', amp: 70, k: 0.0061 }
    ];
    layers.forEach((L, li) => {
        const off = cameraX * L.f;
        for (let sx = 0; sx < SCREEN_W + colW; sx += colW) {
            const wx = sx + off;
            const hgt = L.amp * (0.55 + 0.45 * Math.sin(wx * L.k + li * 2))
                + 26 * Math.sin(wx * L.k * 3.1 + 1.3) + 20;
            const top = Math.round((L.base - hgt) / 4) * 4;
            rect(c, sx, top, colW, L.base - top + 20, L.col);
            rect(c, sx, top, colW, 6, L.cap);
        }
    });
}

function drawHills(c, cameraX, f, base, col, hi, amp, k, phase) {
    const colW = 8;
    const off = cameraX * f;
    for (let sx = 0; sx < SCREEN_W + colW; sx += colW) {
        const wx = sx + off;
        const hgt = amp * (0.6 + 0.4 * Math.sin(wx * k + phase)) + 14 * Math.sin(wx * k * 2.7 + phase * 2);
        const top = Math.round((base - hgt) / 4) * 4;
        rect(c, sx, top, colW, SCREEN_H - top, col);
        rect(c, sx, top, colW, 4, hi);
    }
}

// --- Elementos de casamento no cenário ---

function drawBlossomTree(c, x, base, s, v) {
    const tw = Math.round(14 * s), th = Math.round(70 * s);
    rect(c, x - tw / 2, base - th, tw, th, '#6b4226');
    rect(c, x - tw / 2, base - th, 4, th, '#8a5a34');
    const cw = Math.round(110 * s), ch = Math.round(70 * s);
    const col = ['#5fbf5a', '#4fae52', '#72c968'][v];
    rect(c, x - cw / 2, base - th - ch + 20, cw, ch - 20, col);
    rect(c, x - cw / 2 + 14, base - th - ch, cw - 28, ch, col);
    rect(c, x - cw / 2 + 28, base - th - ch - 14, cw - 56, 20, col);
    rect(c, x - cw / 2 + 14, base - th - ch + 4, cw - 40, 8, '#9ce48a');
    rect(c, x - cw / 2 + 6, base - th - 14, cw - 12, 10, '#3d8f45');
    // folhas caídas
    rect(c, x - 30, base - 4, 6, 4, '#78cc6a');
    rect(c, x + 22, base - 4, 6, 4, '#4fae52');
}

function drawPineTree(c, x, base, s, v) {
    const tw = Math.round(12 * s), th = Math.round(26 * s);
    rect(c, x - tw / 2, base - th, tw, th, '#6b4226');
    rect(c, x - tw / 2, base - th, 3, th, '#8a5a34');
    const dark = ['#2c7a46', '#2f7d4a', '#276f40'][v];
    const mid = ['#3d9a5a', '#3f9c5c', '#368f52'][v];
    const light = '#5cbb78';
    const tiers = 5;
    const tierH = Math.round(30 * s);
    for (let i = 0; i < tiers; i++) {
        const w = Math.round((30 + i * 22) * s);
        const ty = base - th - (tiers - i) * tierH * 0.72 - 6;
        // cada andar é um triângulo em degraus
        for (let row = 0; row < tierH; row += 4) {
            const rw = Math.round(w * (0.25 + 0.75 * row / tierH));
            rect(c, x - rw / 2, ty + row, rw, 4, row % 8 ? mid : dark);
            rect(c, x - rw / 2, ty + row, 4, 4, light);
        }
        rect(c, x - w / 2, ty + tierH - 4, w, 4, dark);
    }
}

function drawWeddingArch(c, x, base) {
    const w = 92, h = 118;
    rect(c, x - w / 2, base - h + 20, 12, h - 20, '#fff4f0');
    rect(c, x + w / 2 - 12, base - h + 20, 12, h - 20, '#fff4f0');
    rect(c, x - w / 2 + 8, base - h + 20, 4, h - 20, '#e8d5df');
    rect(c, x + w / 2 - 4, base - h + 20, 4, h - 20, '#e8d5df');
    rect(c, x - w / 2 + 6, base - h + 8, w - 12, 12, '#fff4f0');
    rect(c, x - w / 2 + 16, base - h, w - 32, 12, '#fff4f0');
    // flores e folhas
    for (let i = 0; i < 6; i++) {
        const fx = x - w / 2 + 8 + i * 15;
        const fy = base - h + 6 + (i === 0 || i === 5 ? 14 : (i === 1 || i === 4 ? 6 : 0));
        rect(c, fx - 4, fy, 8, 4, '#4caf50');
        rect(c, fx - 3, fy - 4, 6, 6, i % 2 ? '#ff8fb1' : '#ffd166');
    }
    for (let k = 0; k < 4; k++) {
        rect(c, x - w / 2 - 2, base - 30 - k * 22, 6, 6, '#ff8fb1');
        rect(c, x + w / 2 - 4, base - 40 - k * 22, 6, 6, '#ff8fb1');
    }
}

function drawChapel(c, x, base) {
    rect(c, x - 54, base - 62, 108, 62, '#f4e6e0');
    rect(c, x - 54, base - 62, 8, 62, '#d9c4c4');
    rect(c, x - 62, base - 70, 124, 10, '#c9788a');
    rect(c, x - 40, base - 84, 80, 14, '#c9788a');
    rect(c, x - 18, base - 138, 36, 68, '#f4e6e0');
    rect(c, x - 22, base - 150, 44, 14, '#c9788a');
    rect(c, x - 14, base - 168, 28, 20, '#c9788a');
    rect(c, x - 2, base - 190, 4, 24, '#ffd166');
    rect(c, x - 8, base - 182, 16, 4, '#ffd166');
    rect(c, x - 8, base - 120, 16, 24, '#6b3a5a');
    rect(c, x - 4, base - 124, 8, 8, '#6b3a5a');
    rect(c, x - 14, base - 40, 28, 40, '#5a2d4a');
    rect(c, x - 10, base - 44, 20, 8, '#5a2d4a');
    blit(c, heartSprite('pink', 2), x, base - 64);
    rect(c, x - 44, base - 48, 10, 16, '#8fd0ff');
    rect(c, x + 34, base - 48, 10, 16, '#8fd0ff');
}

function drawBuntingPost(c, x, base, span, frame) {
    rect(c, x - 3, base - 130, 6, 130, '#8a6a4a');
    rect(c, x - 5, base - 134, 10, 8, '#ffd166');
    // varal ligando este poste ao próximo
    const sag = 14 + span * 0.04;
    const ropeY = (t) => base - 124 + Math.sin(t * Math.PI) * sag;
    const steps = Math.ceil(span / 6);
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        rect(c, x + t * span, ropeY(t), 7, 2, '#6b4a3a');
    }
    // luzinhas amarelas piscando em ondas
    const bulbs = Math.max(4, Math.floor(span / 22));
    for (let i = 1; i < bulbs; i++) {
        const t = i / bulbs;
        const bx = Math.round(x + t * span - 3);
        const by = Math.round(ropeY(t) + 2);
        const on = Math.sin(frame * 0.09 + i * 1.3) > -0.3;
        rect(c, bx + 2, by, 2, 2, '#6b4a3a');
        if (on) {
            drawGlow(c, bx + 3, by + 6, 12, '#fff0a0', 0.5);
            rect(c, bx, by + 2, 6, 7, '#ffd84a');
            rect(c, bx + 1, by + 3, 2, 3, '#fffbe0');
        } else {
            rect(c, bx, by + 2, 6, 7, '#a88a2e');
        }
    }
}

function drawFlowerBush(c, x, base, s, flower) {
    const w = Math.round(70 * s), h = Math.round(34 * s);
    rect(c, x - w / 2, base - h + 8, w, h - 8, '#4aa05a');
    rect(c, x - w / 2 + 8, base - h, w - 16, h, '#4aa05a');
    rect(c, x - w / 2 + 8, base - h, w - 16, 5, '#6ac06a');
    for (let i = 0; i < 5; i++) {
        const fx = x - w / 2 + 10 + i * (w - 20) / 4;
        const fy = base - h + 8 + ((i * 7) % 12);
        rect(c, fx, fy, 6, 6, flower);
        rect(c, fx + 2, fy + 2, 2, 2, '#ffd166');
    }
}

function drawBalloon(c, x, y, name, frame, ph) {
    const bob = Math.sin(frame * 0.03 + ph) * 8;
    const by = y + bob;
    // Apagados, para ficarem claramente como parte do cenário
    c.save();
    c.globalAlpha = 0.38;
    rect(c, x, by + 30, 2, 70, 'rgba(90,60,70,0.55)');
    blit(c, heartSprite(name, 4), x + 1, by + 30);
    c.restore();
}

function drawScene(c, cameraX, frame) {
    if (!SCN) initScenery();
    drawSkyAndSun(c, cameraX);
    drawClouds(c, cameraX, false);
    drawMountains(c, cameraX);
    drawClouds(c, cameraX, true);
    drawHills(c, cameraX, 0.32, 462 + DROP, '#c8d49a', '#dde6b0', 70, 0.0052, 0.5);

    SCN.balloons.forEach(b => {
        const x = b.x - cameraX * 0.6;
        if (x < -40 || x > SCREEN_W + 40) return;
        drawBalloon(c, x, b.y, b.c, frame, b.ph);
    });

    // Camada média (0.5)
    drawHills(c, cameraX, 0.5, 470 + DROP, '#a6c27e', '#bdd896', 48, 0.0081, 1.7);
    const f5 = 0.5;
    SCN.trees.forEach(t => {
        const x = t.x - cameraX * f5;
        if (x < -90 || x > SCREEN_W + 90) return;
        const img = vegImage(t.key, t.h);
        if (img) {
            // metade das árvores fica apagada (80%), como se estivesse mais ao fundo
            const far = hash(Math.round(t.x)) % 2 === 0;
            if (far) { c.save(); c.globalAlpha = 0.8; }
            blit(c, img, x, 472 + DROP, false);
            if (far) c.restore();
        }
        else if (t.pine) drawPineTree(c, x, 468 + DROP, t.s, t.v);
        else drawBlossomTree(c, x, 468 + DROP, t.s, t.v);
    });
    SCN.arches.forEach(a => {
        const x = a.x - cameraX * f5;
        if (x < -100 || x > SCREEN_W + 100) return;
        const img = a.key ? vegImage(a.key, VEG_DEFS[a.key].h) : null;
        if (img) blit(c, img, x, 474 + DROP, false);
        else drawWeddingArch(c, x, 468 + DROP);
    });
    SCN.chapels.forEach(a => {
        const x = a.x - cameraX * f5;
        if (x < -170 || x > SCREEN_W + 170) return;
        const img = a.key ? vegImage(a.key, VEG_DEFS[a.key].h) : null;
        if (img) {
            // um pouco apagado, para parecer parte do fundo distante
            c.save();
            c.globalAlpha = 0.8;
            blit(c, img, x, 474 + DROP, false);
            c.restore();
        } else drawChapel(c, x, 468 + DROP);
    });

    // Camada próxima (0.75)
    const f7 = 0.75;
    SCN.posts.forEach(p => {
        const x = p.x - cameraX * f7;
        if (x + p.span < -20 || x > SCREEN_W + 20) return;
        drawBuntingPost(c, x, 466 + DROP, p.span, frame);
    });
    SCN.bushes.forEach(b => {
        const x = b.x - cameraX * f7;
        if (x < -60 || x > SCREEN_W + 60) return;
        const img = vegImage(b.key, b.h);
        if (img) blit(c, img, x, 470 + DROP, false);
        else drawFlowerBush(c, x, 466 + DROP, b.s, b.flower);
    });

    // Buracos: sem fundo próprio. O vazio mostra o cenário distante, e a água
    // no fundo é desenhada por drawPitWater (junto do chão).
}

// ==========================================
// PRÉ-CARREGAMENTO (tela de capa)
// ==========================================

function allGameImages() {
    return [CLOUD_IMG, BUQUE_IMG, ...ANEL_IMGS, ...CHEFE_IMGS, ...TIA_IMGS, ...BOLETO_IMGS,
            ...NOIVO_IMGS, ...JOG_IMGS, ...NOIVA2_IMGS, ...NOIVO2_IMGS, ...Object.values(VEG_IMGS)];
}

function waitImage(im) {
    return new Promise(res => {
        if (im.complete) return res();
        im.addEventListener('load', res, { once: true });
        im.addEventListener('error', res, { once: true }); // se falhar, o jogo usa o desenho por código
    });
}

// Espera as imagens chegarem e já prepara (reduz e guarda em cache) tudo que o jogo vai
// desenhar, para o primeiro quadro não travar. onProgress recebe um valor de 0 a 1.
async function preloadAssets(onProgress) {
    const imgs = allGameImages();
    const tasks = [];
    for (let i = 0; i < 3; i++) tasks.push(() => { chefeFrame(i); tiaFrame(i); boletoFrame(i); });
    for (let i = 0; i < NOIVO_IMGS.length; i++) tasks.push(() => noivoFrame(i));
    for (let i = 0; i < JOG_IMGS.length; i++) tasks.push(() => jogadoraFrame(i));
    for (let i = 0; i < NOIVA2_IMGS.length; i++) tasks.push(() => noiva2Frame(i));
    for (let i = 0; i < NOIVO2_IMGS.length; i++) tasks.push(() => noivo2Frame(i));
    tasks.push(() => { for (let i = 0; i < 4; i++) anelFrame(i); buqueCanvas(); });
    tasks.push(() => { if (CLOUD_IMG.complete && CLOUD_IMG.naturalWidth) getCloudCanvas(150); });
    if (SCN) {
        const seen = {};
        const add = (key, h) => {
            const id = key + '@' + h;
            if (!seen[id]) { seen[id] = 1; tasks.push(() => vegImage(key, h)); }
        };
        SCN.trees.forEach(t => add(t.key, t.h));
        SCN.bushes.forEach(b => add(b.key, b.h));
        SCN.arches.forEach(a => add(a.key, VEG_DEFS[a.key].h));
        SCN.chapels.forEach(a => add(a.key, VEG_DEFS[a.key].h));
    }
    tasks.push(() => { vegImage('mato-alto', 22); vegImage('flores-chao', 22); });
    tasks.push(() => { vegImage('castelo-fechado', CASTLE_DRAW_H); vegImage('castelo-aberto', CASTLE_DRAW_H); });

    const total = imgs.length + tasks.length;
    let done = 0;
    const step = () => { done++; if (onProgress) onProgress(done / total); };
    await Promise.all(imgs.map(im => waitImage(im).then(step)));
    for (const t of tasks) {
        try { t(); } catch (e) { /* uma imagem com problema não impede o jogo de abrir */ }
        step();
        await new Promise(r => setTimeout(r, 0)); // deixa a barra de progresso se mexer
    }
}

function drawAmbient(c, frame) {
    if (!SCN) return;
    SCN.petals.forEach(p => {
        p.x += p.vx + Math.sin(frame * 0.03 + p.ph) * 0.4;
        p.y += p.vy;
        if (p.y > SCREEN_H + 10) { p.y = -10; p.x = Math.random() * SCREEN_W; }
        if (p.x < -10) p.x = SCREEN_W + 10;
        const wob = Math.sin(frame * 0.08 + p.ph) > 0;
        rect(c, p.x, p.y, wob ? 6 : 4, wob ? 4 : 6, p.col);
    });
}

// ==========================================
// CHÃO, PLATAFORMAS E TORRE
// ==========================================

function drawGround(c, p, camX) {
    const T = 24;
    const x0 = Math.max(p.x, camX - T);
    const x1 = Math.min(p.x + p.w, camX + SCREEN_W + T);
    for (let x = Math.floor(x0 / T) * T; x < x1; x += T) {
        const tx = Math.max(x, p.x);
        const tw = Math.min(x + T, p.x + p.w) - tx;
        if (tw <= 0) continue;
        const h = hash(Math.floor(x / T));
        // grama
        rect(c, tx, p.y, tw, 8, '#5fbf5a');
        rect(c, tx, p.y, tw, 3, '#8be06e');
        // faixa de pedras
        rect(c, tx, p.y + 8, tw, 13, '#8c8179');
        rect(c, tx, p.y + 8, tw, 3, '#aaa097');
        rect(c, tx, p.y + 19, tw, 2, '#5b514b');
        const seam = x + ((h & 1) ? 8 : 16);
        if (seam >= tx && seam < tx + tw) rect(c, seam, p.y + 11, 2, 8, '#5b514b');
        // terra
        rect(c, tx, p.y + 21, tw, p.h - 21, '#5b3a2a');
        rect(c, x + (h % 16), p.y + 30 + ((h >> 4) % 30), 5, 3, '#46291d');
        rect(c, x + ((h >> 8) % 16), p.y + 44 + ((h >> 12) % 24), 4, 3, '#7a5238');
        // mato e flores
        if (h % 4 === 0 && x >= p.x && x + T <= p.x + p.w) {
            const grass = vegImage('mato-alto', 22);
            if (grass) {
                c.drawImage(grass, Math.round(x + 12 - grass.width / 2), p.y + 2 - grass.height);
            } else {
                rect(c, x + 6, p.y - 5, 2, 5, '#4aa84a');
                rect(c, x + 10, p.y - 8, 2, 8, '#6ac86a');
                rect(c, x + 14, p.y - 4, 2, 4, '#4aa84a');
            }
        }
        if (h % 7 === 0 && x >= p.x && x + T <= p.x + p.w) {
            const fl = vegImage('flores-chao', 22);
            if (fl) {
                c.drawImage(fl, Math.round(x + 12 - fl.width / 2), p.y + 2 - fl.height);
            } else {
                rect(c, x + 12, p.y - 9, 2, 9, '#3d9a45');
                rect(c, x + 9, p.y - 14, 8, 6, '#ff8fb1');
                rect(c, x + 11, p.y - 12, 4, 2, '#ffd166');
            }
        }
    }
    // contorno escuro do penhasco e grama avançando um pouco sobre a borda
    const ex = p.x + p.w;
    if (p.x > camX - 40 && p.x < camX + SCREEN_W) {
        // degrau: contorno só na parede exposta (do topo até o chão mais baixo ao lado)
        if (p.touchL && p.stepL > 7) rect(c, p.x, p.y + 7, 2, p.stepL - 7, '#4a2c18');
        if (!p.touchL) { // contorno e grama avançando sobre a borda (só onde há buraco)
            rect(c, p.x, p.y + 7, 2, p.h, '#4a2c18');
            rect(c, p.x - 3, p.y, 3, 8, '#5fbf5a');
            rect(c, p.x - 3, p.y + 8, 3, 2, '#4a2c18');
            rect(c, p.x - 3, p.y, 3, 3, '#8be06e');
        }
    }
    if (ex > camX && ex < camX + SCREEN_W + 40) {
        if (p.touchR && p.stepR > 7) rect(c, ex - 2, p.y + 7, 2, p.stepR - 7, '#4a2c18');
        if (!p.touchR) {
            rect(c, ex - 2, p.y + 7, 2, p.h, '#4a2c18');
            rect(c, ex, p.y, 3, 8, '#5fbf5a');
            rect(c, ex, p.y + 8, 3, 2, '#4a2c18');
            rect(c, ex, p.y, 3, 3, '#8be06e');
        }
    }
}

// Água no fundo dos buracos, com a superfície ondulando. Fica sobre os ossos
// (que aparecem de leve debaixo d'água) e atrás das paredes do penhasco.
const WATER_Y = GROUND_LINE + 30;
function drawPitWater(c, platforms, camX, frame) {
    const ground = platforms.filter(p => p.type === 'ground').sort((a, b) => a.x - b.x);
    for (let i = 0; i < ground.length - 1; i++) {
        const gx0 = ground[i].x + ground[i].w;
        const gx1 = ground[i + 1].x;
        if (gx1 <= gx0 || gx1 < camX - 40 || gx0 > camX + SCREEN_W + 40) continue;
        const gw = gx1 - gx0;
        const h = SCREEN_H - WATER_Y;
        c.save();
        c.globalAlpha = 0.8;
        rect(c, gx0, WATER_Y, gw, h, '#5aa6e6');
        rect(c, gx0, WATER_Y + 10, gw, h - 10, '#4a92d6');
        rect(c, gx0, WATER_Y + 24, gw, h - 24, '#3b7fc4');
        c.restore();
        // superfície clara e ondulada
        for (let x = 0; x < gw; x += 12) {
            const w = Math.min(12, gw - x);
            const dy = Math.round(Math.sin(frame * 0.07 + (gx0 + x) * 0.06));
            rect(c, gx0 + x, WATER_Y - 2 + dy, w, 3, '#cfe9ff');
            rect(c, gx0 + x, WATER_Y + 1 + dy, w, 2, '#9bcbf5');
        }
        // reflexos
        for (let k = 0; k < Math.max(2, gw / 60); k++) {
            const hh = hash(gx0 + k * 53);
            const rx = gx0 + 10 + (hh % Math.max(1, gw - 30));
            const ry = WATER_Y + 9 + ((hh >> 5) % 18) + Math.round(Math.sin(frame * 0.05 + k) * 1);
            rect(c, rx, ry, 10 + (hh % 8), 2, 'rgba(255,255,255,0.35)');
        }
    }
}

const SKULL_ROWS = [
    '..wwwww..',
    '.wwwwwww.',
    'wwwwwwwww',
    'wweewweew',
    'wweewweew',
    'wwwwewwww',
    '.wwwwwww.',
    '..wswsw..',
    '..wwwww..'
];
const SKULL_PAL = { w: '#f4efdc', s: '#b9ae8c', e: '#1a0f1f' };
const BONE_ROWS = [
    'ww......ww',
    '.wwwwwwww.',
    '.wwwwwwww.',
    'ww......ww'
];
const BONE_PAL = { w: '#f4efdc' };

// Caveiras e ossos no fundo dos buracos, avisando que ali o amor acaba
function drawPitBones(c, platforms, camX) {
    const ground = platforms.filter(p => p.type === 'ground').sort((a, b) => a.x - b.x);
    const skull = makeSprite('skull', SKULL_ROWS, SKULL_PAL, 2, OUTLINE);
    const bone = makeSprite('bone', BONE_ROWS, BONE_PAL, 2, OUTLINE);
    for (let i = 0; i < ground.length - 1; i++) {
        const gx0 = ground[i].x + ground[i].w;
        const gx1 = ground[i + 1].x;
        if (gx1 <= gx0 || gx1 < camX - 40 || gx0 > camX + SCREEN_W + 40) continue;
        const gw = gx1 - gx0;
        const count = Math.max(3, Math.floor(gw / 22));
        for (let k = 0; k < count; k++) {
            const h = hash(gx0 * 7 + k * 131);
            const x = gx0 + 14 + (h % Math.max(1, gw - 28));
            const y = SCREEN_H - 2 - ((h >> 6) % 14);
            if (k % 4 === 0) {
                blit(c, skull, x, y, (h & 1) === 1);
            } else {
                c.save();
                c.translate(Math.round(x), Math.round(y - 6));
                c.rotate((((h >> 3) % 100) / 100 - 0.5) * 1.6);
                c.drawImage(bone, -bone.width / 2, -bone.height / 2);
                c.restore();
            }
        }
    }
}

function drawBrickPlatform(c, p) {
    const { x, y, w, h } = p;
    rect(c, x - 2, y - 2, w + 4, h + 4, '#3a1a2c');
    rect(c, x, y, w, h, '#e8838f');
    // tijolos
    for (let row = 0; row < 2; row++) {
        const by = y + 8 + row * 10;
        rect(c, x, by + 8, w, 2, '#b85468');
        const off = row ? 14 : 0;
        for (let bx = x + off; bx < x + w; bx += 28) rect(c, bx, by, 2, 10, '#b85468');
        rect(c, x, by, w, 2, '#f3a4ad');
    }
    // cobertura de glacê de bolo
    rect(c, x, y, w, 7, '#fff6f0');
    for (let dx = 0; dx < w; dx += 14) {
        rect(c, x + dx + 2, y + 7, 9, 3 + ((dx / 14) % 2) * 2, '#fff6f0');
    }
    rect(c, x, y, w, 2, '#ffffff');
    rect(c, x, y + h - 3, w, 3, '#a8445a');
    // corações dourados
    for (let hx = x + 40; hx < x + w - 14; hx += 80) {
        blit(c, heartSprite('gold', 1), hx, y + 24);
    }
}

// Nuvem em imagem (img/nuvem.png). Reduzida em etapas para não ficar serrilhada.
const CLOUD_IMG = new Image();
CLOUD_IMG.src = 'img/nuvem.png';
const CLOUD_CROP = { x: 60, y: 64, w: 2052, h: 596 }; // área útil da imagem (sem margem transparente)
const CLOUD_CACHE = {};

function getCloudCanvas(targetW) {
    if (CLOUD_CACHE[targetW]) return CLOUD_CACHE[targetW];
    const targetH = Math.round(targetW * CLOUD_CROP.h / CLOUD_CROP.w);
    let cur = document.createElement('canvas');
    cur.width = CLOUD_CROP.w;
    cur.height = CLOUD_CROP.h;
    let g = cur.getContext('2d');
    g.drawImage(CLOUD_IMG, CLOUD_CROP.x, CLOUD_CROP.y, CLOUD_CROP.w, CLOUD_CROP.h, 0, 0, CLOUD_CROP.w, CLOUD_CROP.h);
    while (cur.width / 2 > targetW) {
        const next = document.createElement('canvas');
        next.width = Math.round(cur.width / 2);
        next.height = Math.round(cur.height / 2);
        g = next.getContext('2d');
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(cur, 0, 0, next.width, next.height);
        cur = next;
    }
    const out = document.createElement('canvas');
    out.width = targetW;
    out.height = targetH;
    g = out.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(cur, 0, 0, targetW, targetH);
    CLOUD_CACHE[targetW] = out;
    return out;
}

function drawCloudPlatform(c, p, frame) {
    const { x, y, w } = p;
    if (CLOUD_IMG.complete && CLOUD_IMG.naturalWidth > 0) {
        const cv = getCloudCanvas(w + 30);
        // O topo da imagem tem "ondas"; subimos a nuvem para o corpo dela
        // ficar na altura dos pés do personagem, que passa a pisar nela.
        c.drawImage(cv, Math.round(x - 15), Math.round(y - 20));
        const tw = Math.floor(frame / 12 + x) % 5;
        if (tw === 0) drawStar(c, x + 20 + (hash(x) % (w - 40)), y - 18, 3, '#fff3b8');
        return;
    }
    rect(c, x + 6, y + 8, w - 12, 18, '#ffffff');
    rect(c, x, y + 12, w, 10, '#ffffff');
    for (let bx = x + 8; bx < x + w - 26; bx += 34) {
        const bh = 8 + ((hash(bx) % 3) * 3);
        rect(c, bx, y + 8 - bh, 30, bh + 4, '#ffffff');
        rect(c, bx + 4, y + 8 - bh, 14, 3, '#ffffff');
    }
    rect(c, x + 6, y + 20, w - 12, 8, '#fff4f8');
    rect(c, x + 12, y + 26, w - 24, 4, '#f6e2ea');
    rect(c, x + 6, y + 8, w - 12, 2, '#fffaf0');
    // brilhos
    const tw = Math.floor(frame / 12 + x) % 5;
    if (tw === 0) drawStar(c, x + 20 + (hash(x) % (w - 40)), y - 2, 3, '#fff3b8');
}

function drawPlatform(c, p, camX, frame) {
    if (p.type === 'ground') drawGround(c, p, camX);
    else if (p.type === 'cloud') drawCloudPlatform(c, p, frame);
    else drawBrickPlatform(c, p);
}

// Castelo do fim da fase (img/construcoes/Castelo-1 = porta fechada, Castelo-2 = porta aberta).
// cx = centro da porta. Se as imagens não carregarem, usa a torre desenhada por código.
const CASTLE_DRAW_H = 380;
function drawCastle(c, cx, base, frame, open) {
    const img = vegImage(open ? 'castelo-aberto' : 'castelo-fechado', CASTLE_DRAW_H)
        || vegImage('castelo-fechado', CASTLE_DRAW_H);
    if (!img) { drawTower(c, cx - 75, base, frame); return; }
    blit(c, img, cx, base + 2, false);
    if (open) {
        drawGlow(c, cx, base - 40, 80, '#ffe08a', 0.5 + Math.sin(frame * 0.1) * 0.15);
    }
    // fumaça de corações subindo da torre central
    const topY = base - img.height + 24;
    for (let k = 0; k < 6; k++) {
        const age = (frame * 0.7 + k * 32) % 192;
        const px = cx + Math.sin(age * 0.045 + k) * 22 + age * 0.3;
        const py = topY - age * 0.95;
        c.save();
        c.globalAlpha = Math.max(0, 1 - age / 192);
        blit(c, heartSprite('pink', 2), px, py + 8);
        c.restore();
    }
}

function drawTower(c, tx, base, frame) {
    const bw = 150, bh = 150;
    // corpo da torre
    rect(c, tx - 3, base - bh - 3, bw + 6, bh + 3, '#2a2420');
    rect(c, tx, base - bh, bw, bh, '#8b8179');
    rect(c, tx, base - bh, 14, bh, '#a29890');
    rect(c, tx + bw - 22, base - bh, 22, bh, '#6a615a');
    for (let row = 0; row < 10; row++) {
        const y = base - bh + row * 15;
        rect(c, tx, y + 13, bw, 2, '#5d544e');
        for (let bx = (row % 2) * 18; bx < bw; bx += 36) rect(c, tx + bx, y, 2, 14, '#5d544e');
    }
    // ameias
    rect(c, tx - 10, base - bh - 24, bw + 20, 24, '#a29890');
    rect(c, tx - 12, base - bh - 26, bw + 24, 4, '#c0b6ad');
    for (let m = 0; m < 6; m++) rect(c, tx - 6 + m * 28, base - bh - 40, 20, 16, '#a29890');
    rect(c, tx - 10, base - bh - 4, bw + 20, 4, '#5d544e');
    // porta em arco
    rect(c, tx + 48, base - 84, 54, 84, '#2a1420');
    rect(c, tx + 54, base - 94, 42, 14, '#2a1420');
    rect(c, tx + 52, base - 82, 46, 82, '#5a2d4a');
    rect(c, tx + 58, base - 90, 34, 10, '#5a2d4a');
    for (let k = 0; k < 4; k++) rect(c, tx + 60 + k * 9, base - 88 + (k === 0 || k === 3 ? 6 : 0), 2, 84, '#3d1e34');
    blit(c, heartSprite('pink', 2), tx + 75, base - 38);
    // gema dourada
    rect(c, tx + 71, base - 112, 8, 8, '#ffd166');
    if (Math.floor(frame / 10) % 4 === 0) drawStar(c, tx + 75, base - 108, 6, '#fff3b8');
    // hera
    for (let i = 0; i < 12; i++) {
        const vy = base - 20 - i * 11;
        const vx = tx + bw - 22 + Math.sin(i * 0.9) * 6;
        rect(c, vx, vy, 4, 12, '#3d9a45');
        rect(c, vx + (i % 2 ? 4 : -6), vy + 2, 6, 4, '#5ccf6a');
    }
    // arbusto e flores na base
    rect(c, tx - 26, base - 28, 40, 28, '#3d9a45');
    rect(c, tx - 18, base - 38, 26, 12, '#4aa84a');
    rect(c, tx - 14, base - 30, 6, 6, '#ff8fb1');
    rect(c, tx - 2, base - 22, 6, 6, '#ffd166');
    // fumaça de corações
    for (let k = 0; k < 6; k++) {
        const age = (frame * 0.7 + k * 32) % 192;
        const px = tx + 75 + Math.sin(age * 0.045 + k) * 22 + age * 0.35;
        const py = base - bh - 50 - age * 0.95;
        const a = Math.max(0, 1 - age / 192);
        c.save();
        c.globalAlpha = a;
        blit(c, heartSprite('pink', 2), px, py + 8);
        c.restore();
    }
}

// ==========================================
// ALIANÇAS E ITENS
// ==========================================

// --- Aliança (img/anel: 4 quadros girando) e buquê (img/buque.png) em imagens ---
const ANEL_IMGS = [1, 2, 3, 4].map(n => {
    const im = new Image();
    im.src = 'img/anel/anel-frame-' + n + '.png';
    return im;
});
const ANEL_CROP = { x: 200, y: 130, w: 624, h: 765 };   // imagens de 1024 px, anel centralizado
const ANEL_DRAW_H = 30;
const ANEL_CACHE = {};

function anelFrame(i) {
    const im = ANEL_IMGS[i];
    if (!im.complete || im.naturalWidth === 0) return null;
    if (!ANEL_CACHE[i]) {
        const th = ANEL_DRAW_H;
        ANEL_CACHE[i] = scaledCrop(im, ANEL_CROP, Math.round(th * ANEL_CROP.w / ANEL_CROP.h), th);
    }
    return ANEL_CACHE[i];
}

const BUQUE_IMG = new Image();
BUQUE_IMG.src = 'img/buque.png';
const BUQUE_CROP = { x: 180, y: 115, w: 664, h: 815 };  // imagem de 1024 px, buquê centralizado
const BUQUE_DRAW_H = 48;
let BUQUE_CANVAS = null;

function buqueCanvas() {
    if (!BUQUE_IMG.complete || BUQUE_IMG.naturalWidth === 0) return null;
    if (!BUQUE_CANVAS) {
        const th = BUQUE_DRAW_H;
        BUQUE_CANVAS = scaledCrop(BUQUE_IMG, BUQUE_CROP, Math.round(th * BUQUE_CROP.w / BUQUE_CROP.h), th);
    }
    return BUQUE_CANVAS;
}

function drawRing(c, ring, frame) {
    const bob = Math.sin(frame * 0.08 + ring.bobOffset) * 4;
    drawGlow(c, ring.x, ring.y + bob, 26, '#fff1a8', 0.45);
    // gira nos 4 quadros: de frente, 45°, de lado, 45° do outro lado
    const img = anelFrame(Math.floor(frame / 9 + ring.bobOffset * 3) % 4);
    if (img) {
        blit(c, img, ring.x, ring.y + bob + img.height / 2, false);
    } else {
        const spin = Math.max(0.18, Math.abs(Math.cos(frame * 0.07 + ring.bobOffset)));
        blit(c, makeSprite('ring', RING_ROWS, RING_PAL, 2, OUTLINE), ring.x, ring.y + bob + 12, false, spin, 1);
    }
    if (Math.floor(frame / 9 + ring.bobOffset * 3) % 6 === 0) drawStar(c, ring.x + 9, ring.y + bob - 9, 3, '#fff8d0');
}

function drawItem(c, item, frame) {
    const bob = Math.sin(frame * 0.07 + item.x * 0.01) * 5;
    if (item.type === 'bouquet') {
        drawGlow(c, item.x, item.y + bob, 40, '#ffb3d1', 0.6);
        const bq = buqueCanvas();
        if (bq) blit(c, bq, item.x, item.y + bob + bq.height / 2, false);
        else blit(c, makeSprite('bouquet', BOUQUET_ROWS, BOUQUET_PAL, 3, OUTLINE), item.x, item.y + bob + 20);
        if (Math.floor(frame / 8) % 5 === 0) drawStar(c, item.x + 16, item.y + bob - 16, 4, '#fff3b8');
    } else {
        const pulse = 1 + Math.sin(frame * 0.14) * 0.12;
        drawGlow(c, item.x, item.y + bob, 38, '#ff6f91', 0.6);
        blit(c, heartSprite('red', 3), item.x, item.y + bob + 13, false, pulse, pulse);
        if (Math.floor(frame / 9) % 4 === 0) drawStar(c, item.x - 14, item.y + bob - 12, 3, '#ffffff');
    }
}

// ==========================================
// PERSONAGENS (PIXEL ART COM ANIMAÇÃO E EXPRESSÕES)
// ==========================================

const PAL_PLAYER = {
    hair: '#e8591c', hairL: '#ff8a3d', hairD: '#a8380f', skin: '#f4c7a1', skinD: '#d9a07a',
    top: '#2f7fc4', topL: '#4ea0e6', topD: '#1d5a94', brace: '#4a3a46', pants: '#3d2e2e',
    boots: '#231616', belt: '#8a5a2b', buckle: '#ffd166', trim: '#ffd166'
};
const PAL_PARTNER_F = {
    hair: '#6b3a22', hairL: '#8f5532', hairD: '#45230f', skin: '#f7d0b0', skinD: '#e0a984',
    top: '#fff8f4', topL: '#ffffff', topD: '#e6d2e0', brace: '#fff8f4', pants: '#fff8f4',
    boots: '#f2c4d6', belt: '#ff8fb1', buckle: '#ffd166', trim: '#ff8fb1'
};
const PAL_PARTNER_M = {
    hair: '#3a2418', hairL: '#5a3a28', hairD: '#22140c', skin: '#f1c39c', skinD: '#d29c76',
    top: '#f3f1ff', topL: '#ffffff', topD: '#cfcaea', brace: '#f3f1ff', pants: '#3a3550',
    boots: '#1d1a2a', belt: '#ff4d7d', buckle: '#ffd166', trim: '#ff4d7d'
};

const EYE = '#2a1520';
const MOUTH = '#8a2a3a';

/**
 * Desenha um personagem.
 * o: { x, y, w, h, facing, pose, cycle, t, expr, gender, pal, wedding, cast, alpha, ringBox, bouquet }
 * pose: idle | run | jump | kneel | happy
 * expr: normal | happy | hurt | blush | wink | surprised | joy
 */
function drawCharacter(c, o) {
    const P = 3;
    const pal = o.pal;
    const female = o.gender === 'female';
    const pose = o.pose || 'idle';
    const t = o.t || 0;
    const run = pose === 'run';
    const s = run ? Math.sin(o.cycle) : 0;
    const expr = o.expr || 'normal';

    let dy = 0;
    if (pose === 'idle' || pose === 'happy') dy = (Math.floor(t / 26) % 2) ? 1 : 0;
    else if (run) dy = Math.abs(s) > 0.5 ? 1 : 0;
    else if (pose === 'kneel') dy = 3;

    const parts = [];
    const add = (x, y, w, h, col, detail) => parts.push([x, y, w, h, col, detail]);

    // Véu/capa de trás (casamento)
    if (o.wedding && female) {
        add(-8 - (run ? 1 : 0), 2 + dy, 3, 12, 'rgba(255,255,255,0.8)', true);
    }

    // Braço de trás
    const armBack = () => {
        if (pose === 'jump' || pose === 'happy') {
            add(-5, 9 + dy, 2, 2, pal.top); add(-6, 7 + dy, 2, 2, pal.brace); add(-6, 5 + dy, 2, 2, pal.skin);
        } else if (pose === 'kneel') {
            add(-5, 10 + dy, 2, 2, pal.top); add(-5, 12 + dy, 2, 2, pal.brace); add(-5, 14 + dy, 2, 1, pal.skin);
        } else {
            const f = Math.round(-s * 1.6);
            add(-5, 9 + dy, 2, 2, pal.top);
            add(-5 + f, 11 + dy, 2, 2, pal.brace);
            add(-5 + Math.round(-s * 2.4), 13 + dy - (s < -0.5 ? 1 : 0), 2, 1, pal.skin);
        }
    };
    armBack();

    // Perna de trás
    const legs = (front) => {
        if (pose === 'kneel') {
            if (front) {
                add(1, 15, 5, 2, pal.pants); add(5, 15, 2, 3, pal.pants); add(5, 17, 4, 1, pal.boots);
            } else {
                add(-6, 16, 6, 2, pal.pants); add(-8, 16, 2, 2, pal.boots);
            }
            return;
        }
        let lx = front ? 1 : -3;
        let lift = 0;
        if (pose === 'jump') {
            lx = front ? 2 : -4;
            lift = front ? 1 : 0;
        } else if (run) {
            const ph = front ? s : -s;
            lx += Math.round(ph * 3);
            lift = ph > 0.4 ? 1 : 0;
        }
        if (o.wedding && female) {
            add(lx, 16 - lift, 3, 2, pal.boots);
            return;
        }
        add(lx, 15, 2, 2 - lift, pal.pants);
        add(lx - (front ? 0 : 1), 17 - lift, 3, 1, pal.boots);
    };
    legs(false);

    // Cabelo longo de trás
    const hairLen = female ? 9 : 3;
    add(-5 - (run ? 1 : 0), 3 + dy, 2, hairLen, pal.hair);
    if (female) add(-5 - (run ? 1 : 0), 3 + dy, 1, hairLen, pal.hairD, true);

    // Tronco
    if (female) {
        add(-4, 10 + dy, 8, 3, pal.top);
        add(-4, 10 + dy, 8, 1, pal.topL, true);
        add(2, 11 + dy, 2, 2, pal.topD, true);
        add(-4, 13 + dy, 8, 1, pal.trim);
        const skirtBottom = o.wedding ? 18 : 16;
        add(-5, 14 + dy, 10, 2, pal.top);
        add(-6, 16 + Math.min(dy, 1) - (o.wedding ? 0 : 0), 12, skirtBottom - 16 || 1, pal.top);
        add(-6, skirtBottom - 1 + Math.min(dy, 1), 12, 1, pal.topD, true);
        add(-6 + (run ? Math.round(s) : 0), skirtBottom + Math.min(dy, 1) - 1, 2, 1, pal.trim, true);
        add(-1, 14 + dy, 1, 4, pal.topD, true);
        add(3, 15 + dy, 1, 3, pal.topD, true);
    } else {
        add(-4, 10 + dy, 8, 5, pal.top);
        add(-4, 10 + dy, 8, 1, pal.topL, true);
        add(2, 11 + dy, 2, 4, pal.topD, true);
        add(0, 10 + dy, 1, 3, pal.topD, true);
        add(-4, 13 + dy, 8, 1, pal.belt);
        add(0, 13 + dy, 2, 1, pal.buckle, true);
        add(-5, 14 + dy, 10, 1, pal.top);
        if (o.groom) {
            add(-1, 10 + dy, 3, 1, pal.trim, true);
            add(1, 11 + dy, 1, 1, '#ff4d7d', true);
            add(-4, 10 + dy, 1, 4, pal.topD, true);
        }
    }

    // Perna da frente
    legs(true);

    // Cabeça
    add(-4, 3 + dy, 8, 6, pal.skin);
    add(-3, 9 + dy, 6, 1, pal.skinD);
    add(-4, 8 + dy, 1, 1, pal.skinD, true);

    // Cabelo (franja, topo e mecha)
    add(-5, 1 + dy, 10, 3, pal.hair);
    add(-4, 0 + dy, 6, 1, pal.hair);
    add(-2, 0 + dy, 3, 1, pal.hairL, true);
    add(-4, 3 + dy, 8, 1, pal.hair);
    add(-4, 4 + dy, 5, 1, pal.hair);
    add(-3, 1 + dy, 4, 1, pal.hairL, true);
    add(-5, 5 + dy, 1, 3, pal.hair);
    add(-4, 5 + dy, 1, 3, pal.hair);
    if (female) add(3, 4 + dy, 1, 5, pal.hair); // mecha da frente
    if (o.wedding && female) {
        add(-5, 0 + dy, 10, 2, '#ffffff');
        add(-2, -1 + dy, 4, 1, '#ffd166');
        add(-5, 0 + dy, 2, 1, '#ff8fb1', true);
    }

    // Olhos
    const blink = (t % 210) < 6;
    const dark = EYE;
    if (expr === 'happy' || expr === 'joy' || (expr === 'wink')) {
        // olho esquerdo (de trás) em arco feliz
        add(-2, 7 + dy, 1, 1, dark, true); add(-1, 6 + dy, 1, 1, dark, true); add(0, 7 + dy, 1, 1, dark, true);
        if (expr === 'wink') {
            add(1, 6 + dy, 2, 2, '#ffffff', true); add(2, 6 + dy, 1, 2, dark, true);
        } else {
            add(1, 7 + dy, 1, 1, dark, true); add(2, 6 + dy, 1, 1, dark, true); add(3, 7 + dy, 1, 1, dark, true);
        }
        if (expr === 'joy') { add(-2, 8 + dy, 1, 1, '#9ae0ff', true); add(3, 8 + dy, 1, 1, '#9ae0ff', true); }
    } else if (expr === 'hurt') {
        add(-2, 7 + dy, 2, 1, dark, true); add(1, 7 + dy, 2, 1, dark, true);
        add(-2, 8 + dy, 1, 1, '#7fd0ff', true);
    } else if (blink) {
        add(-2, 7 + dy, 2, 1, dark, true); add(1, 7 + dy, 2, 1, dark, true);
    } else if (expr === 'surprised') {
        add(-2, 5 + dy, 2, 3, '#ffffff', true); add(1, 5 + dy, 2, 3, '#ffffff', true);
        add(-1, 6 + dy, 1, 2, dark, true); add(2, 6 + dy, 1, 2, dark, true);
    } else {
        add(-2, 6 + dy, 2, 2, '#ffffff', true); add(1, 6 + dy, 2, 2, '#ffffff', true);
        add(-1, 6 + dy, 1, 2, dark, true); add(2, 6 + dy, 1, 2, dark, true);
    }
    // Rubor
    if (expr === 'blush' || expr === 'happy' || expr === 'joy' || expr === 'wink') {
        add(-3, 8 + dy, 1, 1, '#ff8fa0', true);
        add(3, 8 + dy, 1, 1, '#ff8fa0', true);
    }
    // Boca
    if (expr === 'happy' || expr === 'joy') {
        add(-1, 8 + dy, 3, 2, '#6a1a2a', true);
        add(0, 9 + dy, 1, 1, '#ff8fa0', true);
    } else if (expr === 'hurt' || expr === 'surprised') {
        add(0, 8 + dy, 2, 2, '#6a1a2a', true);
    } else if (expr === 'blush' || expr === 'wink') {
        add(0, 8 + dy, 2, 1, MOUTH, true);
        add(-1, 7 + dy, 1, 1, MOUTH, true);
    } else {
        add(0, 8 + dy, 2, 1, MOUTH, true);
    }

    // Braço da frente
    if (o.cast || pose === 'cast') {
        add(3, 9 + dy, 2, 2, pal.top); add(5, 9 + dy, 2, 2, pal.brace); add(7, 9 + dy, 2, 2, pal.skin);
    } else if (pose === 'kneel') {
        add(3, 10 + dy, 2, 2, pal.top); add(5, 9 + dy, 2, 2, pal.brace); add(7, 9 + dy, 2, 2, pal.skin);
    } else if (pose === 'jump' || pose === 'happy') {
        const wave = pose === 'happy' ? (Math.floor(t / 8) % 2) : 0;
        add(3, 9 + dy, 2, 2, pal.top); add(4 + wave, 7 + dy, 2, 2, pal.brace); add(4 + wave, 5 + dy, 2, 2, pal.skin);
    } else {
        const f = Math.round(s * 1.6);
        add(3, 9 + dy, 2, 2, pal.top);
        add(3 + f, 11 + dy, 2, 2, pal.brace);
        add(3 + Math.round(s * 2.4), 13 + dy - (s > 0.5 ? 1 : 0), 2, 1, pal.skin);
    }

    // Itens segurados
    if (o.ringBox) {
        add(8, 10 + dy, 5, 3, '#c9184a');
        add(8, 9 + dy, 5, 1, '#ff6f91');
        add(10, 8 + dy, 1, 1, '#ffffff', true);
    }
    if (o.bouquet) {
        add(4, 11 + dy, 4, 3, '#ff6f91');
        add(5, 11 + dy, 2, 1, '#ffd166', true);
        add(5, 14 + dy, 2, 2, '#4caf50');
    }

    // ---- Renderização ----
    const baseY = o.y + o.h;
    const top = baseY - 18 * P;
    c.save();
    if (o.alpha !== undefined) c.globalAlpha = o.alpha;
    c.translate(Math.round(o.x + o.w / 2), Math.round(top));
    c.scale(o.facing >= 0 ? 1 : -1, 1);
    c.fillStyle = OUTLINE;
    for (const p of parts) {
        if (!p[5]) c.fillRect(p[0] * P - 1, p[1] * P - 1, p[2] * P + 2, p[3] * P + 2);
    }
    for (const p of parts) {
        c.fillStyle = p[4];
        c.fillRect(p[0] * P, p[1] * P, p[2] * P, p[3] * P);
    }
    c.restore();
}

// --- Noivo em imagens (img/noivo): 12 quadros ---
// 1 parado | 2-4 correndo | 5-6 pulando | 7 poder | 8 dano | 9 feliz | 10 pedido | 11-12 comemorando
// Ritmo da corrida: quanto maior, mais devagar trocam os quadros.
// 0.75 = um quadro a cada ~2,7 imagens do jogo (ciclo completo de ~11 quadros, ~65 px de chão).
const RUN_STEP = 0.75;
// Quanto tempo (em quadros do jogo) cada imagem da corrida fica na tela:
// passo largo, meio passo, passo largo, meio passo. Os meios passos ficam mais tempo
// para serem percebidos, e o ciclo todo fica mais lento (~14 quadros).
const RUN_DURATIONS = [3, 4, 3, 4];
function runStepIndex(runCycle) {
    const total = RUN_DURATIONS.reduce((a, b) => a + b, 0);
    let t = (runCycle / 0.28) % total; // runCycle avança 0.28 por quadro de corrida
    for (let i = 0; i < RUN_DURATIONS.length; i++) {
        if (t < RUN_DURATIONS[i]) return i;
        t -= RUN_DURATIONS[i];
    }
    return 0;
}
const NOIVO_IMGS = [];
for (let i = 1; i <= 12; i++) {
    const im = new Image();
    im.src = 'img/noivo/noivo-frame-' + i + '.png';
    NOIVO_IMGS.push(im);
}
// índice 12: meia passada extra da corrida (noivo-frame-2b)
// índice 13: segundo quadro do noivo parado (noivo-frame-0), para respirar
['noivo-frame-2b', 'noivo-frame-0'].forEach(n => {
    const im = new Image();
    im.src = 'img/noivo/' + n + '.png';
    NOIVO_IMGS.push(im);
});
// Os quadros têm tamanhos diferentes (1740 e 870), mas as mesmas proporções.
// O recorte é em fração da imagem, simétrico em torno do centro do personagem.
const NOIVO_NCROP = { x: 0.047, y: 0.10, w: 0.906, h: 0.84 };
const NOIVO_DRAW_H = 63;
const NOIVO_FACES_RIGHT = true;       // se ele andar de costas, troque para false
// passo largo (2) -> meio passo (3) -> passo largo (4) -> meio passo (2b)
const NOIVO_RUN_SEQ = [1, 2, 3, 12];
const NOIVO_CACHE = {};

function noivoFrame(i) {
    const im = NOIVO_IMGS[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!NOIVO_CACHE[i]) {
        const n = NOIVO_NCROP;
        const crop = {
            x: Math.round(n.x * im.naturalWidth), y: Math.round(n.y * im.naturalHeight),
            w: Math.round(n.w * im.naturalWidth), h: Math.round(n.h * im.naturalHeight)
        };
        const th = NOIVO_DRAW_H;
        const tw = Math.round(th * n.w / n.h);
        NOIVO_CACHE[i] = scaledCrop(im, crop, tw, th);
    }
    return NOIVO_CACHE[i];
}

function noivoPickFrame(p, pose, expr, frame) {
    if (pose === 'kneel') return 9;
    if (pose === 'happy') return (p.hop || 0) > 5 ? 10 : 11;
    if (expr === 'hurt') return 7;
    if (p.castTimer > 0) return 6;
    if (pose === 'jump') return p.vy < 0 ? 4 : 5;
    if (pose === 'run') return NOIVO_RUN_SEQ[runStepIndex(p.runCycle)];
    if (p.emoteTimer > 0) return 8;
    return Math.floor(frame / 26) % 2 ? 0 : 13; // respirando: noivo-frame-0 e noivo-frame-1
}

// --- Jogadora (noiva que faz o pedido) em imagens (img/noiva): 13 quadros ---
// 1-2 parada | 3-5 correndo | 6-7 pulando | 8 poder | 9 dano | 10 feliz | 11 pedido | 12-13 comemorando
const JOG_IMGS = [];
for (let i = 1; i <= 13; i++) {
    const im = new Image();
    im.src = 'img/noiva/noiva-frame-' + i + '.png';
    JOG_IMGS.push(im);
}
// índice 13: meia passada extra da corrida (noiva-frame-3b)
{
    const im = new Image();
    im.src = 'img/noiva/noiva-frame-3b.png';
    JOG_IMGS.push(im);
}
const JOG_NCROP = { x: 0.04, y: 0.12, w: 0.92, h: 0.825 };
const JOG_DRAW_H = 64;
const JOG_FACES_RIGHT = true;         // se ela andar de costas, troque para false
// passo largo (3) -> meio passo (4) -> passo largo (5) -> meio passo (3b)
const JOG_RUN_SEQ = [2, 3, 4, 13];
const JOG_CACHE = {};

function jogadoraFrame(i) {
    const im = JOG_IMGS[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!JOG_CACHE[i]) {
        const n = JOG_NCROP;
        const crop = {
            x: Math.round(n.x * im.naturalWidth), y: Math.round(n.y * im.naturalHeight),
            w: Math.round(n.w * im.naturalWidth), h: Math.round(n.h * im.naturalHeight)
        };
        const th = JOG_DRAW_H;
        const tw = Math.round(th * n.w / n.h);
        JOG_CACHE[i] = scaledCrop(im, crop, tw, th);
    }
    return JOG_CACHE[i];
}

function jogadoraPickFrame(p, pose, expr, frame) {
    if (pose === 'kneel') return 10;
    if (pose === 'happy') return (p.hop || 0) > 5 ? 11 : 12;
    if (expr === 'hurt') return 8;
    if (p.castTimer > 0) return 7;
    if (pose === 'jump') return p.vy < 0 ? 5 : 6;
    if (pose === 'run') return JOG_RUN_SEQ[runStepIndex(p.runCycle)];
    if (p.emoteTimer > 0) return 9;
    return Math.floor(frame / 26) % 2; // respirando: quadros 1 e 2
}

// --- Noiva 2 (quem recebe o pedido) em imagens (img/noiva2): 13 quadros ---
// 1-2 parada | 3-6 correndo (passo, meio passo, passo, meio passo) | 7-8 pulando
// 9 encantada | 10 surpresa | 11 piscadinha | 12-13 comemorando
const NOIVA2_IMGS = [];
for (let i = 1; i <= 13; i++) {
    const im = new Image();
    im.src = 'img/noiva2/noiva2-frame-' + i + '.png';
    NOIVA2_IMGS.push(im);
}
const NOIVA2_FACES_RIGHT = true;      // se ela andar de costas, troque para false
const NOIVA2_RUN_SEQ = [2, 3, 4, 5];
const NOIVA2_CACHE = {};

function noiva2Frame(i) {
    const im = NOIVA2_IMGS[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!NOIVA2_CACHE[i]) {
        const n = NOIVO_NCROP; // mesmo recorte e mesma escala do noivo
        const crop = {
            x: Math.round(n.x * im.naturalWidth), y: Math.round(n.y * im.naturalHeight),
            w: Math.round(n.w * im.naturalWidth), h: Math.round(n.h * im.naturalHeight)
        };
        const th = NOIVO_DRAW_H;
        const tw = Math.round(th * n.w / n.h);
        NOIVA2_CACHE[i] = scaledCrop(im, crop, tw, th);
    }
    return NOIVA2_CACHE[i];
}

function noiva2PickFrame(b, pose, expr, frame) {
    if (pose === 'happy') return (b.hop || 0) > 5 ? 11 : 12;
    if (expr === 'surprised') return 9;
    if (expr === 'blush' || expr === 'joy') return 8;
    if (pose === 'jump') return b.vy < 0 ? 6 : 7;
    if (pose === 'run') return NOIVA2_RUN_SEQ[runStepIndex(b.runCycle * 0.56)]; // 0.56: ela usa um passo de ciclo mais rápido (0.5)
    if (expr === 'wink') return 10;
    return Math.floor(frame / 26) % 2; // respirando: quadros 1 e 2
}

// --- Noivo 2 (quem recebe o pedido no casal gay) em imagens (img/noivo-2): 13 quadros ---
// Mesma ordem da noiva 2: 1-2 parado | 3-6 correndo | 7-8 pulando | 9 encantado | 10 surpreso
// 11 piscadinha | 12-13 comemorando
const NOIVO2_IMGS = [];
for (let i = 1; i <= 13; i++) {
    const im = new Image();
    im.src = 'img/noivo-2/noivo2-frame-' + i + '.png';
    NOIVO2_IMGS.push(im);
}
const NOIVO2_FACES_RIGHT = true;      // se ele andar de costas, troque para false
const NOIVO2_CACHE = {};

function noivo2Frame(i) {
    const im = NOIVO2_IMGS[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!NOIVO2_CACHE[i]) {
        const n = JOG_NCROP; // estes quadros têm a mesma escala dos da jogadora
        const crop = {
            x: Math.round(n.x * im.naturalWidth), y: Math.round(n.y * im.naturalHeight),
            w: Math.round(n.w * im.naturalWidth), h: Math.round(n.h * im.naturalHeight)
        };
        const th = JOG_DRAW_H;
        const tw = Math.round(th * n.w / n.h);
        NOIVO2_CACHE[i] = scaledCrop(im, crop, tw, th);
    }
    return NOIVO2_CACHE[i];
}

// Quadro de imagem do parceiro(a), conforme o gênero (null se ainda não carregou)
function partnerImage(b, idx) {
    return b.gender === 'female' ? noiva2Frame(idx) : noivo2Frame(idx);
}

// Altura do desenho do parceiro(a) quando usa imagens (0 se ainda usa o desenho por código)
function partnerImageHeight(b) {
    const img = partnerImage(b, 0);
    return img ? img.height : 0;
}

// Altura do desenho do jogador quando ele usa imagens (0 se ainda usa o desenho por código)
function proposerImageHeight(p) {
    if (p.gender === 'male') return noivoFrame(0) ? NOIVO_DRAW_H : 0;
    return jogadoraFrame(0) ? JOG_DRAW_H : 0;
}

// Jogador (quem faz o pedido): cabelo laranja e túnica azul
function drawProposer(c, p, frame) {
    let pose = p.pose;
    if (!pose) pose = !p.grounded ? 'jump' : (Math.abs(p.vx) > 0.5 ? 'run' : 'idle');

    // sombra
    if (p.grounded) {
        c.fillStyle = 'rgba(0,0,0,0.25)';
        c.fillRect(Math.round(p.x + 4), Math.round(p.y + p.h - 2), p.w - 8, 4);
    }
    // aura do buquê
    if (p.power > 0) {
        const a = p.power < 90 ? (Math.floor(frame / 5) % 2 ? 0.2 : 0.6) : 0.6;
        drawGlow(c, p.x + p.w / 2, p.y + p.h / 2, 60, '#ffb3d1', a);
        for (let i = 0; i < 6; i++) {
            const ang = frame * 0.08 + i * (Math.PI * 2 / 6);
            const px = p.x + p.w / 2 + Math.cos(ang) * 34;
            const py = p.y + p.h / 2 + Math.sin(ang) * 36;
            rect(c, px - 3, py - 2, 6, 5, i % 2 ? '#ff8fb1' : '#ffffff');
        }
    }
    let alpha = 1;
    if (p.invulnTimer > 0 && !(p.power > 0) && Math.floor(frame / 4) % 2) alpha = 0.35;

    let expr = 'normal';
    if (p.expr) expr = p.expr;
    else if (p.invulnTimer > 50 && !(p.power > 0)) expr = 'hurt';
    else if (p.emoteTimer > 0) expr = 'happy';

    // Noivo com imagens (o jogador feminino continua desenhado por código)
    {
        const male = p.gender === 'male';
        const img = male ? noivoFrame(noivoPickFrame(p, pose, expr, frame))
                         : jogadoraFrame(jogadoraPickFrame(p, pose, expr, frame));
        if (img) {
            let bob = 0;
            // corpo desce nos passos largos e sobe no meio passo, como numa corrida de verdade
            if (pose === 'run' && runStepIndex(p.runCycle) % 2 === 0) bob = -2;
            const facesRight = male ? NOIVO_FACES_RIGHT : JOG_FACES_RIGHT;
            const flip = facesRight ? p.facing < 0 : p.facing > 0;
            c.save();
            c.globalAlpha = alpha;
            blit(c, img, p.x + p.w / 2, p.y - (p.hop || 0) + p.h + 1 - bob, flip);
            c.restore();
            return;
        }
    }

    drawCharacter(c, {
        x: p.x, y: p.y - (p.hop || 0), w: p.w, h: p.h, facing: p.facing, pose,
        cycle: p.runCycle, t: frame, expr, gender: p.gender, pal: PAL_PLAYER,
        cast: p.castTimer > 0, alpha, ringBox: !!p.ringBox
    });
}

// Parceiro(a): vestido de noiva ou terno de noivo
function drawPartner(c, b, frame) {
    const female = b.gender === 'female';
    if (b.grounded) {
        c.fillStyle = 'rgba(0,0,0,0.25)';
        c.fillRect(Math.round(b.x + 4), Math.round(b.y + b.h - 2), b.w - 8, 4);
    }
    const pose = b.pose || (!b.grounded ? 'jump' : (Math.abs(b.vx) > 0.5 ? 'run' : 'idle'));
    let expr = b.expr || 'normal';
    if (!b.expr) {
        if (b.speechTimer > 0 && b.charmed) expr = 'blush';
        else if (frame % 260 < 22) expr = 'wink';
    }
    const yOff = b.hop || 0;

    // Noiva 2 / Noivo 2 em imagens
    {
        const img = partnerImage(b, noiva2PickFrame(b, pose, expr, frame));
        if (img) {
            let bob = 0;
            if (pose === 'run' && runStepIndex(b.runCycle * 0.56) % 2 === 0) bob = -2; // desce no passo largo
            const facesRight = female ? NOIVA2_FACES_RIGHT : NOIVO2_FACES_RIGHT;
            const flip = facesRight ? b.facing < 0 : b.facing > 0;
            blit(c, img, b.x + b.w / 2, b.y - yOff + b.h + 1 - bob, flip);
            return;
        }
    }

    drawCharacter(c, {
        x: b.x, y: b.y - yOff, w: b.w, h: b.h, facing: b.facing, pose,
        cycle: b.runCycle, t: frame, expr, gender: b.gender,
        pal: female ? PAL_PARTNER_F : PAL_PARTNER_M, wedding: true, groom: !female,
        bouquet: female && !b.noBouquet
    });
}

// ==========================================
// VILÕES: BOLETOS, CHEFES E PARENTES CHATOS
// ==========================================

const BOLETO_BODY = [
    'gggggggggggg',
    'wwwwwwwwwwww',
    'wwaaawwaaaww',
    'wwweewweewww',
    'wwweewweewww',
    'wwwwwwwwwwww',
    'ewwwmmmmwwwe',
    'wwwmwwwwmwww',
    'wwwwwwwwwwww',
    'wbwbbwbwbbwb',
    'wbwbbwbwbbwb',
    'wRRRRRRRRRRw',
    'ssssssssssss'
];
const BOLETO_LEGS = [
    ['.ee......ee.', '.eee....eee.'],
    ['..ee....ee..', '..eee..eee..']
];
const BOLETO_PAL = { g: '#2a9d8f', w: '#fdfcf0', s: '#cfc8a8', a: '#d62828', e: '#241a24', m: '#7a1020', b: '#241a24', R: '#e63946' };

const CHEFE_BODY = [
    '....hhhhhh....',
    '...hhhhhhhh...',
    '...hsssssshh..',
    '...saaassaaas.',
    '...ssessssess.',
    '...ssssssssss.',
    '...sssmmmmsss.',
    '....SSSSSSSS..',
    '....wwttww....',
    '..cccwttwccc..',
    '.ccCccttccCcc.',
    '.ccCccttccCcc.',
    '.ccCccttccCcc.',
    '.ccCccccccCcc.',
    '.ccCccccccCcc.'
];
const CHEFE_LEGS = [
    ['...pppp.pppp..', '...pp....pp...', '..oooo..oooo..'],
    ['...pppp.pppp..', '....pp..pp....', '...oooo.oooo..']
];
const CHEFE_PAL = {
    h: '#1d1d2b', s: '#f0b890', S: '#d49a74', a: '#111111', e: '#111111', m: '#7a1020',
    w: '#ffffff', t: '#d62828', c: '#4a5578', C: '#6674a0', p: '#2b3048', o: '#111111'
};

const PARENTE_BODY = [
    '.....hhh.....',
    '....hhhhh....',
    '...hhhhhhh...',
    '..hhssssshh..',
    '..hsssssssh..',
    '..ssesssesss.',
    '..sRsssssRss.',
    '..sssmmsss...',
    '....ssssss...',
    '...qqqqqqq...',
    '.dddfdddfddd.',
    '.ddddddddddd.',
    '.dfdddddddfd.',
    'ddddddddddddd',
    'ddddddddddddd',
    'DDDDDDDDDDDDD'
];
const PARENTE_LEGS = [
    ['....ss...ss..', '...ooo...ooo.'],
    ['....ss..ss...', '...ooo..ooo..']
];
const PARENTE_PAL = {
    h: '#c9b8d8', s: '#f4c29c', e: '#241a24', R: '#ff8fa0', m: '#7a1020',
    q: '#fff8f0', d: '#8e5bd0', D: '#6a3fa8', f: '#ffb3d1', o: '#4a2a4a'
};

const ENEMY_DEFS = {
    boleto:  { w: 44, h: 46, hp: 1, speed: 1.8, score: 200, lines: ['PAGUE ATÉ HOJE!', 'VENCEU ONTEM!', 'JUROS ALTOS!'] },
    chefe:   { w: 44, h: 62, hp: 2, speed: 1.3, score: 500, lines: ['PRECISO PRA ONTEM!', 'REUNIÃO AGORA!', 'SEM FOLGA!', 'VOU TE CHAMAR NO TEAMS'] },
    parente: { w: 40, h: 56, hp: 1, speed: 1.6, score: 300, lines: [
        'QUANDO É O CASAMENTO?', 'E OS FILHOS?', 'TÁ MAGRINHA!',
        'VAI CONVIDAR SEU PRIMO?', 'JÁ ESCOLHEU O BUFÊ?', 'EU NÃO FUI CONVIDADA?',
        'QUEM É ESSE NAMORADO?', 'VAI SER NA IGREJA, NÉ?', 'NO MEU TEMPO ERA DIFERENTE!'
    ] }
};

// --- Chefe em imagens (img/chefe): passo esquerdo, meio passo, passo direito ---
const CHEFE_IMGS = ['chefe-frame-1', 'chefe-frame-2', 'chefe-frame-3'].map(n => {
    const im = new Image();
    im.src = 'img/chefe/' + n + '.png';
    return im;
});
const CHEFE_WALK_SEQ = [0, 1, 2, 1];                      // 1 -> 2 -> 3 -> 2
const CHEFE_CROP = { x: 48, y: 16, w: 764, h: 834 };      // área útil comum aos 3 quadros
const CHEFE_DRAW_H = 68;
const CHEFE_FACES_RIGHT = true;                           // para qual lado o desenho olha; se estiver ao contrário, troque para false
const CHEFE_CACHE = {};

function scaledCrop(img, crop, tw, th) {
    let cur = document.createElement('canvas');
    cur.width = crop.w;
    cur.height = crop.h;
    let g = cur.getContext('2d');
    g.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
    while (cur.width / 2 > tw) {
        const next = document.createElement('canvas');
        next.width = Math.round(cur.width / 2);
        next.height = Math.round(cur.height / 2);
        g = next.getContext('2d');
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(cur, 0, 0, next.width, next.height);
        cur = next;
    }
    const out = document.createElement('canvas');
    out.width = tw;
    out.height = th;
    g = out.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(cur, 0, 0, tw, th);
    out.pad = 0;
    return out;
}

function chefeFrame(i) {
    const im = CHEFE_IMGS[i];
    if (!im.complete || im.naturalWidth === 0) return null;
    if (!CHEFE_CACHE[i]) {
        const th = CHEFE_DRAW_H;
        const tw = Math.round(th * CHEFE_CROP.w / CHEFE_CROP.h);
        CHEFE_CACHE[i] = scaledCrop(im, CHEFE_CROP, tw, th);
    }
    return CHEFE_CACHE[i];
}

// --- Tia (parente chato) em imagens (img/tia): 3 quadros de caminhada ---
const TIA_IMGS = ['tia-frame-1', 'tia-frame-2', 'tia-frame-3'].map(n => {
    const im = new Image();
    im.src = 'img/tia/' + n + '.png';
    return im;
});
const TIA_WALK_SEQ = [0, 1, 2, 1];
const TIA_CROP = { x: 190, y: 26, w: 504, h: 850 };       // área útil comum aos 3 quadros
const TIA_DRAW_H = 64;
const TIA_FACES_RIGHT = true;                              // se ela andar de costas, troque para false
const TIA_CACHE = {};

function tiaFrame(i) {
    const im = TIA_IMGS[i];
    if (!im.complete || im.naturalWidth === 0) return null;
    if (!TIA_CACHE[i]) {
        const th = TIA_DRAW_H;
        const tw = Math.round(th * TIA_CROP.w / TIA_CROP.h);
        TIA_CACHE[i] = scaledCrop(im, TIA_CROP, tw, th);
    }
    return TIA_CACHE[i];
}

// --- Boleto em imagens (img/boleto): 3 quadros ---
const BOLETO_IMGS = ['boleto-frame-1', 'boleto-frame-2', 'boleto-frame-3'].map(n => {
    const im = new Image();
    im.src = 'img/boleto/' + n + '.png';
    return im;
});
const BOLETO_WALK_SEQ = [0, 1, 2, 1];
const BOLETO_CROP = { x: 48, y: 18, w: 750, h: 816 };     // área útil comum aos 3 quadros (inclui o pulinho do quadro 2)
const BOLETO_DRAW_H = 55;
const BOLETO_FACES_RIGHT = true;                           // se ele andar "virado" ao contrário, troque para false
const BOLETO_CACHE = {};

function boletoFrame(i) {
    const im = BOLETO_IMGS[i];
    if (!im.complete || im.naturalWidth === 0) return null;
    if (!BOLETO_CACHE[i]) {
        const th = BOLETO_DRAW_H;
        const tw = Math.round(th * BOLETO_CROP.w / BOLETO_CROP.h);
        BOLETO_CACHE[i] = scaledCrop(im, BOLETO_CROP, tw, th);
    }
    return BOLETO_CACHE[i];
}

function enemySprite(type, walk) {
    if (type === 'boleto') {
        return makeSprite('boleto' + walk, BOLETO_BODY.concat(BOLETO_LEGS[walk]), BOLETO_PAL, 3, OUTLINE);
    }
    if (type === 'chefe') {
        return makeSprite('chefe' + walk, CHEFE_BODY.concat(CHEFE_LEGS[walk]), CHEFE_PAL, 3, OUTLINE);
    }
    return makeSprite('parente' + walk, PARENTE_BODY.concat(PARENTE_LEGS[walk]), PARENTE_PAL, 3, OUTLINE);
}

function drawEnemy(c, e, frame, showBubble) {
    const cx = e.x + e.w / 2;
    const bottom = e.y + e.h;
    const walk = Math.floor(frame / 10 + e.x * 0.01) % 2;
    const flip = e.vx > 0;
    let sx = 1, sy = 1;
    if (e.deadT > 0) { sy = Math.max(0.12, e.deadT / 28); sx = 1.25; }
    const hop = (e.type === 'boleto' && e.deadT <= 0) ? Math.abs(Math.sin(frame * 0.15 + e.x)) * 3 : 0;

    if (e.deadT <= 0) {
        c.fillStyle = 'rgba(0,0,0,0.25)';
        c.fillRect(Math.round(e.x + 2), Math.round(bottom - 2), e.w - 4, 4);
    }
    c.save();
    if (e.flash > 0 && Math.floor(frame / 3) % 2) c.globalAlpha = 0.4;
    let topPad = e.h;
    let chefeImg = null;
    let faceFlip = false;
    const step = Math.floor(frame / 9 + e.x * 0.01);
    if (e.type === 'chefe') {
        chefeImg = chefeFrame(CHEFE_WALK_SEQ[step % CHEFE_WALK_SEQ.length]);
        faceFlip = CHEFE_FACES_RIGHT ? e.vx < 0 : e.vx > 0;
    } else if (e.type === 'parente') {
        chefeImg = tiaFrame(TIA_WALK_SEQ[step % TIA_WALK_SEQ.length]);
        faceFlip = TIA_FACES_RIGHT ? e.vx < 0 : e.vx > 0;
    } else if (e.type === 'boleto') {
        chefeImg = boletoFrame(BOLETO_WALK_SEQ[step % BOLETO_WALK_SEQ.length]);
        faceFlip = BOLETO_FACES_RIGHT ? e.vx < 0 : e.vx > 0;
    }
    if (chefeImg) {
        blit(c, chefeImg, cx, bottom, faceFlip, sx, sy);
        topPad = chefeImg.height;
    } else {
        blit(c, enemySprite(e.type, walk), cx, bottom - hop, flip, sx, sy);
    }
    // acessórios
    if (e.deadT <= 0 && !chefeImg) {
        const dir = flip ? 1 : -1;
        if (e.type === 'chefe') {
            const bx = cx + dir * 28 - 8;
            const sw = walk ? 2 : 0;
            rect(c, bx - 2, bottom - 29 + sw, 20, 16, OUTLINE);
            rect(c, bx, bottom - 27 + sw, 16, 12, '#7a4a22');
            rect(c, bx, bottom - 27 + sw, 16, 3, '#9a6a38');
            rect(c, bx + 6, bottom - 22 + sw, 4, 3, '#ffd166');
            rect(c, bx + 4, bottom - 33 + sw, 8, 4, OUTLINE);
        } else if (e.type === 'parente') {
            const bx = cx + dir * 25 - 6;
            rect(c, bx - 2, bottom - 25, 16, 14, OUTLINE);
            rect(c, bx, bottom - 23, 12, 10, '#ff6f91');
            rect(c, bx + 4, bottom - 21, 4, 3, '#ffd166');
        } else if (e.type === 'boleto') {
            // marquinhas de raiva
            if (Math.floor(frame / 12) % 2) {
                rect(c, cx + 18, bottom - 46, 3, 8, '#ff3b3b');
                rect(c, cx + 14, bottom - 42, 8, 3, '#ff3b3b');
            }
        }
    }
    c.restore();
    if (showBubble && e.deadT <= 0) drawBubble(c, e.line, cx, bottom - topPad - 12);
}

// ==========================================
// BALÕES DE FALA, JANELAS RPG, DIÁLOGO
// ==========================================

function drawBubble(c, text, cx, bottomY) {
    c.save();
    const sc = Math.min(TEXT_SCALE, 1.4);
    c.font = Math.round(9 * sc) + 'px "Press Start 2P", monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = Math.ceil(c.measureText(text).width) + 16;
    const h = Math.round(22 * sc);
    const x = Math.round(cx - w / 2);
    const y = Math.round(bottomY - h - 8);
    rect(c, x - 2, y - 2, w + 4, h + 4, OUTLINE);
    rect(c, x, y, w, h, '#fffdf6');
    rect(c, cx - 5, y + h + 2, 10, 4, OUTLINE);
    rect(c, cx - 3, y + h + 6, 6, 3, OUTLINE);
    rect(c, cx - 3, y + h, 6, 4, '#fffdf6');
    rect(c, cx - 1, y + h + 4, 2, 2, '#fffdf6');
    c.fillStyle = '#2a1520';
    c.fillText(text, Math.round(cx), y + h / 2 + 1);
    c.restore();
}

// Balão de fala com várias linhas. O tamanho usa o texto completo,
// então o balão não muda enquanto o texto é digitado.
// opts: { name: 'VOCÊ', color: '#2f7fc4', frame: número do quadro }
function drawSpeechBubble(c, fullText, typedCount, cx, bottomY, opts) {
    opts = opts || {};
    const accent = opts.color || '#c9184a';
    const sc = TEXT_SCALE;
    c.save();
    c.font = Math.round(10 * sc) + 'px "Press Start 2P", monospace';
    c.textAlign = 'left';
    c.textBaseline = 'top';
    const lines = wrapText(c, fullText, 190 * sc);
    const lineH = Math.round(17 * sc);
    let textW = 0;
    lines.forEach(l => { textW = Math.max(textW, c.measureText(l).width); });
    const w = Math.ceil(textW) + 28;
    const h = lines.length * lineH + 22;
    const bob = opts.frame ? Math.round(Math.sin(opts.frame * 0.07)) : 0;
    const x = Math.round(cx - w / 2);
    const y = Math.round(bottomY - h - 12 + bob);
    const fill = '#fffdf6';

    // sombra suave
    rect(c, x + 3, y + 4, w, h, 'rgba(26, 15, 31, 0.28)');
    // contorno e preenchimento com cantos cortados (pixel art)
    rect(c, x - 2, y + 2, w + 4, h - 4, OUTLINE);
    rect(c, x + 2, y - 2, w - 4, h + 4, OUTLINE);
    rect(c, x, y, w, h, OUTLINE);
    rect(c, x, y + 2, w, h - 4, fill);
    rect(c, x + 2, y, w - 4, h, fill);
    // faixa colorida no topo, com a cor de quem fala
    rect(c, x + 2, y, w - 4, 5, accent);
    rect(c, x + 2, y + 5, w - 4, 2, 'rgba(26, 15, 31, 0.12)');
    // rabinho apontando para quem fala (a ponta fica em bottomY - 4)
    rect(c, cx - 7, y + h - 2, 14, 4, OUTLINE);
    rect(c, cx - 5, y + h + 2, 10, 4, OUTLINE);
    rect(c, cx - 3, y + h + 6, 6, 3, OUTLINE);
    rect(c, cx - 5, y + h - 2, 10, 4, fill);
    rect(c, cx - 3, y + h + 2, 6, 3, fill);
    rect(c, cx - 1, y + h + 5, 2, 2, fill);

    // texto
    c.fillStyle = '#2a1520';
    let left = typedCount;
    lines.forEach((ln, i) => {
        const part = ln.slice(0, Math.max(0, left));
        left -= ln.length + 1;
        c.fillText(part, x + 14, y + 13 + i * lineH);
    });

    // marcador piscando quando a fala termina
    if (opts.frame && typedCount >= fullText.length && Math.floor(opts.frame / 14) % 2 === 0) {
        rect(c, x + w - 18, y + h - 12, 8, 2, accent);
        rect(c, x + w - 16, y + h - 10, 4, 2, accent);
        rect(c, x + w - 15, y + h - 8, 2, 2, accent);
    }

    // etiqueta com o nome de quem fala
    if (opts.name) {
        c.font = Math.round(8 * sc) + 'px "Press Start 2P", monospace';
        const tw = Math.ceil(c.measureText(opts.name).width) + 14;
        const th = Math.round(14 * sc);
        const tx = x + 8;
        const ty = y - th + 1;
        rect(c, tx - 2, ty - 2, tw + 4, th + 4, OUTLINE);
        rect(c, tx, ty, tw, th, accent);
        rect(c, tx, ty, tw, 2, 'rgba(255, 255, 255, 0.3)');
        c.fillStyle = '#ffffff';
        c.fillText(opts.name, tx + 7, ty + Math.round((th - 8 * sc) / 2) + 1);
    }
    c.restore();
}

function drawRPGWindow(c, x, y, w, h) {
    rect(c, x - 6, y - 6, w + 12, h + 12, '#05061c');
    rect(c, x - 4, y - 4, w + 8, h + 8, '#f2eedd');
    rect(c, x - 1, y - 1, w + 2, h + 2, '#8f8fc4');
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#2a3cc0');
    g.addColorStop(1, '#0c1458');
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
}

function wrapText(c, text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    words.forEach(w => {
        const test = line ? line + ' ' + w : w;
        if (c.measureText(test).width > maxW && line) { lines.push(line); line = w; }
        else line = test;
    });
    if (line) lines.push(line);
    return lines;
}

// Caixa de diálogo estilo RPG, com texto digitado letra por letra
function drawDialogBox(c, speaker, text, frame, done) {
    const x = 90, y = SCREEN_H - 60 - 126, w = SCREEN_W - 180, h = 108;
    drawRPGWindow(c, x, y, w, h);
    c.save();
    c.font = '14px "Press Start 2P", monospace';
    c.textBaseline = 'top';
    c.textAlign = 'left';
    const lines = wrapText(c, text, w - 48);
    lines.slice(0, 3).forEach((ln, i) => {
        c.fillStyle = '#05061c';
        c.fillText(ln, x + 26, y + 30 + i * 24);
        c.fillStyle = '#f8f4e6';
        c.fillText(ln, x + 24, y + 28 + i * 24);
    });
    // nome do falante
    c.font = '11px "Press Start 2P", monospace';
    const sw = c.measureText(speaker).width + 24;
    drawRPGWindow(c, x + 14, y - 20, sw, 24);
    c.fillStyle = '#ffd166';
    c.fillText(speaker, x + 26, y - 14);
    if (done && Math.floor(frame / 15) % 2) {
        c.fillStyle = '#ffd166';
        c.fillText('▼', x + w - 36, y + h - 28);
    }
    c.restore();
}

function drawOutlinedText(c, text, x, y, size, fill, stroke) {
    c.save();
    c.font = size + 'px "Press Start 2P", monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 6;
    c.lineJoin = 'round';
    c.strokeStyle = stroke;
    c.strokeText(text, x, y);
    c.fillStyle = fill;
    c.fillText(text, x, y);
    c.restore();
}

// ==========================================
// PARTÍCULAS E TEXTOS FLUTUANTES
// ==========================================

function drawParticle(c, pt) {
    const a = Math.max(0, pt.life / pt.maxLife);
    c.save();
    switch (pt.kind) {
        case 'heart':
        case 'broken': {
            c.globalAlpha = Math.min(1, a * 1.6);
            const spr = heartSprite(pt.kind === 'broken' ? 'dark' : pt.color, 2);
            blit(c, spr, pt.x, pt.y + 12, false, pt.size, pt.size);
            break;
        }
        case 'spark':
            c.globalAlpha = Math.min(1, a * 1.5);
            drawStar(c, Math.round(pt.x), Math.round(pt.y), Math.max(2, Math.round(pt.size * 1.2)), pt.color);
            break;
        case 'confetti': {
            c.globalAlpha = Math.min(1, a * 3);
            const flutter = Math.abs(Math.sin(pt.life * 0.25 + pt.rot));
            rect(c, pt.x, pt.y, 4 + flutter * 4, 6, pt.color);
            break;
        }
        case 'petal': {
            c.globalAlpha = Math.min(1, a * 2);
            const flutter = Math.sin(pt.life * 0.2 + pt.rot) > 0;
            rect(c, pt.x, pt.y, flutter ? 6 : 4, flutter ? 4 : 6, pt.color);
            break;
        }
        case 'firework':
            c.globalAlpha = Math.min(1, a * 1.8);
            rect(c, pt.x, pt.y, 4, 4, pt.color);
            rect(c, pt.x - pt.vx * 1.2, pt.y - pt.vy * 1.2, 2, 2, pt.color);
            break;
        case 'burst':
            c.globalAlpha = a;
            rect(c, pt.x - pt.size, pt.y - pt.size, pt.size * 2, pt.size * 2, pt.color);
            break;
        default:
            c.globalAlpha = a;
            rect(c, pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size, pt.color);
    }
    c.restore();
}

function drawPopup(c, pp) {
    const a = Math.min(1, pp.life / 20);
    c.save();
    c.globalAlpha = a;
    drawOutlinedText(c, pp.text, pp.x, pp.y, Math.round(11 * Math.min(TEXT_SCALE, 1.5)), pp.color, OUTLINE);
    c.restore();
}

// Beijo/coração disparado pelo jogador
function drawKiss(c, p, frame) {
    const pulse = 1 + Math.sin(frame * 0.4) * 0.15;
    drawGlow(c, p.x, p.y, 22, '#ff8fb1', 0.6);
    blit(c, heartSprite('pink', 2), p.x, p.y + 12, false, pulse, pulse);
}
