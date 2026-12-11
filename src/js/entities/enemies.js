/**
 * MARRY ME - Definição dos vilões (ENEMY_DEFS) e o desenho deles.
 */

const ENEMY_DEFS = {
    boleto:  { w: 44, h: 46, hp: 1, speed: 1.8, score: 200, lines: ['PAGUE ATÉ HOJE!', 'VENCEU ONTEM!', 'JUROS ALTOS!'] },
    cartao:  { w: 56, h: 46, hp: 1, speed: 1.5, score: 300, lines: ['LIMITE ESTOURADO!', 'PAGA EM 12X?', 'JUROS DE 15%!', 'SEM LIMITE, AMOR?'] },
    convidado: { w: 44, h: 56, hp: 2, speed: 1.2, score: 500, lines: ['EU NÃO TÔ BÊBADO!', 'TÁ ABERTO O BAR?', 'VIVA OS NOIVOS... HIC!', 'MAIS UM BRINDE!'] },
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
    if (type === 'convidado') {
        return makeSprite('convidado' + walk, CONVIDADO_BODY.concat(CONVIDADO_LEGS[walk]), CONVIDADO_PAL, 3, OUTLINE);
    }
    if (type === 'chefe') {
        return makeSprite('chefe' + walk, CHEFE_BODY.concat(CHEFE_LEGS[walk]), CHEFE_PAL, 3, OUTLINE);
    }
    return makeSprite('parente' + walk, PARENTE_BODY.concat(PARENTE_LEGS[walk]), PARENTE_PAL, 3, OUTLINE);
}

const ICE_CACHE = new WeakMap();

// Cópia do sprite com cor de gelo: azul claro quase branco, com reflexos
function iceVersion(img) {
    if (!img || !img.width) return img;
    let t = ICE_CACHE.get(img);
    if (t) return t;
    t = document.createElement('canvas');
    t.width = img.width; t.height = img.height;
    t.pad = img.pad || 0;   // blit usa spr.pad; sem ele a posição vira NaN e o sprite some
    const g = t.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(200, 238, 255, 0.5)';
    g.fillRect(0, 0, t.width, t.height);
    // faixas de brilho em diagonal
    g.fillStyle = 'rgba(255, 255, 255, 0.22)';
    for (let i = -t.height; i < t.width; i += 14) {
        g.beginPath();
        g.moveTo(i, 0); g.lineTo(i + 4, 0); g.lineTo(i + 4 + t.height, t.height); g.lineTo(i + t.height, t.height);
        g.fill();
    }
    ICE_CACHE.set(img, t);
    return t;
}

function drawEnemy(c, e, frame, showBubble) {
    // o convidado bêbado cambaleia de um lado para o outro (só no desenho)
    const sway = (e.type === 'convidado' && e.deadT <= 0 && !e.frozen) ? Math.sin(frame * 0.16 + e.x * 0.05) * 3 : 0;
    const cx = e.x + e.w / 2 + sway;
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
    const iceOn = e.frozen && e.alive && e.deadT <= 0;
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
    if (e.type === 'convidado') {
        // caminhando; levantando a garrafa (quadro 4) e, no fim da carga e logo depois do arremesso, o braço esticado (quadro 5)
        const idx = e.charge > 10 ? 3 : (e.charge > 0 || e.cool > 140) ? 4 : CONVIDADO_WALK_SEQ[step % CONVIDADO_WALK_SEQ.length];
        chefeImg = convidadoFrame(idx);
        faceFlip = CONVIDADO_FACES_RIGHT ? e.vx < 0 : e.vx > 0;
    }
    if (chefeImg) {
        blit(c, iceOn ? iceVersion(chefeImg) : chefeImg, cx, bottom, faceFlip, sx, sy);
        topPad = chefeImg.height;
    } else {
        const w = (e.type === 'cartao' && e.charge > 0) ? 2 : walk; // 2 = carregando o tiro
        const spr = enemySprite(e.type, w);
        blit(c, iceOn ? iceVersion(spr) : spr, cx, bottom - hop, flip, sx, sy);
    }
    if (e.type === 'convidado' && chefeImg && e.charge > 0 && e.deadT <= 0 && Math.floor(frame / 4) % 2) {
        rect(c, cx - 2, bottom - topPad - 24, 4, 10, '#ffb347');
        rect(c, cx - 2, bottom - topPad - 10, 4, 4, '#ffb347');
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
        } else if (e.type === 'convidado') {
            // garrafa verde: na mão, ou levantada acima da cabeça quando vai arremessar
            const d = e.vx > 0 ? 1 : -1;
            if (e.charge > 0) {
                drawBottleShape(c, cx + d * 20, bottom - 78 + Math.round(Math.sin(frame * 0.8) * 2), d * 0.6);
                if (Math.floor(frame / 4) % 2) {
                    rect(c, cx - 14, bottom - e.h - 22, 4, 10, '#ffb347');
                    rect(c, cx - 14, bottom - e.h - 8, 4, 4, '#ffb347');
                }
            } else {
                drawBottleShape(c, cx + d * 28, bottom - 30, -d * 0.2);
            }
        }
    }
    c.restore();
    // vilão congelado pela câmera: aura gelada, cristais e brilhos
    if (iceOn) {
        const top = bottom - topPad;
        drawGlow(c, cx, e.y + e.h / 2, 50, '#a8e6ff', 0.4);
        // brilhos que piscam
        if (Math.floor(frame / 10) % 2) drawStar(c, cx - 14, top + 10, 4, '#ffffff');
        if (Math.floor(frame / 10 + 1) % 2) drawStar(c, cx + 16, top + 26, 3, '#dff6ff');
    }
    if (showBubble && e.deadT <= 0 && !e.frozen) drawBubble(c, e.line, cx, bottom - topPad - 12);
}
