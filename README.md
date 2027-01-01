# BREAD

A working 6502 computer on breadboards, in your browser. 28 chips, 316 wires. Pull one and it breaks. Put it back and it recovers.

It also signs real Solana transactions. The Ed25519 and SHA-512 code is 65C02 assembly, running on the simulated chip.

- **On the wires:** every chip and wire is simulated. One signature takes ten minutes to an hour.
- **Fast-forward:** the same program on the same chip, skipping the wires. About 20 seconds.
- **For real:** connect a wallet. It pays the network fee (about 0.00001 SOL) and the board co-signs a short public note. Real transactions need Fast-forward, because Solana only waits about a minute.

## The key

Each signature uses a new throwaway key made in your browser. It never holds money, can't move yours, and the board wipes it from its memory afterwards. Never put a real wallet key in here.

## Run it

```
npm install
npm run dev
npm test
```

## Credit

Based on [DTS-02](https://github.com/aeyakovenko/dts02-6502-signer), the breadboard signer Anatoly Yakovenko designed and published. The code and layout here are our own. He isn't involved in this project.
