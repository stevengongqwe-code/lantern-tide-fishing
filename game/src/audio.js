// Small WebAudio synth: plops, splashes, reel clicks and a soft pentatonic pluck. No audio files.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
if (!ctx) {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return null;
ctx = new AC();
}
if (ctx.state === 'suspended') ctx.resume();
return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
if (muted) return;
const ac = ensure();
if (!ac) return;
const osc = ac.createOscillator();
const g = ac.createGain();
osc.type = type;
osc.frequency.setValueAtTime(freq, ac.currentTime);
if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
g.gain.setValueAtTime(gain, ac.currentTime);
g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
osc.connect(g).connect(ac.destination);
osc.start();
osc.stop(ac.currentTime + dur);
}

function noise(dur, gain, filterFreq) {
if (muted) return;
const ac = ensure();
if (!ac) return;
const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
const data = buffer.getChannelData(0);
for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
const src = ac.createBufferSource();
src.buffer = buffer;
const filter = ac.createBiquadFilter();
filter.type = 'lowpass';
filter.frequency.value = filterFreq;
const g = ac.createGain();
g.gain.value = gain;
src.connect(filter).connect(g).connect(ac.destination);
src.start();
}

export const sfx = {
cast() { noise(0.35, 0.12, 2400); },
plop() { tone(420, 0.18, 'sine', 0.22, 140); noise(0.12, 0.08, 900); },
nibble() { tone(660, 0.08, 'sine', 0.1, 520); },
bite() { tone(880, 0.16, 'triangle', 0.25); setTimeout(() => tone(1174, 0.2, 'triangle', 0.25), 90); },
hook() { noise(0.25, 0.2, 1600); tone(300, 0.2, 'sawtooth', 0.06, 520); },
click() { tone(1900, 0.03, 'square', 0.035); },
snap() { noise(0.15, 0.3, 3200); tone(900, 0.25, 'sawtooth', 0.12, 180); },
splash() { noise(0.5, 0.22, 1100); },
coin() { tone(1318, 0.12, 'triangle', 0.18); setTimeout(() => tone(1760, 0.22, 'triangle', 0.18), 80); },
fanfare() {
[523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.2), i * 130));
},
};
