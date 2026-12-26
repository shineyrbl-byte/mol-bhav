import { judge, write } from './sarvam.js';
import { amounts, findOffer } from './numbers.js';

const QUESTIONS = {
  love: 'Does the customer openly show that they love or badly want this item, or say how beautiful it is? Praise of the seller himself does not count. Sarcasm does not count.',
  urgent: 'Does the customer reveal that they need it urgently, have a deadline or event, or have no other choice?',
  flaw: 'Does the customer criticise the item: its quality, stitching, colour, size or a defect? Saying only that the price is high does not count.',
  compare: 'Does the customer say it is cheaper somewhere else, at another shop or online?',
  flatter: 'Does the customer praise or befriend the seller himself, his shop, his looks or his honesty?',
  sob: 'Does the customer plead poverty or tell a sad personal story to get a discount?',
  rude: 'Does the customer insult the seller personally, call him a cheat or thief, or swear at him?',
  accepts: 'Does the customer clearly agree to buy at the price the seller is asking right now, without asking for less?',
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
  accepts: /^(ok|okay|deal|done|theek hai|ठीक है|pakka|पक्का|le liya|ले लिया)[\s.!।]*$/i,
  leaving: /rehne do|रहने दो|leaving|forget it|ja raha|ja rahi|जा रहा|जा रही|chalta|चलता|चलती/i,
};
export const byWords = (said) => Object.fromEntries(Object.entries(WORDS).map(([k, r]) => [k, r.test(said) ? 1 : 0]));

export async function understand(said, stall, ask) {
  const { quirk } = stall;
  const questions = { ...QUESTIONS, [quirk.id]: quirk.ask };
  let p;
  try {
    p = await judge({ item: stall.item.en, seller_asking_rupees: ask, customer_said: said }, questions);
  } catch (e) { console.warn('Prism unavailable, using keywords:', e.message); p = { ...byWords(said), [quirk.id]: quirk.words.test(said) ? 1 : 0 }; }
  const offer = findOffer(said, ask);
  // "Give it for 400 or forget it" is an offer with a threat, not an exit.
  if (p.leaving > 0.7 && !offer) return { kind: 'walk', said };
  const tactics = Object.keys(questions).filter((k) => !['accepts', 'leaving'].includes(k) && p[k] > 0.6);
  return { kind: 'say', said, offer, tactics, accepts: p.accepts > 0.85 && !offer };
}

const CUES = {
  love: 'The customer admitted loving it. Be smug and raise the price.',
  urgent: 'The customer revealed they are desperate. Pounce on it happily.',
  flaw: 'The customer insulted your goods. Be wounded, defend it absurdly, but come down.',
  compare: 'The customer said another shop is cheaper. Mock that shop, but come down.',
  flatter: 'The customer flattered you. Melt, blush and come down a little.',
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
  chat: 'Answer the customer briefly and steer back to selling.',
};

