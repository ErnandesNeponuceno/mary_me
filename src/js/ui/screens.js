/**
 * MARRY ME - Telas e fluxo do jogo: início, derrota, vitória, capa de carregamento e botões.
 */

// Existe uma próxima fase depois da atual? (as fases ficam em js/levels)
function hasNextPhase() {
    return !!LEVELS[currentPhase + 1];
}

function endGame(won, message = '') {
    const L = LEVELS[currentPhase];
    if (won) {
        gameState = 'WIN';
        const bonus = player.lives * 1000;
        player.score += bonus;
        updateHUD();
        winTitle.textContent = L.win.title(selectedCouple);
        winIcons.innerHTML = L.win.icons(selectedCouple);
        winStats.textContent = L.win.text;
        // pontuação em formato de extrato bancário
        const money = (n) => n.toLocaleString('pt-BR');
        stmtRings.textContent = money(player.rings);
        stmtBonus.textContent = money(bonus);
        stmtTotal.textContent = money(player.score);
        winStatement.classList.remove('hidden');
        // há outra fase: continuar ou sair. Última fase: jogar de novo ou trocar de casal.
        const more = hasNextPhase();
        btnNextPhase.textContent = `JOGAR A FASE ${currentPhase + 1}`;
        btnNextPhase.classList.toggle('hidden', !more);
        btnExit.classList.toggle('hidden', !more);
        btnPlayAgain.classList.toggle('hidden', more);
        btnChangeCoupleWin.classList.toggle('hidden', more);
        winScreen.classList.remove('hidden');
    } else {
        gameState = 'GAMEOVER';
        if (currentPhase === 1) {
            // fase 1: perder recomeça o jogo do zero
            gameoverMode = 'p1';
            gameoverTitle.textContent = selectedCouple === 'gay' ? 'ELE ESCAPOU!' : 'ELA ESCAPOU!';
            gameoverMsg.textContent = message;
            btnRestart.textContent = 'TENTAR NOVAMENTE';
        } else if (phaseRetries === 0) {
            // a partir da fase 2: uma segunda chance, recomeçando a fase com 3 vidas
            gameoverMode = 'retry';
            gameoverTitle.textContent = `FASE ${currentPhase} PERDIDA!`;
            gameoverMsg.textContent = `${message} Você ganhou mais uma chance.`;
            btnRestart.textContent = `TENTAR A FASE ${currentPhase}`;
        } else {
            // perdeu de novo: volta ao início do jogo
            gameoverMode = 'reset';
            gameoverTitle.textContent = 'FIM DE JOGO';
            gameoverMsg.textContent = L.resetMessage;
            btnRestart.textContent = 'RECOMEÇAR DO INÍCIO';
        }
        gameoverScreen.classList.remove('hidden');
    }
}

// Fluxo de telas
// Começa o jogo do zero: fase 1, 3 vidas, sem pontos
function startNewGame() {
    initAudio();
    startScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    winScreen.classList.add('hidden');
    phaseRetries = 0;
    carry = { score: 0, rings: 0, lives: 3 };
    resetGame(1);
    hudEl.style.opacity = '1';
    gameState = 'PLAYING';
}

// Aplica o que o jogador trouxe da fase anterior (pontos, alianças e vidas)
function applyCarry(lives) {
    player.score = carry.score;
    player.rings = carry.rings;
    player.lives = lives !== undefined ? lives : carry.lives;
    updateHUD();
}

// Capa de carregamento: a mesma do início do jogo, também usada entre as fases
function showLoadingCover(text) {
    loadingText.textContent = text;
    loadingFill.style.width = '0%';
    loadingScreen.classList.remove('hidden', 'fade-out');
}

function setLoadingProgress(p) {
    loadingFill.style.width = Math.round(p * 100) + '%';
}

function hideLoadingCover() {
    loadingScreen.classList.add('fade-out');
    setTimeout(() => loadingScreen.classList.add('hidden'), 450);
}

// Troca de fase: cobre o jogo com a capa enquanto a fase nova é montada e preparada
function showPhaseCard(next) {
    gameState = 'TRANSITION';
    const startedAt = Date.now();
    initAudio();
    next(); // monta a fase (por trás da capa)
    hudEl.style.opacity = '0';
    showLoadingCover(`Preparando a Fase ${currentPhase}...`);
    preloadAssets(setLoadingProgress).catch(() => {}).then(() => {
        // mostra a capa por pelo menos 0,8 s, para não piscar quando tudo já está pronto
        setTimeout(() => {
            hideLoadingCover();
            hudEl.style.opacity = '1';
            gameState = 'PLAYING';
        }, Math.max(0, 800 - (Date.now() - startedAt)));
    });
}

// Depois da comemoração de uma fase: o jogador escolhe continuar para a próxima
function startNextPhase() {
    const next = currentPhase + 1;
    carry = { score: player.score, rings: player.rings, lives: player.lives };
    phaseRetries = 0;
    winScreen.classList.add('hidden');
    showPhaseCard(() => {
        resetGame(next);
        applyCarry();
    });
}

// Botão da tela de derrota: o que acontece depende da fase e de quantas vezes já perdeu
function restartAfterGameOver() {
    if (gameoverMode === 'retry') {
        // primeira derrota na fase: recomeça a mesma fase com 3 vidas (e os pontos que trouxe)
        gameoverScreen.classList.add('hidden');
        phaseRetries = 1;
        const phase = currentPhase;
        showPhaseCard(() => {
            resetGame(phase);
            applyCarry(3);
        });
    } else {
        // perdeu na fase 1, ou perdeu de novo: volta ao início do jogo
        startNewGame();
    }
}

function returnToCoupleSelection() {
    gameoverScreen.classList.add('hidden');
    winScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    gameState = 'START';
    phaseRetries = 0;
    carry = { score: 0, rings: 0, lives: 3 };
    resetGame(1);
    hudEl.style.opacity = '1';
}

document.querySelectorAll('.couple-card').forEach(card => {
    const selectCouple = (e) => {
        e.preventDefault();
        document.querySelectorAll('.couple-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedCouple = card.getAttribute('data-couple');
        resetGame(1);
    };
    card.addEventListener('click', selectCouple);
    card.addEventListener('touchend', selectCouple);
});

document.getElementById('btn-start').addEventListener('click', startNewGame);

btnRestart.addEventListener('click', restartAfterGameOver);

btnPlayAgain.addEventListener('click', startNewGame);

btnNextPhase.addEventListener('click', startNextPhase);

btnExit.addEventListener('click', returnToCoupleSelection);

document.getElementById('btn-change-couple-go').addEventListener('click', returnToCoupleSelection);

btnChangeCoupleWin.addEventListener('click', returnToCoupleSelection);
