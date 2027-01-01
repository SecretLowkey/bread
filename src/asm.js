// A small two-pass assembler for the 65C02.
import { MEM, MODES as M } from './cpu.js';
const T = {}; MEM.forEach((m, c) => { if (m && m[0] !== 'NOP') (T[m[0]] ??= {})[m[1]] = c; });
const IMP = { BRK: 0, RTI: 0x40, RTS: 0x60, PHP: 8, PLP: 0x28, PHA: 0x48, PLA: 0x68, PHX: 0xda, PLX: 0xfa, PHY: 0x5a, PLY: 0x7a, CLC: 0x18, SEC: 0x38, CLI: 0x58, SEI: 0x78, CLV: 0xb8, CLD: 0xd8, SED: 0xf8, TAX: 0xaa, TAY: 0xa8, TXA: 0x8a, TYA: 0x98, TSX: 0xba, TXS: 0x9a, INX: 0xe8, INY: 0xc8, DEX: 0xca, DEY: 0x88, NOP: 0xea, STP: 0xdb, WAI: 0xcb };
const REL = { BPL: 0x10, BMI: 0x30, BVC: 0x50, BVS: 0x70, BCC: 0x90, BCS: 0xb0, BNE: 0xd0, BEQ: 0xf0, BRA: 0x80 };
export function assemble(src, size = 0x8000, base = 0x8000) {
  const sym = {}, lines = src.split('\n').map((l, i) => [l.replace(/;.*/, '').trim(), i + 1]).filter(l => l[0]); let out, used;
  const val = (e, pass) => { let t = 0, sign = 1, hl = 0; e = e.trim(); if (/^[<>]/.test(e)) { hl = e[0]; e = e.slice(1); } for (const p of e.match(/[+-]|[^+-]+/g) || []) { if (p === '+') { sign = 1; continue; } if (p === '-') { sign = -1; continue; } const q = p.trim(); let n = /^\$/.test(q) ? parseInt(q.slice(1), 16) : /^%/.test(q) ? parseInt(q.slice(1), 2) : /^\d+$/.test(q) ? +q : /^'.'$/.test(q) ? q.charCodeAt(1) : sym[q]; if (n === undefined) { if (pass) throw Error('unknown ' + q); n = 0xffff; } t += sign * n; sign = 1; } return hl === '<' ? t & 255 : hl === '>' ? t >> 8 & 255 : t; };
  for (let pass = 0; pass < 2; pass++) {
    out = new Uint8Array(size).fill(0xff); used = 0; let pc = base; const emit = b => { out[pc - base] = b; pc++; used++; };
    for (const [line, no] of lines) try {
      let l = line, q; if (q = l.match(/^(\w+)\s*=\s*(.+)$/)) { sym[q[1]] = val(q[2], pass); continue; }
      while (q = l.match(/^(\w+):\s*/)) { sym[q[1]] = pc; l = l.slice(q[0].length); } if (!l) continue;
      const [, op, arg = ''] = l.match(/^(\.?\w+)\s*(.*)$/), O = op.toUpperCase();
      if (O === '.ORG') { pc = val(arg, 1); continue; } if (O === '.BYTE') { for (const e of arg.split(',')) emit(val(e, pass) & 255); continue; } if (O === '.WORD') { for (const e of arg.split(',')) { const v = val(e, pass); emit(v & 255); emit(v >> 8 & 255); } continue; }
      if (O in IMP && !arg) { emit(IMP[O]); continue; }
      if (O in REL) { const d = val(arg, pass) - (pc + 2); if (pass && (d < -128 || d > 127)) throw Error('branch too far'); emit(REL[O]); emit(d & 255); continue; }
      if (q = O.match(/^BB([RS])([0-7])$/)) { const [zp, to] = arg.split(','); const d = val(to, pass) - (pc + 3); if (pass && (d < -128 || d > 127)) throw Error('branch too far'); emit((q[1] === 'S' ? 0x8f : 0x0f) | q[2] << 4); emit(val(zp, pass)); emit(d & 255); continue; }
      if (q = O.match(/^(RMB|SMB)([0-7])$/)) { emit((q[1] === 'SMB' ? 0x87 : 7) | q[2] << 4); emit(val(arg, pass)); continue; }
      const word = (c, e) => { const v = val(e, pass); emit(c); emit(v & 255); emit(v >> 8 & 255); }, byte = (c, e) => { emit(c); emit(val(e, pass) & 255); };
      if (O === 'JSR') { word(0x20, arg); continue; } if (O === 'JMP') { if (q = arg.match(/^\((.+),\s*x\)$/i)) word(0x7c, q[1]); else if (q = arg.match(/^\((.+)\)$/)) word(0x6c, q[1]); else word(0x4c, arg); continue; }
      const t = T[O]; if (!t) throw Error('unknown instruction ' + op);
      if (!arg || /^a$/i.test(arg)) { emit(t[M.ACC]); continue; } if (arg[0] === '#') { byte(t[M.IMM], arg.slice(1)); continue; }
      if (q = arg.match(/^\((.+),\s*x\)$/i)) { byte(t[M.IZX], q[1]); continue; } if (q = arg.match(/^\((.+)\)\s*,\s*y$/i)) { byte(t[M.IZY], q[1]); continue; } if (q = arg.match(/^\((.+)\)$/)) { byte(t[M.IND], q[1]); continue; }
      q = arg.match(/^(.+?)\s*(?:,\s*([xy]))?$/i); const ix = (q[2] || '').toLowerCase(), v = val(q[1], pass), z = ix === 'x' ? M.ZPX : ix === 'y' ? M.ZPY : M.ZP, w = ix === 'x' ? M.ABX : ix === 'y' ? M.ABY : M.ABS;
      if (v < 256 && t[z] !== undefined) byte(t[z], q[1]); else if (t[w] !== undefined) word(t[w], q[1]); else throw Error('bad mode');
    } catch (e) { throw Error(`line ${no}: ${line}\n${e.message}`); }
  }
  return { rom: out, sym, used };
}
