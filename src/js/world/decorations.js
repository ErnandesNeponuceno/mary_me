/**
 * MARRY ME - Peças de cenário desenhadas por código (reserva e luzinhas).
 */

function drawBlossomTree(c, x, base, s, v) {
    const tw = Math.round(14 * s), th = Math.round(70 * s);
    rect(c, x - tw / 2, base - th, tw, th, '#6b4226');
    rect(c, x - tw / 2, base - th, 4, th, '#8a5a34');
    const cw = Math.round(110 * s), ch = Math.round(70 * s);
    const col = ['#5fbf5a', '#4fae52', '#72c968'][v];
    rect(c, x - cw / 2, base - th - ch + 20, cw, ch - 20, col);
    rect(c, x - cw / 2 + 14, base - th - ch, cw - 28, ch, col);
    rect(c, x - cw / 2 + 28, base - th - ch - 14, cw - 56, 20, col);
    rect(c, x - cw / 2 + 14, base - th - ch + 4, cw - 40, 8, '#9ce48a');
    rect(c, x - cw / 2 + 6, base - th - 14, cw - 12, 10, '#3d8f45');
    // folhas caídas
    rect(c, x - 30, base - 4, 6, 4, '#78cc6a');
    rect(c, x + 22, base - 4, 6, 4, '#4fae52');
}

function drawPineTree(c, x, base, s, v) {
    const tw = Math.round(12 * s), th = Math.round(26 * s);
    rect(c, x - tw / 2, base - th, tw, th, '#6b4226');
    rect(c, x - tw / 2, base - th, 3, th, '#8a5a34');
    const dark = ['#2c7a46', '#2f7d4a', '#276f40'][v];
    const mid = ['#3d9a5a', '#3f9c5c', '#368f52'][v];
    const light = '#5cbb78';
    const tiers = 5;
    const tierH = Math.round(30 * s);
    for (let i = 0; i < tiers; i++) {
        const w = Math.round((30 + i * 22) * s);
        const ty = base - th - (tiers - i) * tierH * 0.72 - 6;
        // cada andar é um triângulo em degraus
        for (let row = 0; row < tierH; row += 4) {
            const rw = Math.round(w * (0.25 + 0.75 * row / tierH));
            rect(c, x - rw / 2, ty + row, rw, 4, row % 8 ? mid : dark);
            rect(c, x - rw / 2, ty + row, 4, 4, light);
        }
        rect(c, x - w / 2, ty + tierH - 4, w, 4, dark);
    }
}

function drawWeddingArch(c, x, base) {
    const w = 92, h = 118;
    rect(c, x - w / 2, base - h + 20, 12, h - 20, '#fff4f0');
    rect(c, x + w / 2 - 12, base - h + 20, 12, h - 20, '#fff4f0');
    rect(c, x - w / 2 + 8, base - h + 20, 4, h - 20, '#e8d5df');
    rect(c, x + w / 2 - 4, base - h + 20, 4, h - 20, '#e8d5df');
    rect(c, x - w / 2 + 6, base - h + 8, w - 12, 12, '#fff4f0');
    rect(c, x - w / 2 + 16, base - h, w - 32, 12, '#fff4f0');
    // flores e folhas
    for (let i = 0; i < 6; i++) {
        const fx = x - w / 2 + 8 + i * 15;
        const fy = base - h + 6 + (i === 0 || i === 5 ? 14 : (i === 1 || i === 4 ? 6 : 0));
        rect(c, fx - 4, fy, 8, 4, '#4caf50');
        rect(c, fx - 3, fy - 4, 6, 6, i % 2 ? '#ff8fb1' : '#ffd166');
    }
    for (let k = 0; k < 4; k++) {
        rect(c, x - w / 2 - 2, base - 30 - k * 22, 6, 6, '#ff8fb1');
        rect(c, x + w / 2 - 4, base - 40 - k * 22, 6, 6, '#ff8fb1');
    }
}

