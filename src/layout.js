// Where everything sits. One unit is one breadboard hole. Our own arrangement.
export const BOARDS = [[-34, -41], [34, -41], [-34, -19], [34, -19], [-34, 3], [34, 3]];
const rows = [['U5', 'U6', 'U45', 'U7', 'U1'], ['U4', 'U44', 'U3', 'U2'], ['U8', 'U9', 'U10', 'U11', 'U12', 'U13'], ['U14', 'U15', 'U16', 'U17', 'U18'], ['U37', 'U38', 'U39', 'U40', 'U41', 'U19'], ['SW', 'RC', 'U21', 'U22', 'PS']];
const size = { U1: 40, U2: 28, U3: 28, U4: 20, U44: 20, U13: 16, U14: 20, U15: 20, U16: 20, U19: 20, U21: 24, U22: 24, U39: 16, SW: 6, RC: 4, PS: 4 };
export const PLACE = {};
rows.forEach((r, b) => { const w = r.map(u => (size[u] || 14) / 2), sum = w.reduce((a, c) => a + c), gap = Math.min(5, Math.floor((61 - sum) / (r.length - 1))); let x = -Math.floor((sum + gap * (r.length - 1)) / 2); r.forEach((u, i) => { PLACE[u] = { b, x: BOARDS[b][0] + x, z: BOARDS[b][1], n: size[u] || 14, wide: (size[u] || 14) >= 24 ? 3.5 : 1.5, len: w[i], small: !/^U/.test(u) }; x += w[i] + gap; }); });
export const SCREEN = { x: -20.5, z: 24, pitch: 5.7, w: 95 }, PAD = { x: 49, z: 34, p: 7.4 }, KEYS = { z: 42, x0: -61, p: 14.25 };
// the sockets where the screen, the keypad and the buttons plug in: first pin, pins, spacing
export const PLUGS = { PN: [SCREEN.x - 46, 32, 92 / 31, SCREEN.z - 7.3], KP: [PAD.x - 7, 8, 2, PAD.z - 15.9], BT: [27.6, 5, .85, KEYS.z - 4.8] }, PLUG_Y = 3.3;
export function pin(name) { // where a pin touches the board, and which way its free holes run
  const [u, s] = name.split('.'), n = +s;
  if (u === 'V' || u === 'G') { const p = PLACE[s]; return null; }
  if (PLUGS[u]) { const [x, , step, z] = PLUGS[u]; return { x: x + (n - 1) * step, z, d: -1, far: 1 }; }
  const p = PLACE[u]; if (p.small) return { x: p.x + n - 1, z: p.z + 1.5, d: 1, first: 2.5 };
  const h = p.n / 2, top = n > h; return { x: p.x + (top ? p.n - n : n - 1), z: p.z + (top ? -p.wide : p.wide), d: top ? -1 : 1, first: p.wide + 1 };
}
export function hole(name, k) { // the k-th free hole next to a pin
  const [u, s] = name.split('.'); if (u === 'V' || u === 'G') return null; const q = pin(name); return q.far ? { x: q.x, z: q.z, y: PLUG_Y - .2 } : { x: q.x, z: PLACE[u].z + q.d * Math.min(5.5, q.first + k), y: 2 };
}
export function rail(u, x, d, ground, used) { // the nearest free hole on a power rail (every sixth one is a gap)
  const { b, z } = PLACE[u], mid = BOARDS[b][0], row = ground ? 9.1 : 8.2; for (let k = 0; k < 63; k++) for (const s of ground ? [1, -1] : [-1, 1]) { const i = Math.round(x - mid) + s * k, id = [b, d, row, i].join(); if (Math.abs(i) > 31 || i % 6 === 0 || used.has(id)) continue; used.add(id); return { x: mid + i, y: 1.9, z: z + d * row }; }
}
export const dist = (a, b) => { const p = pin(a), q = pin(b); return Math.hypot(p.x - q.x, p.z - q.z); };
