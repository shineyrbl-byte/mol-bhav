import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLine, dropPrice, fixPrice, byWords } from '../lib/talk.js';

test('a wrong price is corrected and the joke survives', () => {
  const fixed = fixPrice('400? हाय! 1670 रुपये। ||| 400? Ouch! ₹1,670.', [1560, 400], 1560);
  assert.equal(fixed, '400? हाय! 1560 रुपये। ||| 400? Ouch! ₹1560.');
  assert.ok(checkLine(fixed, [1560, 400], 1560));
});
test('lines with invented prices or missing translations are rejected', () => {
  assert.equal(checkLine('सिर्फ चार सौ रुपये! ||| Just 400!', [900], null), null);
  assert.equal(checkLine('ले लो भैया', [900], null), null);
  assert.equal(checkLine('अरे वाह! ||| Oh wow!', [900], 900), null);
});
test('keyword backup spots the basics', () => assert.equal(byWords('kal shaadi hai').urgent, 1));
test('a stray price is dropped from the farewell', () => assert.equal(dropPrice('मेरा कलेजा रो रहा है! 850 रुपये। ||| My heart weeps! ₹850.'), 'मेरा कलेजा रो रहा है! ||| My heart weeps!'));
test('several lines are joined, and Hindi never leaks into the subtitle', () => {
  assert.deepEqual(checkLine('हाय! ||| Oh!\nचलो, 900 रुपये। ||| Fine, ₹900.', [900], 900), { hi: 'हाय! चलो, 900 रुपये।', en: 'Oh! Fine, ₹900.' });
  assert.equal(checkLine('हाय! ||| Oh! 900 रुपये', [900], null).en, 'Oh! 900 rupees');
  assert.equal(checkLine('हाय! ||| Oh! हाय!', [900], null), null);
});
