/**
 * MARRY ME - Estado do jogo: fase atual, câmera, teclas e as listas de entidades.
 */

// Configuração de Casal Selecionado ('hetero', 'gay', 'lesbian')
let selectedCouple = 'hetero';

let gameState = 'START'; // START, PLAYING, PROPOSAL, WIN, GAMEOVER

let cameraX = 0;

let frameCount = 0;

let proposalTimer = 0;

let proposalCelebrated = false;

let shakeTimer = 0;

let flashTimer = 0;       // clarão branco da câmera fotográfica (fase 3)

// Fases e progresso
let currentPhase = 1;                 // 1, 2 ou 3 (veja js/levels)

let phaseRetries = 0;                 // quantas vezes a fase atual (a partir da 2) já foi repetida depois de perder

let carry = { score: 0, rings: 0, lives: 3 }; // o que o jogador tinha ao começar a fase atual (pontos, alianças e vidas)

let gameoverMode = 'p1';              // 'p1' | 'retry' | 'reset' (o que o botão da derrota faz)

// Controles de Teclado e Toque
const keys = { left: false, right: false, up: false, shoot: false };

// Entidades do Jogo
let player = {};

let bride = {};

let platforms = [];

let rings = [];

let items = [];

let enemies = [];

let projectiles = [];

let enemyShots = [];     // bolas de fogo dos cartões de crédito

let bottleBursts = [];   // garrafas estourando (só o desenho)

let enemyBottles = [];   // garrafas arremessadas pelos convidados (fase 3)

let particles = [];

let popups = [];
