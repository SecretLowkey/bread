import { Board } from '../src/board.js'; import { build } from '../src/firmware.js'; import { WIRES } from '../src/net.js';
const { rom, used } = build(); console.log('program:', used, 'bytes,', WIRES.length, 'wires');
const L = { 0: ' ', 0x40: '-', 0x3f: '0', 6: '1', 0x5b: '2', 0x4f: '3', 0x66: '4', 0x6d: '5', 0x7d: '6', 7: '7', 0x7f: '8', 0x6f: '9', 0x77: 'A', 0x7c: 'b', 0x39: 'C', 0x5e: 'd', 0x79: 'E', 0x71: 'F', 0x76: 'H', 0x38: 'L', 0x50: 'r', 0x54: 'n', 0x5c: 'o', 0x78: 't', 0x1c: 'u', 0x73: 'P', 0x75: 'K', 0x10: 'i', 4: 'i', 0x37: 'M' };
const o = new Uint8Array(16), read = b => [...b.screen(o)].map(v => L[v] ?? '?').join(''), go = (b, c) => { const e = b.ticks + c * 6; while (b.ticks < e) b.tick(); };
let bad = 0; const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) bad++; };
const until = (b, f, max = 400000) => { const s = b.ticks; while ((b.ticks - s) / 6 < max) { go(b, 500); if (f(read(b))) return true; } return false; };
const tap = (b, k) => { b.keys = 1 << k; b.touch(); go(b, 9000); b.keys = 0; b.touch(); go(b, 9000); }, press = (b, k) => { b.btn = 1 << k; b.touch(); go(b, 9000); b.btn = 0; b.touch(); go(b, 3000); };
const fresh = () => { const b = new Board(rom); b.power(true); return b; };
let b = fresh(); go(b, 200); b.clash = 0; const t = performance.now(); go(b, 50000); const ms = performance.now() - t; console.log('whole board:', (50000 / ms).toFixed(0), 'thousand brain clocks a second; clashes', b.clash);
ok(until(b, s => s.trim() === 'brEAd'), 'boots and says bread after ' + Math.round(b.ticks / 6) + ' clocks: [' + read(b) + ']'); ok(until(b, s => s.trim() === '-'), 'waits for a key');
for (const k of [0, 13, 7, 15]) tap(b, k); ok(read(b).trim() === '10bd', 'typed 1 0 b d: [' + read(b) + ']');
press(b, 2); ok(read(b).trim() === '10b', 'BACK: [' + read(b) + ']'); press(b, 0); go(b, 20000);
const crc = a => { let c = -1; for (const x of a) { c ^= x; for (let i = 0; i < 8; i++) c = c & 1 ? c >>> 1 ^ 0xedb88320 : c >>> 1; } return (~c >>> 0).toString(16).padStart(8, '0'); }; ok(read(b).slice(8).toLowerCase() === crc([1, 0, 11]), `ENTER fingerprint [${read(b)}] should be ${crc([1, 0, 11])}`);
press(b, 1); ok(until(b, s => /^ +\d+$/.test(s)), 'counts [' + read(b) + ']'); { const a = +read(b); go(b, 60000); ok(+read(b) > a, 'keeps counting ' + a + ' > ' + +read(b)); }
press(b, 1); ok(until(b, s => /\?/.test(s)), 'snake'); press(b, 1); ok(until(b, s => /PriME.* 1[37]$/.test(s), 900000), 'primes [' + read(b) + ']');
press(b, 3); go(b, 15000); ok(read(b).trim() === 'LoCKEd', 'locks [' + read(b) + ']'); ok(b.ram[0x4000] === 0x42, 'safe holds 42'); press(b, 4); go(b, 20000); ok(read(b).trim() === '' && b.ram[0x4000] === 0x42, 'theft stopped by hardware, screen dark'); ok(b.val[b.node[b.pin['U38.5']]] === 1, 'alarm light on');
{ const c = fresh(); until(c, s => s.trim() === '-'); const a = WIRES.find(w => w.net === 'A3').id; c.out[a] = 1; c.wire(); go(c, 20000); c.out[a] = 0; c.wire(); c.rst = 1; go(c, 2000); c.rst = 0; ok(until(c, s => s.trim() === 'brEAd'), 'RESET button brings a lost machine back'); }
ok(b.clash === 0, 'no two chips ever fought over a wire'); b.power(false); b.power(true); ok(until(b, s => s.trim() === 'brEAd'), 'power cut brings it back');
// pull every wire, one at a time, and see what the machine does; then put it back and reset
if (!process.argv.includes('quick')) {
  const t0 = performance.now(), res = {}, never = []; b = fresh(); until(b, s => s.trim() === 'brEAd');
  for (const w of WIRES) { b.out[w.id] = 1; b.wire(); go(b, 300); b.power(false); b.power(true); const up = until(b, s => s.trim() === 'brEAd', 75000); (res[up ? 'still boots' : 'dead'] ??= []).push(w.net); b.out[w.id] = 0; b.wire(); }
  console.log('pulled at power-on:', Object.entries(res).map(([k, v]) => `${v.length} ${k}`).join(', ')); console.log('still boots without:', [...new Set(res['still boots'])].join(' ')); b.power(false); b.power(true); ok(until(b, s => s.trim() === 'brEAd'), 'all wires back: boots again'); console.log(((performance.now() - t0) / 1000).toFixed(0) + 's');
}
process.exit(bad ? 1 : 0);
