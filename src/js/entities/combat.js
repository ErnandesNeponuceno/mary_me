/**
 * MARRY ME - Disparo do beijo, dano ao jogador, dano aos vilões e o tiro do cartão.
 */

function shootLoveHeart() {
    if (gameState !== 'PLAYING' || player.shootCooldown > 0) return;
    projectiles.push({
        x: player.x + (player.facing === 1 ? player.w : -10),
        y: player.y + 20,
        vx: player.facing * 10.5, vy: -1.2, radius: 10, life: 70
    });
    player.shootCooldown = 25;
    player.castTimer = 12;
    playSound('heart');
}

function damagePlayer(reason) {
    if (player.invulnTimer > 0 || player.power > 0) return;
    player.lives--;
    player.invulnTimer = 75;
    player.vy = -9;
    shakeTimer = 12;
    playSound('hit');
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, 'red', 8, 'broken');
    updateHUD();
    if (player.lives <= 0) {
        endGame(false, reason || 'Você perdeu todos os seus corações antes de alcançar o altar!');
    }
}

// Cartão de crédito: quando o jogador chega perto, para, carrega e atira uma bola de fogo.
// Depois espera um pouco antes do próximo tiro (medianamente chato, não o tempo todo).
function updateCardShooter(e) {
    const cx = e.x + e.w / 2;
    const dx = (player.x + player.w / 2) - cx;
    if (e.charge > 0) {
        e.charge--;
        e.vx = Math.abs(e.vx) * (dx >= 0 ? 1 : -1); // encara o jogador enquanto carrega
        if (e.charge === 0) {
            const dir = dx >= 0 ? 1 : -1;
            enemyShots.push({ x: cx + dir * (e.w / 2 + 4), y: e.y + e.h * 0.45, vx: dir * 4.4, life: 220 });
            spawnParticles(cx + dir * (e.w / 2), e.y + e.h * 0.45, '#ffb347', 6, 'burst');
            playSound('fire');
            e.cool = LEVELS[currentPhase].cardCool || 145;   // fase 4: 20% mais rápido
        }
        return;
    }
    if (e.cool > 0) { e.cool--; return; }
    const onScreen = e.x > cameraX && e.x + e.w < cameraX + width;
    const sameLevel = Math.abs((player.y + player.h / 2) - (e.y + e.h / 2)) < 150;
    if (onScreen && sameLevel && Math.abs(dx) < 430) {
        e.charge = 38;
        playSound('charge');
    }
}

// Aplica dano a um vilão. Retorna true se ele foi derrotado.
function hurtEnemy(e) {
    if (!e.alive || e.iframes > 0) return false;
    e.hp--;
    e.iframes = 28;
    e.flash = 24;
    playSound('stomp');
    const def = ENEMY_DEFS[e.type];
    if (e.hp <= 0) {
        e.alive = false;
        e.deadT = 28;
        addScore(def.score, e.x + e.w / 2, e.y - 6);
        spawnParticles(e.x + e.w / 2, e.y + e.h / 2, '#ffd166', 12, 'burst');
        spawnParticles(e.x + e.w / 2, e.y + e.h / 2, 'pink', 3, 'heart');
        return true;
    }
    e.vx = -e.vx;
    popups.push({ x: e.x + e.w / 2, y: e.y - 6, text: 'AI!', color: '#ffffff', life: 40, maxLife: 40 });
    spawnParticles(e.x + e.w / 2, e.y + e.h / 3, '#ffffff', 8, 'burst');
    return false;
}

// Convidado inconveniente (fase 3): levanta uma garrafa e arremessa em direção ao jogador,
// num arco raso. Depois de arremessar espera um pouco antes da próxima garrafa.
function updateDrunkThrower(e) {
    const cx = e.x + e.w / 2;
    const dx = (player.x + player.w / 2) - cx;
    if (e.charge > 0) {
        e.charge--;
        e.vx = Math.abs(e.vx) * (dx >= 0 ? 1 : -1); // encara o jogador enquanto levanta a garrafa
        if (e.charge === 0) {
            throwBottle(e, dx >= 0 ? 1 : -1);
            e.cool = 150;
        }
        return;
    }
    if (e.cool > 0) { e.cool--; return; }
    const onScreen = e.x > cameraX && e.x + e.w < cameraX + width;
    const sameLevel = Math.abs((player.y + player.h / 2) - (e.y + e.h / 2)) < 170;
    if (onScreen && sameLevel && Math.abs(dx) < 430) {
        e.charge = 34;
    }
}

// Mira onde o jogador está agora: a garrafa leva T quadros para chegar na altura dele
function throwBottle(e, dir) {
    const T = 38;
    const x0 = e.x + e.w / 2 + dir * 14;
    const y0 = e.y + 8;
    const tx = player.x + player.w / 2;
    const ty = player.y + player.h * 0.55;
    let vx = (tx - x0) / T;
    const mag = Math.min(7, Math.max(2.6, Math.abs(vx)));
    vx = (vx >= 0 ? 1 : -1) * mag;
    const vy = (ty - y0 - 0.5 * BOTTLE_GRAVITY * T * T) / T;
    enemyBottles.push({ x: x0, y: y0, vx, vy, rot: 0, life: 220 });
    playSound('throw');
}
