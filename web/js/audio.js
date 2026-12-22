// Short chiptune blips made with the Web Audio API, so there are no files to load.

let context;
export let soundOn = true;
try { soundOn = localStorage.getItem('eldenthing-sound') !== 'off'; } catch { /* storage may be blocked */ }

export function setSound(on) {
    soundOn = on;
    try { localStorage.setItem('eldenthing-sound', on ? 'on' : 'off'); } catch { /* storage may be blocked */ }
}

/** Browsers only allow sound after a click or key press. */
export function unlockAudio() {
    try {
        context ??= new AudioContext();
        if (context.state === 'suspended') context.resume();
    } catch { /* no sound available */ }
}

function note(from, to, length, { type = 'square', volume = 0.04, after = 0 } = {}) {
    const start = context.currentTime + after;
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.type = type;
    tone.frequency.setValueAtTime(from, start);
    tone.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    tone.connect(gain).connect(context.destination);
    tone.start(start);
    tone.stop(start + length);
}

const tune = (notes, step, options) => notes.forEach((n, i) => note(n, n, step * 2, { ...options, after: i * step }));

const SOUNDS = {
    step: () => note(110, 80, 0.05, { type: 'triangle', volume: 0.05 }),
    hit: () => note(320, 90, 0.1),
    miss: () => note(500, 700, 0.06, { type: 'triangle', volume: 0.03 }),
    pain: () => note(180, 50, 0.2, { type: 'sawtooth', volume: 0.05 }),
    pickup: () => tune([660, 880], 0.06),
    heal: () => tune([440, 554, 659], 0.06, { type: 'triangle', volume: 0.06 }),
    boom: () => note(120, 30, 0.45, { type: 'sawtooth', volume: 0.07 }),
    magic: () => note(900, 200, 0.3, { type: 'triangle', volume: 0.06 }),
    travel: () => tune([262, 330, 392, 523], 0.09, { type: 'triangle', volume: 0.05 }),
    died: () => tune([220, 208, 196, 147], 0.22, { type: 'triangle', volume: 0.08 }),
    won: () => tune([392, 392, 523, 659, 784, 1047], 0.13, { volume: 0.045 }),
};

export function playSound(name) {
    if (soundOn && context?.state === 'running') SOUNDS[name]();
}
