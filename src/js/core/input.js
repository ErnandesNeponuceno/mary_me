/**
 * MARRY ME - Controles: teclado e botões de toque.
 */

window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        e.preventDefault();
        keys.up = true;
    }
    if (e.code === 'KeyZ' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX') {
        keys.shoot = true;
    }
    if (e.code === 'Enter' && gameState === 'PROPOSAL' && proposalTimer > 60) {
        // Pula direto para o final da cena
        proposalTimer = Math.max(proposalTimer, proposalEnd() - 1);
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') keys.up = false;
    if (e.code === 'KeyZ' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX') {
        keys.shoot = false;
    }
});

function bindButton(btnId, keyProp, immediateAction = null) {
    const btn = document.getElementById(btnId);
    const press = (e) => {
        e.preventDefault();
        initAudio();
        keys[keyProp] = true;
        btn.classList.add('pressed');
        if (immediateAction) immediateAction();
    };
    const release = (e) => {
        e.preventDefault();
        keys[keyProp] = false;
        btn.classList.remove('pressed');
    };
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', release);
    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('touchcancel', release, { passive: false });
    // evita o menu de "segurar" do celular em cima dos botões
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
}

bindButton('btn-left', 'left');

bindButton('btn-right', 'right');

bindButton('btn-jump', 'up');

bindButton('btn-love', 'shoot', shootLoveHeart);
