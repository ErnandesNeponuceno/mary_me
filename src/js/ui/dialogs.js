/**
 * MARRY ME - Balões de fala, janelas estilo RPG e textos com contorno.
 */

function drawBubble(c, text, cx, bottomY) {
    c.save();
    const sc = Math.min(TEXT_SCALE, 1.4);
    c.font = Math.round(9 * sc) + 'px "Press Start 2P", monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = Math.ceil(c.measureText(text).width) + 16;
    const h = Math.round(22 * sc);
    const x = Math.round(cx - w / 2);
    const y = Math.round(bottomY - h - 8);
    rect(c, x - 2, y - 2, w + 4, h + 4, OUTLINE);
    rect(c, x, y, w, h, '#fffdf6');
    rect(c, cx - 5, y + h + 2, 10, 4, OUTLINE);
    rect(c, cx - 3, y + h + 6, 6, 3, OUTLINE);
    rect(c, cx - 3, y + h, 6, 4, '#fffdf6');
    rect(c, cx - 1, y + h + 4, 2, 2, '#fffdf6');
    c.fillStyle = '#2a1520';
    c.fillText(text, Math.round(cx), y + h / 2 + 1);
    c.restore();
}

// Balão de fala com várias linhas. O tamanho usa o texto completo,
// então o balão não muda enquanto o texto é digitado.
// opts: { name: 'VOCÊ', color: '#2f7fc4', frame: número do quadro }
function drawSpeechBubble(c, fullText, typedCount, cx, bottomY, opts) {
    opts = opts || {};
    const accent = opts.color || '#c9184a';
    const sc = TEXT_SCALE;
    c.save();
    c.font = Math.round(10 * sc) + 'px "Press Start 2P", monospace';
    c.textAlign = 'left';
    c.textBaseline = 'top';
    const lines = wrapText(c, fullText, 190 * sc);
    const lineH = Math.round(17 * sc);
    let textW = 0;
    lines.forEach(l => { textW = Math.max(textW, c.measureText(l).width); });
    const w = Math.ceil(textW) + 28;
    const h = lines.length * lineH + 22;
    const bob = opts.frame ? Math.round(Math.sin(opts.frame * 0.07)) : 0;
    const x = Math.round(cx - w / 2);
    const y = Math.round(bottomY - h - 12 + bob);
    const fill = '#fffdf6';

    // sombra suave
    rect(c, x + 3, y + 4, w, h, 'rgba(26, 15, 31, 0.28)');
    // contorno e preenchimento com cantos cortados (pixel art)
    rect(c, x - 2, y + 2, w + 4, h - 4, OUTLINE);
    rect(c, x + 2, y - 2, w - 4, h + 4, OUTLINE);
    rect(c, x, y, w, h, OUTLINE);
    rect(c, x, y + 2, w, h - 4, fill);
    rect(c, x + 2, y, w - 4, h, fill);
    // faixa colorida no topo, com a cor de quem fala
    rect(c, x + 2, y, w - 4, 5, accent);
    rect(c, x + 2, y + 5, w - 4, 2, 'rgba(26, 15, 31, 0.12)');
    // rabinho apontando para quem fala (a ponta fica em bottomY - 4)
    rect(c, cx - 7, y + h - 2, 14, 4, OUTLINE);
    rect(c, cx - 5, y + h + 2, 10, 4, OUTLINE);
    rect(c, cx - 3, y + h + 6, 6, 3, OUTLINE);
    rect(c, cx - 5, y + h - 2, 10, 4, fill);
    rect(c, cx - 3, y + h + 2, 6, 3, fill);
    rect(c, cx - 1, y + h + 5, 2, 2, fill);

    // texto
    c.fillStyle = '#2a1520';
    let left = typedCount;
    lines.forEach((ln, i) => {
        const part = ln.slice(0, Math.max(0, left));
        left -= ln.length + 1;
        c.fillText(part, x + 14, y + 13 + i * lineH);
    });

    // marcador piscando quando a fala termina
    if (opts.frame && typedCount >= fullText.length && Math.floor(opts.frame / 14) % 2 === 0) {
        rect(c, x + w - 18, y + h - 12, 8, 2, accent);
        rect(c, x + w - 16, y + h - 10, 4, 2, accent);
        rect(c, x + w - 15, y + h - 8, 2, 2, accent);
    }

    // etiqueta com o nome de quem fala
    if (opts.name) {
        c.font = Math.round(8 * sc) + 'px "Press Start 2P", monospace';
        const tw = Math.ceil(c.measureText(opts.name).width) + 14;
        const th = Math.round(14 * sc);
        const tx = x + 8;
        const ty = y - th + 1;
        rect(c, tx - 2, ty - 2, tw + 4, th + 4, OUTLINE);
        rect(c, tx, ty, tw, th, accent);
        rect(c, tx, ty, tw, 2, 'rgba(255, 255, 255, 0.3)');
        c.fillStyle = '#ffffff';
        c.fillText(opts.name, tx + 7, ty + Math.round((th - 8 * sc) / 2) + 1);
    }
    c.restore();
}

function drawRPGWindow(c, x, y, w, h) {
    rect(c, x - 6, y - 6, w + 12, h + 12, '#05061c');
    rect(c, x - 4, y - 4, w + 8, h + 8, '#f2eedd');
    rect(c, x - 1, y - 1, w + 2, h + 2, '#8f8fc4');
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#2a3cc0');
    g.addColorStop(1, '#0c1458');
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
}

function wrapText(c, text, maxW) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    words.forEach(w => {
        const test = line ? line + ' ' + w : w;
        if (c.measureText(test).width > maxW && line) { lines.push(line); line = w; }
        else line = test;
    });
    if (line) lines.push(line);
    return lines;
}

// Caixa de diálogo estilo RPG, com texto digitado letra por letra
function drawDialogBox(c, speaker, text, frame, done) {
    const x = 90, y = SCREEN_H - 60 - 126, w = SCREEN_W - 180, h = 108;
    drawRPGWindow(c, x, y, w, h);
    c.save();
    c.font = '14px "Press Start 2P", monospace';
    c.textBaseline = 'top';
    c.textAlign = 'left';
    const lines = wrapText(c, text, w - 48);
    lines.slice(0, 3).forEach((ln, i) => {
        c.fillStyle = '#05061c';
        c.fillText(ln, x + 26, y + 30 + i * 24);
        c.fillStyle = '#f8f4e6';
        c.fillText(ln, x + 24, y + 28 + i * 24);
    });
    // nome do falante
    c.font = '11px "Press Start 2P", monospace';
    const sw = c.measureText(speaker).width + 24;
    drawRPGWindow(c, x + 14, y - 20, sw, 24);
    c.fillStyle = '#ffd166';
    c.fillText(speaker, x + 26, y - 14);
    if (done && Math.floor(frame / 15) % 2) {
        c.fillStyle = '#ffd166';
        c.fillText('▼', x + w - 36, y + h - 28);
    }
    c.restore();
}

function drawOutlinedText(c, text, x, y, size, fill, stroke) {
    c.save();
    c.font = size + 'px "Press Start 2P", monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 6;
    c.lineJoin = 'round';
    c.strokeStyle = stroke;
    c.strokeText(text, x, y);
    c.fillStyle = fill;
    c.fillText(text, x, y);
    c.restore();
}
