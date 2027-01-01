// The little that is needed to talk about a Solana transaction: base58, a memo message, and a check of the finished signature.
const AB = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export const b58 = a => { let n = 0n, s = ''; for (const x of a) n = n << 8n | BigInt(x); for (; n; n /= 58n) s = AB[Number(n % 58n)] + s; for (const x of a) { if (x) break; s = '1' + s; } return s; };
export const un58 = (s, len = 32) => { let n = 0n; for (const c of s) n = n * 58n + BigInt(AB.indexOf(c)); const o = new Uint8Array(len); for (let i = len; i--; n >>= 8n) o[i] = Number(n & 255n); return o; };
const MEMO = un58('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr');
// one signer, one program, one memo. The signer's key goes in at byte 4, and the board fills it in itself.
export const KEY_AT = 4; export function memo(text, blockhash) { const t = new TextEncoder().encode(text); if (t.length > 127) throw Error('memo too long'); return new Uint8Array([1, 0, 1, 2, ...new Uint8Array(32), ...MEMO, ...blockhash, 1, 1, 1, 0, t.length, ...t]); }
export const pack = (sig, msg) => btoa(String.fromCharCode(1, ...sig, ...msg));
const p = 2n ** 255n - 19n, L = 2n ** 252n + 27742317777372353535851937790883648493n, M = a => ((a % p) + p) % p, pw = (b, e) => { let r = 1n; for (b = M(b); e; e >>= 1n) { if (e & 1n) r = r * b % p; b = b * b % p; } return r; }, D = M(-121665n * pw(121666n, p - 2n)), I = pw(2n, (p - 1n) / 4n);
const add = ([a, b, c, d], [e, f, g, h]) => { const A = (b - a) * (f - e) % p, B = (b + a) * (f + e) % p, C = 2n * D * d % p * h % p, E = 2n * c * g % p, x = B - A, y = E - C, z = E + C, w = B + A; return [M(x * y), M(z * w), M(y * z), M(x * w)]; };
const mul = (n, P) => { let R = [0n, 1n, 1n, 0n]; for (; n; n >>= 1n) { if (n & 1n) R = add(R, P); P = add(P, P); } return R; }, num = a => { let n = 0n; for (let i = a.length; i--;) n = n << 8n | BigInt(a[i]); return n; };
const open = a => { const n = num(a), y = n & (1n << 255n) - 1n, s = n >> 255n; if (y >= p) return null; const u = M(y * y - 1n), v = M(D * y * y + 1n); let x = M(u * pw(v, 3n) * pw(u * pw(v, 7n), (p - 5n) / 8n)); if (M(v * x * x) !== u) x = M(x * I); if (M(v * x * x) !== u || (!x && s)) return null; if ((x & 1n) !== s) x = M(-x); return [x, y, 1n, M(x * y)]; };
export async function verify(sig, msg, pub) { const A = open(pub), R = open(sig.slice(0, 32)), s = num(sig.slice(32)); if (!A || !R || s >= L) return false; const k = num(new Uint8Array(await crypto.subtle.digest('SHA-512', new Uint8Array([...sig.slice(0, 32), ...pub, ...msg])))) % L, l = mul(s, [B[0], B[1], 1n, M(B[0] * B[1])]), r = add(R, mul(k, A)); return M(l[0] * r[2]) === M(r[0] * l[2]) && M(l[1] * r[2]) === M(r[1] * l[2]); }
const B = [15112221349535400772501151409588531511454012693041857206046113283949847762202n, 46316835694926478169428394003475163141307993866256225615783033603165251855960n];
// The test network for practice, the main network for the real thing.
const TEST = 'https://api.devnet.solana.com', REAL = 'https://solana-rpc.publicnode.com', call = async (method, params, url = TEST) => { const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }), signal: AbortSignal.timeout(8000) }); return r.json(); };
export const blockhash = async real => un58((await call('getLatestBlockhash', [{ commitment: real ? 'confirmed' : 'finalized' }], real ? REAL : TEST)).result.value.blockhash);
// A dry run with the signature check on. The network refuses a bad signature before it looks at anything else. Returns true, false, or null when it gave no clear answer.
export async function ask(sig, msg) { const r = await call('simulateTransaction', [pack(sig, msg), { encoding: 'base64', sigVerify: true }]); if (r.error) return /signature verification/i.test(r.error.message) ? false : null; const e = r.result?.value?.err; return e === 'SignatureFailure' ? false : r.result ? true : null; }
// ---- the real thing. The visitor's wallet pays the fee. The board's key only co-signs a memo: it owns nothing and can move nothing.
const BUDGET = un58('ComputeBudget111111111111111111111111111111'), num8 = (v, n) => [...Array(n)].map((_, i) => Math.floor(v / 256 ** i) & 255);
export const REAL_KEY_AT = 36, UNITS = 60000, PRICE = 20000, FEE = (10000 + UNITS * PRICE / 1e6) / 1e9;
export function realMemo(text, hash, wallet) { const t = new TextEncoder().encode(text); if (t.length > 127) throw Error('memo too long'); return new Uint8Array([2, 1, 2, 4, ...wallet, ...new Uint8Array(32), ...BUDGET, ...MEMO, ...hash, 3, 2, 0, 5, 2, ...num8(UNITS, 4), 2, 0, 9, 3, ...num8(PRICE, 8), 3, 1, 1, t.length, ...t]); }
// wallet's signature first (empty until approved), then the board's
export const pair = (boardSig, msg, walletSig = new Uint8Array(64)) => new Uint8Array([2, ...walletSig, ...boardSig, ...msg]);
const b64 = a => btoa(String.fromCharCode(...a));
// A dry run on the main network before the wallet is asked for anything. Returns '' or what is wrong.
export async function rehearse(tx) { const r = await call('simulateTransaction', [b64(tx), { encoding: 'base64', sigVerify: false, commitment: 'confirmed' }], REAL); if (r.error) throw Error(r.error.message); const e = r.result.value.err; return !e ? '' : /AccountNotFound|InsufficientFunds|InvalidAccountForFee/.test(JSON.stringify(e)) ? 'funds' : e === 'BlockhashNotFound' ? 'late' : 'other'; }
export async function send(tx) { const r = await call('sendTransaction', [b64(tx), { encoding: 'base64', preflightCommitment: 'confirmed', maxRetries: 5 }], REAL); if (r.error) { const m = r.error.message; throw Error(/blockhash/i.test(m) ? 'late' : /debit|insufficient|account.*fee/i.test(m) ? 'funds' : 'other'); } return r.result; }
// true once it is in, false if it failed, null while unknown
export async function landed(id) { const v = (await call('getSignatureStatuses', [[id]], REAL)).result?.value?.[0]; return !v ? null : v.err ? false : /confirmed|finalized/.test(v.confirmationStatus) ? true : null; }
