/**
 * MARRY ME - Referências aos elementos da página (telas, botões, HUD).
 */

// Elementos de Interface
const startScreen = document.getElementById('start-screen');

const gameoverScreen = document.getElementById('gameover-screen');

const winScreen = document.getElementById('win-screen');

const hudEl = document.getElementById('hud');

const ringsCountEl = document.getElementById('rings-count');

const scoreCountEl = document.getElementById('score-count');

const livesCountEl = document.getElementById('lives-count');

const loveBarFill = document.getElementById('love-bar-fill');

const powerBadge = document.getElementById('power-badge');

const powerLabel = document.getElementById('power-label');

const powerBarFill = document.getElementById('power-bar-fill');

const gameoverTitle = document.getElementById('gameover-title');

const gameoverMsg = document.getElementById('gameover-msg');

const winStats = document.getElementById('win-stats');

// extrato da pontuação (tela final da fase 2)
const winStatement = document.getElementById('win-statement');

const stmtRings = document.getElementById('stmt-rings');

const stmtBonus = document.getElementById('stmt-bonus');

const stmtTotal = document.getElementById('stmt-total');

const winTitle = document.getElementById('win-title');

const winIcons = document.getElementById('win-icons');

const loveLabelEl = document.getElementById('love-label');

// capa de carregamento (início do jogo e troca de fase)
const loadingScreen = document.getElementById('loading-screen');

const loadingText = document.getElementById('loading-text');

const loadingFill = document.getElementById('loading-fill');

const btnRestart = document.getElementById('btn-restart');

const btnNextPhase = document.getElementById('btn-next-phase');

const btnExit = document.getElementById('btn-exit');

const btnPlayAgain = document.getElementById('btn-play-again');

const btnChangeCoupleWin = document.getElementById('btn-change-couple-win');

// Imagem pequena de interface (substitui emojis). Os arquivos ficam em img/ui (ver tools/make-ui-icons.ps1)
function emojiImg(name) {
    return '<img class="emo" src="img/ui/' + name + '.png" alt="" draggable="false">';
}

// Cabeças do casal escolhido: [quem faz o pedido, quem recebe]
function coupleHeads(couple) {
    if (couple === 'gay') return ['cabeca-noivo', 'cabeca-noivo-2'];
    if (couple === 'lesbian') return ['cabeca-noiva', 'cabeca-noiva-2'];
    return ['cabeca-noivo', 'cabeca-noiva-2'];
}