function drawChapel(c, x, base) {
    rect(c, x - 54, base - 62, 108, 62, '#f4e6e0');
    rect(c, x - 54, base - 62, 8, 62, '#d9c4c4');
    rect(c, x - 62, base - 70, 124, 10, '#c9788a');
    rect(c, x - 40, base - 84, 80, 14, '#c9788a');
    rect(c, x - 18, base - 138, 36, 68, '#f4e6e0');
    rect(c, x - 22, base - 150, 44, 14, '#c9788a');
    rect(c, x - 14, base - 168, 28, 20, '#c9788a');
    rect(c, x - 2, base - 190, 4, 24, '#ffd166');
    rect(c, x - 8, base - 182, 16, 4, '#ffd166');
    rect(c, x - 8, base - 120, 16, 24, '#6b3a5a');
    rect(c, x - 4, base - 124, 8, 8, '#6b3a5a');
    rect(c, x - 14, base - 40, 28, 40, '#5a2d4a');
    rect(c, x - 10, base - 44, 20, 8, '#5a2d4a');
    blit(c, heartSprite('pink', 2), x, base - 64);
    rect(c, x - 44, base - 48, 10, 16, '#8fd0ff');
    rect(c, x + 34, base - 48, 10, 16, '#8fd0ff');
}

function drawBuntingPost(c, x, base, span, frame) {
    rect(c, x - 3, base - 130, 6, 130, '#8a6a4a');
    rect(c, x - 5, base - 134, 10, 8, '#ffd166');
    // varal ligando este poste ao próximo
    const sag = 14 + span * 0.04;
    const ropeY = (t) => base - 124 + Math.sin(t * Math.PI) * sag;
    const steps = Math.ceil(span / 6);
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        rect(c, x + t * span, ropeY(t), 7, 2, '#6b4a3a');
    }
    // luzinhas amarelas piscando em ondas
    const bulbs = Math.max(4, Math.floor(span / 22));
    for (let i = 1; i < bulbs; i++) {
        const t = i / bulbs;
        const bx = Math.round(x + t * span - 3);
        const by = Math.round(ropeY(t) + 2);
        const on = Math.sin(frame * 0.09 + i * 1.3) > -0.3;
        rect(c, bx + 2, by, 2, 2, '#6b4a3a');
        if (on) {
            drawGlow(c, bx + 3, by + 6, 12, '#fff0a0', 0.5);
            rect(c, bx, by + 2, 6, 7, '#ffd84a');
            rect(c, bx + 1, by + 3, 2, 3, '#fffbe0');
        } else {
            rect(c, bx, by + 2, 6, 7, '#a88a2e');
        }
    }
}

function drawFlowerBush(c, x, base, s, flower) {
    const w = Math.round(70 * s), h = Math.round(34 * s);
    rect(c, x - w / 2, base - h + 8, w, h - 8, '#4aa05a');
    rect(c, x - w / 2 + 8, base - h, w - 16, h, '#4aa05a');
    rect(c, x - w / 2 + 8, base - h, w - 16, 5, '#6ac06a');
    for (let i = 0; i < 5; i++) {
        const fx = x - w / 2 + 10 + i * (w - 20) / 4;
        const fy = base - h + 8 + ((i * 7) % 12);
        rect(c, fx, fy, 6, 6, flower);
        rect(c, fx + 2, fy + 2, 2, 2, '#ffd166');
    }
}

function drawBalloon(c, x, y, name, frame, ph) {
    const bob = Math.sin(frame * 0.03 + ph) * 8;
    const by = y + bob;
    // Apagados, para ficarem claramente como parte do cenário
    c.save();
    c.globalAlpha = 0.38;
    rect(c, x, by + 30, 2, 70, 'rgba(90,60,70,0.55)');
    blit(c, heartSprite(name, 4), x + 1, by + 30);
    c.restore();
}
