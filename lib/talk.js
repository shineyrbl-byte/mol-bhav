import { judge, write } from './sarvam.js';
import { LANGS, RUPEE, plainDigits, saysTu } from './langs.js';
import { amounts, findOffer } from './numbers.js';
import { about } from './about.js';

const QUESTIONS = {
  love: 'Does the customer openly show that they love or badly want this item, or say how beautiful it is? Praise of the seller does not count. Sarcasm does not count.',
  urgent: 'Does the customer reveal that they need it urgently, have a deadline or event, or have no other choice?',
  flaw: 'Does the customer criticise the item: its quality, stitching, colour, size or a defect? Saying only that the price is high does not count.',
  compare: 'Does the customer say it is cheaper somewhere else, at another shop or online?',
  flatter: 'Does the customer praise or befriend the seller, their shop, looks or honesty, or say the seller is like their own family? Simply addressing them as bhaiya, didi, aunty or chacha is ordinary politeness and does not count.',
  sob: 'Does the customer plead poverty or tell a sad personal story to get a discount?',
  rude: 'Does the customer insult the seller personally, call them a cheat or thief, or swear at him?',
  plead: 'Does the customer ask for a lower price or a discount, or say it is too expensive, without naming any amount of money?',
  accepts: 'Does the customer clearly agree to buy at the price the seller is asking right now, without asking for less?',
  asks: 'Does the customer ask a question that the seller should answer, for example about the item, its quality, where it comes from, or how the seller is?',
  leaving: 'Does the customer announce that they are physically leaving the shop now or dropping the purchase, for example "I am going", "leave it", "rehne do", "forget it"? Complaints about the item, its price or its authenticity are not leaving.',
};

const WORDS = {
  love: /beautiful|gorgeous|love (it|this)|wow|sundar|सुंदर|वाह|बहुत अच्छ|pyaara|प्यारा/i,
  urgent: /urgent|tomorrow|wedding|shaadi|शादी|jaldi|जल्दी|\bkal\b|कल/i,
  flaw: /loose|torn|stitch|faded|quality|silai|सिलाई|ढीला|dheela|रंग|kharab|खराब/i,
  compare: /next shop|online|amazon|meesho|dusri dukaan|दूसरी दुकान|बगल|cheaper/i,
  flatter: /handsome|best shop|honest|smart|dildaar|दिलदार|bhaiya aap|हीरो|hero/i,
  sob: /student|poor|broke|gareeb|गरीब|salary|पैसे नहीं|paise nahi/i,
  rude: /cheat|thief|chor|चोर|idiot|stupid|bewakoof|बेवकूफ|pagal|पागल/i,
  plead: /kam kar|कम कर|discount|mehnga|mahanga|महंगा|महँगा|expensive|costly|too much|last price|zyada hai|ज़्यादा है/i,
  accepts: /^(ok|okay|deal|done|theek hai|ठीक है|pakka|पक्का|le liya|ले लिया)[\s.!।]*$/i,
  asks: /\?|\bkya\b|क्या|kais[aei]|कैस[ाेी]|kahan|कहाँ|कहां|\bkis\b|किस|\bkaun|कौन|\bkyu?n\b|क्यों|what|where|\bwho|\bhow\b|\bwhy\b/i,
  leaving: /rehne do|रहने दो|leaving|forget it|ja raha|ja rahi|जा रहा|जा रही|chalta|चलता|चलती/i,
};
export const byWords = (said) => Object.fromEntries(Object.entries(WORDS).map(([k, r]) => [k, r.test(said) ? 1 : 0]));

export async function understand(said, stall, ask) {
  const own = [stall.quirk, stall.twist].filter(Boolean);
  const questions = { ...QUESTIONS, ...Object.fromEntries(own.map((q) => [q.id, q.ask])) };
  let p;
  try {
    p = await judge({ item: stall.item.en, seller_asking_rupees: ask, customer_said: said }, questions);
  } catch (e) { console.warn('Prism unavailable, using keywords:', e.message); p = { ...byWords(said), ...Object.fromEntries(own.map((q) => [q.id, q.words.test(said) ? 1 : 0])) }; }
  const offer = findOffer(said, ask);
  // "Give it for 400 or forget it" is an offer with a threat, not an exit.
  if (p.leaving > 0.7 && !offer) return { kind: 'walk', said };
  const tactics = Object.keys(questions).filter((k) => !['accepts', 'leaving', 'asks'].includes(k) && p[k] > 0.6);
  return { kind: 'say', said, offer, tactics, accepts: p.accepts > 0.85 && !offer, asks: p.asks > 0.6 };
}

