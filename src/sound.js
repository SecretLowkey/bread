// Every sound is made on the spot.
let ac, out, hum, on = true; const now = () => ac.currentTime;
export function wake() { if (ac) { if (ac.state === 'suspended') ac.resume(); return; } ac = new AudioContext(); out = ac.createGain(); out.gain.value = on ? .5 : 0; const c = ac.createDynamicsCompressor(); out.connect(c).connect(ac.destination); }
export function mute(v) { on = !v; if (ac) out.gain.setTargetAtTime(on ? .5 : 0, now(), .03); }
const tone = (f, t, d, v, type = 'triangle', to) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0006, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); };
const puff = (t, d, f, v, q = 1) => { const n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; l.Q.value = q; g.gain.value = v; s.connect(l).connect(g).connect(out); s.start(t); };
const make = {
  down: () => { puff(now(), .03, 2600, .9); tone(190, now(), .05, .25, 'sine', 120); }, up: () => puff(now(), .02, 3600, .4),
  pull: k => { const t = now(), f = 180 + k * 300; puff(t, .05, 1500, 1.1, .7); tone(f, t, .5, .5, 'triangle', f * 1.7); tone(f * 2.01, t + .01, .25, .16, 'sine', f * 3); }, plug: k => { const t = now(); tone(520 + k * 200, t, .06, .25, 'sine', 240); puff(t + .05, .035, 1900, 1.2); tone(150, t + .05, .09, .5, 'sine', 90); },
  power: () => { const t = now(); puff(t, .05, 900, 1.3); [262, 330, 392, 523].forEach((f, i) => tone(f, t + .1 + i * .07, .32, .22)); }, off: () => { const t = now(); puff(t, .05, 800, 1.2); tone(420, t, .5, .3, 'triangle', 60); },
  alarm: () => { const t = now(); for (let i = 0; i < 6; i++) tone(i % 2 ? 620 : 880, t + i * .13, .13, .2, 'square'); }, die: () => { const t = now(); tone(330, t, .18, .25, 'square', 250); tone(220, t + .17, .5, .25, 'square', 70); }, back: () => { const t = now(); [392, 523, 659].forEach((f, i) => tone(f, t + i * .08, .25, .22)); },
};
export const play = (n, k = .5) => { if (ac && on) make[n](k); };
// a quiet tick for each step in slow motion
export const tick = h => { if (ac && on) tone(h ? 1150 : 860, now(), .03, .07, 'sine'); };
