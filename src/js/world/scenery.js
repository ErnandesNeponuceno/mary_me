/**
 * MARRY ME - Cenário em paralaxe: céu, nuvens, montanhas, colinas e a distribuição dos elementos.
 */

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

let SCN = null;

let sceneTheme = 'day'; // 'day' (fase 1) ou 'dusk' (fase 2)

function initScenery(seed) {
    const r = rng(seed || 2026);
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

// Céu da fase 2: entardecer mais tarde, do roxo ao laranja, com estrelas
const SKY_BANDS_DUSK = [
    '#4a3a7a', '#58407f', '#6a4685', '#7e4d8a', '#925690', '#a66292',
    '#bb7092', '#cf8090', '#e0928f', '#eca58f', '#f4b995', '#f8cba0'
];

function drawSkyAndSun(c, cameraX, frame) {
    const dusk = sceneTheme === 'dusk';
    const bands = dusk ? SKY_BANDS_DUSK : SKY_BANDS;
    const bh = Math.ceil(SCREEN_H / bands.length);
    bands.forEach((col, i) => rect(c, 0, i * bh, SCREEN_W, bh + 1, col));
    if (dusk) {
        // estrelinhas que piscam, só na parte de cima do céu
        for (let i = 0; i < 46; i++) {
            const h = hash(i * 131 + 7);
            const x = (h % SCREEN_W);
            const y = 8 + ((h >> 10) % 190);
            if (Math.floor(frame / 24 + i) % 5 === 0) continue;
            rect(c, x, y, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2, i % 2 ? '#fff6d8' : '#ffd9f0');
        }
    }
    // Sol baixo e suave (na fase 2 é maior e mais alaranjado)
    const sx = 690 - cameraX * 0.02;
    drawGlow(c, sx, 300, dusk ? 190 : 150, dusk ? '#ffb27a' : '#fff6c8', 0.7);
    const sunCol = dusk ? '#ffc17e' : '#fff3b8';
    rect(c, sx - 36, 264, 72, 72, sunCol);
    rect(c, sx - 48, 276, 96, 48, sunCol);
    rect(c, sx - 24, 252, 48, 96, sunCol);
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

function drawScene(c, cameraX, frame) {
    if (!SCN) initScenery();
    drawSkyAndSun(c, cameraX, frame);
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

    // Fase 2: um véu roxo suave sobre o cenário distante, para parecer entardecer
    if (sceneTheme === 'dusk') {
        c.fillStyle = 'rgba(70, 30, 120, 0.16)';
        c.fillRect(0, 0, SCREEN_W, SCREEN_H);
    }

    // Buracos: sem fundo próprio. O vazio mostra o cenário distante, e a água
    // no fundo é desenhada por drawPitWater (junto do chão).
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
