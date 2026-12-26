import test from 'node:test';
import assert from 'node:assert/strict';
import { addPrice, bestLine, checkLine, family, dropPrice, fixPrice, byWords } from '../lib/talk.js';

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
test('a joke that forgot the price gets it added', () => {
  assert.deepEqual(checkLine(addPrice('दिल पिघल गया! ||| My heart melted!', 900), [900], 900), { hi: 'दिल पिघल गया! 900 रुपये।', en: 'My heart melted! ₹900.' });
  assert.equal(addPrice('900 रुपये! ||| ₹900!', 900), '900 रुपये! ||| ₹900!');
});
test('family talk is read from the right side', () => {
  const a = family('didi aap toh bilkul meri badi behen jaisi hai apne chote se bhai ko 300 mein de dijiye na');
  assert.match(a, /themselves your little brother and calling you their big sister/);
  assert.match(family('आप मेरी माँ जैसी हो, थोड़ा कम करो'), /your child and calling you their mother/);
  assert.match(family('aunty main aapke bete jaisa hoon'), /themselves your son\./);
  assert.match(family('bhaiya aap mere bade bhai jaise ho, apni behen ko 400 mein de do'), /your little sister and calling you their big brother/);
  assert.match(family('chacha aap mere papa ke dost jaise ho'), /their dad's friend/);
  for (const x of ['bhaiya 400 mein de do', 'aap meri behen ke liye kam karo', 'didi thoda kam karo', 'aapka rate zyada hai', 'your price is too high']) assert.equal(family(x), '');
});
test('one good line is kept when the rest is too long', () => {
  const long = 'बहुत '.repeat(30);
  assert.equal(bestLine(`${long} ||| ${'so '.repeat(30)}\nचलो, 900 रुपये। ||| Fine, ₹900.`, [900], 900).en, 'Fine, ₹900.');
});
