/**
 * MARRY ME - Canvas, contexto de desenho e escala dos textos.
 */

const canvas = document.getElementById('gameCanvas');

const ctx = canvas.getContext('2d');

const wrapper = document.getElementById('game-wrapper');

// Canvas em resolução fixa (escala via CSS, com pixels nítidos)
const width = 960;

const height = 540;

canvas.width = width;

canvas.height = height;

// Textos do canvas ficam maiores quando o jogo aparece pequeno (celular)
function updateTextScale() {
    const cw = canvas.clientWidth || width;
    TEXT_SCALE = Math.min(1.8, Math.max(1, (width / cw) * 0.8));
}

window.addEventListener('resize', updateTextScale);

window.addEventListener('orientationchange', () => setTimeout(updateTextScale, 200));

updateTextScale();
