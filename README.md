# Mol-Bhav

A voice haggling game. **Anything you say can and will be used against your wallet.**

**[Play it here](https://mol-bhav-two.vercel.app)** · **[Watch the 2-minute demo](https://mol-bhav-two.vercel.app/demo.mp4)**

Built for the Sarvam Year-End Hackathon 2026, in the Save More Money track.

![Mol-Bhav](public/og.png)

Mummy gives you ₹2,000 and a list of five things. At full price they cost almost twice that, so you have to argue. Talk in Hindi, English or a mix, or in any of nine more Indian languages. Say you love it and the price jumps. Find a fault, flatter, go quiet, or walk away and hope you get called back. If you overspend, you walk home.

| Stall | Seller | Secret |
|---|---|---|
| Tomatoes | Ramu, who raised each tomato himself | <details><summary>show</summary>Ask for free dhaniya</details> |
| Kurta | Pappu, tragic film hero | <details><summary>show</summary>Tell him he belongs in films</details> |
| Saree | Lakshmi Aunty from Chennai | <details><summary>show</summary>Speak Tamil to her</details> |
| "Antique" lamp | Chandu, thriller narrator | <details><summary>show</summary>Ask about the price sticker</details> |
| Ride home | Bittu, the final boss | <details><summary>show</summary>Ask for the meter</details> |

| Praise costs money | Walking away works |
|---|---|
| ![Pappu raises the price](docs/love.png) | ![Pappu calls you back](docs/walk.png) |
| **The replay fixes your lines** | **Run the shop yourself** |
| ![The bill with its replay](docs/replay.png) | ![Ramu haggles for an umbrella](docs/shop.png) |

## The replay

Every bill can be opened. It draws how the price moved, crosses out the lines that cost you money, and writes a better one under each: "wah, kitna sundar" becomes "Theek hai, kuch khaas nahi." It works on both sides of the counter, and the rules live in `lib/replay.js`. The idea of a coaching tip after every line came from trying [Red Pen](https://github.com/ShambhaviCode/RedPen) on swap day.

## Ulta Mol-Bhav: run the shop

Now you stand behind the counter, and the same five sellers come back as customers. Each has a secret highest price and a soft spot. Name your price, praise the goods, stay quiet. When they walk out, watch them: a customer who stops and looks back is bluffing. Let a bluffer go and they return with more money; let a real one go and the sale is lost. Make ₹1,500 to cover the day's rent. The rules are in `lib/ulta.js`.

[Open the shop](https://mol-bhav-two.vercel.app/?ulta)

## Deal of the day

Every day one seller has one special problem: rain is coming, the power is out, or a monkey has taken the calculator. It is the same for everybody until midnight in India. Notice the problem and use it. The list is in `lib/daily.js`.

[Today's deal](https://mol-bhav-two.vercel.app/?today)

## Ten Indian languages

Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi and Odia. Just start talking: Saaras hears which language it is, and the seller answers in it, in the right script and in the same voice. Switch in the middle of a haggle and the seller switches too. `lib/langs.js` holds the languages.

## How it works

| Step | Sarvam product |
|---|---|
| Hears you and tells which language it is, mixed Hindi and English included | Saaras v4 |
| Judges what you gave away: praise, urgency, flattery, a threat to leave, each seller's secret | Sarvam Prism |
| Writes the seller's comeback in character | Sarvam 105B (conversations) |
| Performs it | Bulbul v4 Flash |

The AI never sets the price. `lib/engine.js` does, with plain rules, so nobody can talk the model into selling for ₹1. A line that quotes the wrong price is corrected or replaced before you hear it. Jokes follow what you said: a question gets its answer, and a complaint about the stitching gets a joke about the stitching (`lib/about.js`). The secret lowest price travels encrypted, so it can't be read in the browser.

## Run it

1. Get a key from [Sarvam](https://indus.sarvam.ai/key-management).
2. Copy `.env.example` to `.env` and paste the key in.
3. `npm run dev`, then open http://localhost:4173 (Node 20 or newer, nothing to install).

`npm test` checks the haggling rules, the numbers and the ten languages.
