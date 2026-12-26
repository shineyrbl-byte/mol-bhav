# Mol-Bhav

A voice haggling game. **Anything you say can and will be used against your wallet.**

**[Play it here](https://mol-bhav-two.vercel.app)**

Built for the Sarvam Year-End Hackathon 2026. Work in progress.

![Mol-Bhav](public/og.png)

Mummy gives you ₹2,000 and a list of five things. At full price they cost almost twice that, so you have to argue. Talk in Hindi, English or a mix. Say you love it and the price jumps. Find a fault, flatter, go quiet, or walk away and hope you get called back. If you overspend, you walk home.

| Stall | Seller | Secret |
|---|---|---|
| Tomatoes | Ramu, who raised each tomato himself | <details><summary>show</summary>Ask for free dhaniya</details> |
| Kurta | Pappu, tragic film hero | <details><summary>show</summary>Tell him he belongs in films</details> |
| Saree | Lakshmi Aunty from Chennai | <details><summary>show</summary>Speak Tamil to her</details> |
| "Antique" lamp | Chandu, thriller narrator | <details><summary>show</summary>Ask about the price sticker</details> |
| Ride home | Bittu, the final boss | <details><summary>show</summary>Ask for the meter</details> |

## How it works

| Step | Sarvam product |
|---|---|
| Hears you, mixed Hindi and English included | Saaras v4 |
| Judges what you gave away: praise, urgency, flattery, a threat to leave, each seller's secret | Sarvam Prism |
| Writes the seller's comeback in character | Sarvam 105B (conversations) |
| Performs it | Bulbul v4 Flash |

The AI never sets the price. `lib/engine.js` does, with plain rules, so nobody can talk the model into selling for ₹1. A line that quotes the wrong price is corrected or replaced before you hear it. The secret lowest price travels encrypted, so it can't be read in the browser.

## Run it

1. Get a key from [Sarvam](https://indus.sarvam.ai/key-management).
2. Copy `.env.example` to `.env` and paste the key in.
3. `npm run dev`, then open http://localhost:4173 (Node 20 or newer, nothing to install).

`npm test` checks the haggling rules.