const CUES = {
  love: 'The customer admitted loving it. Be smug and raise the price.',
  urgent: 'The customer revealed they are desperate. Pounce on it happily.',
  flaw: 'The customer insulted your goods. Be wounded, defend it absurdly, but come down.',
  compare: 'The customer said another shop is cheaper. Mock that shop, but come down.',
  flatter: 'The customer flattered you. Melt, blush and come down a little.',
  plead: 'The customer wants it cheaper but gave no number. Come down only a tiny bit and dare them to name a price.',
  sob: 'The customer told a sad story. Compete with a sadder one, then come down a little.',
  rude: 'The customer was rude. Be deeply offended.',
  insult: 'The offer was insultingly low. React as if to a personal tragedy. Do not lower the price.',
  offer: 'The customer made an offer. Refuse it dramatically and give your new price.',
  silence: 'The customer just stared in silence. Panic and lower the price against yourself.',
  bored: 'The customer keeps staring silently. Ask if they are a statue.',
  called_back: 'The customer is walking away. Shout after them to come back, with the lower price.',
  let_go: 'The customer walked away. Let them go with a proud, funny insult.',
  kicked: 'Send the customer away for good.',
  closed: 'You are pulling the shutter down. The customer talked too long.',
  deal: 'Sold! Pretend that the customer has robbed you.',
  broke: 'The customer agreed but does not have enough money. Be amazed at their empty wallet.',
  chat: 'If the customer asked something, first answer it in a few plain words using the facts. "Kaise diye" and "kitne ka" ask the price, so say the price. Then tell the joke.',
};

const CANNED = {
  love: ['आपकी आँखें सब बता रही हैं! अब तो {p} रुपये लगेंगे।', 'Your eyes gave you away! Now it is ₹{p}.'],
  urgent: ['जल्दी है? जल्दी का दाम {p} रुपये है।', 'In a hurry? The hurry price is ₹{p}.'],
  flaw: ['हाय! इतनी बेइज़्ज़ती? चलो, {p} रुपये।', 'Such an insult! Fine, ₹{p}.'],
  compare: ['वहाँ जाओगे तो पछताओगे! {p} रुपये।', 'Go there and you will regret it! ₹{p}.'],
  flatter: ['अरे, शर्म आ रही है मुझे! आपके लिए {p} रुपये।', 'Stop, I am blushing! For you, ₹{p}.'],
  sob: ['मेरे सात बच्चे हैं! फिर भी, {p} रुपये।', 'I have seven children! Still, ₹{p}.'],
  dhaniya: ['धनिया भी, और दाम भी कम? अच्छा, {p} रुपये!', 'Coriander, and a lower price too? Fine, ₹{p}!'],
  hero: ['आपने पहचान लिया मुझे! हीरो की तरफ़ से, {p} रुपये!', 'You recognised me! From the hero himself, ₹{p}!'],
  tamil: ['वणक्कम कन्ना! दिल खुश कर दिया! {p} रुपये।', 'Vanakkam, kanna! You made my heart happy! ₹{p}.'],
  fake: ['धीरे बोलिए, दीया सुन लेगा! {p} रुपये।', 'Speak softly, the lamp will hear you! ₹{p}.'],
  today: ['आज का दिन ही अलग है! चलिए, {p} रुपये।', 'What a day today! Fine, ₹{p}.'],
  meter: ['मीटर छुट्टी पर है! चलिए, {p} रुपये।', 'The meter is on holiday! Fine, ₹{p}.'],
  plead: ['कम? कितना कम, बोलिए तो! अभी {p} रुपये।', 'Less? How much less, tell me! Now ₹{p}.'],
  rude: ['तमीज़ से! अब {p} रुपये से कम नहीं।', 'Manners! Now not below ₹{p}.'],
  offer: ['बाप रे, इतना कम? आखिरी दाम {p} रुपये।', 'Oh my, so little? Last price, ₹{p}.'],
  silence: ['कुछ तो बोलो! अच्छा, {p} रुपये!', 'Say something! Okay, ₹{p}!'],
  bored: ['आप ग्राहक हो या मूर्ति?', 'Are you a customer or a statue?'],
  called_back: ['अरे सुनिए तो! {p} रुपये! वापस आइए!', 'Hey, listen! ₹{p}! Come back!'],
  let_go: ['जाइए जाइए! ऐसे लोग रोज़ आते हैं!', 'Go, go! I get ten of you a day!'],
  kicked: ['बस! निकलो यहाँ से!', 'Enough! Out of here!'],
  closed: ['बहुत बातें हो गईं। अब बंद!', 'Too much talk. We are closed!'],
  deal: ['ले जाइए, लूट लिया आपने मुझे!', 'Take it. You have robbed me!'],
  broke: ['जेब खाली, और बातें इतनी बड़ी?', 'Empty pockets, and such big talk?'],
  chat: ['बातें बाद में, पहले {p} रुपये!', 'Chat later, ₹{p} first!'],
};

