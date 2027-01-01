// Where everything sits. One unit is one breadboard hole. Our own arrangement.
export const BOARDS = [[-34, -41], [34, -41], [-34, -19], [34, -19], [-34, 3], [34, 3]];
const rows = [['U5', 'U6', 'U45', 'U7', 'U1'], ['U4', 'U44', 'U3', 'U2'], ['U8', 'U9', 'U10', 'U11', 'U12', 'U13'], ['U14', 'U15', 'U16', 'U17', 'U18'], ['U37', 'U38', 'U39', 'U40', 'U41', 'U19'], ['SW', 'RC', 'U21', 'U22', 'PS']];
const size = { U1: 40, U2: 28, U3: 28, U4: 20, U44: 20, U13: 16, U14: 20, U15: 20, U16: 20, U19: 20, U21: 24, U22: 24, U39: 16, SW: 6, RC: 4, PS: 4 };
export const PLACE = {};
rows.forEach((r, b) => { const w = r.map(u => (size[u] || 14) / 2), sum = w.reduce((a, c) => a + c), gap = Math.min(5, Math.floor((61 - sum) / (r.length - 1))); let x = -Math.floor((sum + gap * (r.length - 1)) / 2); r.forEach((u, i) => { PLACE[u] = { b, x: BOARDS[b][0] + x, z: BOARDS[b][1], n: size[u] || 14, wide: (size[u] || 14) >= 24 ? 3.5 : 1.5, len: w[i], small: !/^U/.test(u) }; x += w[i] + gap; }); });
export const SCREEN = { x: -20.5, z: 24, pitch: 5.7, w: 95 }, PAD = { x: 49, z: 34, p: 7.4 }, KEYS = { z: 42, x0: -61, p: 13.4 };
export function pin(name) { // where a pin touches the board, and which way its free holes run
  const [u, s] = name.split('.'), n = +s;
  if (u === 'V' || u === 'G') { const p = PLACE[s]; return null; }
  if (u === 'PN') return { x: SCREEN.x - 46 + (n - 1) * 92 / 31, z: SCREEN.z - 7.5, d: -1, far: 1 };
  if (u === 'KP') return { x: PAD.x - 7 + (n - 1) * 2, z: PAD.z - 17.6, d: -1, far: 1 };
  if (u === 'BT') return { x: KEYS.x0 + 6.05 * KEYS.p + 7 + (n - 1), z: KEYS.z - 6.6, d: -1, far: 1 };
  const p = PLACE[u]; if (p.small) return { x: p.x + n - 1, z: p.z + 1.5, d: 1, first: 2.5 };
  const h = p.n / 2, top = n > h; return { x: p.x + (top ? p.n - n : n - 1), z: p.z + (top ? -p.wide : p.wide), d: top ? -1 : 1, first: p.wide + 1 };
}
export function hole(name, k) { // the k-th free hole next to a pin
  const [u, s] = name.split('.'); if (u === 'V' || u === 'G') return null; const q = pin(name); return q.far ? { x: q.x, z: q.z - k * .9, y: 1.6 } : { x: q.x, z: PLACE[u].z + q.d * Math.min(5.5, q.first + k), y: 2 };
}
export const dist = (a, b) => { const p = pin(a), q = pin(b); return Math.hypot(p.x - q.x, p.z - q.z); };
