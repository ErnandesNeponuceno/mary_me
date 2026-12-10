/**
 * MARRY ME - Partículas, textos flutuantes, bola de fogo e beijo.
 */

function drawParticle(c, pt) {
    const a = Math.max(0, pt.life / pt.maxLife);
    c.save();
    switch (pt.kind) {
        case 'heart':
        case 'broken': {
            c.globalAlpha = Math.min(1, a * 1.6);
            const spr = heartSprite(pt.kind === 'broken' ? 'dark' : pt.color, 2);
            blit(c, spr, pt.x, pt.y + 12, false, pt.size, pt.size);
            break;
        }
        case 'spark':
            c.globalAlpha = Math.min(1, a * 1.5);
            drawStar(c, Math.round(pt.x), Math.round(pt.y), Math.max(2, Math.round(pt.size * 1.2)), pt.color);
            break;
        case 'confetti': {
            c.globalAlpha = Math.min(1, a * 3);
            const flutter = Math.abs(Math.sin(pt.life * 0.25 + pt.rot));
            rect(c, pt.x, pt.y, 4 + flutter * 4, 6, pt.color);
            break;
        }
        case 'petal': {
            c.globalAlpha = Math.min(1, a * 2);
            const flutter = Math.sin(pt.life * 0.2 + pt.rot) > 0;
            rect(c, pt.x, pt.y, flutter ? 6 : 4, flutter ? 4 : 6, pt.color);
            break;
        }
        case 'firework':
            c.globalAlpha = Math.min(1, a * 1.8);
            rect(c, pt.x, pt.y, 4, 4, pt.color);
            rect(c, pt.x - pt.vx * 1.2, pt.y - pt.vy * 1.2, 2, 2, pt.color);
            break;
        case 'impact': {
            // explosão da bola de fogo: cresce rápido e some
            const img = impactImage();
            if (img) {
                const k = 0.6 + 0.6 * (1 - a);
                c.globalAlpha = Math.min(1, a * 1.6);
                blit(c, img, pt.x, pt.y + img.height * k / 2, false, k, k);
            }
            break;
        }
        case 'burst':
            c.globalAlpha = a;
            rect(c, pt.x - pt.size, pt.y - pt.size, pt.size * 2, pt.size * 2, pt.color);
            break;
        default:
            c.globalAlpha = a;
            rect(c, pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size, pt.color);
    }
    c.restore();
}

function drawPopup(c, pp) {
    const a = Math.min(1, pp.life / 20);
    c.save();
    c.globalAlpha = a;
    drawOutlinedText(c, pp.text, pp.x, pp.y, Math.round(11 * Math.min(TEXT_SCALE, 1.5)), pp.color, OUTLINE);
    c.restore();
}

// Bola de fogo do cartão de crédito (desenhada por código; depois pode virar PNG)
const FIRE_A = [
    '....RRRRR..',
    '..RRROOOOR.',
    'RRROOOYYOOR',
    'ROOOYYWWYOR',
    'RRROOOYYOOR',
    '..RRROOOOR.',
    '....RRRRR..'
];

const FIRE_B = [
    '..R.RRRRR..',
    '.RRROOOOOR.',
    'RROOOOYYOOR',
    'ROOOYYWWYOR',
    'RROOOOYYOOR',
    '.RRROOOOOR.',
    '..R.RRRRR..'
];

const FIRE_PAL = { R: '#e8281c', O: '#ff7a1a', Y: '#ffd23a', W: '#fff6c8' };

function drawFireball(c, s, frame) {
    // imagem (3 quadros de chama tremulando); o desenho por código abaixo é a reserva
    const img = fireFrame(Math.floor(frame / 4) % 3);
    if (img) {
        const dir = s.vx < 0 ? -1 : 1;
        drawGlow(c, s.x, s.y, 28, '#ff9a1f', 0.45);
        // a cabeça da bola fica no x do tiro e a cauda vai para trás
        blit(c, img, s.x - dir * 8, s.y + img.height / 2, s.vx < 0);
        return;
    }
    const f = Math.floor(frame / 4) % 2;
    const spr = makeSprite('fire' + f, f ? FIRE_B : FIRE_A, FIRE_PAL, 2, '#4a1008');
    drawGlow(c, s.x, s.y, 28, '#ff9a1f', 0.55);
    blit(c, spr, s.x, s.y + spr.height / 2 - spr.pad, s.vx < 0);
}

// Beijo/coração disparado pelo jogador
function drawKiss(c, p, frame) {
    const pulse = 1 + Math.sin(frame * 0.4) * 0.15;
    drawGlow(c, p.x, p.y, 22, '#ff8fb1', 0.6);
    blit(c, heartSprite('pink', 2), p.x, p.y + 12, false, pulse, pulse);
}
