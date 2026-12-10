/**
 * MARRY ME - Árvores, arbustos, templos, arcos e o castelo em imagens (tabela de recortes e cache).
 */

// --- Vegetação em imagens (img/vegetacao): árvores, pinheiros, arbustos e mato ---
// crop = área útil da imagem (sem a margem transparente); h = altura de desenho no jogo (px)
const VEG_DEFS = {
    'arvore-grande':        { crop: { x: 92,  y: 106, w: 1860, h: 1867 }, h: 230 },
    'arvore-grande-flores': { crop: { x: 92,  y: 106, w: 1860, h: 1867 }, h: 230 },
    'arvore-pequena':       { crop: { x: 379, y: 288, w: 1286, h: 1636 }, h: 150 },
    'arvore-seca-flores':   { crop: { x: 218, y: 218, w: 1573, h: 1720 }, h: 190 },
    'pinheiro-alto':        { crop: { x: 463, y: 106, w: 1125, h: 1867 }, h: 250 },
    'pinheiro-medio':       { crop: { x: 414, y: 190, w: 1223, h: 1762 }, h: 190 },
    'arbusto-longo':        { crop: { x: 92,  y: 302, w: 1860, h: 516  }, h: 40  },
    'arbusto-redondo':      { crop: { x: 379, y: 92,  w: 1286, h: 887  }, h: 56  },
    'arbusto-flores':       { crop: { x: 400, y: 78,  w: 1252, h: 902  }, h: 56  },
    'arbusto-pequeno':      { crop: { x: 252, y: 123, w: 520,  h: 345  }, h: 38  },
    'mato-alto':            { crop: { x: 82,  y: 106, w: 338,  h: 370  }, h: 22  },
    'flores-chao':          { crop: { x: 90,  y: 130, w: 322,  h: 346  }, h: 22  },
    // construções (img/construcoes)
    'templo-capela':        { dir: 'construcoes', crop: { x: 159, y: 129, w: 1727, h: 1752 }, h: 170 },
    'templo-caramanchao':   { dir: 'construcoes', crop: { x: 114, y: 174, w: 1822, h: 1752 }, h: 130 },
    'arco1':                { dir: 'construcoes', crop: { x: 156, y: 87, w: 708, h: 900 }, h: 190 },
    'arco2':                { dir: 'construcoes', crop: { x: 156, y: 87, w: 708, h: 900 }, h: 190 },
    'castelo-fechado':      { dir: 'construcoes', file: 'Castelo-1', crop: { x: 144, y: 74, w: 1757, h: 1942 }, h: 380 },
    'castelo-aberto':       { dir: 'construcoes', file: 'Castelo-2', crop: { x: 144, y: 74, w: 1757, h: 1942 }, h: 380 }
};

const TEMPLE_KEYS = ['templo-capela', 'templo-caramanchao'];

const ARCH_KEYS = ['arco1', 'arco2'];

const TREE_KEYS = ['arvore-grande', 'arvore-grande', 'arvore-grande-flores', 'pinheiro-alto', 'pinheiro-alto',
                   'pinheiro-medio', 'pinheiro-medio', 'arvore-pequena', 'arvore-pequena', 'arvore-seca-flores'];

const BUSH_KEYS = ['arbusto-redondo', 'arbusto-flores', 'arbusto-longo', 'arbusto-pequeno', 'arbusto-redondo', 'arbusto-flores'];

const VEG_IMGS = {};

Object.keys(VEG_DEFS).forEach(k => {
    const def = VEG_DEFS[k];
    const im = new Image();
    im.src = 'img/' + (def.dir || 'vegetacao') + '/' + (def.file || k) + '.png';
    VEG_IMGS[k] = im;
});

const VEG_CACHE = {};

// Retorna a imagem já reduzida para a altura h (ou null se ainda não carregou)
function vegImage(key, h) {
    const im = VEG_IMGS[key];
    if (!im || !im.complete || im.naturalWidth === 0) return null;
    const ck = key + '@' + h;
    if (!VEG_CACHE[ck]) {
        const crop = VEG_DEFS[key].crop;
        VEG_CACHE[ck] = scaledCrop(im, crop, Math.round(h * crop.w / crop.h), h);
    }
    return VEG_CACHE[ck];
}
