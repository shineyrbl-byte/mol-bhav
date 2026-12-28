// The replay on the bill: every line you said, what it did to the price, and a better line for each mistake.
const near = (n) => Math.round(n / (n < 500 ? 5 : 10)) * (n < 500 ? 5 : 10);

// Better lines when you are buying. They get the finished game.
const BUY = {
  love: () => 'Theek hai, kuch khaas nahi.',
  urgent: () => 'Bas dekh rahe hain.',
  rude: () => 'Aap samajhdaar hain, thoda kam kijiye.',
  insult: (s) => `${near(Math.max(s.floor * 0.8, s.start / 3))} mein de dijiye.`,
  bored: (s) => `Achha, ${near((s.floor + s.start) / 2)} mein dijiye?`,
  easy: () => 'Itna zyada? Thoda kam kijiye.',
};
// Better lines when you are selling.
const SELL = {
  desperate: () => 'Ek hi bacha hai.',
  flaw: () => 'Haath ka kaam hai, aisa hi hota hai.',
  rude: () => 'Itne mein toh lagat bhi nahi nikalti.',
  insult: (s) => `Aapke liye sirf ${near(s.max * 1.3)}.`,
  big_drop: () => 'Chaliye, thoda sa kam kar dete hain.',
  begged: () => '(Say nothing. They come back.)',
  bored: (s) => `Aapke liye sirf ${near(s.max * 1.1)}.`,
  easy: () => 'Thoda aur dijiye, lagat bhi nahi nikalti.',
};
const QUIET = { silence: '(You said nothing)', walk: '(You walked away)', pay: '(You paid)', let: '(You let them go)', sell: '(You took their offer)' };

export function replay(s, { selling = false, score = 100 } = {}) {
  const table = selling ? SELL : BUY, bad = (d) => (selling ? d < 0 : d > 0);
  const lines = s.log.map((l) => {
    const slip = l.events.find((e) => table[e.id] && (bad(e.delta) || e.delta === 0));
    // Taking the first price you hear is a mistake, too.
    const easy = !slip && s.end === 'deal' && l === s.log.at(-1) && score < 30;
    const id = slip?.id ?? (easy ? 'easy' : null);
    return { said: l.said || QUIET[l.kind] || '…', from: l.from, to: l.to, bad: bad(l.to - l.from) || !!id, fix: id ? table[id](s) : null, cost: l.to === l.from && slip ? slip.delta : 0 };
  });
  const lost = s.log.flatMap((l) => l.events).filter((e) => e.id !== 'deal' && bad(e.delta)).reduce((n, e) => n + Math.abs(e.delta), 0);
  return { lines, lost };
}
