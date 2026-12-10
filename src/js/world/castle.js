/**
 * MARRY ME - Castelo do fim da fase.
 */

// Castelo do fim da fase (img/construcoes/Castelo-1 = porta fechada, Castelo-2 = porta aberta).
// cx = centro da porta. Se as imagens não carregarem, usa a torre desenhada por código.
const CASTLE_DRAW_H = 380;

function drawCastle(c, cx, base, frame, open) {
    const img = vegImage(open ? 'castelo-aberto' : 'castelo-fechado', CASTLE_DRAW_H)
        || vegImage('castelo-fechado', CASTLE_DRAW_H);
    if (!img) { drawTower(c, cx - 75, base, frame); return; }
    blit(c, img, cx, base + 2, false);
    if (open) {
        drawGlow(c, cx, base - 40, 80, '#ffe08a', 0.5 + Math.sin(frame * 0.1) * 0.15);
    }
    // fumaça de corações subindo da torre central
    const topY = base - img.height + 24;
    for (let k = 0; k < 6; k++) {
        const age = (frame * 0.7 + k * 32) % 192;
        const px = cx + Math.sin(age * 0.045 + k) * 22 + age * 0.3;
        const py = topY - age * 0.95;
        c.save();
        c.globalAlpha = Math.max(0, 1 - age / 192);
        blit(c, heartSprite('pink', 2), px, py + 8);
        c.restore();
    }
}

function drawTower(c, tx, base, frame) {
    const bw = 150, bh = 150;
    // corpo da torre
    rect(c, tx - 3, base - bh - 3, bw + 6, bh + 3, '#2a2420');
    rect(c, tx, base - bh, bw, bh, '#8b8179');
    rect(c, tx, base - bh, 14, bh, '#a29890');
    rect(c, tx + bw - 22, base - bh, 22, bh, '#6a615a');
    for (let row = 0; row < 10; row++) {
        const y = base - bh + row * 15;
        rect(c, tx, y + 13, bw, 2, '#5d544e');
        for (let bx = (row % 2) * 18; bx < bw; bx += 36) rect(c, tx + bx, y, 2, 14, '#5d544e');
    }
    // ameias
    rect(c, tx - 10, base - bh - 24, bw + 20, 24, '#a29890');
    rect(c, tx - 12, base - bh - 26, bw + 24, 4, '#c0b6ad');
    for (let m = 0; m < 6; m++) rect(c, tx - 6 + m * 28, base - bh - 40, 20, 16, '#a29890');
    rect(c, tx - 10, base - bh - 4, bw + 20, 4, '#5d544e');
    // porta em arco
    rect(c, tx + 48, base - 84, 54, 84, '#2a1420');
    rect(c, tx + 54, base - 94, 42, 14, '#2a1420');
    rect(c, tx + 52, base - 82, 46, 82, '#5a2d4a');
    rect(c, tx + 58, base - 90, 34, 10, '#5a2d4a');
    for (let k = 0; k < 4; k++) rect(c, tx + 60 + k * 9, base - 88 + (k === 0 || k === 3 ? 6 : 0), 2, 84, '#3d1e34');
    blit(c, heartSprite('pink', 2), tx + 75, base - 38);
    // gema dourada
    rect(c, tx + 71, base - 112, 8, 8, '#ffd166');
    if (Math.floor(frame / 10) % 4 === 0) drawStar(c, tx + 75, base - 108, 6, '#fff3b8');
    // hera
    for (let i = 0; i < 12; i++) {
        const vy = base - 20 - i * 11;
        const vx = tx + bw - 22 + Math.sin(i * 0.9) * 6;
        rect(c, vx, vy, 4, 12, '#3d9a45');
        rect(c, vx + (i % 2 ? 4 : -6), vy + 2, 6, 4, '#5ccf6a');
    }
    // arbusto e flores na base
    rect(c, tx - 26, base - 28, 40, 28, '#3d9a45');
    rect(c, tx - 18, base - 38, 26, 12, '#4aa84a');
    rect(c, tx - 14, base - 30, 6, 6, '#ff8fb1');
    rect(c, tx - 2, base - 22, 6, 6, '#ffd166');
    // fumaça de corações
    for (let k = 0; k < 6; k++) {
        const age = (frame * 0.7 + k * 32) % 192;
        const px = tx + 75 + Math.sin(age * 0.045 + k) * 22 + age * 0.35;
        const py = base - bh - 50 - age * 0.95;
        const a = Math.max(0, 1 - age / 192);
        c.save();
        c.globalAlpha = a;
        blit(c, heartSprite('pink', 2), px, py + 8);
        c.restore();
    }
}
