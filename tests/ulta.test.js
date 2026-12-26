import test from 'node:test';
import assert from 'node:assert/strict';
import { newVisit, serve, ledger, newDay, addVisit, closing, RENT } from '../lib/ulta.js';
import { CUSTOMERS, QUEUE, EVENING } from '../lib/customers.js';
import { amounts } from '../lib/numbers.js';
import { isTu, joinTail } from '../lib/talk.js';

const c = CUSTOMERS.pappu, say = (o) => ({ kind: 'say', said: '', tactics: [], ...o });
const after = (s, ...m) => m.reduce((x, y) => serve(x, y, c).state, s);

test('good selling raises the offer, begging lowers it', () => {
  assert.ok(after(newVisit(c), say({ tactics: ['praise'] })).offer > c.offer);
  assert.ok(after(newVisit(c), say({ tactics: ['hero'] })).offer > after(newVisit(c), say({ tactics: ['praise'] })).offer);
  assert.ok(after(newVisit(c), say({ tactics: ['desperate'] })).offer < c.offer);
});
test('nobody ever pays more than their secret highest price', () => {
  for (const x of Object.values(CUSTOMERS)) for (const price of [x.max + 10, x.max * 3, 99999]) {
    let s = newVisit(x);
    for (let i = 0; i < 12 && !s.end; i++) { s = serve(s, say({ price, tactics: ['praise', 'gift', x.quirk.id] }), x).state; assert.ok(s.offer <= x.max); }
    if (s.end === 'deal') assert.ok(s.paid <= x.max);
  }
});
test('a bluff comes back with more, chasing it costs you', () => {
  const s = { ...newVisit(c), leaving: 'bluff' };
  assert.ok(after(s, { kind: 'let' }).offer > c.offer); assert.ok(after(s, { kind: 'silence' }).offer > c.offer);
  assert.ok(after(s, say({})).offer < c.offer);
});
test('a real exit is lost unless you call out', () => {
  const s = { ...newVisit(c), leaving: 'real' };
  assert.equal(after(s, { kind: 'let' }).end, 'lost'); assert.equal(after(s, say({})).end, null);
});
test('they walk out on the third turn, and mood decides if it is a bluff', () => {
  const m = say({ tactics: ['flatter'] });
  assert.equal(after(newVisit(c), m, m, m).leaving, 'bluff');
  assert.equal(after({ ...newVisit(c), mood: 30 }, say({}), say({}), say({})).leaving, 'real');
});
test('every customer can be sold to at a profit, and selling below cost is a loss', () => {
  for (const x of Object.values(CUSTOMERS)) {
    assert.ok(x.offer < x.cost && x.cost < x.max, x.id);
    let s = newVisit(x), asked = x.max;
    for (let i = 0; i < 12 && !s.end; i++) s = serve(s, s.leaving === 'bluff' ? { kind: 'let' } : say({ price: asked = Math.round(asked * 0.95 / 10) * 10, tactics: i ? ['praise'] : [x.quirk.id] }), x).state;
    assert.equal(s.end, 'deal', x.id); assert.ok(s.paid > x.cost, `${x.id} ${s.paid}`);
    assert.equal(ledger(after(newVisit(x), { kind: 'sell' }), x).grade, 'loss');
  }
});
test('the day adds up and has a verdict', () => {
  let d = newDay(QUEUE);
  for (const id of QUEUE) d = addVisit(d, { end: 'deal', paid: 700, start: 100, profit: 400, score: 60 });
  assert.equal(d.profit, 2000); assert.equal(closing(d).verdict, 'paid'); assert.ok(d.profit >= RENT);
  for (const v of ['rich', 'paid', 'short', 'broke']) assert.ok(EVENING[v].hi);
  assert.equal(newDay(QUEUE, 'auto').route.length, 1); assert.equal(newDay(QUEUE, 'constructor').route.length, 5);
});
test('hand-written lines are polite, translated, and openings quote the real offer', () => {
  for (const x of Object.values(CUSTOMERS)) {
    for (const [hi, en] of x.openings) assert.ok(en && amounts(hi).some((a) => a.value === x.offer), hi);
    for (const [hi, en] of [...x.openings, ...x.exit.bluff, ...x.exit.real, ...Object.values(x.byes).flat()]) assert.ok(en && !isTu(hi), hi);
    for (const id of ['deal', 'lost', 'stormed', 'closed']) assert.ok(x.byes[id]);
    for (const id of ['price', 'praise', 'silence', 'begged', 'saved', 'chat', x.quirk.id]) assert.ok(x.jokes[id]?.length, id);
  }
});
test('a last sentence after the English goes back to its own half', () => {
  assert.equal(joinTail('कोई हाल नहीं पूछता ||| Nobody asks ||| मैं 280 रुपये दूँगा', 'hi-IN'), 'कोई हाल नहीं पूछता। मैं 280 रुपये दूँगा ||| Nobody asks ₹280.');
  assert.equal(joinTail('चलो ||| Fine ||| 280 रुपये', 'hi-IN'), 'चलो ||| Fine ||| 280 रुपये');
});
