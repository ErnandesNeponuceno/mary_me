/**
 * MARRY ME - Personagens desenhados por código (reserva, caso as imagens não carreguem).
 */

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