const lead = (events) => ['deal', 'called_back', 'let_go', 'kicked', 'closed', 'broke'].map((id) => events.find((e) => e.id === id)).find(Boolean) ?? events.at(-1);
export const canned = (events, price, stall) => {
  const { id } = lead(events);
  const [hi, en] = (id === 'insult' ? stall.insult : CANNED[id] ?? CANNED.offer).map((l) => l.replace('{p}', price));
  return { hi, en };
};

const INDIC = /[\u0900-\u0dff]/;
const MONEY = new RegExp(`\\s*(${[...RUPEE, 'रुपए'].join('|')})`, 'g');

// Reject a line that is too long or quotes a price the rules did not set.
// The model sometimes says the same sentence twice.
const once = (x) => { const seen = new Set(); return (x.match(/[^।.!?]+[।.!?]*\s*/g) ?? []).filter((y) => { const k = y.replace(/[।.!?\s]/g, ''); return !k || !seen.has(k) && seen.add(k); }).join('').trim(); };

// "It was a king's, 700 rupees. He was shy, 700 rupees." Keep only the last price.
const UNIT = `(?:${[...RUPEE, 'रुपए', 'rupees'].join('|')})`;
const priceOnce = (x) => x.replace(new RegExp(`,?\\s*(?:₹\\s*(\\d+)|(\\d+)\\s*${UNIT})(?=\\s*[।.!?,].*(?:₹\\s*(?:\\1\\2)(?!\\d)|(?<!\\d)(?:\\1\\2)\\s*${UNIT}))`, 'g'), '');

