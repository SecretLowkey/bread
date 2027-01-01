// Runs the parts list: every pin has a level, every wire joins two pins, every chip reacts to its own pins.
import { run } from './cpu.js'; import { PARTS, WIRES, PULL, TIE, POWER } from './net.js';
const Z = 2, W = 1 << 16;
export class Board {
  constructor(rom, seed = 7) {
    this.rom = rom; this.ram = new Uint8Array(32768); this.seed = seed; this.out = new Uint8Array(WIRES.length); this.on = false; this.keys = 0; this.btn = 0; this.rst = 0; this.ticks = 0; this.sprint = 0; // sprint: clocks the brain may run straight from memory, skipping the wires
   
    this.pin = {}; this.names = []; const id = p => { if (!(p in this.pin)) { this.pin[p] = this.names.length; this.names.push(p); } return this.pin[p]; };
    for (const [u, [, n]] of Object.entries(PARTS)) for (let i = 1; i <= n; i++) id(`${u}.${i}`); for (const w of WIRES) { w.pa = id(w.a); w.pb = id(w.b); } id('VCC'); id('GNDR');
    const n = this.n = this.names.length; this.node = new Int32Array(n); this.drv = new Uint8Array(n).fill(Z); this.val = new Uint8Array(n); this.pull = new Uint8Array(n); this.tog = new Uint32Array(n); this.pulled = new Uint8Array(n); this.drvs = Array(n); this.subs = Array(n);
    this.tie = new Uint8Array(n).fill(Z); for (const [p, v] of Object.entries(TIE)) this.tie[this.pin[p]] = v; for (const [u, l] of Object.entries(PULL)) for (const p of l) this.pulled[this.pin[`${u}.${p}`]] = 1;
    this.chips = []; this.byU = {}; this.make(); const m = this.chips.length; this.qa = new Int32Array(m); this.qb = new Int32Array(m); this.ql = 0; this.inq = new Uint8Array(m); this.pend = new Int32Array(n); this.pv = new Uint8Array(n); this.pl = 0; this.float = []; this.wire();
  }
  rnd() { let s = this.seed; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.seed = s; return s >>> 0; }
  // work out which pins are still joined
  wire() {
    const { n, pin } = this, up = new Int32Array(n).map((_, i) => i), find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, old = this.val.slice(), on = this.node.slice(), join = (a, b) => { a = find(a); b = find(b); if (a !== b) up[b] = a; };
    WIRES.forEach((w, i) => { if (!this.out[i]) join(w.pa, w.pb); }); for (const u in POWER) { join(pin.VCC, pin['V.' + u] ?? pin.VCC); join(pin.GNDR, pin['G.' + u] ?? pin.GNDR); }
    for (let i = 0; i < n; i++) { this.node[i] = find(i); this.drvs[i] = null; this.subs[i] = null; this.pull[i] = 0; }
    for (let i = 0; i < n; i++) { const d = this.node[i]; if (this.pulled[i]) this.pull[d] = 1; }
    const sub = {}; for (const c of this.chips) { const [v, g] = POWER[c.u] || [0, 0]; c.live = (!v || this.node[pin[`${c.u}.${v}`]] === this.node[pin.VCC]) && (!g || this.node[pin[`${c.u}.${g}`]] === this.node[pin.GNDR]); for (const p of c.o) (this.drvs[this.node[p]] ??= []).push(p); for (const p of c.i) { const l = this.subs[this.node[p]] ??= []; if (!l.includes(c.k)) l.push(c.k); } }
    for (let i = 0; i < n; i++) { const d = this.node[i]; if (d === i) this.val[i] = old[on[i]]; if (this.tie[i] !== Z) this.tiev(i, d); }
    this.float = []; for (let i = 0; i < n; i++) if (this.node[i] === i && !this.drvs[i] && this.subs[i] && !this.pull[i] && this.tied?.[i] === undefined) this.float.push(i);
    if (this.on) { for (const c of this.chips) this.wake(c.k); for (let i = 0; i < n; i++) if (this.node[i] === i) this.res(i); this.settle(); }
  }
  tiev(i, d) { (this.tied ??= {})[d] = this.tie[i]; }
  wake(k) { if (!this.inq[k]) { this.inq[k] = 1; this.qa[this.ql++] = k; } }
  res(d) { // what level does this node have now?
    const l = this.drvs[d]; let v = Z; if (this.tied && this.tied[d] !== undefined) v = this.tied[d]; else if (l) for (let i = 0; i < l.length; i++) { const q = this.drv[l[i]]; if (q !== Z) { if (v === Z) v = q; else if (v !== q) { v = 0; this.clash++; } } }
    if (v === Z) { if (this.pull[d]) v = 1; else return; }
    if (this.val[d] !== v) { this.val[d] = v; this.tog[d]++; const s = this.subs[d]; if (s) for (let i = 0; i < s.length; i++) this.wake(s[i]); }
  }
  set(p, v) { if (this.drv[p] !== v) { this.pend[this.pl] = p; this.pv[this.pl++] = v; } }
  settle() { // one gate delay at a time, so clocks and data race the way they should
    const { chips, inq, pend, pv, drv, node } = this; let g = 0;
    while (this.ql && g++ < 400) { const q = this.qa, n = this.ql; this.qa = this.qb; this.qb = q; this.ql = 0; this.pl = 0; for (let i = 0; i < n; i++) { const c = chips[q[i]]; inq[q[i]] = 0; if (c.live) c.f(); else for (const p of c.o) this.set(p, Z); } const m = this.pl; for (let i = 0; i < m; i++) { const p = pend[i]; drv[p] = pv[i]; this.res(node[p]); } this.pl = 0; }
  }
  power(on) { this.on = on; if (on) { this.t0 = this.ticks; for (let i = 0; i < 32768; i++) this.ram[i] = this.rnd(); for (let i = 0; i < this.n; i++) { this.drv[i] = Z; this.val[i] = this.pull[i]; } this.clash = 0; this.osc = 0; for (const c of this.chips) c.zero?.(); this.wire(); } else { for (const c of this.chips) if (/^U2[12]/.test(c.u)) c.zero(); this.drv.fill(Z); this.val.fill(0); } }
  add(u, i, o, f, extra = {}) { const q = p => this.pin[`${u}.${p}`], c = { u, k: this.chips.length, i: i.map(q), o: o.map(q), live: true, f: null, ...extra }; c.f = f(c); this.chips.push(c); (this.byU[u] ??= []).push(c); return c; }
  make() {
    const B = this, r = p => B.val[B.node[p]], A = (u, l, fn) => { for (const [i, o] of l) B.add(u, i, [o], c => { const [a, b, d] = c.i, q = c.o[0]; return fn === 'inv' ? () => B.set(q, r(a) ^ 1) : fn === 'nand' ? () => B.set(q, (r(a) & r(b)) ^ 1) : fn === 'and' ? () => B.set(q, r(a) & r(b)) : fn === 'or' ? () => B.set(q, r(a) | r(b)) : () => B.set(q, (r(a) & r(b) & r(d)) ^ 1); }); };
    A('U5', [[[3], 4], [[5], 6], [[9], 8], [[11], 10]], 'inv'); this.add('U5', [], [2], c => () => B.set(c.o[0], B.osc)); this.oscp = this.chips.at(-1).k;
    A('U7', [[[1], 2], [[3], 4]], 'inv'); A('U8', [[[1], 2], [[3], 4], [[5], 6], [[9], 8]], 'inv'); A('U17', [[[1], 2], [[3], 4], [[5], 6], [[9], 8], [[11], 10]], 'inv');
    const g2 = [[[1, 2], 3], [[4, 5], 6], [[9, 10], 8], [[12, 13], 11]]; A('U10', [g2[0], g2[1], g2[3]], 'nand'); A('U11', g2, 'and'); A('U12', [g2[2], g2[3]], 'or'); A('U40', g2, 'and'); A('U41', g2, 'or'); A('U18', [[[1, 2, 13], 12], [[3, 4, 5], 6]], 'nand3');
    this.add('U9', [1, 2, 3, 4, 5, 6, 11, 12], [8], c => { const l = c.i; return () => { let v = 1; for (let i = 0; i < 8; i++) v &= r(l[i]); B.set(c.o[0], v ^ 1); }; });
    this.add('U13', [1, 2, 3, 4, 5, 6], [15, 14, 13, 12, 11, 10, 9, 7], c => { const [a, b, d, e, f, g] = c.i; return () => { const k = !r(e) && !r(f) && r(g) ? r(a) | r(b) << 1 | r(d) << 2 : -1; for (let i = 0; i < 8; i++) B.set(c.o[i], i === k ? 0 : 1); }; });
    this.add('U39', [1, 2, 3, 15], [4], c => { const [s, a, b, e] = c.i; return () => B.set(c.o[0], r(e) ? 0 : r(s) ? r(b) : r(a)); });
    for (const u of ['U4', 'U14', 'U15']) this.add(u, [1, 19, 2, 3, 4, 5, 6, 7, 8, 9], [18, 17, 16, 15, 14, 13, 12, 11], c => () => { const on = !r(c.i[0]) && !r(c.i[1]); for (let i = 0; i < 8; i++) B.set(c.o[i], on ? r(c.i[i + 2]) : Z); });
    this.add('U19', [1, 2, 4, 6], [18, 16, 14], c => () => { const on = !r(c.i[0]); for (let i = 0; i < 3; i++) B.set(c.o[i], on ? r(c.i[i + 1]) : Z); });
    this.add('U44', [1, 11, 2, 3, 4, 5, 6, 7, 8, 9], [19, 18, 17, 16, 15, 14, 13, 12], c => { let q = 0; return () => { if (r(c.i[1])) { q = 0; for (let i = 0; i < 8; i++) q |= r(c.i[i + 2]) << i; } const on = !r(c.i[0]); for (let i = 0; i < 8; i++) B.set(c.o[i], on ? q >> i & 1 : Z); }; });
    const ff = (u, [clr, d, clk, pre, q, qn]) => this.add(u, [clr, d, clk, pre], [q, qn], c => { let s = 0, l = 1; c.zero = () => { s = B.rnd() & 1; l = 1; }; return () => { const k = r(c.i[2]); if (!r(c.i[0])) s = 0; else if (!r(c.i[3])) s = 1; else if (k && !l) s = r(c.i[1]); l = k; B.set(c.o[0], s); B.set(c.o[1], s ^ 1); }; });
    for (const u of ['U6', 'U45', 'U37']) { ff(u, [1, 2, 3, 4, 5, 6]); ff(u, [13, 12, 11, 10, 9, 8]); } ff('U38', [1, 2, 3, 4, 5, 6]);
    this.add('U16', [1, 11, 3, 4, 7, 8, 13, 14, 17, 18], [2, 5, 6, 9, 12, 15, 16, 19], c => { let s = 0, l = 1; c.zero = () => { s = B.rnd() & 255; l = 1; }; return () => { const k = r(c.i[1]); if (!r(c.i[0])) s = 0; else if (k && !l) { s = 0; for (let i = 0; i < 8; i++) s |= r(c.i[i + 2]) << i; } l = k; for (let i = 0; i < 8; i++) B.set(c.o[i], s >> i & 1); }; });
    const ad = l => { let a = 0; for (let i = 0; i < l.length; i++) a |= r(l[i]) << i; return a; }, D = [11, 12, 13, 15, 16, 17, 18, 19];
    this.add('U3', [20, 22, 10, 9, 8, 7, 6, 5, 4, 3, 25, 24, 21, 23, 2, 26, 27], D, c => { const l = c.i.slice(2); return () => { if (r(c.i[0]) | r(c.i[1])) { for (let i = 0; i < 8; i++) B.set(c.o[i], Z); return; } const v = B.rom[ad(l)]; for (let i = 0; i < 8; i++) B.set(c.o[i], v >> i & 1); }; });
    this.add('U2', [20, 22, 27, 10, 9, 8, 7, 6, 5, 4, 3, 25, 24, 21, 23, 2, 26, 1, ...D], D, c => { const l = c.i.slice(3, 18), d = c.i.slice(18); return () => { const on = !r(c.i[0]); if (on && !r(c.i[2])) { B.ram[ad(l)] = ad(d); for (let i = 0; i < 8; i++) B.set(c.o[i], Z); return; } if (!on || r(c.i[1])) { for (let i = 0; i < 8; i++) B.set(c.o[i], Z); return; } const v = B.ram[ad(l)]; for (let i = 0; i < 8; i++) B.set(c.o[i], v >> i & 1); }; });
    // the brain
    const ap = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25], dp = [33, 32, 31, 30, 29, 28, 27, 26];
    this.add('U1', [37, 40, 2, 36, 4, 6], [...ap, 34, ...dp], c => { const d = dp.map(p => B.pin['U1.' + p]), st = B.cpu = {}; let g = null, w = 0, l = 0, nm = 1; c.zero = () => { g = null; w = B.rnd() & 0xffff; l = 0; B.cycles = 0; B.beat = -1; st.a = B.rnd() & 255; st.x = B.rnd() & 255; st.y = B.rnd() & 255; st.sp = B.rnd() & 255; st.stopped = 0; };
      const show = () => { const be = r(c.i[3]); for (let i = 0; i < 16; i++) B.set(c.o[i], be ? w >> i & 1 : Z); B.set(c.o[16], be ? (w & W ? 0 : 1) : Z); }, rel = () => { for (let i = 17; i < 25; i++) if (B.drv[c.o[i]] !== Z) B.set(c.o[i], Z); };
      return () => { const k = r(c.i[0]); if (!r(c.i[1])) { if (g || l !== k) { g = null; w = 0xffff; st.stopped = 0; show(); rel(); } l = k; return; } const n = r(c.i[5]); if (nm && !n) st.nmi = 1; nm = n; st.irq = !r(c.i[4]);
        if (k && !l) { if (w & W && g) for (let i = 0; i < 8; i++) B.set(c.o[17 + i], w >> 17 + i & 1); } else if (!k && l) { B.cycles++; if (!g) { g = run(st); w = g.next().value; } else if (r(c.i[2]) || w & W) { let v = 0; for (let i = 0; i < 8; i++) v |= r(d[i]) << i; w = g.next(v).value; if (B.sprint > 0) { while (B.sprint-- > 0 && !st.stopped) { const a = w & 0xffff; if (a > 0x3fff && a < 0x8000) break; B.cycles++; if (w & W) { if (a < 0x4000) B.ram[a] = w >> 17; w = g.next(0).value; } else w = g.next(a < 0x8000 ? B.ram[a] : B.rom[a & 0x7fff]).value; } B.sprint = 0; } if (st.sync && st.pc === B.home) B.beat = B.cycles; } show(); rel(); } l = k; }; });
    // two screen drivers in a row
    for (const u of ['U21', 'U22']) this.add(u, [1, 13, 12, 19], [24], c => { c.reg = new Uint8Array(16); let sh = 0, lc = 0, ll = 0; c.zero = () => { c.reg.fill(0); sh = 0; lc = ll = 0; }; return () => { if (!r(c.i[3])) { c.reg.fill(0); B.set(c.o[0], Z); return; } const k = r(c.i[1]), ld = r(c.i[2]); if (k && !lc) sh = (sh << 1 | r(c.i[0])) & 0x1ffff; if (!k && lc) B.set(c.o[0], sh >> 15 & 1); if (ld && !ll) c.reg[sh >> 8 & 15] = sh & 255; lc = k; ll = ld; }; });
    // things you touch, and the slow analogue bits
    this.add('KP', [1, 2, 3, 4], [5, 6, 7, 8], c => () => { for (let k = 0; k < 4; k++) { let v = Z; for (let j = 0; j < 4; j++) if (B.keys >> j * 4 + k & 1 && !r(c.i[j])) v = 0; B.set(c.o[k], v); } });
    this.add('BT', [], [1, 2, 3, 4, 5], c => () => { for (let i = 0; i < 5; i++) B.set(c.o[i], B.btn >> i & 1 ? 0 : Z); }); this.add('SW', [], [1], c => () => B.set(c.o[0], B.ticks - B.t0 > 600 ? 1 : 0)); this.add('RC', [2], [1], c => { let t = 0; c.step = () => { const k = r(c.i[0]) && !B.rst; t = k ? t + 1 : 0; c.full = t > 300; B.set(c.o[0], c.full ? 1 : 0); }; c.zero = () => { t = 0; c.full = false; }; return () => { if (!r(c.i[0])) { t = 0; c.full = false; } B.set(c.o[0], t > 300 ? 1 : 0); }; });
    this.add('PS', [1], [2], c => () => B.set(c.o[0], r(c.i[0]) ? 1 : 0)); this.rc = this.byU.RC[0]; this.hand = ['KP', 'BT', 'SW'].map(u => this.byU[u][0].k);
  }
  touch() { for (const k of this.hand) this.wake(k); }
  tick() { // half a master beat
    this.osc ^= 1; this.wake(this.oscp); if (this.osc) { this.ticks++; const t = this.ticks - this.t0; if (t === 601) this.touch(); if (!(t & 15) && (this.rst || !this.rc.full)) { for (let i = 0; i < 16; i++) this.rc.step(); this.wake(this.rc.k); } if (this.float.length && !(t & 7)) for (const d of this.float) if (this.rnd() % 5 === 0) { this.val[d] ^= 1; this.tog[d]++; for (const k of this.subs[d]) this.wake(k); } } this.settle();
  }
  // which strokes of the sixteen digits are lit, worked out from the drivers and the wires to the screen
  screen(o) { const P = this.pin, N = this.node; for (let u = 0; u < 2; u++) { const c = this.byU['U2' + (u + 1)][0], R = c.reg, on = this.on && c.live && R[12] & 1, all = this.on && c.live && R[15] & 1, lim = R[11] & 7; for (let d = 0; d < 8; d++) { let m = 0; if ((on || all) && N[P[`U2${u + 1}.${DIG[d]}`]] === N[P[`PN.${u * 16 + d + 9}`]] && (all || d <= lim)) { const v = all ? 255 : R[9] >> d & 1 ? CODE[R[d + 1] & 15] | R[d + 1] & 128 : R[d + 1]; for (let s = 0; s < 8; s++) if (v & (s === 7 ? 128 : 64 >> s) && N[P[`U2${u + 1}.${SEG[s]}`]] === N[P[`PN.${u * 16 + s + 1}`]]) m |= 1 << s; } o[u * 8 + d] = m; } } return o; }
}
const DIG = [2, 11, 6, 7, 3, 10, 5, 8], SEG = [14, 16, 20, 23, 21, 15, 17, 22], CODE = [0x7e, 0x30, 0x6d, 0x79, 0x33, 0x5b, 0x5f, 0x70, 0x7f, 0x7b, 1, 0x4f, 0x37, 0x0e, 0x67, 0];
