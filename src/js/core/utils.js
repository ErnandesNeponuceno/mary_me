/**
 * MARRY ME - Funções de uso geral: aleatório, retângulos, sprites em cache, brilho, recorte de imagem, colisão.
 */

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

function checkAABB(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function easeOut(x) { return 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3); }
