// The customer's side of Ulta Mol-Bhav: understanding the shopkeeper and answering back.
import { judge } from './sarvam.js';
import { amounts } from './numbers.js';
import { LANGS } from './langs.js';
import { SHAPES, anyOf, compose } from './talk.js';

const QUESTIONS = {
  praise: 'Does the shopkeeper praise the item or explain how good, strong or useful it is?',
  scarce: 'Does the shopkeeper say it is the last piece, or that someone else wants it, or that the price will rise soon?',
  flatter: 'Does the shopkeeper praise or befriend the customer? Simply addressing them as bhaiya, aunty or sir does not count.',
  gift: 'Does the shopkeeper offer to add something free or an extra service?',
  sob: 'Does the shopkeeper tell a sad personal story, or say the business is suffering?',
  firm: 'Does the shopkeeper refuse to lower the price, or say the price is fixed? Simply naming a price does not count.',
  desperate: 'Does the shopkeeper beg, or reveal that they badly need this sale, for example no sales all day or the rent is due?',
  flaw: 'Does the shopkeeper admit that the item has a defect or is of poor quality?',
  rude: 'Does the shopkeeper insult the customer personally, or swear at them?',
  accepts: 'Does the shopkeeper clearly agree to sell at the price the customer is offering right now, without asking for more?',
};
const WORDS = {
  praise: /accha|achha|अच्छा|mazboot|मज़बूत|मजबूत|best|quality|strong|badhiya|बढ़िया|original/i, scarce: /last piece|aakhri|आखिरी|ek hi bacha|एक ही बचा|doosra customer/i,
  flatter: /aap jaise|आप जैसे|smart|sundar|सुंदर/i, gift: /free|muft|मुफ्त|मुफ़्त|saath mein/i, sob: /gareeb|गरीब|nuksan|नुकसान|bachche/i, firm: /fixed|kam nahi|कम नहीं|ek daam|एक दाम/i,
  desperate: /please|plz|boni|बोहनी|kiraya|किराया|subah se koi/i, flaw: /kharab|खराब|toota|टूटा|defect/i, rude: /pagal|पागल|chor|चोर|kanjoos|कंजूस/i, accepts: /^(ok|okay|theek|ठीक|done|deal|pakka|पक्का|le jao|ले जाओ|le lo|ले लो|chalo|चलो)/i,
};
export async function understand(said, c, offer) {
  const questions = { ...QUESTIONS, [c.quirk.id]: c.quirk.ask };
  let p;
  try { p = await judge({ item: c.item.en, customer_offers_rupees: offer, shopkeeper_said: said }, questions); }
  catch (e) { console.warn('Prism unavailable, using keywords:', e.message); p = Object.fromEntries([...Object.entries(WORDS), [c.quirk.id, c.quirk.words]].map(([k, r]) => [k, r.test(said) ? 1 : 0])); }
  const price = amounts(said).at(-1)?.value ?? null;
  return { kind: 'say', said, price, tactics: Object.keys(questions).filter((k) => k !== 'accepts' && p[k] > 0.6), accepts: p.accepts > 0.8 && !price && !(p.desperate > 0.6) };
}

const CUES = {
  praise: 'The shopkeeper praised the item. Pretend not to be impressed, but offer a little more.', scarce: 'The shopkeeper says it is the last one or in demand. Doubt it, but get a little worried and offer more.',
  flatter: 'The shopkeeper flattered you. Enjoy it and offer a little more.', gift: 'The shopkeeper adds something free. You love free things. Offer a little more.', sob: 'The shopkeeper told a sad story. Be touched and offer a little more.',
  firm: 'The shopkeeper will not come down. Complain, but offer a little more.', desperate: 'The shopkeeper sounds desperate. Happily lower your offer.', flaw: 'The shopkeeper admitted a fault. Lower your offer.', rude: 'The shopkeeper was rude. Be deeply offended.',
  price: 'The shopkeeper named a price. Be shocked by it and make your new offer.', big_drop: 'The shopkeeper dropped the price a lot at once. You smell weakness. Raise your offer only a tiny bit.', insult: 'The price was absurd. Be horrified. Do not raise your offer.',
  silence: 'The shopkeeper just stared in silence. Get nervous and raise your own offer.', bored: 'The shopkeeper keeps staring silently. Ask if the shop is open.', begged: 'You pretended to leave and the shopkeeper chased you. Come back smugly with a lower offer.', saved: 'You were leaving and the shopkeeper called you back. Return, with the same offer.',
  came_back: 'You pretended to leave, nobody stopped you, so you came back yourself. Be embarrassed, invent a silly excuse, and offer more.', chat: 'If the shopkeeper asked something, answer it in a few plain words. Then remind them of your offer.',
};
const STOCK = {
  came_back: ['वो... मेरी चप्पल यहाँ रह गई थी। अच्छा, {p} रुपये!', 'Um... I left my slipper here. Fine, ₹{p}!'], begged: ['रोका ना? अब {p} रुपये ही दूँगा!', 'You stopped me, see? Now you get only ₹{p}!'],
  saved: ['ठीक है, रुक गया। {p} रुपये!', 'All right, I will stay. ₹{p}!'], silence: ['ऐसे मत घूरिए! अच्छा, {p} रुपये!', 'Do not stare like that! Fine, ₹{p}!'], bored: ['दुकान खुली है या नहीं?', 'Is this shop open or not?'],
  desperate: ['इतनी जल्दी बेचनी है? तो {p} रुपये!', 'In such a hurry to sell? Then ₹{p}!'], flaw: ['खराब है? फिर तो {p} रुपये!', 'It is faulty? Then ₹{p}!'], rude: ['ग्राहक से ऐसे बात करते हैं?', 'Is this how you talk to a customer?'],
  insult: ['इतने में तो पूरी दुकान आ जाएगी!', 'I could buy the whole shop for that!'], price: ['इतना महँगा? मेरे {p} रुपये!', 'So expensive? I say ₹{p}!'],
};
const ORDER = ['came_back', 'begged', 'saved', 'desperate', 'flaw', 'gift', 'sob', 'scarce', 'praise', 'flatter', 'firm', 'silence', 'big_drop', 'insult', 'price', 'chat'];
export function pickLine(c, events, used, seen = []) {
  for (const id of [c.quirk.id, ...ORDER]) {
    if (!events.some((e) => e.id === id)) continue;
    const fresh = (c.jokes[id] ?? []).filter((j) => !used.includes(j)), unseen = fresh.filter((j) => !seen.includes(j));
    if (fresh.length) return anyOf(unseen.length ? unseen : fresh);
  }
  return null;
}
const pair = ([hi, en]) => ({ hi, en });

