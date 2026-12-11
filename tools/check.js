// VerificaÃ§Ã£o automÃ¡tica (sem navegador): carrega os scripts na ordem do index.html e testa
// alcance das plataformas, cartÃ£o, derrotas, fase 2 e finais.  Uso:  node tools/check.js
// Carrega os scripts na MESMA ORDEM do index.html, cada um como script separado (como o navegador faz)
// e roda a bateria de testes (alcance das plataformas, cartÃƒÂ£o, derrotas, fase 2, finais).
const fs = require('fs'), vm = require('vm');
const path = require('path');
const SRC = path.join(__dirname, '..', 'src') + path.sep;
const html = fs.readFileSync(SRC + 'index.html', 'utf8');
const scripts = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m => m[1]);
console.log('scripts carregados:', scripts.length);

function fakeCtx() { const f = function () {}; return new Proxy(f, { get: (t, k) => k === 'measureText' ? () => ({ width: 50 }) : (k in t ? t[k] : fakeCtx()), set: () => true, apply: () => fakeCtx() }); }
const els = {};
function el(id) {
    if (id && els[id]) return els[id];
    const cls = new Set();
    const o = {
        id, classList: {
            add: (...a) => a.forEach(x => cls.add(x)), remove: (...a) => a.forEach(x => cls.delete(x)),
            toggle: (x, f) => { if (f === undefined) f = !cls.has(x); f ? cls.add(x) : cls.delete(x); }, contains: x => cls.has(x)
        },
        style: {}, addEventListener() {}, getContext: () => fakeCtx(), getAttribute: () => 'hetero', textContent: '',
        width: 0, height: 0, complete: true, naturalWidth: 100, naturalHeight: 100, clientWidth: 960
    };
    if (id) els[id] = o;
    return o;
}
const sandbox = {
    document: { getElementById: (id) => el(id), createElement: () => el(), querySelectorAll: () => [], querySelector: () => null },
    window: { addEventListener() {} }, Tone: {}, requestAnimationFrame() {}, console, Math, setTimeout, Date, Promise,
    Image: function () { return el(); }
};
vm.createContext(sandbox);
let loadError = null;
for (const s of scripts) {
    try { new vm.Script(fs.readFileSync(SRC + s, 'utf8'), { filename: s }).runInContext(sandbox); }
    catch (e) { loadError = s + ': ' + e.message; console.log('ERRO AO CARREGAR', loadError); break; }
}
if (loadError) process.exit(1);