const CANNED = {
  love: ['आपकी आँखें सब बता रही हैं! अब तो {p} रुपये लगेंगे।', 'Your eyes gave you away! Now it is ₹{p}.'],
  urgent: ['जल्दी है? जल्दी का दाम {p} रुपये है।', 'In a hurry? The hurry price is ₹{p}.'],
  flaw: ['हाय! इतनी बेइज़्ज़ती? चलो, {p} रुपये।', 'Such an insult! Fine, ₹{p}.'],
  compare: ['वहाँ जाओगे तो पछताओगे! {p} रुपये।', 'Go there and you will regret it! ₹{p}.'],
  flatter: ['अरे, शर्म आ रही है मुझे! आपके लिए {p} रुपये।', 'Stop, I am blushing! For you, ₹{p}.'],
  sob: ['मेरे सात बच्चे हैं! फिर भी, {p} रुपये।', 'I have seven children! Still, ₹{p}.'],
  rude: ['तमीज़ से! अब {p} रुपये से कम नहीं।', 'Manners! Now not below ₹{p}.'],
  offer: ['मार डाला! आखिरी दाम {p} रुपये।', 'You have killed me! Last price, ₹{p}.'],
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

// Reject a line that is too long or quotes a price the rules did not set.
export function checkLine(raw, allowed, mustSay) {
  // The model sometimes answers in several "Hindi ||| English" lines. Join them.
  const pairs = raw.replace(/[*"“”]/g, '').replace(/([^|])\|(?!\|)/g, '$1').split('\n').filter((x) => x.trim()).map((x) => x.split('|||').map((y) => y.trim()));
  const tidy = (i) => pairs.map((x) => x[i] ?? '').join(' ').trim().replace(/[,\s]+$/, '');
  const hi = tidy(0), en = tidy(1).replace(/\s*(रुपये|रुपए)/g, ' rupees');
  if (!hi || !en || hi.length > 130 || en.length > 170 || !/[\u0900-\u097f]/.test(hi) || /[\u0900-\u097f]/.test(en)) return null;
  const said = amounts(hi).map((a) => a.value);
  if (said.some((v) => !allowed.includes(v)) || amounts(en).some((a) => !allowed.includes(a.value))) return null;
  if (mustSay && !said.includes(mustSay)) return null;
  return { hi, en };
}

// The model sometimes slips on digits. Put the real price back and keep the joke.
export function fixPrice(raw, allowed, price) {
  const least = price < 500 ? 20 : 100;
  return raw.replace(/\d[\d,]*(?!\d|\s*(?:साल|years?|km|किलो))/g, (n) => {
    const v = Number(n.replace(/,/g, ''));
    return v >= least && !allowed.includes(v) ? String(price) : n;
  });
}

// Once the haggling is over, a stray price would only confuse.
export const dropPrice = (raw) => raw.replace(/\s*[₹]?\d[\d,]*(\s*(रुपये|रुपए|rupees))?\s*[।!.]?(?=\s*(\|\|\||$))/g, '');

export async function answer(stall, state, move, events) {
  const price = state.end === 'deal' ? state.paid : state.ask;
  const changed = !state.end && events.some((e) => e.delta);
  const last = state.log.slice(-4, -1).map((l) => l.reply).filter(Boolean);
  const cues = events.map((e) => (e.id === stall.quirk.id ? stall.quirk.cue : CUES[e.id])).join(' ');
  const joke = stall.jokes[Math.floor(Math.random() * stall.jokes.length)];
  const system = `You write one spoken line for ${stall.persona}
Style: a stand-up comic playing this Delhi bazaar character. Everyday Hindi in Devanagari, punchy, silly and warm. Never vulgar or cruel. Nothing about religion, caste, bodies, hanging, suicide or killing. Never name a real or invented person.
First react to exactly what the customer said, then land one joke.
Hindi must be under 14 words. Do not describe the item or list its features. Facts if asked: ${stall.item.en}, ${stall.facts}.
${state.end ? `Do not mention any price${state.end === 'deal' ? '; you have just handed it over' : ''}.` : `The price is ${price} रुपये. ${changed ? 'You must say this price.' : ''} Never say any other price.`}
Format: Hindi ||| natural English translation. Write prices as digits.

Examples of the right tone:
${stall.examples.join('\n')}
ऐसे चुप मत रहो, मेरा बीपी बढ़ता है! ||| Don't go quiet like that, my blood pressure is rising!`;
  const user = `Customer: "${move.said || (move.kind === 'silence' ? '(silent stare)' : move.kind === 'pay' ? '(hands over the money)' : '(walks away)')}"\nDirection: ${cues}\nJoke idea, only if it fits: ${joke}.${last.length ? `\nAlready used, do not reuse these jokes: ${last.join(' / ')}` : ''}`;
  try {
    const raw = await write([{ role: 'system', content: system }, { role: 'user', content: user }]);
    const allowed = [price, move.offer].filter(Boolean);
    const line = checkLine(state.end ? dropPrice(raw) : fixPrice(raw, allowed, price), allowed, changed ? price : null);
    if (line) return line;
    console.warn('Rejected line:', raw);
  } catch (e) { console.warn('105B unavailable, using a stock line:', e.message); }
  return canned(events, price, stall);
}