export async function reply(c, state, move, events) {
  const lang = LANGS[state.lang] ? state.lang : 'hi-IN', L = LANGS[lang], hindi = lang === 'hi-IN', offer = state.offer;
  const has = (id) => events.some((e) => e.id === id);
  // Exits and goodbyes are hand-written, so a bluff always sounds like a bluff.
  const fixed = state.end ? c.byes[state.end] : state.leaving ? c.exit[state.leaving] : null;
  const pick = fixed && anyOf(fixed);
  if (pick && hindi) return pair(pick);
  const past = state.log.slice(0, -1), last = past.map((l) => l.reply).filter((x) => x && L.re.test(x.replace(/[।॥]/g, '')));
  const joke = pick ? pick[1] : pickLine(c, events, past.map((l) => l.joke), state.seen);
  if (joke && !pick) state.log.at(-1).joke = joke;
  const must = !pick && !has('rude') && !has('bored');
  const system = `You write one spoken line for ${c.persona}
You are the CUSTOMER, ${c.woman ? 'a woman' : 'a man'}${hindi ? (c.woman ? ' (दूँगी, रही हूँ)' : ' (दूँगा, रहा हूँ)') : ''}. The other person is the SHOPKEEPER and owns the ${c.item.en}. You want to buy it cheaply. You never sell anything here.
Style: a stand-up comic playing this Delhi bazaar character. Everyday spoken ${L.name} in ${L.script} script, the way people really talk, punchy, silly and warm. Never vulgar or cruel. Nothing about religion, caste, bodies, death or killing. Never name a real or invented person. Do not guess whether the shopkeeper is a man or a woman.
React to what the shopkeeper said with one clear joke in a complete sentence, one simple idea.
${hindi ? 'Speak to the shopkeeper politely as आप or तुम, never तू, तेरा or तुझे.' : `Use polite verb forms, as with a respected stranger. Use only ${L.name}, never Hindi words written in ${L.script}.`}
The whole ${L.name} half must be under 16 words. The item, if asked: ${c.item.en}, ${c.facts}.
${pick ? 'Do not mention any price.' : `You offer ${offer} ${L.rupee}. ${must ? `End the line with this offer, clearly as what you will pay${hindi ? `, for example "मैं ${offer} रुपये ${c.woman ? 'दूँगी' : 'दूँगा'}"` : ''}.` : ''} Never say any other amount, and use no other number.`}
Format, on one line: ${L.name} ||| natural English translation. Write prices as digits.`;
  const said = move.said || (move.kind === 'sell' ? '(agrees to sell)' : '(silent stare)');
  const user = `Shopkeeper: "${said}"\nDirection: ${events.map((e) => (e.id === c.quirk.id ? c.quirk.cue : CUES[e.id])).filter(Boolean).join(' ')}\n${joke ? `Your joke: "${joke}". Tell this joke in simple spoken ${L.name}. ${anyOf(SHAPES).replace('customer', 'shopkeeper')} Keep its exact meaning and who does what. Add no other ideas` : 'Answer in one simple, sensible sentence with a light joke about exactly what they said'}.${last.length ? `\nYou already said these. Do not repeat their jokes, objects or opening words: ${last.join(' / ')}` : ''}${hindi ? '' : `\nWrite in ${L.name}, in ${L.script} script. Then ||| and the English.`}`;
  const line = await compose(system, user, { price: offer, allowed: [offer, move.price].filter(Boolean), must, lang, ended: !!pick, said });
  if (line) return line;
  if (pick) return pair(pick);
  if (!hindi) return { hi: `${offer} ${L.rupee}!`, en: `₹${offer}!`, lang };
  const id = [...ORDER, 'rude', 'bored'].find((x) => has(x) && STOCK[x]) ?? 'price';
  return pair(STOCK[id].map((x) => x.replace('{p}', offer)));
}
