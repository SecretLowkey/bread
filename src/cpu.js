// A 65C02, one bus access per clock. The generator yields what the pins do and receives what the data pins read.
// yielded word: bits 0-15 address, bit 16 write, bits 17-24 data out
const W = 1 << 16;
const IMM = 1, ZP = 2, ZPX = 3, ZPY = 4, ABS = 5, ABX = 6, ABY = 7, IND = 8, IZX = 9, IZY = 10, ACC = 11;
const ops = ['ORA', 'AND', 'EOR', 'ADC', 'STA', 'LDA', 'CMP', 'SBC', 'ASL', 'ROL', 'LSR', 'ROR', 'INC', 'DEC', 'STX', 'STY', 'STZ', 'LDX', 'LDY', 'CPX', 'CPY', 'BIT', 'TSB', 'TRB', 'NOP'];
export const OP = Object.fromEntries(ops.map((n, i) => [n, i + 1]));
// every opcode that reads or writes memory: [name, mode]
export const MEM = new Array(256).fill(null), put = (n, m) => { for (const [c, mode] of m) MEM[c] = [n, mode]; };
['ORA', 'AND', 'EOR', 'ADC', 'STA', 'LDA', 'CMP', 'SBC'].forEach((n, i) => { const b = i << 5; put(n, [[b + 1, IZX], [b + 5, ZP], [b + 9, IMM], [b + 13, ABS], [b + 17, IZY], [b + 18, IND], [b + 21, ZPX], [b + 25, ABY], [b + 29, ABX]]); });
MEM[0x89] = ['BIT', IMM];
['ASL', 'ROL', 'LSR', 'ROR'].forEach((n, i) => { const b = i << 5; put(n, [[b + 6, ZP], [b + 10, ACC], [b + 14, ABS], [b + 22, ZPX], [b + 30, ABX]]); });
put('INC', [[0xe6, ZP], [0xee, ABS], [0xf6, ZPX], [0xfe, ABX], [0x1a, ACC]]); put('DEC', [[0xc6, ZP], [0xce, ABS], [0xd6, ZPX], [0xde, ABX], [0x3a, ACC]]);
put('STX', [[0x86, ZP], [0x8e, ABS], [0x96, ZPY]]); put('STY', [[0x84, ZP], [0x8c, ABS], [0x94, ZPX]]); put('STZ', [[0x64, ZP], [0x74, ZPX], [0x9c, ABS], [0x9e, ABX]]);
put('LDX', [[0xa2, IMM], [0xa6, ZP], [0xae, ABS], [0xb6, ZPY], [0xbe, ABY]]); put('LDY', [[0xa0, IMM], [0xa4, ZP], [0xac, ABS], [0xb4, ZPX], [0xbc, ABX]]);
put('CPX', [[0xe0, IMM], [0xe4, ZP], [0xec, ABS]]); put('CPY', [[0xc0, IMM], [0xc4, ZP], [0xcc, ABS]]); put('BIT', [[0x24, ZP], [0x2c, ABS], [0x34, ZPX], [0x3c, ABX]]);
put('TSB', [[0x04, ZP], [0x0c, ABS]]); put('TRB', [[0x14, ZP], [0x1c, ABS]]); put('NOP', [[0x44, ZP], [0x54, ZPX], [0xd4, ZPX], [0xf4, ZPX], [0xdc, ABS], [0xfc, ABS], [0x5c, ABS], ...[0x02, 0x22, 0x42, 0x62, 0x82, 0xc2, 0xe2].map(c => [c, IMM])]);
export const MODES = { IMM, ZP, ZPX, ZPY, ABS, ABX, ABY, IND, IZX, IZY, ACC };
const opn = new Uint8Array(256), mod = new Uint8Array(256); MEM.forEach((m, c) => { if (m) { opn[c] = OP[m[0]]; mod[c] = m[1]; } });
const STORE = n => n === 5 || (n >= 15 && n <= 17), RMW = n => (n >= 9 && n <= 14) || n === 23 || n === 24;

