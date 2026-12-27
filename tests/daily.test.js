import test from 'node:test';
import assert from 'node:assert/strict';
import { about, allAbout, ANSWERS, FLAWS, LOST } from '../lib/about.js';
import { TWISTS, dayInIndia, deal, forToday, stallOn } from '../lib/daily.js';
import { STALLS } from '../lib/stalls.js';
import { newGame, play, bill } from '../lib/engine.js';
import { dailyTrip, nextStall, newTrip } from '../lib/trip.js';
import { checkLine, isTu, pickJoke } from '../lib/talk.js';

const chat = [{ id: 'chat' }], flaw = [{ id: 'flaw' }];
test('a question gets its answer and a flaw gets the joke about that flaw', () => {
  const { pappu, sabzi, antique, saree, auto } = STALLS;
  for (const [stall, events, said, want] of [
    [pappu, chat, 'bhaiya yeh asli brand hai kya?', /brand|original/], [pappu, chat, 'यह असली ब्रांड है क्या?', /brand|original/],
    [pappu, flaw, 'iski silai toh tedhi hai', /stitch/], [pappu, flaw, 'बटन ढीला है', /button/], [pappu, flaw, 'rang feeka hai', /colour|blue/], [pappu, flaw, 'iska rang chhootega kya?', /will not run/],
    [sabzi, flaw, 'itne chhote tamatar ke 120 rupaye?', /small|children/], [antique, [{ id: 'fake' }], 'raja ke zamane mein made in china hota tha?', /China/],
    [antique, [{ id: 'fake' }], 'neeche sticker kyun hai', /sticker|visiting/], [antique, chat, 'yeh cheez kis raja ki thi?', /king/],
    [saree, chat, 'yeh rang meri behen ko pasand aayega', /like/], [auto, chat, 'petrol toh sasta hua hai', /petrol/],
  ]) assert.match(pickJoke(stall, events, [], [], said, true) ?? 'nothing', want, said);
  assert.match(pickJoke(pappu, chat, [], [], 'aapki dukaan kab band hoti hai?', false), /close|open/);
  // Nothing ready for this question: the seller answers it instead of telling a random joke.
  assert.equal(pickJoke(pappu, chat, [], [], 'aapke tailor ka naam kya hai?', true), null);
  assert.ok(pickJoke(pappu, chat, [], [], 'accha', false));
  assert.equal(about(pappu, [{ id: 'offer' }], 'button dheela hai'), null);
  for (const id in STALLS) { assert.ok(ANSWERS[id].length > 3 && FLAWS[id].length > 2); assert.equal(new Set(allAbout(id)).size, allAbout(id).length); }
});
test('somebody who is lost gets help, and normal haggling is not taken for it', () => {
  for (const said of ['what do I do?', 'how do I play this', 'help', "I don't understand", 'mujhe kya karna hai?', 'क्या करना है?', 'kaise khelte hain', 'मुझे समझ नहीं आया']) {
    assert.ok(LOST.test(said), said);
    for (const id in STALLS) assert.match(pickJoke(STALLS[id], chat, [], [], said, true), /price/, said);
  }
  for (const said of ['hello', '60 mein de do', 'kya kar rahe ho bhaiya', 'how much is this', 'how do I look in this kurta', 'I do not know anybody who pays 1200', 'बहुत महंगा है', 'phir mummy kya bolegi']) assert.ok(!LOST.test(said), said);
});
test('a bare price or half a translation is not a line, and the subtitle gets its price', () => {
  assert.equal(checkLine('980 रुपये। ||| ₹980.', [980], 980), null);
  assert.equal(checkLine('हाय! उधर की आंटी भी नकली ही होंगी! ऐसे कम दाम में नहीं दूँगी, 1070 रुपये। ||| Fake aunty! ₹1070.', [1070], 1070), null);
  assert.equal(checkLine('आप मुझे मेरे टीचर की तरह देख रहे हैं! 910 रुपये। ||| You look at me like my teacher did', [910], 910).en, 'You look at me like my teacher did. ₹910.');
});
test('a price is said once', () => {
  assert.deepEqual(checkLine('ये राजा का था, 700 रुपये। राजा शर्मीला था, 700 रुपये। ||| It was a king\'s, ₹700. The king was shy, ₹700.', [700], 700), { hi: 'ये राजा का था। राजा शर्मीला था, 700 रुपये।', en: "It was a king's. The king was shy, ₹700." });
  assert.equal(checkLine('400? हाय! 1560 रुपये। ||| 400? Ouch! ₹1560.', [1560, 400], 1560).hi, '400? हाय! 1560 रुपये।');
});
test('the day changes at midnight in India, and 35 days are all different', () => {
  assert.equal(dayInIndia(Date.parse('2026-12-27T18:29:59Z')), '2026-12-27'); assert.equal(dayInIndia(Date.parse('2026-12-27T18:30:00Z')), '2026-12-28');
  const seen = new Set(Array.from({ length: 35 }, (_, i) => { const d = deal(dayInIndia(Date.parse('2026-12-27T00:00:00Z') + i * 864e5)); return d.stall + d.twist.id; }));
  assert.equal(seen.size, 35);
  assert.deepEqual(Object.keys(forToday('2026-12-27')), ['day', 'name', 'say', 'kind', 'stall', 'seller']);
});
test('every twist works at every stall', () => {
  for (const [i, t] of TWISTS.entries()) {
    assert.ok(t.jokes.length > 3 && t.tip && t.say); assert.ok(!isTu(t.opening[0]));
    const day = Array.from({ length: 7 }, (_, k) => `2026-12-${20 + k}`).find((d) => deal(d).twist === TWISTS[i]);
    for (const id in STALLS) {
      const s = stallOn(id, day); assert.ok(s.openings[0].hi.includes(String(s.ask)) && s.openings[0].en.includes(String(s.ask)));
      assert.ok(!t.lever.words.test('bhaiya 400 mein de do'), t.id);
      const g = newGame(s), { state, events } = play(g, { kind: 'say', said: 'x', tactics: ['today'] }, s);
      assert.equal(events[0].id, 'today'); assert.ok(state.ask < g.ask && state.mood > g.mood);
      assert.ok(t.jokes.includes(pickJoke(s, events, [], [], 'x')));
      assert.equal(bill(play(g, { kind: 'pay' }, s).state, s).tip, t.tip);
      assert.equal(STALLS[id].twist, undefined);
    }
  }
  assert.ok(nextStall(dailyTrip('2026-12-27')).twist && !nextStall(newTrip()).twist);
});
test('the words of each twist are understood without the AI', () => {
  const said = { rain: 'baarish aane wali hai', match: 'score kya hua?', saas: 'aapki saas bahut acchi hain', power: 'andhere mein kuch dikh nahi raha', birthday: 'janamdin mubarak ho', monkey: 'bandar ko kela de do', camera: 'main review likhungi' };
  for (const t of TWISTS) assert.ok(t.lever.words.test(said[t.id]), t.id);
});
