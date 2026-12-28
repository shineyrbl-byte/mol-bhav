// The haggling rules. The AI understands and performs; only this file moves the price.
import { replay } from './replay.js';
export const MAX_TURNS = 14;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// price: share of the current tag. mood: points out of 100.
export const TACTICS = {
  love: { price: +0.12, mood: +4, label: 'You showed you love it' },
  urgent: { price: +0.10, mood: 0, label: 'You sounded desperate' },
  flaw: { price: -0.09, mood: -10, label: 'You found a flaw' },
  compare: { price: -0.08, mood: -6, label: 'You named a cheaper shop' },
  flatter: { price: -0.06, mood: +14, label: 'You flattered the seller' },
  sob: { price: -0.05, mood: +4, label: 'You told a sad story' },
  plead: { price: -0.03, mood: -2, label: 'You asked for less' },
  rude: { price: +0.05, mood: -22, label: 'You were rude' },
};

// The secret of a stall (quirk) and the special trouble of the day (twist) work like tactics.
export const newGame = (stall, wallet = 2000) => ({
  wallet,
  stall: stall.id, ask: stall.ask, start: stall.ask, floor: stall.floor, mood: stall.mood,
  turn: 0, used: {}, silences: 0, walks: 0, log: [], end: null, paid: null,
});

// move: { kind: 'say' | 'silence' | 'walk' | 'pay', said, offer, accepts, tactics: [] }
export function play(prev, move, stall = {}) {
  if (prev.end) throw new Error('This game is over');
  const s = structuredClone(prev);
  const events = [];
  const before = s.ask;
  s.turn++;
  const step = s.start < 500 ? 5 : 10;
  const round = (n) => Math.round(n / step) * step;
  const setAsk = (n) => { s.ask = clamp(round(n), s.floor, round(s.start * 1.5)); };
  const finish = (end, paid = null) => { s.end = end; s.paid = paid; };
  const note = (id, label, from) => events.push({ id, label, delta: s.ask - from });
  // You can only pay what is left in the wallet.
  const buy = (n, label, from) => {
    if (n > s.wallet) { s.mood -= 8; note('broke', `You only have ₹${s.wallet}`, from); }
    else { finish('deal', n); note('deal', label, from); }
  };

  if (move.kind === 'pay') {
    buy(s.ask, 'You paid the asking price', s.ask);
  } else if (move.kind === 'walk') {
    s.walks++;
    const room = (s.ask - s.floor) / s.floor;
    const called = s.mood >= 30 && s.turn >= 3 && room > 0.08 && s.walks <= 2;
    if (called) {
      const from = s.ask;
      setAsk(s.ask - (s.ask - s.floor) * (s.walks === 1 ? 0.5 : 0.3));
      s.mood = clamp(s.mood - 8, 5, 100);
      note('called_back', 'You walked away and you got called back', from);
    } else {
      finish('walked');
      note('let_go', 'You walked away and nobody stopped you', s.ask);
    }
  } else if (move.kind === 'silence') {
    s.silences++;
    const from = s.ask;
    if (s.silences <= 2) { setAsk(s.ask * 0.93); note('silence', 'Your silence caused panic', from); }
    else { s.mood -= 15; note('bored', 'You stayed silent too long', from); }
  } else {
    for (const id of new Set(move.tactics)) {
      const own = [stall.quirk, stall.twist].find((q) => q?.id === id);
      const isQuirk = !!own, t = own ?? TACTICS[id];
      if (!t) continue;
      const scale = isQuirk ? 1 : stall.tweaks?.[id] ?? 1;
      const n = s.used[id] = (s.used[id] ?? 0) + 1;
      const from = s.ask;
      // Good lines wear out. Mistakes always cost full price.
      setAsk(s.ask * (1 + t.price * scale * (t.price < 0 ? 0.5 ** (n - 1) : 1)));
      s.mood += t.mood > 0 ? t.mood / n : t.mood;
      note(id, t.label, from);
    }
    const { offer } = move;
    if (offer) {
      const from = s.ask;
      if (offer >= s.ask) buy(s.ask, 'Deal!', from);
      else if (offer >= s.floor && offer >= s.ask * 0.9 && s.mood >= 25) buy(offer, 'Deal!', from);
      else if (offer < s.floor * 0.6) { s.mood -= 14; note('insult', `₹${offer} was an insult`, from); }
      else {
        const gap = s.ask - Math.max(offer, s.floor);
        setAsk(s.ask - Math.max(gap * 0.3 * clamp(s.mood / 60, 0.3, 1.3), Math.min(gap, step * 2)));
        note('offer', `You offered ₹${offer}`, from);
      }
    } else if (move.accepts) buy(s.ask, 'You accepted the price', s.ask);
    if (!events.length) note('chat', 'You made small talk', s.ask);
  }

  if (!s.end) {
    s.mood = clamp(s.mood - 2, 0, 100);
    if (s.mood === 0) { finish('kicked'); note('kicked', 'You got thrown out', s.ask); }
    else if (s.turn >= MAX_TURNS) { finish('closed'); note('closed', 'The shop closed on you', s.ask); }
  }
  s.log.push({ said: (move.said ?? '').slice(0, 140), kind: move.kind, events, from: before, to: s.end === 'deal' ? s.paid : s.ask });
  return { state: s, events };
}

const TIPS = {
  love: 'Next time, look bored: "Theek hai… kuch khaas nahi."',
  urgent: 'Never mention the deadline. Say "Bas dekh raha hoon."',
  rude: 'Insult the goods, not the person.',
  insult: 'Go low, but not insulting. About a third of the first price keeps the talk going.',
  let_go: 'Haggle a little and keep things cheerful before you walk.',
  bored: 'Silence works twice. After that, make an offer.',
  closed: 'Make your offer sooner. Shops do close.',
  kicked: 'Mix in some praise. Shopkeepers have feelings too.',
  broke: 'Save more at the earlier stalls. The wallet has to last.',
};

export function bill(s, stall = {}) {
  const all = s.log.flatMap((l) => l.events.map((e) => ({ ...e, said: l.said })));
  const worst = all.filter((e) => e.delta > 0).sort((a, b) => b.delta - a.delta)[0] ?? null;
  const best = all.filter((e) => e.delta < 0 && e.id !== 'deal').sort((a, b) => a.delta - b.delta)[0] ?? null;
  const score = s.end === 'deal' ? Math.round(clamp((s.start - s.paid) / (s.start - s.floor), 0, 1) * 100) : 0;
  const grade = s.end !== 'deal' ? 'none' : score >= 85 ? 'great' : score >= 50 ? 'good' : 'bad';
  // Point at a mistake first, then this stall's secret, then walking away.
  const tip = TIPS[worst?.id ?? all.findLast((e) => TIPS[e.id])?.id]
    ?? (stall.twist && !s.used[stall.twist.id] ? stall.todayTip : null)
    ?? (stall.quirk && !s.used[stall.quirk.id] ? stall.tip : null)
    ?? (s.walks ? 'Try flattery first, then walk. You will be missed more.' : 'Walk away once. That is where the real price lives.');
  return { end: s.end, paid: s.paid, start: s.start, floor: s.floor, score, grade, worst, best, tip, turns: s.turn, replay: replay(s, { score }) };
}
