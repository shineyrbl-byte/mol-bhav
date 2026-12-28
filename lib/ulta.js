// Ulta Mol-Bhav: you run the shop, the sellers come to haggle with you.
// Same promise as engine.js: the AI understands and performs, only this file moves the money.
import { replay } from './replay.js';
export const MAX_TURNS = 12;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// share: how much of the gap to their secret highest price they give up.
export const TACTICS = {
  praise: { share: 0.18, mood: +4, label: 'You sold it well' },
  scarce: { share: 0.16, mood: -3, label: 'You said it is the last one' },
  flatter: { share: 0.10, mood: +14, label: 'You flattered the customer' },
  gift: { share: 0.14, mood: +8, label: 'You threw in something free' },
  sob: { share: 0.10, mood: +2, label: 'You told a sad story' },
  firm: { share: 0.10, mood: -10, label: 'You stood firm' },
  desperate: { cut: 0.15, mood: 0, label: 'You sounded desperate to sell' },
  flaw: { cut: 0.12, mood: +5, label: 'You admitted a fault' },
  rude: { cut: 0, mood: -24, label: 'You were rude' },
};

export const newVisit = (c) => ({
  customer: c.id, offer: c.offer, start: c.offer, max: c.max, cost: c.cost, mood: c.mood,
  turn: 0, used: {}, silences: 0, exits: 0, asked: null, leaving: null, log: [], end: null, paid: null,
});

// move: { kind: 'say' | 'silence' | 'let' | 'sell', said, price, accepts, tactics: [] }
export function serve(prev, move, c = {}) {
  if (prev.end) throw new Error('This customer has gone');
  const s = structuredClone(prev), events = [], before = s.offer;
  s.turn++;
  const step = s.max < 500 ? 5 : 10;
  const round = (n) => Math.round(n / step) * step;
  const set = (n) => { s.offer = clamp(round(n), round(s.start * 0.5), s.max); };
  const note = (id, label, from = s.offer) => events.push({ id, label, delta: s.offer - from });
  const raise = (share) => set(s.offer + Math.max((s.max - s.offer) * share, share > 0 && s.offer < s.max ? step : 0));
  const sell = (n, label) => { s.end = 'deal'; s.paid = n; note('deal', label); };
  const wasLeaving = s.leaving;

  if (move.kind === 'sell') { s.leaving = null; sell(s.offer, 'You took their offer'); }
  else if (wasLeaving && move.kind !== 'say') {
    // Letting them walk calls the bluff, if it was one.
    s.leaving = null;
    if (wasLeaving === 'bluff') { const from = s.offer; raise(0.35); note('came_back', 'You called the bluff', from); }
    else { s.end = 'lost'; note('lost', 'They really left'); }
  } else if (move.kind === 'silence' || move.kind === 'let') {
    s.silences++;
    const from = s.offer;
    if (s.silences <= 2) { raise(0.14); note('silence', 'Your silence made them bid', from); }
    else { s.mood -= 15; note('bored', 'You stayed silent too long', from); }
  } else {
    if (wasLeaving) {
      s.leaving = null;
      const from = s.offer;
      if (wasLeaving === 'bluff') { set(s.offer * 0.93); note('begged', 'You chased a bluff', from); }
      else { s.mood += 12; note('saved', 'You called them back in time', from); }
    }
    for (const id of new Set(move.tactics)) {
      const isQuirk = c.quirk?.id === id, t = isQuirk ? c.quirk : TACTICS[id];
      if (!t) continue;
      const n = s.used[id] = (s.used[id] ?? 0) + 1, from = s.offer;
      // Good lines wear out. Mistakes always cost full price.
      if (t.cut) set(s.offer * (1 - t.cut)); else if (t.share) raise(t.share * 0.5 ** (n - 1));
      s.mood += t.mood > 0 ? t.mood / n : t.mood;
      note(id, t.label, from);
    }
    const { price } = move;
    if (price) {
      const from = s.offer, fell = s.asked && price < s.asked * 0.7;
      if (price <= s.offer) sell(price, price < s.offer ? 'You asked for less than they offered' : 'Deal!');
      else if (price <= s.max && price <= s.offer * 1.12 && s.mood >= 25) sell(price, 'Deal!');
      else if (price > s.max * 2) { s.mood -= 14; note('insult', `₹${price} scared them`, from); }
      else {
        const target = Math.min(price, s.max), gap = Math.max(0, target - s.offer);
        set(s.offer + Math.max(gap * 0.32 * clamp(s.mood / 60, 0.3, 1.3) * (fell ? 0.4 : 1), Math.min(gap, step)));
        note(fell ? 'big_drop' : 'price', fell ? 'You dropped your price too fast' : `You asked for ₹${price}`, from);
      }
      s.asked = price;
    } else if (move.accepts) sell(s.offer, 'You took their offer');
    if (!events.length) note('chat', 'You made small talk');
  }

  if (!s.end) {
    s.mood = clamp(s.mood - 3, 0, 100);
    if (s.mood === 0) { s.end = 'stormed'; note('stormed', 'They stormed out'); }
    else if (s.turn >= MAX_TURNS) { s.end = 'closed'; note('closed', 'They ran out of time'); }
    else if (!wasLeaving && (s.turn % 4 === 3 || s.mood < 18)) {
      // Plenty of money left and still cheerful? Then they are only pretending.
      s.exits++;
      s.leaving = s.mood >= 38 && s.offer < s.max * 0.8 ? 'bluff' : 'real';
      note(s.leaving === 'bluff' ? 'bluffing' : 'going', 'They are walking out');
    }
  }
  s.log.push({ said: (move.said ?? '').slice(0, 140), kind: move.kind, events, from: before, to: s.end === 'deal' ? s.paid : s.offer });
  return { state: s, events };
}

