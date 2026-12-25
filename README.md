# Mol-Bhav

A voice haggling game. **Anything you say can and will be used against your wallet.**

**[Play it here](https://mol-bhav-two.vercel.app)**

Built for the Sarvam Year-End Hackathon 2026. Work in progress.

Pappu wants ₹1,200 for a kurta. Talk him down in Hindi, English or both. Say you love it and the price jumps. Flatter him, find a loose button, go quiet, or walk away and hope he calls you back.

## How it works

| Step | Sarvam product |
|---|---|
| Hears you, mixed Hindi and English included | Saaras v4 |
| Judges what you gave away: praise, urgency, flattery, a threat to leave | Sarvam Prism |
| Writes the shopkeeper's comeback | Sarvam 105B (conversations) |
| Performs it | Bulbul v4 Flash |

The AI never sets the price. `lib/engine.js` does, with plain rules, so nobody can talk the model into selling for ₹1. A line that quotes the wrong price is corrected or replaced before you hear it. The secret lowest price travels encrypted, so it can't be read in the browser.

## Run it

1. Get a key from [Sarvam](https://indus.sarvam.ai/key-management).
2. Copy `.env.example` to `.env` and paste the key in.
3. `npm run dev`, then open http://localhost:4173 (Node 20 or newer, nothing to install).

`npm test` checks the haggling rules.