const test = `
var out = [];
const g = 0.65, v = 13.5, sp = 6.2, apex = v * v / (2 * g);
function reach(dy) { if (dy > apex - 4) return -1; const tUp = v / g; const drop = apex - dy; const tDown = Math.sqrt(2 * drop / g); return sp * (tUp + tDown); }
function check(phase) {
    resetGame(phase);
    const surf = platforms.map(p => ({ x: p.x, y: p.y, w: p.w, t: p.type })).sort((a, b) => a.x - b.x);
    platforms.filter(p => p.move).forEach(p => [-1, 1].forEach(sg => {
        const o = { x: p.x, y: p.y, w: p.w, t: p.type };
        if (p.move.axis === 'x') o.x = p.baseX + sg * p.move.range; else o.y = p.baseY + sg * p.move.range;
        surf.push(o);
    }));
    const can = (a, b) => { const gap = b.x >= a.x + a.w ? b.x - (a.x + a.w) : (a.x >= b.x + b.w ? a.x - (b.x + b.w) : 0); const r = reach(a.y - b.y); return r >= 0 && gap <= r * 0.92 + 15; };
    const start = surf.find(s => s.t === 'ground' && s.x === 0); const seen = new Set([start]); const q = [start];
    while (q.length) { const a = q.shift(); surf.forEach(b => { if (!seen.has(b) && can(a, b)) { seen.add(b); q.push(b); } }); }
    surf.filter(s => !seen.has(s)).forEach(s => out.push('F' + phase + ' INALCANCAVEL ' + s.t + ' x=' + s.x));
    out.push('F' + phase + ': ' + surf.length + ' superficies, ' + seen.size + ' alcancaveis, ' + enemies.length + ' viloes, brideMode=' + LEVELS[phase].brideMode);
    // desenha alguns quadros para pegar erro de desenho
    gameState = 'PLAYING';
    for (let i = 0; i < 120; i++) { update(); draw(); }
}
check(1); check(2); check(3); check(4);

resetGame(2); gameState = 'PLAYING';
const card = enemies.find(e => e.type === 'cartao');
player.x = card.x - 250; player.y = card.groundY - player.h; cameraX = player.x - 200; player.lives = 99;
let shots = 0, lives0 = player.lives;
for (let i = 0; i < 500; i++) { keys.right = false; update(); if (enemyShots.length) shots = Math.max(shots, enemyShots.length); }
out.push('cartao atira: max ' + shots + ' bola(s), vidas perdidas ' + (lives0 - player.lives));

resetGame(1); gameState = 'PLAYING'; player.lives = 1; damagePlayer('teste');
out.push('derrota F1: modo=' + gameoverMode + ' botao="' + btnRestart.textContent + '"');
restartAfterGameOver(); out.push('  -> reinicia: fase=' + currentPhase + ' vidas=' + player.lives + ' pontos=' + player.score);

resetGame(1); gameState = 'PLAYING'; player.x = bride.x - 30; player.y = bride.y; bride.x = 6000; bride.y = 300;
resetGame(1); gameState = 'PLAYING'; player.score = 1500; player.rings = 12; player.lives = 4; endGame(true);
out.push('vitoria F1: proxima fase visivel=' + !btnNextPhase.classList.contains('hidden') + ' pontos=' + player.score);
startNextPhase();
out.push('fase 2 comecou: fase=' + currentPhase + ' vidas=' + player.lives + ' pontos=' + player.score);
`;
vm.runInContext(test, sandbox);
const run = (code) => vm.runInContext(code, sandbox);
console.log(run(`out.join('\\n')`));
setTimeout(() => {
    console.log(run(`
        var o2 = ['capa fechou: estado=' + gameState];
        player.lives = 1; damagePlayer('x');
        o2.push('1a derrota F2: modo=' + gameoverMode + ' botao="' + btnRestart.textContent + '"');
        gameoverScreen.classList.add('hidden'); restartAfterGameOver();
        o2.push('  -> retry: fase=' + currentPhase + ' retries=' + phaseRetries + ' vidas=' + player.lives + ' pontos=' + player.score + ' aliancas=' + player.rings);
        o2.join('\\n')`));
    setTimeout(() => {
        console.log(run(`
            var o3 = [];
            player.lives = 1; damagePlayer('y');
            o3.push('2a derrota F2: modo=' + gameoverMode + ' botao="' + btnRestart.textContent + '"');
            restartAfterGameOver();
            o3.push('  -> volta ao inicio: fase=' + currentPhase + ' vidas=' + player.lives + ' pontos=' + player.score);
            // final da fase 1
            resetGame(1); gameState = 'PLAYING'; bride.x = 300; bride.y = GROUND_Y - bride.h; player.x = 280; player.y = bride.y; bride.vx = 0; update();
            for (let i = 0; i < 900 && gameState !== 'WIN'; i++) { update(); draw(); }
            o3.push('final F1: estado=' + gameState + ' titulo=' + winTitle.textContent + ' | roteiro: ' + proposalScript().length + ' falas');
            // final da fase 2
            resetGame(2); gameState = 'PLAYING'; player.x = bride.x - 30; player.y = bride.y; update();
            o3.push('encontro F2: estado=' + gameState);
            for (let i = 0; i < 900 && gameState !== 'WIN'; i++) { update(); draw(); }
            o3.push('final F2: estado=' + gameState + ' titulo=' + winTitle.textContent + ' | roteiro: ' + proposalScript().length + ' falas');
            resetGame(3); gameState = 'PLAYING'; player.lives = 99;
            var conv = enemies.find(e => e.type === 'convidado');
            player.x = conv.x - 250; player.y = conv.groundY - player.h; cameraX = player.x - 200;
            var bottles = 0;
            for (let i = 0; i < 400; i++) { keys.right = false; update(); draw(); bottles = Math.max(bottles, enemyBottles.length); }
            o3.push('convidado joga garrafas: max ' + bottles);
            resetGame(3); gameState = 'PLAYING'; player.lives = 99;
            var cam = items.find(i => i.type === 'camera');
            player.x = cam.x - 10; player.y = cam.y - 10; cameraX = player.x - 200; update(); update();
            o3.push('camera pega: freeze=' + player.freeze + ' (esperado ~' + FREEZE_DURATION + ') flash=' + flashTimer);
            var alvo = enemies.find(e => e.alive && e.type !== 'convidado'); var x0 = alvo.x;
            player.freeze = 50; player.x = alvo.x - 200; player.y = alvo.groundY - player.h; cameraX = player.x - 200;
            for (let i = 0; i < 20; i++) { update(); draw(); }
            o3.push('inimigo parado durante freeze: ' + (alvo.x === x0));
            resetGame(3); gameState = 'PLAYING'; bride.x = 300; bride.y = GROUND_Y - bride.h; player.x = 280; player.y = bride.y; update();
            for (let i = 0; i < 1200 && gameState !== 'WIN'; i++) { update(); draw(); }
            o3.push('final F3: estado=' + gameState + ' titulo=' + winTitle.textContent);
            // --- Fase 4: plataformas móveis, cartão mais rápido, chefe no lugar da tia, terno no final ---
            resetGame(4); gameState = 'PLAYING'; player.lives = 99;
            o3.push('F4: tema=' + sceneTheme + ' movel(x)=' + platforms.filter(p => p.move && p.move.axis === 'x').length + ' movel(y)=' + platforms.filter(p => p.move && p.move.axis === 'y').length + ' chefes=' + enemies.filter(e => e.type === 'chefe').length + ' tias=' + enemies.filter(e => e.type === 'parente').length);
            var cd = { x: 0, y: 0, w: 56, h: 46, charge: 1, cool: 0, vx: 1 }; updateCardShooter(cd);
            o3.push('cartao F4: espera entre tiros=' + cd.cool + ' (esperado 116)');
            var mx = platforms.find(p => p.move && p.move.axis === 'x'), my = platforms.find(p => p.move && p.move.axis === 'y');
            [mx, my].forEach(function (pl) {
                player.x = pl.x + 20; player.y = pl.y - player.h; player.vx = 0; player.vy = 0; player.grounded = true; cameraX = player.x - 200;
                var dx0 = player.x - pl.x, dy0 = (player.y + player.h) - pl.y, px0 = pl.x, py0 = pl.y;
                for (var i = 0; i < 90; i++) { keys.right = false; keys.left = false; keys.up = false; update(); }
                o3.push('plataforma ' + pl.move.axis + ' moveu (' + (pl.x - px0) + ',' + (pl.y - py0) + ') e o jogador foi junto: ' + (Math.abs((player.x - pl.x) - dx0) < 1 && Math.abs(((player.y + player.h) - pl.y) - dy0) < 1));
            });
            resetGame(4); gameState = 'PLAYING'; bride.x = 300; bride.y = GROUND_Y - bride.h; player.x = 280; player.y = bride.y; update();
            for (let i = 0; i < 1200 && gameState !== 'WIN'; i++) { update(); draw(); }
            o3.push('final F4 (terno): estado=' + gameState + ' titulo=' + winTitle.textContent + ' proxima fase visivel=' + !btnNextPhase.classList.contains('hidden'));
            o3.join('\\n')`));
        process.exit(0);
    }, 2300);
}, 2300);

