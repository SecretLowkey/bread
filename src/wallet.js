// Finds the visitor's wallet through the Wallet Standard, so any Solana wallet works and no wallet code is bundled.
const CH = 'solana:mainnet', found = []; let seen = () => {};
const api = Object.freeze({ register(...l) { for (const w of l) if (!found.includes(w) && w.chains?.includes(CH) && w.features['standard:connect'] && w.features['solana:signTransaction']) { found.push(w); seen(found); } return () => {}; } });
addEventListener('wallet-standard:register-wallet', e => { try { e.detail(api); } catch {} }); dispatchEvent(new CustomEvent('wallet-standard:app-ready', { detail: api }));
export const wallets = () => found, onWallet = f => { seen = f; if (found.length) f(found); };
export async function connect(w) { const { accounts } = await w.features['standard:connect'].connect(), a = (accounts?.length ? accounts : w.accounts).find(a => a.chains.includes(CH)); if (!a) throw Error('no account'); return { w, a, key: new Uint8Array(a.publicKey) }; }
export async function approve({ w, a }, transaction) { const [r] = await w.features['solana:signTransaction'].signTransaction({ account: a, transaction, chain: CH }); return new Uint8Array(r.signedTransaction); }
