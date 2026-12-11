/**
 * MARRY ME - Arte dos vilões: quadros em imagem e desenhos por código.
 */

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

// --- Cartão de crédito (desenhado por código; depois pode virar PNG) ---
// walk 0/1 = caminhando, 2 = carregando o tiro (olhos vermelhos e boca de fogo)
const CARTAO_BODY = [
    'BBBBBBBBBBBBBB',
    'ssssssssssssss',
    'ssssssssssssss',
    'bbbrrbbbbrrbbb',
    'bbeeebbbbeeebb',
    'bbepebbbbepebb',
    'bbbbbmmmmbbbbb',
    'bgGbbbbtttttbb',
    'bgGbbbbbbbbbbb',
    'bbbbbbbbbbbbbb',
    'dddddddddddddd'
];

const CARTAO_BODY_CHARGE = [
    'BBBBBBBBBBBBBB',
    'ssssssssssssss',
    'ssssssssssssss',
    'bbbrrbbbbrrbbb',
    'bbxxxbbbbxxxbb',
    'bbxpxbbbbxpxbb',
    'bbbbfOOOOfbbbb',
    'bgGbbfYYfbtttb',
    'bgGbbbffbbbbbb',
    'bbbbbbbbbbbbbb',
    'dddddddddddddd'
];

const CARTAO_LEGS = [
    ['..ll......ll..', '.lll......lll.'],
    ['...ll....ll...', '..lll....lll..']
];

// --- Cartão de crédito em imagens (img/cartao) ---
// cartao-frame-1..3: caminhada (passo, meio passo, passo) | 4..5: carregando o tiro
const CARTAO_IMGS = [1, 2, 3, 4, 5].map(n => {
    const im = new Image();
    im.src = 'img/cartao/cartao-frame-' + n + '.png';
    return im;
});
const CARTAO_WALK_SEQ = [0, 1, 2, 1];                       // 1 -> 2 -> 3 -> 2
const CARTAO_CROP = { x: 250, y: 552, w: 1544, h: 1115 };   // área útil comum aos 5 quadros
const CARTAO_DRAW_H = 50;
const CARTAO_FACES_RIGHT = true;                            // se ele andar "de costas", troque para false
const CARTAO_CACHE = {};

function cartaoFrame(i) {
    const im = CARTAO_IMGS[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!CARTAO_CACHE[i]) {
        const th = CARTAO_DRAW_H;
        CARTAO_CACHE[i] = scaledCrop(im, CARTAO_CROP, Math.round(th * CARTAO_CROP.w / CARTAO_CROP.h), th);
    }
    return CARTAO_CACHE[i];
}

// --- Bola de fogo em imagens (img/cartao): 3 quadros de voo + impacto ---
const FIRE_IMGS = [1, 2, 3].map(n => {
    const im = new Image();
    im.src = 'img/cartao/bola-fogo-' + n + '.png';
    return im;
});
const FIRE_CROP = { x: 155, y: 329, w: 714, h: 365 };       // bola com cauda para a esquerda
const FIRE_DRAW_W = 48;
const FIRE_CACHE = {};

function fireFrame(i) {
    const im = FIRE_IMGS[i];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    if (!FIRE_CACHE[i]) {
        FIRE_CACHE[i] = scaledCrop(im, FIRE_CROP, FIRE_DRAW_W, Math.round(FIRE_DRAW_W * FIRE_CROP.h / FIRE_CROP.w));
    }
    return FIRE_CACHE[i];
}

const IMPACT_IMG = new Image();
IMPACT_IMG.src = 'img/cartao/bola-fogo-impacto.png';
const IMPACT_CROP = { x: 128, y: 131, w: 764, h: 761 };
const IMPACT_DRAW = 44;
let IMPACT_CANVAS = null;

function impactImage() {
    if (!IMPACT_IMG.complete || IMPACT_IMG.naturalWidth === 0) return null;
    if (!IMPACT_CANVAS) IMPACT_CANVAS = scaledCrop(IMPACT_IMG, IMPACT_CROP, IMPACT_DRAW, IMPACT_DRAW);
    return IMPACT_CANVAS;
}

const CARTAO_PAL = {
    B: '#6a6a96', b: '#34344f', d: '#1c1c2c', s: '#0e0e16', g: '#ffd166', G: '#c98a12',
    e: '#ffffff', p: '#241a24', r: '#e63946', m: '#7a1020', t: '#aab0c8', l: '#241a24',
    x: '#ff3030', f: '#ff7a1a', O: '#ffb347', Y: '#fff1a8'
};

// --- Convidado inconveniente (fase 3), desenhado por código; depois pode virar PNG ---
// Bêbado de colete e gravata frouxa, bochechas vermelhas e olhos tortos.
const CONVIDADO_BODY = [
    '....hhhhhh....',
    '...hhhhhhhhh..',
    '...hssssssshh.',
    '...sRsssssRss.',
    '...swewswewss.',
    '...ssssnnssss.',
    '...ssmmmmmsss.',
    '....SSSSSSSS..',
    '....wwttww....',
    '..ccwwttwwcc..',
    '.cccwwttwwccc.',
    '.cccwwwwwwccc.',
    '.ccCcwwwwcCcc.',
    '.cccccccccccc.',
    '.cccccccccccc.'
];
const CONVIDADO_LEGS = [
    ['...pppp.pppp..', '...pp....pp...', '..oooo..oooo..'],
    ['...pppp.pppp..', '....pp..pp....', '...oooo.oooo..']
];
const CONVIDADO_PAL = {
    h: '#5a3a22', s: '#f0b890', S: '#d49a74', R: '#ff6f6f', w: '#ffffff', e: '#241a24',
    n: '#e8505a', m: '#7a1020', t: '#ff4d7d', c: '#2f8f83', C: '#46b3a5', p: '#3a3550', o: '#1d1a2a'
};

// --- Convidado inconveniente em imagens (img/convidado): 3 de caminhada e 2 de arremesso ---
const CONVIDADO_IMGS = ['walk-1', 'walk-2', 'walk-3', 'windup-1', 'windup-2'].map(n => {
    const im = new Image();
    im.src = 'img/convidado/' + n + '.png';
    return im;
});

const CONVIDADO_WALK_SEQ = [0, 1, 2, 1];                  // 1 -> 2 -> 3 -> 2

// imagens de 1024 px, personagem centrado em x=500; área comum aos 5 quadros (braço esticado incluso)
const CONVIDADO_CROP = { x: 0, y: 108, w: 1000, h: 896 };

const CONVIDADO_DRAW_H = 64;

const CONVIDADO_FACES_RIGHT = true;                       // para qual lado o desenho olha; se estiver ao contrário, troque para false

const CONVIDADO_CACHE = {};

function convidadoFrame(i) {
    const im = CONVIDADO_IMGS[i];
    if (!im.complete || im.naturalWidth === 0) return null;
    if (!CONVIDADO_CACHE[i]) {
        const th = CONVIDADO_DRAW_H;
        CONVIDADO_CACHE[i] = scaledCrop(im, CONVIDADO_CROP, Math.round(th * CONVIDADO_CROP.w / CONVIDADO_CROP.h), th);
    }
    return CONVIDADO_CACHE[i];
}
