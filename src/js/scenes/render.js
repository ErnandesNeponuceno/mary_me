/**
 * MARRY ME - Desenho de cada quadro do jogo.
 */

function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, width, height);
    ctx.save();

    // Zoom na cena do pedido
    const finale = gameState === 'PROPOSAL' || gameState === 'WIN';
    if (finale) {
        const z = 1 + 0.45 * easeOut(proposalTimer / 90);
        const px = (player.x + bride.x) / 2 + 19 - cameraX;
        ctx.translate(px, 410);
        ctx.scale(z, z);
        ctx.translate(-px, -410);
    }
    if (shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }

    drawScene(ctx, cameraX, frameCount);

    ctx.save();
    ctx.translate(-Math.round(cameraX), 0);

    // A porta do castelo se abre quando ela diz "SIM!"
    const castleOpen = gameState === 'WIN' || (gameState === 'PROPOSAL' && proposalTimer >= proposalYes());
    drawCastle(ctx, CASTLE_X, GROUND_Y, frameCount, castleOpen);

    drawPitWater(ctx, platforms, Math.round(cameraX), frameCount);

    platforms.forEach(plat => {
        if (plat.x + plat.w < cameraX - 50 || plat.x > cameraX + width + 50) return;
        drawPlatform(ctx, plat, cameraX, frameCount);
    });


    rings.forEach(ring => {
        if (ring.collected || ring.x < cameraX - 50 || ring.x > cameraX + width + 50) return;
        drawRing(ctx, ring, frameCount);
    });

    items.forEach(item => {
        if (item.collected || item.x < cameraX - 60 || item.x > cameraX + width + 60) return;
        drawItem(ctx, item, frameCount);
    });

    enemies.forEach(enemy => {
        if (!enemy.alive && enemy.deadT <= 0) return;
        if (enemy.x < cameraX - 80 || enemy.x > cameraX + width + 80) return;
        drawEnemy(ctx, enemy, frameCount, enemy.near && enemy.alive);
    });

    // Casal
    if (LEVELS[currentPhase].suit) drawSuitProp(ctx, bride.x + bride.w / 2, bride.y + bride.h, frameCount, player.gender);
    else drawPartner(ctx, bride, frameCount);
    drawProposer(ctx, player, frameCount);

    // Caixinha de aliança brilhando durante o pedido
    if (player.ringBox) {
        const bx = player.x + player.w / 2 + 28;
        const by = player.y + 34;
        drawGlow(ctx, bx, by, 36, '#fff3b8', 0.55 + Math.sin(frameCount * 0.2) * 0.25);
        if (Math.floor(frameCount / 6) % 2) drawStar(ctx, bx + 2, by - 8, 6, '#fff3b8');
    }

    // Coração gigante sobre o casal após o "SIM"
    if (finale && proposalTimer >= proposalYes()) {
        const hx = (player.x + bride.x) / 2 + 19;
        const hy = bride.y - 54 - Math.sin(proposalTimer * 0.08) * 6;
        const pulse = 1 + Math.sin(proposalTimer * 0.2) * 0.1;
        if (LEVELS[currentPhase].finale.worried) {
            // preocupados: um "!?" tremendo sobre o casal
            const shake = Math.sin(proposalTimer * 0.9) * 2;
            drawOutlinedText(ctx, '!?', hx + shake, hy + 10, 34, '#ffd166', '#7a1020');
        } else {
            drawGlow(ctx, hx, hy, 70, '#ff8fb1', 0.6);
            blit(ctx, heartSprite('red', 5), hx, hy + 24, false, pulse, pulse);
        }
    }

    // Fala do pedido em balão, acima de quem está falando
    if (gameState === 'PROPOSAL') {
        let line = null;
        proposalScript().forEach(s => { if (proposalTimer >= s.t) line = s; });
        if (line) {
            const typed = Math.floor((proposalTimer - line.t) * 0.7);
            const speaker = line.who === 'AMOR' ? bride : player;
            // topo da cabeça de quem fala; o balão fica acima dele, com folga
            let headTop = speaker.y;
            if (speaker === bride) {
                const imgH = partnerImageHeight(bride);
                if (imgH > 0) headTop = bride.y + bride.h + 1 - imgH;
            }
            if (speaker === player) {
                const imgH = proposerImageHeight(player);
                if (imgH > 0) {
                    headTop = player.y + player.h + 1 - imgH;             // jogador em imagem (mais alto)
                } else if (player.pose === 'kneel') {
                    headTop = player.y + 9;
                }
            }
            let bottom = headTop - 12;
            if (proposalTimer >= proposalYes()) bottom = speaker.y - 105; // acima do coração
            const isBride = speaker === bride;
            drawSpeechBubble(ctx, lineText(line), typed, speaker.x + speaker.w / 2, bottom, {
                name: line.who,
                color: isBride ? '#e0527e' : '#2f7fc4',
                frame: frameCount
            });
        }
    }

    projectiles.forEach(p => drawKiss(ctx, p, frameCount));
    enemyShots.forEach(s => drawFireball(ctx, s, frameCount));
    enemyBottles.forEach(b => drawBottle(ctx, b, frameCount));
    drawBottleBursts(ctx, frameCount);
    particles.forEach(pt => drawParticle(ctx, pt));
    popups.forEach(pp => drawPopup(ctx, pp));

    // Balão de fala do parceiro(a) enquanto corre
    if (gameState === 'PLAYING' && bride.speechTimer > 0 && bride.speechText && !LEVELS[currentPhase].suit) {
        drawBubble(ctx, bride.speechText, bride.x + bride.w / 2, bride.y - (LEVELS[currentPhase].suit ? 26 : 6));
    }

    ctx.restore();
    if (sceneTheme === 'night') {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = '#e6e9f8';
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }
    drawAmbient(ctx, frameCount);
    ctx.restore();

    if (flashTimer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, flashTimer / 14 * 0.8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }

    if (finale) drawFinaleOverlay();
    if (gameState === 'PLAYING') hudEl.style.opacity = '1';
}
