/**
 * MARRY ME - Chão, degraus, água dos buracos e plataformas.
 */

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

// Bloco de terra flutuante: o mesmo visual do chão (grama, pedra, terra), com borda de baixo irregular
function drawBlock(c, p, camX) {
    drawGround(c, p, camX);
    const y = p.y + p.h;
    rect(c, p.x, y - 5, p.w, 5, '#4a2c18');
    for (let x = p.x + 4; x < p.x + p.w - 10; x += 22) {
        const h = hash(x);
        rect(c, x, y, 12 + (h % 6), 2 + (h >> 3) % 4, '#4a2c18');
    }
}

function drawPlatform(c, p, camX, frame) {
    if (p.type === 'ground') drawGround(c, p, camX);
    else if (p.type === 'block') drawBlock(c, p, camX);
    else if (p.type === 'cloud') drawCloudPlatform(c, p, frame);
    else drawBrickPlatform(c, p);
}
