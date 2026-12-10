/**
 * MARRY ME - Definição dos vilões (ENEMY_DEFS) e o desenho deles.
 */

const ENEMY_DEFS = {
    boleto:  { w: 44, h: 46, hp: 1, speed: 1.8, score: 200, lines: ['PAGUE ATÉ HOJE!', 'VENCEU ONTEM!', 'JUROS ALTOS!'] },
    cartao:  { w: 56, h: 46, hp: 1, speed: 1.5, score: 300, lines: ['LIMITE ESTOURADO!', 'PAGA EM 12X?', 'JUROS DE 15%!', 'SEM LIMITE, AMOR?'] },
    chefe:   { w: 44, h: 62, hp: 2, speed: 1.3, score: 500, lines: ['PRECISO PRA ONTEM!', 'REUNIÃO AGORA!', 'SEM FOLGA!', 'VOU TE CHAMAR NO TEAMS'] },
    parente: { w: 40, h: 56, hp: 1, speed: 1.6, score: 300, lines: [
        'QUANDO É O CASAMENTO?', 'E OS FILHOS?', 'TÁ MAGRINHA!',
        'VAI CONVIDAR SEU PRIMO?', 'JÁ ESCOLHEU O BUFÊ?', 'EU NÃO FUI CONVIDADA?',
        'QUEM É ESSE NAMORADO?', 'VAI SER NA IGREJA, NÉ?', 'NO MEU TEMPO ERA DIFERENTE!'
    ] }
};

function enemySprite(type, walk) {
    if (type === 'cartao') {
        if (walk === 2) return makeSprite('cartaoC', CARTAO_BODY_CHARGE.concat(CARTAO_LEGS[0]), CARTAO_PAL, 3, OUTLINE);
        return makeSprite('cartao' + walk, CARTAO_BODY.concat(CARTAO_LEGS[walk]), CARTAO_PAL, 3, OUTLINE);
    }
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
    } else if (e.type === 'cartao') {
        // carregando o tiro: alterna os dois quadros de carga; senão, caminha
        const idx = e.charge > 0 ? 3 + (Math.floor(frame / 5) % 2) : CARTAO_WALK_SEQ[step % CARTAO_WALK_SEQ.length];
        chefeImg = cartaoFrame(idx);
        faceFlip = CARTAO_FACES_RIGHT ? e.vx < 0 : e.vx > 0;
    }
    if (chefeImg) {
        blit(c, chefeImg, cx, bottom, faceFlip, sx, sy);
        topPad = chefeImg.height;
    } else {
        const w = (e.type === 'cartao' && e.charge > 0) ? 2 : walk; // 2 = carregando o tiro
        blit(c, enemySprite(e.type, w), cx, bottom - hop, flip, sx, sy);
    }
    // cartão carregando: brilho de fogo na frente e aviso piscando
    if (e.type === 'cartao' && e.charge > 0 && e.deadT <= 0) {
        const dir = e.vx > 0 ? 1 : -1;
        drawGlow(c, cx + dir * (e.w / 2 + 2), e.y + e.h * 0.45, 30, '#ff9a1f', 0.45 + 0.35 * Math.sin(frame * 0.5));
        if (Math.floor(frame / 4) % 2) {
            rect(c, cx + 14, bottom - e.h - 22, 4, 10, '#ff3030');
            rect(c, cx + 14, bottom - e.h - 8, 4, 4, '#ff3030');
        }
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
