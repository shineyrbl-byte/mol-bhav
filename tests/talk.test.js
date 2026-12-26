import test from 'node:test';
import assert from 'node:assert/strict';
import { addPrice, bestLine, checkLine, family, dropPrice, fixPrice, isTu, namesSomeone, pickJoke, strayPrice, byWords } from '../lib/talk.js';
import { STALLS } from '../lib/stalls.js';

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
test('blunt tu forms are caught, polite ones are not', () => {
  for (const x of ['चुप? डरेगा क्या?', 'तेरे लिए 470', 'तू जा!']) assert.ok(isTu(x), x);
  for (const x of ['डर गए क्या?', 'तुम्हारे लिए 470', 'आप लेंगे क्या?', 'तूफान आ रहा है']) assert.ok(!isTu(x), x);
});
test('a Hindi price after the English half is moved, not fatal', () => {
  const want = { hi: 'टमाटर आराम कर रहा है! 110 रुपये।', en: 'My tomato is resting! ₹110.' };
  for (const x of ['टमाटर आराम कर रहा है! ||| My tomato is resting! ||| 110 रुपये।', 'टमाटर आराम कर रहा है! ||| My tomato is resting! 110 रुपये।', 'टमाटर आराम कर रहा है! ||| My tomato is resting! ||| इसके लिए 110 रुपये।']) assert.deepEqual(bestLine(strayPrice(x), [110], 110), want);
  assert.equal(strayPrice('चलो, 110 रुपये। ||| Fine, ₹110.'), 'चलो, 110 रुपये। ||| Fine, ₹110.');
});
test('two pairs on one line are both kept', () => {
  assert.deepEqual(bestLine(strayPrice('टमाटर रो रहे हैं! ||| The tomatoes are crying! बोलो, 110 रुपये। ||| Fine, ₹110.'), [110], 110), { hi: 'टमाटर रो रहे हैं! बोलो, 110 रुपये।', en: 'The tomatoes are crying! Fine, ₹110.' });
});
test('real people are never named', () => {
  const no = (en, hi = 'हाय!') => assert.ok(namesSomeone({ hi, en }), en), ok = (en, said) => assert.ok(!namesSomeone({ hi: 'हाय!', en }, said), en);
  no('These stares are killing me, Amitabh Bachchan came to buy this!'); no('Even Ravi wanted this kurta!'); no('A star wanted it!', 'सलमान भी आए थे!');
  ok('Oh wow! Even my nephew in America never bargains. Fine, ₹900.'); ok('Vanakkam, Kanna! Your Mummy will love it, I promise.'); ok('That Myntra app is lying!', 'myntra pe sasta hai');
});
test('jokes fit the moment, never repeat, and every stall is covered', () => {
  for (const st of Object.values(STALLS)) {
    for (const o of st.openings) assert.ok(o.hi.includes(String(st.ask)) && o.en && !isTu(o.hi), o.hi);
    for (const id of ['chat', 'plead', 'offer', 'flaw', 'compare', 'sob', 'flatter', 'love', 'urgent', 'silence', 'called_back', st.quirk.id]) assert.ok(st.jokes[id]?.length, st.id + ' ' + id);
    for (const id of ['deal', 'let_go']) for (const [hi, en] of st.byes[id]) assert.ok(/[\u0900-\u097f]/.test(hi) && !isTu(hi) && en && !namesSomeone({ hi, en }), hi);
    const used = [], q = [{ id: st.quirk.id }];
    for (let j; (j = pickJoke(st, q, used));) { assert.ok(!used.includes(j)); used.push(j); }
    assert.equal(used.length, st.jokes[st.quirk.id].length);
  }
  assert.equal(pickJoke(STALLS.pappu, [{ id: 'rude' }], []), null);
  const all = STALLS.pappu.jokes.plead;
  assert.equal(pickJoke(STALLS.pappu, [{ id: 'plead' }], [], all.slice(1)), all[0]);
  assert.ok(pickJoke(STALLS.pappu, [{ id: 'plead' }], [], all));
});
test('wrong scripts and narration are rejected, and ages keep their number', () => {
  assert.equal(checkLine('चান্দू है! ||| Old!', [700], null), null);
  assert.equal(checkLine('चंदू धीरे से बोला: पुराना है! ||| Old!', [700], null), null);
  const x = '500 साल पुराना रंग! 470 रुपये। ||| It is 500-year-old colour! ₹470.';
  assert.equal(fixPrice(x, [470], 470), x); assert.ok(checkLine(x, [470], 470));
});
test('four-part replies are two pairs', () => {
  assert.deepEqual(bestLine(strayPrice('राजा का विज़िटिंग कार्ड है। ||| It is the visiting card. ||| 590 रुपये। ||| ₹590.'), [590], 590), { hi: 'राजा का विज़िटिंग कार्ड है। 590 रुपये।', en: 'It is the visiting card. ₹590.' });
});
