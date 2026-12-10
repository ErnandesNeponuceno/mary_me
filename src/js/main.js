/**
 * MARRY ME - Ponto de entrada: laço principal e abertura do jogo após o carregamento.
 */

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

window.onload = function () {
    resetGame(1);

    // Capa de carregamento: cobre o jogo até as imagens estarem prontas
    // (a mesma capa volta entre as fases, ver showPhaseCard em ui/screens.js)
    const startedAt = Date.now();
    let opened = false;

    const openGame = () => {
        if (opened) return;
        opened = true;
        gameLoop();
        hideLoadingCover();
    };

    preloadAssets(setLoadingProgress)
        .catch(() => {})
        .then(() => {
            // mostra a capa por pelo menos meio segundo, para não piscar
            setTimeout(openGame, Math.max(0, 500 - (Date.now() - startedAt)));
        });

    // segurança: se algo demorar demais, abre o jogo mesmo assim
    setTimeout(openGame, 15000);
};
