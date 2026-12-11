/**
 * MARRY ME - Pré-carregamento das imagens (tela de capa).
 */

function allGameImages() {
    return [CLOUD_IMG, ...NUVEM_IMGS, ...TERNO_IMGS.male, ...TERNO_IMGS.female, SOL_IMG, LUA_IMG, BUQUE_IMG, IMPACT_IMG, BOTTLE_FLY_IMG, ...BOTTLE_BREAK_IMGS, ...CONVIDADO_IMGS, ...CAMERA_IMGS, ...ANEL_IMGS, ...CHEFE_IMGS, ...TIA_IMGS, ...BOLETO_IMGS,
            ...CARTAO_IMGS, ...FIRE_IMGS,
            ...NOIVO_IMGS, ...JOG_IMGS, ...NOIVA2_IMGS, ...NOIVO2_IMGS, ...Object.values(VEG_IMGS)];
}

function waitImage(im) {
    return new Promise(res => {
        if (im.complete) return res();
        im.addEventListener('load', res, { once: true });
        im.addEventListener('error', res, { once: true }); // se falhar, o jogo usa o desenho por código
    });
}

// Espera as imagens chegarem e já prepara (reduz e guarda em cache) tudo que o jogo vai
// desenhar, para o primeiro quadro não travar. onProgress recebe um valor de 0 a 1.
async function preloadAssets(onProgress) {
    const imgs = allGameImages();
    const tasks = [];
    for (let i = 0; i < 3; i++) tasks.push(() => { chefeFrame(i); tiaFrame(i); boletoFrame(i); });
    for (let i = 0; i < NOIVO_IMGS.length; i++) tasks.push(() => noivoFrame(i));
    for (let i = 0; i < JOG_IMGS.length; i++) tasks.push(() => jogadoraFrame(i));
    for (let i = 0; i < NOIVA2_IMGS.length; i++) tasks.push(() => noiva2Frame(i));
    for (let i = 0; i < NOIVO2_IMGS.length; i++) tasks.push(() => noivo2Frame(i));
    tasks.push(() => { for (let i = 0; i < 4; i++) anelFrame(i); buqueCanvas(); });
    tasks.push(() => { enemySprite('convidado', 0); enemySprite('convidado', 1); cameraSprite();
        for (let i = 0; i < CONVIDADO_IMGS.length; i++) convidadoFrame(i);
        for (let i = 0; i < CAMERA_IMGS.length; i++) cameraImage(i);
        bottleFlyCanvas(); for (let i = 0; i < 3; i++) bottleBreakCanvas(i); });
    tasks.push(() => { enemySprite('cartao', 0); enemySprite('cartao', 1); enemySprite('cartao', 2); });
    for (let i = 0; i < CARTAO_IMGS.length; i++) tasks.push(() => cartaoFrame(i));
    tasks.push(() => { for (let i = 0; i < FIRE_IMGS.length; i++) fireFrame(i); impactImage(); });
    tasks.push(() => { if (CLOUD_IMG.complete && CLOUD_IMG.naturalWidth) getCloudCanvas(150); });
    tasks.push(() => { sunImage(); moonImage(); });
    tasks.push(() => { for (const g of ['male', 'female']) for (let i = 0; i < 2; i++) ternoImage(g, i); });
    if (SCN) {
        SCN.clouds.forEach(cl => tasks.push(() => nuvemImage(cl)));
        const seen = {};
        const add = (key, h) => {
            const id = key + '@' + h;
            if (!seen[id]) { seen[id] = 1; tasks.push(() => vegImage(key, h)); }
        };
        SCN.trees.forEach(t => add(t.key, t.h));
        SCN.bushes.forEach(b => add(b.key, b.h));
        SCN.arches.forEach(a => add(a.key, VEG_DEFS[a.key].h));
        SCN.chapels.forEach(a => add(a.key, VEG_DEFS[a.key].h));
    }
    tasks.push(() => { vegImage('mato-alto', 22); vegImage('flores-chao', 22); });
    tasks.push(() => { vegImage('castelo-fechado', CASTLE_DRAW_H); vegImage('castelo-aberto', CASTLE_DRAW_H); });

    const total = imgs.length + tasks.length;
    let done = 0;
    const step = () => { done++; if (onProgress) onProgress(done / total); };
    await Promise.all(imgs.map(im => waitImage(im).then(step)));
    for (const t of tasks) {
        try { t(); } catch (e) { /* uma imagem com problema não impede o jogo de abrir */ }
        step();
        await new Promise(r => setTimeout(r, 0)); // deixa a barra de progresso se mexer
    }
}