export function* run(s) {
  let a = s.a | 0, x = s.x | 0, y = s.y | 0, sp = s.sp ?? 0xff, pc = 0, n = 0, z = 1, c = 0, v = 0, d = 0, i = 1, t, lo, hi, ea, op, m, k, r;
  const P = () => (n & 0x80) | (v ? 0x40 : 0) | 0x20 | (d ? 8 : 0) | (i ? 4 : 0) | (z ? 0 : 2) | c, setP = q => { n = q; v = q & 0x40; d = q & 8; i = q & 4; z = q & 2 ? 0 : 1; c = q & 1; };
  // reset: seven clocks, the last two fetch the start address
  yield 0xffff; yield 0xffff; yield 0x100 | sp; sp = sp - 1 & 255; yield 0x100 | sp; sp = sp - 1 & 255; yield 0x100 | sp; sp = sp - 1 & 255; lo = yield 0xfffc; hi = yield 0xfffd; pc = lo | hi << 8;
  for (;;) {
    if (s.nmi || (s.irq && !i)) { const vec = s.nmi ? 0xfffa : 0xfffe; s.nmi = 0; yield pc; yield pc; yield 0x100 | sp | W | (pc >> 8) << 17; sp = sp - 1 & 255; yield 0x100 | sp | W | (pc & 255) << 17; sp = sp - 1 & 255; yield 0x100 | sp | W | P() << 17; sp = sp - 1 & 255; i = 1; d = 0; lo = yield vec; hi = yield vec + 1; pc = lo | hi << 8; }
    s.pc = pc; s.sync = 1; op = yield pc; s.sync = 0; pc = pc + 1 & 0xffff; k = opn[op];
    if (k) {
      m = mod[op];
      if (m === ACC) { yield pc; t = a; if (k === 9) { c = t >> 7; t = t << 1 & 255; } else if (k === 10) { r = t << 1 | c; c = r >> 8; t = r & 255; } else if (k === 11) { c = t & 1; t >>= 1; } else if (k === 12) { r = t | c << 8; c = r & 1; t = r >> 1; } else if (k === 13) t = t + 1 & 255; else t = t - 1 & 255; a = n = z = t; continue; }
      const st = STORE(k), rm = RMW(k);
      if (m === IMM) { ea = pc; pc = pc + 1 & 0xffff; }
      else if (m <= ZPY) { ea = yield pc; pc = pc + 1 & 0xffff; if (m !== ZP) { yield ea; ea = ea + (m === ZPX ? x : y) & 255; } }
      else if (m <= ABY) { lo = yield pc; pc = pc + 1 & 0xffff; hi = yield pc; pc = pc + 1 & 0xffff; ea = lo | hi << 8; if (m !== ABS) { r = m === ABX ? x : y; if (lo + r > 255 || st || (rm && k > 12)) yield pc - 1 & 0xffff; ea = ea + r & 0xffff; } }
      else { t = yield pc; pc = pc + 1 & 0xffff; if (m === IZX) { yield t; t = t + x & 255; } lo = yield t; hi = yield t + 1 & 255; ea = lo | hi << 8; if (m === IZY) { if (lo + y > 255 || st) yield pc - 1 & 0xffff; ea = ea + y & 0xffff; } }
      if (st) { yield ea | W | (k === 5 ? a : k === 15 ? x : k === 16 ? y : 0) << 17; continue; }
      t = yield ea;
      switch (k) {
        case 1: a = n = z = a | t; break; case 2: a = n = z = a & t; break; case 3: a = n = z = a ^ t; break;
        case 4: case 8: {
          const b = k === 4 ? t : t ^ 255; r = a + b + c; v = ~(a ^ b) & (a ^ r) & 0x80;
          if (d) { yield ea; if (k === 4) { let l = (a & 15) + (t & 15) + c; if (l > 9) l = (l + 6 & 15) + 16; r = (a & 0xf0) + (t & 0xf0) + l; v = ~(a ^ t) & (a ^ r) & 0x80; if (r > 0x9f) r += 0x60; c = r > 255 ? 1 : 0; } else { const l = (a & 15) - (t & 15) + c - 1; let q = a - t + c - 1; c = r > 255 ? 1 : 0; if (q < 0) q -= 0x60; if (l < 0) q -= 6; r = q; } }
          else c = r >> 8; a = n = z = r & 255; break; }
        case 6: a = n = z = t; break; case 18: x = n = z = t; break; case 19: y = n = z = t; break;
        case 7: case 20: case 21: r = (k === 7 ? a : k === 20 ? x : y) - t; c = r >= 0 ? 1 : 0; n = z = r & 255; break;
        case 22: z = a & t; if (m !== IMM) { n = t; v = t & 0x40; } break;
        case 25: if (op === 0x5c) { yield 0xffff; yield 0xffff; yield 0xffff; yield 0xffff; } break;
        default: {
          yield ea; if (k === 9) { c = t >> 7; t = t << 1 & 255; } else if (k === 10) { r = t << 1 | c; c = r >> 8; t = r & 255; } else if (k === 11) { c = t & 1; t >>= 1; } else if (k === 12) { r = t | c << 8; c = r & 1; t = r >> 1; } else if (k === 13) t = t + 1 & 255; else if (k === 14) t = t - 1 & 255; else if (k === 23) { z = a & t; t |= a; } else { z = a & t; t &= ~a; }
          if (k < 15) n = z = t; yield ea | W | t << 17; }
      }
      continue;
    }
    if ((op & 7) === 7) { // the bit instructions: RMB SMB BBR BBS
      const bit = 1 << (op >> 4 & 7), set = op & 0x80; ea = yield pc; pc = pc + 1 & 0xffff; t = yield ea; yield ea;
      if (op & 8) { lo = yield pc; pc = pc + 1 & 0xffff; if (!!(t & bit) === !!set) { yield pc; ea = pc + (lo << 24 >> 24) & 0xffff; if ((ea ^ pc) & 0xff00) yield pc; pc = ea; } } else yield ea | W | (set ? t | bit : t & ~bit) << 17; continue;
    }
    if ((op & 0x1f) === 0x10 || op === 0x80) {
      lo = yield pc; pc = pc + 1 & 0xffff; let go; switch (op) { case 0x10: go = !(n & 0x80); break; case 0x30: go = n & 0x80; break; case 0x50: go = !v; break; case 0x70: go = v; break; case 0x90: go = !c; break; case 0xb0: go = c; break; case 0xd0: go = z; break; case 0xf0: go = !z; break; default: go = 1; }
      if (go) { yield pc; ea = pc + (lo << 24 >> 24) & 0xffff; if ((ea ^ pc) & 0xff00) yield pc; pc = ea; } continue;
    }
    switch (op) {
      case 0x00: yield pc; pc = pc + 1 & 0xffff; yield 0x100 | sp | W | (pc >> 8) << 17; sp = sp - 1 & 255; yield 0x100 | sp | W | (pc & 255) << 17; sp = sp - 1 & 255; yield 0x100 | sp | W | (P() | 0x10) << 17; sp = sp - 1 & 255; i = 1; d = 0; lo = yield 0xfffe; hi = yield 0xffff; pc = lo | hi << 8; break;
      case 0x20: lo = yield pc; pc = pc + 1 & 0xffff; yield 0x100 | sp; yield 0x100 | sp | W | (pc >> 8) << 17; sp = sp - 1 & 255; yield 0x100 | sp | W | (pc & 255) << 17; sp = sp - 1 & 255; hi = yield pc; pc = lo | hi << 8; break;
      case 0x60: yield pc; yield 0x100 | sp; sp = sp + 1 & 255; lo = yield 0x100 | sp; sp = sp + 1 & 255; hi = yield 0x100 | sp; pc = lo | hi << 8; yield pc; pc = pc + 1 & 0xffff; break;
      case 0x40: yield pc; yield 0x100 | sp; sp = sp + 1 & 255; setP(yield 0x100 | sp); sp = sp + 1 & 255; lo = yield 0x100 | sp; sp = sp + 1 & 255; hi = yield 0x100 | sp; pc = lo | hi << 8; break;
      case 0x4c: lo = yield pc; hi = yield pc + 1 & 0xffff; pc = lo | hi << 8; break;
      case 0x6c: case 0x7c: lo = yield pc; hi = yield pc + 1 & 0xffff; yield pc + 1 & 0xffff; ea = (lo | hi << 8) + (op === 0x7c ? x : 0) & 0xffff; lo = yield ea; hi = yield ea + 1 & 0xffff; pc = lo | hi << 8; break;
      case 0x48: case 0xda: case 0x5a: case 0x08: yield pc; yield 0x100 | sp | W | (op === 0x48 ? a : op === 0xda ? x : op === 0x5a ? y : P() | 0x10) << 17; sp = sp - 1 & 255; break;
      case 0x68: case 0xfa: case 0x7a: case 0x28: yield pc; yield 0x100 | sp; sp = sp + 1 & 255; t = yield 0x100 | sp; if (op === 0x28) setP(t); else { n = z = t; if (op === 0x68) a = t; else if (op === 0xfa) x = t; else y = t; } break;
      case 0xdb: for (;;) { s.stopped = 1; yield pc; } case 0xcb: yield pc; yield pc; while (!s.irq && !s.nmi) yield pc; break;
      default: if ((op & 15) === 3 || (op & 15) === 11) break; // one-clock NOPs
        yield pc; switch (op) { case 0x18: c = 0; break; case 0x38: c = 1; break; case 0x58: i = 0; break; case 0x78: i = 1; break; case 0xb8: v = 0; break; case 0xd8: d = 0; break; case 0xf8: d = 1; break; case 0xaa: x = n = z = a; break; case 0xa8: y = n = z = a; break; case 0x8a: a = n = z = x; break; case 0x98: a = n = z = y; break; case 0xba: x = n = z = sp; break; case 0x9a: sp = x; break; case 0xe8: x = n = z = x + 1 & 255; break; case 0xc8: y = n = z = y + 1 & 255; break; case 0xca: x = n = z = x - 1 & 255; break; case 0x88: y = n = z = y - 1 & 255; break; }
    }
  }
}
