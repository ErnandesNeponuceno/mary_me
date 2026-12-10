/**
 * MARRY ME - Noivo, jogadora, noiva 2 e noivo 2: quadros em imagem e animações.
 */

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
