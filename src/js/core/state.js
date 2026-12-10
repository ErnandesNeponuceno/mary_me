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

// Fases e progresso
let currentPhase = 1;                 // 1 ou 2

let phase2Retries = 0;                // quantas vezes a fase 2 já foi repetida depois de perder

let carry = { score: 0, rings: 0, lives: 3 }; // o que o jogador leva da fase 1 para a fase 2

let gameoverMode = 'p1';              // 'p1' | 'p2' | 'reset' (o que o botão da derrota faz)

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

let particles = [];

let popups = [];
