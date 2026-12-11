/**
 * MARRY ME - Monta a fase atual a partir dos dados de levels/.
 */

// Altura (y do topo) do terreno em x, ou null se ali houver um buraco
function groundTopAt(x) {
    for (const p of platforms) {
        if (p.type === 'ground' && x >= p.x && x < p.x + p.w) return p.y;
    }
    return null;
}

// Cria a fase `phase` (1 a 4). Se omitida, recria a fase atual.
function resetGame(phase) {
    if (phase !== undefined) currentPhase = phase;
    const L = LEVELS[currentPhase];
    sceneTheme = L.theme;
    if (loveLabelEl) loveLabelEl.textContent = `FASE ${currentPhase} - ${L.loveLabel || 'DISTÂNCIA DO AMOR'}`;

    cameraX = 0;
    frameCount = 0;
    proposalTimer = 0;
    proposalCelebrated = false;
    shakeTimer = 0;
    flashTimer = 0;

    // Personagem 1: quem faz o pedido
    player = {
        x: 120, y: 350, w: 38, h: 54,
        vx: 0, vy: 0,
        speed: 6.2, jumpPower: -13.5,
        grounded: false, facing: 1,
        rings: 0, score: 0, lives: 3,
        invulnTimer: 0, shootCooldown: 0, castTimer: 0,
        power: 0, freeze: 0, emoteTimer: 0,
        runCycle: 0, pose: null, expr: null, ringBox: false, hop: 0,
        gender: selectedCouple === 'lesbian' ? 'female' : 'male'
    };

    // Personagem 2: quem recebe o pedido. Na fase 1 corre na frente até o altar;
    // na fase 2 já espera na frente do castelo.
    bride = {
        x: 420, y: 350, w: 38, h: 54,
        vx: 4.55, vy: 0, grounded: false, facing: 1,
        runCycle: 0, pose: null, expr: null, hop: 0,
        speechText: 'CALMA, AINDA NÃO!', speechTimer: 180, charmed: false,
        gender: selectedCouple === 'gay' ? 'male' : 'female'
    };

    initScenery(L.seed);

    // Terreno com abismos. Segmentos que se encostam formam degraus e colinas;
    // os que têm espaço entre eles são buracos com água.
    platforms = [];
    L.ground.forEach((seg, i) => {
        const prev = L.ground[i - 1], next = L.ground[i + 1];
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

    // Plataformas flutuantes: acompanham a descida do chão, mantendo a mesma altura de pulo
    const floatingPlats = L.plats.map(p => ({ ...p, y: p.y + DROP, h: p.h || 28 }));   // h próprio: bloco de terra flutuante
    // as que se movem guardam a posição de origem (ver updateMovingPlatforms em play.js)
    floatingPlats.forEach(p => { if (p.move) { p.baseX = p.x; p.baseY = p.y; } });
    platforms.push(...floatingPlats);

    // Alianças (somam pontos)
    rings = [];
    floatingPlats.forEach(p => {
        if (p.type === 'block') return;   // sem alianças dentro/em cima do bloco (a plataforma de cima já tem)
        const count = Math.floor(p.w / 45);
        for (let i = 0; i < count; i++) {
            const ring = { x: p.x + 25 + i * 42, y: p.y - 40, r: 13, collected: false, bobOffset: i * 0.5 };
            if (p.move) { ring.follow = p; ring.ox = ring.x - p.x; ring.oy = ring.y - p.y; }   // acompanha a plataforma
            rings.push(ring);
        }
    });
    for (let x = 500; x < LEVEL_LENGTH - 500; x += 480) {
        const gy = groundTopAt(x);
        const inBlock = platforms.some(p => p.type === 'block' && x > p.x - 12 && x < p.x + p.w + 12);
        if (gy !== null && !inBlock) rings.push({ x, y: gy - 38, r: 13, collected: false, bobOffset: x * 0.01 });
    }

    // Itens especiais: buquês (poder) e corações (vida extra)
    items = L.items.map(i => ({ ...i, y: i.y + DROP, collected: false }));

    // Vilões
    enemies = [];
    L.enemies.forEach((spot, idx) => {
        const def = ENEMY_DEFS[spot.type];
        // platY: o vilão fica em cima de uma plataforma (y dos dados da fase); senão, no chão
        const gy = spot.platY !== undefined ? spot.platY + DROP : (groundTopAt(spot.x) ?? GROUND_Y);
        enemies.push({
            id: idx, type: spot.type, groundY: gy,
            x: spot.x, y: gy - def.h, w: def.w, h: def.h,
            vx: -def.speed, vy: 0,
            minX: spot.minX, maxX: spot.maxX,
            hp: def.hp, alive: true, deadT: 0, flash: 0, iframes: 0,
            charge: 0, cool: 80 + (idx * 37) % 70, // cartão: carga do tiro e tempo de espera
            line: def.lines[idx % def.lines.length]
        });
    });

    // Fase 2: o parceiro(a) já espera na frente da porta do castelo
    if (L.brideMode === 'wait') {
        bride.x = CASTLE_X - 10;
        bride.y = (groundTopAt(bride.x) ?? GROUND_Y) - bride.h;
        bride.vx = 0;
        bride.vy = 0;
        bride.grounded = true;
        bride.facing = -1;
        bride.speechText = L.waitText;
        bride.speechTimer = 1;
    }

    projectiles = [];
    enemyShots = [];
    enemyBottles = [];
    bottleBursts = [];
    particles = [];
    popups = [];
    updateHUD();
}
