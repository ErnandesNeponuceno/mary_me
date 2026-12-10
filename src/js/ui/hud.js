/**
 * MARRY ME - HUD: contadores, barra de amor, barra de poder e pontuação.
 */

function updateHUD() {
    ringsCountEl.textContent = player.rings;
    scoreCountEl.textContent = String(player.score).padStart(6, '0');
    livesCountEl.textContent = player.lives;

    const progress = Math.min(100, Math.max(0, (player.x / (LEVEL_LENGTH - 300)) * 100));
    loveBarFill.style.width = `${progress}%`;

    if (player.power > 0) {
        powerBadge.classList.remove('hidden');
        powerBarFill.style.width = `${(player.power / POWER_DURATION) * 100}%`;
    } else {
        powerBadge.classList.add('hidden');
    }
}

function addScore(points, x, y, text, color) {
    player.score += points;
    popups.push({ x, y, text: text || ('+' + points), color: color || '#ffd166', life: 50, maxLife: 50 });
}
