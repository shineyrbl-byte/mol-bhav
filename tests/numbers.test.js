import test from 'node:test';
import assert from 'node:assert/strict';
import { amounts, findOffer } from '../lib/numbers.js';
const vals = (s) => amounts(s).map((a) => a.value);

test('reads digits and words', () => {
  for (const [s, n] of [['₹1,200', 1200], ['४०० रुपये', 400], ['चार सौ में दे दो', 400], ['char sau me de do', 400], ['बारह सौ', 1200],
    ['साढ़े चार सौ', 450], ['डेढ़ सौ', 150], ['dhai sau', 250], ['four hundred and fifty', 450], ['पाँच सौ पचास', 550], ['एक हज़ार दो सौ', 1200], ['chaar sau do', 400]])
    assert.deepEqual(vals(s), [n], s);
});
test('small talk is not a price', () => {
  for (const s of ['भैया दे दो ना', 'ek kurta dikhao', 'so nice']) assert.deepEqual(vals(s), [], s);
});
test('finds the offer', () => {
  assert.equal(findOffer('1200 तो बहुत ज़्यादा है। 400 में दे दो', 1200), 400);
  assert.equal(findOffer('1200 is too much', 1200), null);
  assert.equal(findOffer('100 रुपये कम करो', 900), 800);
  assert.equal(findOffer('500 से कम में दो', 900), 500);
});
test('silly offers count when money is mentioned', () => {
  assert.equal(findOffer('10 rupees', 1200), 10);
  assert.equal(findOffer('sell it for ₹1', 1200), 1);
});
test('Tamil amounts and old stories', () => {
  assert.equal(findOffer('ஐநூறு ரூபாய்', 1400), 500);
  assert.equal(findOffer('400 साल पुराना नहीं है', 700), null);
});
