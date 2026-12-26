import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, detect, plainDigits, saysTu } from '../lib/langs.js';
import { amounts, findOffer } from '../lib/numbers.js';
import { bestLine, checkLine, namesSomeone, strayPrice } from '../lib/talk.js';

const HEARD = {
  'te-IN': 'అన్నా, ఇది చాలా ఎక్కువ. 400-కి ఇవ్వండి.', 'pa-IN': 'ਭਾਜੀ, ਇਹ ਬਹੁਤ ਮਹਿੰਗਾ ਹੈ, 400 ਵਿੱਚ ਦੇ ਦਿਓ।', 'bn-IN': 'দাদা, এটা খুব দামি, ₹400-এ দিন।',
  'gu-IN': 'ભાઈ, આ બહુ મોંઘું છે. ₹400-માં આપો.', 'kn-IN': 'ಅಣ್ಣಾ, ಇದು ತುಂಬಾ ದುಬಾರಿ. 400 ರೂಪಾಯಿಗೆ ಕೊಡಿ.', 'ta-IN': 'அண்ணா, இது ரொம்ப விலை. ₹400-க்கு கொடுங்க.',
  'mr-IN': 'दादा, हे खूप महाग आहे, ₹400-ना द्या.', 'od-IN': 'ଭାଇ ଏହା ବହୁତ ମହଙ୍ଗା, ₹400-ରେ ଦିଅନ୍ତୁ।', 'ml-IN': 'ചേട്ടാ, ഇത് വളരെ വില കൂടുതലാണ്. ₹400-ന് തരൂ.', 'hi-IN': 'भैया, 400 में दे दो।',
};
test('the language and the offer are found in all ten languages', () => {
  assert.deepEqual(Object.keys(HEARD).sort(), Object.keys(LANGS).sort());
  for (const [id, x] of Object.entries(HEARD)) { assert.equal(detect(x, id), id); assert.equal(findOffer(x, 1200), 400, id); if (id !== 'hi-IN') assert.equal(detect(x), id, id); }
});
test('numbers and English keep the current language, romanised Hindi heard as Hindi returns to it', () => {
  assert.equal(detect('500', undefined, 'ta-IN'), 'ta-IN'); assert.equal(detect('okay deal', 'en-IN', 'bn-IN'), 'bn-IN');
  assert.equal(detect('bhaiya 400 mein de do'), 'hi-IN'); assert.equal(detect('भैया कम करो', 'hi-IN', 'ta-IN'), 'hi-IN');
});
test('native digits are read and stock lines carry the price', () => {
  assert.equal(plainDigits('௪௦௦ ৪০০ ४०० ೪೦೦ ൪൦൦ ੪੦੦ ૪૦૦ ୪୦୦ ౪౦౦'), Array(9).fill('400').join(' '));
  for (const [id, l] of Object.entries(LANGS)) assert.ok(l.re.test(l.last) && amounts(l.last.replace('{p}', 900)).some((a) => a.value === 900), id);
});
test('a reply in the wrong script is rejected, a misplaced price is repaired', () => {
  assert.ok(checkLine('இது ராஜா விளக்கு! 900 ரூபாய். ||| This is a royal lamp! ₹900.', [900], 900, 'ta-IN'));
  assert.equal(checkLine('ये शाही दीया है! 900 रुपये। ||| This is a royal lamp! ₹900.', [900], 900, 'ta-IN'), null);
  assert.ok(checkLine('এটা রাজার প্রদীপ। 900 টাকা। ||| This is the royal lamp. ₹900.', [900], 900, 'bn-IN'));
  assert.equal(bestLine(strayPrice('எனக்கு அழுகை வருகிறது! ||| I feel like crying! 900 ரூபாய்.'), [900], 900, 'ta-IN').hi, 'எனக்கு அழுகை வருகிறது! 900 ரூபாய்.');
});
test('a sentence said twice is said once', () => {
  assert.deepEqual(checkLine('ଶୁଣନ୍ତୁ! ଦୀପ। ଶୁଣନ୍ତୁ! ଦୀପ। 620 ଟଙ୍କା. ||| Listen! A lamp. Listen! A lamp. ₹620.', [620], 620, 'od-IN'), { hi: 'ଶୁଣନ୍ତୁ! ଦୀପ। 620 ଟଙ୍କା.', en: 'Listen! A lamp. ₹620.' });
});
test('tu is caught in other languages too', () => {
  assert.ok(saysTu('तुझी घासाघीस ऐकून या दिव्याचा आत्मा रडतो', 'mr-IN')); assert.ok(!saysTu('तुम्ही सांगा, किती देणार?', 'mr-IN'));
  for (const [id, l] of Object.entries(LANGS)) { assert.ok(!saysTu(l.last, id)); assert.ok(!saysTu(l.you, id)); assert.ok(l.tu.split(' ').every((w) => saysTu(w, id)), id); }
});
test('China is a place, not a person', () => {
  assert.ok(!namesSomeone({ hi: 'x', en: 'It was made by a Chinese king, in China.' }));
  assert.ok(namesSomeone({ hi: 'x', en: 'It was made by the great Rohan himself.' }));
});
test('an English sentence in the spoken half moves to the subtitle', () => {
  const r = checkLine('किंमत कुजबुजून सांगा. whisper your price, the walls are listening. 490 रुपये। ||| 490 rupees.', [490], 490, 'mr-IN');
  assert.equal(r.hi, 'किंमत कुजबुजून सांगा. 490 रुपये।'); assert.equal(r.en, 'whisper your price, the walls are listening. 490 rupees.');
});
