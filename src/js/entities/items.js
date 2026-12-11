/**
 * MARRY ME - Aliança, buquê e coração: sprites e desenho.
 */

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

// --- Aliança (img/anel: 4 quadros girando) e buquê (img/items/buque.png) em imagens ---
const ANEL_IMGS = [1, 2, 3, 4].map(n => {
    const im = new Image();
    im.src = 'img/anel/anel-frame-' + n + '.png';
    return im;
});

const ANEL_CROP = { x: 100, y: 65, w: 312, h: 383 };    // imagens de 512 px, anel centralizado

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

BUQUE_IMG.src = 'img/items/buque.png';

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

const CAMERA_ROWS = [
    '....ssss........',
    '..dddddddddddd..',
    '.dmmmmmmmmmmmmd.',
    '.dmddddssddddmd.',
    '.dmdllllllllldmd',
    '.dmdlbbbbbblddm.',
    '.dmdlbWbbbblddm.',
    '.dmdlbbbbbblddm.',
    '.dmdllllllllldm.',
    '.dmddddddddddmd.',
    '.dmmmmmmmmmmmmd.',
    '..dddddddddddd..'
];

const CAMERA_PAL = {
    d: '#2d2d3d', m: '#4a4a60', s: '#c9ced8', l: '#aeb6c6',
    b: '#3b7fd4', W: '#bfe6ff'
};

// --- Câmera fotográfica em imagem (img/items): quadro normal e quadro com flash ---
const CAMERA_IMGS = ['camera-1', 'camera-2'].map(n => {
    const im = new Image();
    im.src = 'img/items/' + n + '.png';
    return im;
});

const CAMERA_CROP = { x: 120, y: 256, w: 782, h: 512 };   // imagens de 1024 px, câmera centralizada

const CAMERA_DRAW_H = 40;

const CAMERA_CACHE = {};

function cameraImage(i) {
    const im = CAMERA_IMGS[i];
    if (!im.complete || im.naturalWidth === 0) return null;
    if (!CAMERA_CACHE[i]) {
        const th = CAMERA_DRAW_H;
        CAMERA_CACHE[i] = scaledCrop(im, CAMERA_CROP, Math.round(th * CAMERA_CROP.w / CAMERA_CROP.h), th);
    }
    return CAMERA_CACHE[i];
}

function cameraSprite() {
    return makeSprite('camera_item', CAMERA_ROWS, CAMERA_PAL, 3, OUTLINE);
}

function drawItem(c, item, frame) {
    const bob = Math.sin(frame * 0.07 + item.x * 0.01) * 5;
    if (item.type === 'camera') {
        drawGlow(c, item.x, item.y + bob, 40, '#bfefff', 0.6);
        const flashOn = Math.floor(frame / 30) % 2 === 0;
        const cam = cameraImage(flashOn ? 1 : 0);
        if (cam) {
            blit(c, cam, item.x, item.y + bob + cam.height / 2, false);
        } else {
            blit(c, cameraSprite(), item.x, item.y + bob + 18, false);
            if (flashOn) rect(c, item.x + 12, item.y + bob - 6, 6, 6, '#ffe45e');
        }
        if (Math.floor(frame / 8) % 5 === 0) drawStar(c, item.x + 20, item.y + bob - 16, 4, '#ffffff');
    } else if (item.type === 'bouquet') {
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
