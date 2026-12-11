/**
 * MARRY ME - Áudio sintetizado com Tone.js
 */

let audioInitialized = false;
let synth, polySynth, bell;
let lastSynthTime = 0;

function initAudio() {
    if (audioInitialized) return;
    try {
        Tone.start();
        synth = new Tone.Synth({
            oscillator: { type: 'square' },
            envelope: { attack: 0.01, decay: 0.1, sustain: 0.1, release: 0.1 }
        }).toDestination();
        synth.volume.value = -12;

        polySynth = new Tone.PolySynth(Tone.Synth).toDestination();
        polySynth.volume.value = -10;

        // Caixinha de música para a cena do pedido
        bell = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: 'sine' },
            envelope: { attack: 0.005, decay: 0.5, sustain: 0, release: 0.8 }
        }).toDestination();
        bell.volume.value = -8;

        audioInitialized = true;
    } catch (e) {
        console.warn('Áudio não pôde ser iniciado:', e);
    }
}

// O Tone.Synth é monofônico: cada nota precisa começar depois da anterior.
function note(n, d, t) {
    const start = Math.max(t, lastSynthTime + 0.01);
    lastSynthTime = start;
    synth.triggerAttackRelease(n, d, start);
}

function playSound(type) {
    if (!audioInitialized || !synth) return;
    const now = Tone.now();
    try {
        if (type === 'jump') {
            note('C4', '16n', now);
            note('G4', '16n', now + 0.06);
        } else if (type === 'ring') {
            note('B5', '32n', now);
            note('E6', '16n', now + 0.05);
        } else if (type === 'heart') {
            note('E5', '16n', now);
            note('G5', '16n', now + 0.05);
        } else if (type === 'hit') {
            note('A2', '8n', now);
            note('F2', '8n', now + 0.08);
        } else if (type === 'stomp') {
            note('C3', '16n', now);
            note('G3', '16n', now + 0.04);
        } else if (type === 'fire') {
            note('E3', '16n', now);
            note('A2', '8n', now + 0.06);
        } else if (type === 'charge') {
            ['C4', 'E4', 'G4'].forEach((n, i) => note(n, '32n', now + i * 0.07));
        } else if (type === 'shutter') {
            note('C6', '64n', now);
            note('G5', '32n', now + 0.05);
            note('C5', '16n', now + 0.1);
        } else if (type === 'throw') {
            note('E3', '32n', now);
            note('A3', '32n', now + 0.05);
        } else if (type === 'glass') {
            note('E6', '64n', now);
            note('B6', '64n', now + 0.03);
            note('G6', '64n', now + 0.06);
        } else if (type === 'bouquet') {
            ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'].forEach((n, i) => note(n, '16n', now + i * 0.06));
        } else if (type === 'life') {
            ['G4', 'C5', 'E5', 'G5', 'C6'].forEach((n, i) => note(n, '16n', now + i * 0.07));
        } else if (type === 'firework') {
            note('C2', '16n', now);
            note('A6', '32n', now + 0.12);
        } else if (type === 'proposal') {
            const seq = ['E5', 'G5', 'C6', 'B5', 'G5', 'A5', 'C6', 'E6', 'D6', 'B5', 'G5', 'C6'];
            seq.forEach((n, i) => bell.triggerAttackRelease(n, '8n', now + i * 0.45));
        } else if (type === 'win') {
            // Marcha Nupcial simplificada
            const notes = [
                { n: 'C4', t: 0, d: '8n' },
                { n: 'F4', t: 0.25, d: '4n' },
                { n: 'F4', t: 0.6, d: '4n' },
                { n: 'F4', t: 0.95, d: '2n' },
                { n: 'C4', t: 1.5, d: '8n' },
                { n: 'G4', t: 1.75, d: '4n' },
                { n: 'E4', t: 2.1, d: '4n' },
                { n: 'F4', t: 2.45, d: '2n' }
            ];
            notes.forEach(item => {
                polySynth.triggerAttackRelease(item.n, item.d, now + item.t);
            });
        }
    } catch (e) {}
}
