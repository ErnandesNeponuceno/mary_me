/**
 * MARRY ME - MENU DE TESTE (só para desenvolvimento).
 *
 * Mostra, abaixo do botão PLAY da tela inicial, um botão por fase para ir direto a ela.
 * Para DESLIGAR: comente a linha <script src="js/dev-menu.js"></script> no index.html.
 * Ao criar uma fase nova (LEVELS[4], ...), o botão dela aparece sozinho.
 */
(function () {
    const panel = document.querySelector('#start-screen .start-panel');
    if (!panel) return;

    // Pontos, alianças e vidas com que a fase de teste começa
    const TEST_START = { score: 0, rings: 0, lives: 3 };

    const box = document.createElement('div');
    box.id = 'dev-menu';
    box.style.cssText = 'margin-top:14px;padding-top:10px;border-top:1px dashed rgba(255,255,255,0.35);text-align:center;';

    const title = document.createElement('div');
    title.textContent = 'TESTE: IR DIRETO PARA A FASE';
    title.style.cssText = 'font-size:0.5rem;color:#cfd8ff;margin-bottom:8px;';
    box.appendChild(title);

    Object.keys(LEVELS).forEach(n => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = LEVELS[n].name || ('FASE ' + n);
        b.style.cssText = 'margin:0 4px;padding:8px 12px;font:inherit;font-size:0.55rem;cursor:pointer;' +
            'color:#fff;background:#3c2a4d;border:2px solid #cfd8ff;border-radius:4px;';
        b.addEventListener('click', () => goToPhase(Number(n)));
        box.appendChild(b);
    });
    panel.appendChild(box);

    function goToPhase(n) {
        initAudio();
        startScreen.classList.add('hidden');
        gameoverScreen.classList.add('hidden');
        winScreen.classList.add('hidden');
        phaseRetries = 0;
        carry = { score: TEST_START.score, rings: TEST_START.rings, lives: TEST_START.lives };
        // fase 1 não tem cartão de transição de "fase anterior": usa o mesmo caminho das outras
        showPhaseCard(() => {
            resetGame(n);
            applyCarry();
        });
    }
})();
