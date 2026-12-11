/**
 * MARRY ME - Constantes do jogo (tamanhos, física, linha do chão, comprimento das fases).
 */

const OUTLINE = '#1a0f1f';

// Aumenta os textos do canvas quando o jogo é exibido pequeno (celular)
let TEXT_SCALE = 1;

// Altura da linha do chão (o terreno visível tem 540 - GROUND_LINE px)
const GROUND_LINE = 476;

const LEVEL_W = 8640; // comprimento da fase em pixels (o cenário usa o mesmo valor)

const DROP = GROUND_LINE - 460; // quanto o mundo desceu em relação ao desenho original

const SCREEN_W = 960;

const SCREEN_H = 540;

// Constantes do jogo
const GRAVITY = 0.65;

const LEVEL_LENGTH = LEVEL_W; // 8640: 20% mais longa que a fase original (7200). Definido em sprites.js

const GROUND_Y = GROUND_LINE; // definido em sprites.js (terreno 20% mais baixo)

const CASTLE_X = LEVEL_LENGTH + 40;   // centro da porta do castelo

const MAX_LIVES = 5;

const POWER_DURATION = 600; // 10 segundos de Poder do Buquê

const FREEZE_DURATION = 300; // 5 segundos: a câmera da fase 3 congela os vilões

const BOTTLE_GRAVITY = 0.16; // garrafas do convidado: arco raso, bem mais leve que a gravidade do jogo