export function checkLine(raw, allowed, mustSay, lang = 'hi-IN') {
  const { re } = LANGS[lang];
  // The model sometimes answers in several "Hindi ||| English" lines. Join them.
  const pairs = raw.replace(/[*"“”]/g, '').replace(/([^|])\|(?!\|)/g, '$1').split('\n').filter((x) => x.trim()).map((x) => x.split('|||').map((y) => y.trim()));
  const tidy = (i) => pairs.map((x) => x[i] ?? '').join(' ').trim().replace(/[,\s]+$/, '');
  let hi = once(tidy(0)), en = once(tidy(1)).replace(MONEY, ' rupees');
  // An English sentence inside the spoken half belongs in the subtitle.
  const slip = hi.match(/[a-z][a-z',]*(?:\s+[a-z][a-z',]*){3,}[.!?]?\s*/i)?.[0];
  if (slip) { hi = hi.replace(slip, '').trim(); if (en.split(' ').length < 4) en = `${slip.trim()} ${en}`; }
  hi = priceOnce(hi); en = priceOnce(en);
  if (!hi || !en || hi.length > 150 || en.length > 200 || !re.test(hi) || INDIC.test(en)) return null;
  // Wrong script, or a narrator speaking instead of the seller.
  if (Object.values(LANGS).some((l) => l.re.source !== re.source && l.re.test(hi.replace(/।/g, ''))) || /(बोला|बोली|बोले|कहा|said|says)\s*:/i.test(hi + ' ' + en)) return null;
  const said = amounts(hi).map((a) => a.value);
  if (said.some((v) => !allowed.includes(v)) || amounts(en).some((a) => !allowed.includes(a.value))) return null;
  if (mustSay && !said.includes(mustSay)) return null;
  // A price with no words around it is not a line, and the subtitle must carry the whole joke.
  const words = (x) => (x.replace(MONEY, ' ').match(/[\p{L}\p{M}']+/gu) ?? []).filter((w) => !/^rupees?$/i.test(w)).length;
  if (!words(hi) || !words(en) || (words(hi) >= 7 && words(en) < words(hi) * 0.55)) return null;
  if (mustSay && !amounts(en).some((a) => a.value === mustSay)) en = `${en}${/[.!?]$/.test(en) ? '' : '.'} ₹${mustSay}.`;
  return { hi, en };
}

// "Didi, you are like my big sister, give it to your little brother": the model
// mixes up who is who, so work it out here and tell the seller plainly.
const KIN = [
  ['dad\'s friend', 'their child', /(?:papa|पापा|dad(?:dy)?|father|पिता)(?:'s| ke| के)? (?:dost|दोस्त|friend)/],
  ['mother', 'child', /m(?:aa|other|ummy|om)|माँ|मां|मम्मी|अम्मा|amma/], ['father', 'child', /papa|पापा|father|पिता|dad/],
  ['sister', 'sibling', /beh[ea]n|bahan|sister|बहन|बहिन|didi|दीदी/], ['brother', 'sibling', /bhai|भाई|brother|भैया/],
  ['aunty', 'child', /aunt|आंटी|mausi|मौसी|chachi|चाची/], ['uncle', 'child', /uncle|अंकल|chacha|चाचा|mama|मामा/],
  ['daughter', '', /beti|बेटी|daughter/], ['son', '', /bet[ae]|बेट[ाे]|\bson\b/],
];
const find = (text) => KIN.map((k) => ({ k, at: text.search(k[2]) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at)[0]?.k;
export function family(said) {
  const t = said.toLowerCase();
  const you = t.match(/(?:aap|tum|आप|तुम|you)(?![kरhक]).*?(?:mer[iea]|मेर[ीेा]|my) (.{2,24})/)?.[1];
  const me = t.match(/(?:apn[iea]|अपन[ीेा]|aapk[iea]|आपक[ीेा]|tumhar[iea]|तुम्हार[ीेा]|your) (.{2,24})/)?.[1];
  const other = /^\S*( \S+)? (?:ke liye|के लिए)/; // "for my sister" is about somebody else
  const seller = you && !other.test(you) ? find(you) : null, customer = me && !other.test(me) ? find(me) : null;
  if (!seller && !customer) return '';
  const them = customer ? (['sister', 'brother'].includes(customer[0]) ? 'little ' + customer[0] : customer[0]) : seller[1] === 'sibling' ? 'little brother or sister' : seller[1];
  const word = { 'little brother': 'छोटे भाई', 'little sister': 'छोटी बहन', son: 'बेटा', daughter: 'बिटिया' }[them] ?? (them.includes('child') ? 'बेटा' : 'छोटे');
  const role = seller && (['sister', 'brother'].includes(seller[0]) ? 'big ' : '') + seller[0];
  return `The customer is calling themselves your ${them}${role ? ` and calling you their ${role}. YOU are the ${role} here, not them` : ''}. Address them as "${word}" and tease them as your ${them}.`;
}

// The model sometimes slips on digits. Put the real price back and keep the joke.
export function fixPrice(raw, allowed, price) {
  const least = price < 500 ? 20 : 100;
  return raw.replace(/\d[\d,]*(?!\d|\s*(?:साल|-?years?|km|किलो))/g, (n) => {
    const v = Number(n.replace(/,/g, ''));
    return v >= least && !allowed.includes(v) ? String(price) : n;
  });
}

// "Hindi ||| English 900 रुपये।": the Hindi price landed after the English. Drop it there; addPrice puts it back.
const WORDS_FOR_RUPEE = [...RUPEE, 'रुपए'].join('|');
const THIRD = new RegExp(`^(.*?\\|\\|\\|.*?)\\s*\\|\\|\\|(?:[^|]*\\d[\\d,]*\\s*(?:${WORDS_FOR_RUPEE}|rupees)|\\s*₹\\s*\\d[\\d,]*)\\s*[।!.]?\\s*$`);
const TAIL = new RegExp(`(\\|\\|\\|.*?[a-z].*?[.!?—-]?)\\s*(?:\\|\\|\\|)?\\s*₹?\\d[\\d,]*\\s*(?:${WORDS_FOR_RUPEE})\\s*[।!.]?\\s*$`, 'i');
export const strayPrice = (raw) => raw.split('\n')
  // Hindi ||| English ||| Hindi price ||| English price: that is two pairs.
  .flatMap((x) => { const p = x.split('|||'); return p.length === 4 && p.every((y) => y.trim()) ? [p.slice(0, 2).join('|||'), p.slice(2).join('|||')] : [x]; })
  .map((x) => x.replace(THIRD, '$1').replace(TAIL, '$1')).join('\n')
  // Two pairs on one line: start the second Hindi part on its own line.
  .replace(/(\|\|\|[^\u0900-\u0dff\n]*[a-z][^\u0900-\u0dff\n]*[.!?]\s*)(?=[\u0900-\u0dff])/gi, '$1\n');

// A good joke that forgot the price gets the price added, not thrown away.
export const addPrice = (raw, price, rupee = 'रुपये') => {
  const [hi, en, ...rest] = raw.trim().split('|||').map((x) => x.trim());
  return rest.length || !en || hi.includes(String(price)) ? raw : `${hi} ${price} ${rupee}${rupee === 'रुपये' ? '।' : '.'} ||| ${en}${en.includes(String(price)) ? '' : ` ₹${price}.`}`;
};

// Take the whole reply if it is good, else the best single line of it.
export function bestLine(raw, allowed, price, lang = 'hi-IN') {
  const lines = raw.split('\n').filter((x) => x.includes('|||'));
  for (const x of [raw, ...lines]) { const ok = checkLine(x, allowed, price, lang); if (ok) return ok; }
  if (price) for (const x of lines) { const ok = checkLine(addPrice(x, price, LANGS[lang].rupee), allowed, price, lang); if (ok) return ok; }
  return null;
}

// "तू" sounds rude from a shopkeeper to a customer.
export const isTu = (text) => /(^|[^\u0900-\u097f])(तू|तूने|तुझे|तुझको|तुझसे|तुझमें|तेर[ाीे])(?![\u0900-\u097f])|[ेए]ग[ाी] क्या/.test(text);

// Once the haggling is over, a stray price would only confuse.
const ENDING = new RegExp(`\\s*[₹]?\\d[\\d,]*(\\s*(${[...RUPEE, 'रुपए'].join('|')}|rupees))?\\s*[।!.]?(?=\\s*(\\|\\|\\||$))`, 'g');
export const dropPrice = (raw) => raw.replace(ENDING, '');

// Real people must never be named. In the English half, a capital letter in the middle of a sentence gives a name away.
const FAMOUS = /amitabh|bachchan|shah ?rukh|salman|aamir|akshay|hrithik|ranveer|ranbir|deepika|katrina|priyanka|alia|kohli|dhoni|sachin|modi|gandhi|ambani|rahman|rajinikanth|अमिताभ|बच्चन|शाहरुख|सलमान|आमिर|अक्षय|ऋतिक|रणवीर|रणबीर|दीपिका|कैटरीना|प्रियंका|आलिया|कोहली|धोनी|सचिन|मोदी|गांधी|अंबानी|रहमान|रजनीकांत/i;
const PLAIN = /^(I|I'[a-z]+|Delhi|Chennai|Mumbai|India|Indian|America|American|Himalayas?|Kanchipuram|Tamil|Hindi|English|Bengali|Marathi|Telugu|Gujarati|Kannada|Malayalam|Punjabi|Odia|China|Chinese|Diwali|CNG|BP|TV|AC|OK|Uber|Ola|Rapido|Amazon|Meesho|Vanakkam|Kanna|Akka|Papa|Dad|Mom|Mummy|Mum|Mama|Aunty|Uncle|Grandpa|Grandma|Bhaiya|Didi|Sir|Madam|God|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)$/i;
export function namesSomeone({ hi, en }, said = '') {
  if (FAMOUS.test(hi) || FAMOUS.test(en)) return true;
  const heard = said.toLowerCase();
  return [...en.matchAll(/(?<=[a-z0-9,;:]\s)[A-Z][a-z']+/g)].some(([x]) => { const w = x.replace(/'s$/, ''); return !PLAIN.test(w) && !/^(Ramu|Pappu|Lakshmi|Chandu|Bittu)/.test(w) && !heard.includes(w.toLowerCase()); });
}

// A joke that fits what just happened and has not been told at this stall yet.
const TOPICS = ['called_back', 'flaw', 'compare', 'sob', 'flatter', 'love', 'urgent', 'silence', 'offer', 'insult', 'plead', 'chat'];
// Different ways to deliver a line, so a seller does not sound like a machine.
export const SHAPES = [
  'Go straight into the joke. Do not repeat the customer\'s words or number.',
  'Say it calmly and proudly, as if it were a well-known fact.',
  'Start with one natural everyday exclamation of surprise, but not "arre" or "wah", then the joke.',
];
export const anyOf = (list) => list[Math.floor(Math.random() * list.length)];
export function pickJoke(stall, events, used, seen = [], said = '', asks = false) {
  const exact = stall.twist && events.some((e) => e.id === 'today') ? null : about(stall, events, said)?.filter((j) => !used.includes(j));
  if (exact?.length) return anyOf(exact.filter((j) => !seen.includes(j)).length ? exact.filter((j) => !seen.includes(j)) : exact);
  // A question we have no ready answer for: no joke from the list, let the seller answer it.
  if (asks && events.every((e) => e.id === 'chat')) return null;
  for (const id of ['today', stall.quirk.id, ...TOPICS]) {
    if (!events.some((e) => e.id === id)) continue;
    const fresh = (stall.jokes[id === 'insult' ? 'offer' : id] ?? []).filter((j) => !used.includes(j));
    const unseen = fresh.filter((j) => !seen.includes(j)); // told in an earlier game
    if (fresh.length) return anyOf(unseen.length ? unseen : fresh);
  }
  return null;
}

export async function answer(stall, state, move, events) {
  const price = state.end === 'deal' ? state.paid : state.ask;
  const changed = !state.end && events.some((e) => e.delta);
  // Goodbyes are written by hand: the last thing a seller says should always land.
  const lang = LANGS[state.lang] ? state.lang : 'hi-IN', L = LANGS[lang], hindi = lang === 'hi-IN';
  const bye = state.end && stall.byes[lead(events).id];
  if (bye && hindi) { const [hi, en] = anyOf(bye); return { hi, en }; }
  const past = state.log.slice(0, -1), last = past.map((l) => l.reply).filter((x) => x && LANGS[LANGS[state.lang] ? state.lang : 'hi-IN'].re.test(x.replace(/[।॥]/g, ''))); // old lines in another script pull the model back to it
  const noTamil = stall.quirk.id === 'tamil' && !events.some((e) => e.id === 'tamil');
  const cues = events.map((e) => ([stall.quirk, stall.twist].find((q) => q?.id === e.id)?.cue ?? CUES[e.id])).join(' ');
  const joke = bye ? anyOf(bye)[1] : pickJoke(stall, events, past.map((l) => l.joke), state.seen, move.said, move.asks);
  if (joke && !bye && state.log.length) state.log.at(-1).joke = joke;
  const system = `You write one spoken line for ${stall.persona}
Style: a stand-up comic playing this Delhi bazaar character. Everyday spoken ${L.name} in ${L.script} script, the way people really talk, not bookish, punchy, silly and warm. Never vulgar or cruel. Nothing about religion, caste, bodies, death, hanging, suicide or killing. Never name a real or invented person.
Who is who: you are the seller, ${stall.woman ? 'a woman' : 'a man'}${hindi ? (stall.woman ? ' (करूँगी, रही हूँ)' : ' (करूँगा, रहा हूँ)') : ''}. The customer is talking TO you. In their words, "aap", "tum", "bhaiya", "didi", "aunty" and "chacha" mean you; "main", "mera" and "apna" mean the customer. Do not guess whether the customer is a man or a woman: use neutral polite forms${hindi ? ' like "कर रहे हैं", never "सोती हो" or "रही हो",' : ''} unless they said so.
First react to exactly what the customer said, then land one joke.
Make the joke clear to someone who hears only this line: one simple idea, in a complete sentence, that says what it is about. Joke only about your own shop and goods. The joke must answer what the customer just said.
Say the price only once, after the joke, as the price of your item. It goes in both halves: ${L.name} joke, ${L.name} price ||| English joke, English price. Never start by repeating the price as a question.
${hindi ? 'Speak to the customer politely as आप or तुम, never तू, तेरा or तुझे.' : `Use polite verb forms, as with a respected stranger; most lines need no word for "you" at all. The customer speaks ${L.name}, so use only ${L.name}, never Hindi words written in ${L.script}.`}
The whole ${L.name} half must be under 16 words. Do not describe the item or list its features. ${joke ? `You sell: ${stall.item.en}.` : `Facts if asked: ${stall.item.en}, ${stall.facts}.`}${stall.today ? `\nToday is special: ${stall.today} The customer already knows this, so never explain it.` : ''}${noTamil ? '\nThe customer did not speak Tamil. Do not mention Tamil.' : ''}
${state.end ? `Do not mention any price${state.end === 'deal' ? '; you have just handed it over' : ''}.` : `The price is ${price} ${L.rupee}. ${changed ? 'You must say this price.' : ''} Never say any other price, and use no other number: no years, ages, times or amounts.`}
Format, on one line: ${L.name} ||| natural English translation. Write prices as digits.

${hindi ? `Examples of the right tone:\n${stall.examples.join('\n')}\nऐसे चुप मत रहो, मेरा बीपी बढ़ता है! ||| Don't go quiet like that, my blood pressure is rising!` : `The right tone, in English: ${stall.examples.map((x) => x.split('|||')[1].trim()).join(' ')}`}`;
  const user = `Customer: "${move.said || (move.kind === 'silence' ? '(silent stare)' : move.kind === 'pay' ? '(hands over the money)' : '(walks away)')}"\nDirection: ${cues} ${hindi ? family(move.said) : ''}\n${joke ? `Your joke: "${joke}". Tell this joke in simple spoken ${L.name}. ${anyOf(SHAPES)} Keep its exact meaning and who does what. Add no other ideas` : `${move.asks ? 'First answer their question truthfully in a few plain words, using the facts. Then' : 'Answer them in one simple, sensible sentence with'} a light joke about exactly what they said. No strange comparisons`}.${last.length ? `\nYou already said these. Do not repeat their jokes, people, objects or opening words: ${last.join(' / ')}` : ''}${hindi ? '' : `\nWrite in ${L.name}, in ${L.script} script. Then ||| and the English.`}`;
  const line = await compose(system, user, { price, allowed: [price, move.offer].filter(Boolean), must: changed, lang, ended: state.end, said: move.said, ban: noTamil ? /tamil|तमिल/i : null });
  if (line) return line;
  if (!hindi && !state.end) return { hi: L.last.replace('{p}', price), en: `Last price, ₹${price}!`, lang };
  return canned(events, price, stall);
}

// "Joke ||| English ||| a last sentence in the first language": put that sentence back where it belongs.
export function joinTail(raw, lang) {
  const p = raw.trim().split('|||').map((x) => x.trim());
  if (p.length !== 3 || raw.trim().includes('\n') || !LANGS[lang].re.test(p[2].replace(/[।॥]/g, '')) || LANGS[lang].re.test(p[1]) || !/[^\d\s₹,.!।]{2,}.*\s.*[^\d\s₹,.!।]{2,}/u.test(p[2])) return raw;
  const n = p[2].match(/\d+/)?.[0];
  return `${p[0]}${/[।.!?,]$/.test(p[0]) ? '' : '।'} ${p[2]} ||| ${p[1]}${n && !p[1].includes(n) ? ` ₹${n}.` : ''}`;
}

// Ask the 105B for one line and check it. A second try is rare and quick. Null means: use a stock line.
export async function compose(system, user, { price, allowed, must, lang, ended, said, ban }) {
  try {
    for (let i = 0; i < 2; i++) {
      const raw = joinTail(plainDigits(await write([{ role: 'system', content: system }, { role: 'user', content: user }])), lang);
      const line = bestLine(ended ? dropPrice(raw) : strayPrice(fixPrice(raw, allowed, price)), allowed, must ? price : null, lang);
      if (line && !(lang === 'hi-IN' ? isTu(line.hi) : saysTu(line.hi, lang)) && !namesSomeone(line, said) && !ban?.test(line.hi + line.en)) return { ...line, lang };
      console.warn('Rejected line:', raw);
    }
  } catch (e) { console.warn('105B unavailable, using a stock line:', e.message); }
  return null;
}