const TIPS = {
  begged: 'Customers who stop and look back are bluffing. Stay quiet and they return with more.',
  lost: 'If they walk straight off without looking back, call out to them quickly.',
  desperate: 'Never say you need the sale. Say "Ek hi bacha hai."',
  flaw: 'Honest! But let them find the faults.',
  rude: 'Insult the price they offer, not the person.',
  big_drop: 'Come down in small steps. A big drop tells them there is more to squeeze.',
  insult: 'Start high, but not so high that they run.',
  stormed: 'Flatter them now and then. Customers have egos.',
  closed: 'Close sooner. They only have so much time.',
};
export function ledger(s, c = {}) {
  const all = s.log.flatMap((l) => l.events.map((e) => ({ ...e, said: l.said })));
  const best = all.filter((e) => e.delta > 0).sort((a, b) => b.delta - a.delta)[0] ?? null;
  const worst = all.filter((e) => e.delta < 0).sort((a, b) => a.delta - b.delta)[0] ?? null;
  const profit = s.end === 'deal' ? s.paid - s.cost : 0;
  const score = s.end === 'deal' ? Math.round(clamp(profit / (s.max - s.cost), 0, 1) * 100) : 0;
  const grade = s.end !== 'deal' ? 'none' : profit < 0 ? 'loss' : score >= 80 ? 'great' : score >= 45 ? 'good' : 'bad';
  const slip = all.findLast((e) => TIPS[e.id])?.id;
  const tip = grade === 'loss' ? 'You sold below cost! Remember what you paid for it.'
    : TIPS[slip] ?? (c.quirk && !s.used[c.quirk.id] ? c.tip : null) ?? 'Praise the goods, name a high price, then come down slowly.';
  return { end: s.end, paid: s.paid, start: s.start, cost: s.cost, max: s.max, profit, score, grade, best, worst, tip, turns: s.turn, replay: replay(s, { selling: true, score }) };
}

export const RENT = 1500;
export const newDay = (route, only) => ({ route: route.includes(only) ? [only] : route, stops: [], profit: 0, solo: route.includes(only) });
export const addVisit = (day, bill) => ({ ...day, profit: day.profit + bill.profit, stops: [...day.stops, { id: day.route[day.stops.length], end: bill.end, paid: bill.paid, start: bill.start, profit: bill.profit, score: bill.score }] });
export function closing(day) {
  const score = Math.round(day.stops.reduce((n, s) => n + s.score, 0) / day.route.length);
  const verdict = day.profit >= RENT * 1.35 ? 'rich' : day.profit >= RENT ? 'paid' : day.profit > 0 ? 'short' : 'broke';
  const rank = { rich: 'Seth of the bazaar', paid: 'Rent paid!', short: 'Rent is short', broke: 'Shop for sale' }[verdict];
  return { rank, score, profit: day.profit, rent: RENT, verdict, stops: day.stops };
}
