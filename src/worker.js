// The machine runs here, away from the picture.
import { Board } from './board.js'; import { build } from './firmware.js'; import { WIRES } from './net.js';
const { rom, sym } = build(), b = new Board(rom, (Math.random() * 2 ** 31 | 1) >>> 0); b.home = sym.main;
const scr = new Uint8Array(16), last = new Uint32Array(b.n), FULL = 380000; let fast = false, seenJob = 0, prog = 0, at = 0, off = 0, sig = '', sat = 0, same = 0; const LIVE = ['VP', 'REPS', 'RI', 'RN', 'IDX', 'HN', 'MP', 'TMPA'].map(n => sym[n]); const JOB = sym.JOB, PROG = sym.PROG, STEPS = 88;
let slow = false, debt = 0, prev = performance.now(), sent = 0, c0 = 0, t0 = prev, rate = 0, spend = 0;
const lv = p => b.on ? b.val[b.node[b.pin[p]]] : 0;
function report(now) {
  const act = new Uint16Array(WIRES.length), diff = new Map(); for (let i = 0; i < WIRES.length; i++) { const d = b.node[WIRES[i].pa]; if (b.out[i]) continue; if (!diff.has(d)) { diff.set(d, Math.min(65535, b.tog[d] - last[d])); last[d] = b.tog[d]; } act[i] = diff.get(d); }
  if (now - t0 > 400) { rate = Math.max(0, b.cycles - c0) / (now - t0) * 1000; c0 = b.cycles; t0 = now; }
  const beat = b.beat, c = b.cycles, age = c - Math.max(beat, 0); let state = 'off'; if (b.on) state = lv('U38.5') ? 'alarm' : b.dull && !slow ? 'still' : beat < 0 ? (c > 110000 ? 'lost' : 'boot') : age > 30000 ? 'lost' : 'run'; if (now - (b.seen || 0) > 300 && b.ticks - b.tw > 12000) { b.dull = (c - b.cw) / ((b.ticks - b.tw) / 6) < .4 && c >= b.cw; b.cw = c; b.tw = b.ticks; b.seen = now; }
  const job = b.on ? b.ram[JOB] : 0;
  if (job === 0x5b && (state === 'run' || state === 'lost')) { if (b.ram[PROG] !== prog) { prog = b.ram[PROG]; at = c; } const pc = b.cpu.pc, g = LIVE.map(a => b.ram[a]).join(); if (g !== sig) { sig = g; sat = c; same = 0; } else same++; off = pc < 0x8000 || pc >= sym.codeend ? off + 1 : 0; state = off > 3 || same > 6 && c - sat > 150000 || c - at > 1.7e6 || c < at || prog > STEPS ? 'lost' : 'sign'; }
  if (job === 0x5c && seenJob === 0x5b) postMessage({ done: { pub: b.ram.slice(sym.PUB, sym.PUB + 32), sig: b.ram.slice(sym.RES, sym.RES + 64), msg: b.ram.slice(sym.MSG, sym.MSG + len) } }); if (job === 0x5c) b.ram[JOB] = 0; seenJob = job;
  postMessage({ prog: prog / STEPS, act, scr: b.screen(scr).slice(), led: [b.on ? 1 : 0, lv('U37.5'), lv('U37.9'), lv('U38.5')], state, rate, slow, out: b.out.slice(), pc: b.cpu.pc, load: spend }, [act.buffer]);
}
const ch = new MessageChannel(); ch.port1.onmessage = () => { if (b.on && !slow) loop(); else setTimeout(loop, 6); };
// fingers are queued, so the machine gets long enough to notice each one
const queue = []; let cur = null; const held = { k: 0, b: 0 };
function fingers() { const c = b.cycles || 0; if (cur) { if (cur.up && c - cur.at > 12000 || c < cur.at) { cur.t === 'k' ? b.keys = 0 : b.btn = 0; b.touch(); cur = null; rest = c; } } else if (queue.length && (c - rest > 5000 || c < rest)) { cur = queue.shift(); cur.at = c; cur.t === 'k' ? b.keys = 1 << cur.n : b.btn = 1 << cur.n; b.touch(); } } let rest = 0, len = 0;
function loop() {
  const now = performance.now(), dt = Math.min(60, now - prev); prev = now;
  if (b.on) { const per = (slow ? 2.2 : FULL) * 12 / 1000; debt = Math.min(debt + dt * per, per * 60); fingers(); const run = fast && seenJob === 0x5b && !slow && !b.rst && !b.out.includes(1), end = now + 11; let n = 0; while (debt >= 1) { if (run && b.sprint === 0) b.sprint = 20000; b.tick(); debt--; if (!(++n & 127) && performance.now() > end) { debt = 0; break; } } }
  if (now - sent > 32) { sent = now; report(now); } ch.port2.postMessage(0);
}
onmessage = ({ data: [k, v, x] }) => {
  if (k === 'power') { b.power(v); queue.length = 0; cur = null; rest = 0; b.keys = b.btn = 0; c0 = b.cycles || 0; t0 = performance.now(); rate = 0; b.dull = false; b.cw = 0; b.tw = b.ticks; } else if (k === 'pull') { b.out[v] = x ? 1 : 0; b.wire(); } else if (k === 'all') { b.out.fill(0); b.wire(); }
  else if (k === 'down') { if (b.on && queue.length < 24) queue.push({ t: v, n: x, up: false }); } else if (k === 'up') { const e = [cur, ...queue].filter(e => e && e.t === v && e.n === x).pop(); if (e) e.up = true; } else if (k === 'reset') b.rst = v; else if (k === 'sign') { if (b.on) { b.ram.set(crypto.getRandomValues(new Uint8Array(32)), sym.SEED); b.ram.set(v, sym.MSG); len = v.length; b.ram[sym.MLEN] = len & 255; b.ram[sym.MLEN + 1] = len >> 8; b.ram[sym.MLEN + 2] = x; b.ram[JOB] = 0x5a; prog = 0; off = 0; at = b.cycles; } } else if (k === 'fast') fast = v; else if (k === 'slow') { slow = v; debt = 0; }
};
loop();
