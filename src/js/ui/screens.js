/**
 * MARRY ME - Telas e fluxo do jogo: início, derrota, vitória, capa de carregamento e botões.
 */

function endGame(won, message = '') {
    if (won) {
        gameState = 'WIN';
        const bonus = player.lives * 1000;
        player.score += bonus;
        updateHUD();
        if (currentPhase === 1) {
            if (selectedCouple === 'gay') {
                winTitle.textContent = 'ELE DISSE SIM!';
                winIcons.textContent = '🧎‍♂️💍🤵🏻‍♂️💖';
            } else {
                winTitle.textContent = 'ELA DISSE SIM!';
                winIcons.textContent = selectedCouple === 'lesbian' ? '🧎‍♀️💍👰🏻‍♀️💖' : '🧎‍♂️💍👰‍♀️💖';
            }
            winStats.textContent = 'Agora falta juntar dinheiro para a festa.';
        } else {
            winTitle.textContent = 'FESTA GARANTIDA!';
            winIcons.textContent = '🎉🥂💒🎊';
            winStats.textContent = 'Vocês economizaram e vão fazer a festa dos sonhos!';
        }
        // pontuação em formato de extrato bancário (nas duas fases)
        const money = (n) => n.toLocaleString('pt-BR');
        stmtRings.textContent = money(player.rings);
        stmtBonus.textContent = money(bonus);
        stmtTotal.textContent = money(player.score);
        winStatement.classList.remove('hidden');
        // fase 1: continuar ou sair. fase 2 (final): jogar de novo ou trocar de casal.
        const first = currentPhase === 1;
        btnNextPhase.classList.toggle('hidden', !first);
        btnExit.classList.toggle('hidden', !first);
        btnPlayAgain.classList.toggle('hidden', first);
        btnChangeCoupleWin.classList.toggle('hidden', first);
        winScreen.classList.remove('hidden');
    } else {
        gameState = 'GAMEOVER';
        if (currentPhase === 1) {
            gameoverMode = 'p1';
            gameoverTitle.textContent = selectedCouple === 'gay' ? 'ELE ESCAPOU!' : 'ELA ESCAPOU!';
            gameoverMsg.textContent = message;
            btnRestart.textContent = 'TENTAR NOVAMENTE';
        } else if (phase2Retries === 0) {
            gameoverMode = 'p2';
            gameoverTitle.textContent = 'FASE 2 PERDIDA!';
            gameoverMsg.textContent = `${message} Você ganhou mais uma chance.`;
            btnRestart.textContent = 'TENTAR A FASE 2';
        } else {
            gameoverMode = 'reset';
            gameoverTitle.textContent = 'FIM DE JOGO';
            gameoverMsg.textContent = 'Cuidado com o cartão de crédito, ele pode acabar com os seus planos!';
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
    phase2Retries = 0;
    carry = { score: 0, rings: 0, lives: 3 };
    resetGame(1);
    hudEl.style.opacity = '1';
    gameState = 'PLAYING';
}

// Aplica o que o jogador trouxe da fase 1 (pontos, alianças e vidas)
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

// Depois da comemoração da fase 1: o jogador escolhe continuar para a fase 2
function startPhase2() {
    carry = { score: player.score, rings: player.rings, lives: player.lives };
    phase2Retries = 0;
    winScreen.classList.add('hidden');
    showPhaseCard(() => {
        resetGame(2);
        applyCarry();
    });
}

// Botão da tela de derrota: o que acontece depende da fase e de quantas vezes já perdeu
function restartAfterGameOver() {
    if (gameoverMode === 'p2') {
        // perdeu a fase 2 pela primeira vez: recomeça a fase 2 com 3 vidas (e os pontos que trouxe)
        gameoverScreen.classList.add('hidden');
        phase2Retries = 1;
        showPhaseCard(() => {
            resetGame(2);
            applyCarry(3);
        });
    } else {
        // perdeu na fase 1, ou perdeu de novo na fase 2: volta ao início do jogo
        startNewGame();
    }
}

function returnToCoupleSelection() {
    gameoverScreen.classList.add('hidden');
    winScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    gameState = 'START';
    phase2Retries = 0;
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

btnNextPhase.addEventListener('click', startPhase2);

btnExit.addEventListener('click', returnToCoupleSelection);

document.getElementById('btn-change-couple-go').addEventListener('click', returnToCoupleSelection);

btnChangeCoupleWin.addEventListener('click', returnToCoupleSelection);
