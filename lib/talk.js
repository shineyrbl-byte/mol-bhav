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
  leaving: 'Does the customer say that they are leaving, or tell the seller to forget it because they will not buy?',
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
  let p;
  try {
    p = await judge({ item: stall.item.en, seller_asking_rupees: ask, customer_said: said }, QUESTIONS);
  } catch (e) { console.warn('Prism unavailable, using keywords:', e.message); p = byWords(said); }
  const offer = findOffer(said, ask);
  // "Give it for 400 or forget it" is an offer with a threat, not an exit.
  if (p.leaving > 0.6 && !offer) return { kind: 'walk', said };
  const tactics = Object.keys(QUESTIONS).filter((k) => !['accepts', 'leaving'].includes(k) && p[k] > 0.6);
  return { kind: 'say', said, offer, tactics, accepts: p.accepts > 0.75 && !offer };
}

const CUES = {
  love: 'The customer admitted loving it. Be smug and raise the price.',
  urgent: 'The customer revealed they are desperate. Pounce on it happily.',
  flaw: 'The customer insulted the kurta. Be wounded, defend it absurdly, but come down.',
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
  kicked: 'Throw the customer out of the shop.',
  closed: 'You are pulling the shutter down. The customer talked too long.',
  deal: 'Sold! Pretend that the customer has robbed you.',
  chat: 'Answer the customer briefly and steer back to selling.',
};

const CANNED = {
  love: ['आपकी आँखें सब बता रही हैं! अब तो {p} रुपये लगेंगे।', 'Your eyes gave you away! Now it is ₹{p}.'],
  urgent: ['जल्दी है? जल्दी का दाम {p} रुपये है।', 'In a hurry? The hurry price is ₹{p}.'],
  flaw: ['हाय! मेरे कुर्ते की बेइज़्ज़ती? चलो, {p} रुपये।', 'You insult my kurta? Fine, ₹{p}.'],
  compare: ['वहाँ पोंछा मिलता है, कुर्ता नहीं! {p} रुपये।', 'That shop sells mops, not kurtas! ₹{p}.'],
  flatter: ['अरे, शर्म आ रही है मुझे! आपके लिए {p} रुपये।', 'Stop, I am blushing! For you, ₹{p}.'],
  sob: ['मेरे सात बच्चे हैं! फिर भी, {p} रुपये।', 'I have seven children! Still, ₹{p}.'],
  rude: ['तमीज़ से! अब {p} रुपये से कम नहीं।', 'Manners! Now not below ₹{p}.'],
  insult: ['इतने में तो इसका बटन भी नहीं आता!', 'That will not even buy you the button!'],
  offer: ['मार डाला! आखिरी दाम {p} रुपये।', 'You have killed me! Last price, ₹{p}.'],
  silence: ['कुछ तो बोलो! अच्छा, {p} रुपये!', 'Say something! Okay, ₹{p}!'],
  bored: ['आप ग्राहक हो या मूर्ति?', 'Are you a customer or a statue?'],
  called_back: ['अरे सुनिए तो! {p} रुपये! वापस आइए!', 'Hey, listen! ₹{p}! Come back!'],
  let_go: ['जाइए जाइए! ऐसे ग्राहक रोज़ आते हैं!', 'Go, go! I get ten of you a day!'],
  kicked: ['निकलो मेरी दुकान से!', 'Out of my shop!'],
  closed: ['बस! दुकान बंद। घर जाइए।', 'Enough! Shop closed. Go home.'],
  deal: ['ले जाइए, लूट लिया आपने मुझे!', 'Take it. You have robbed me!'],
  chat: ['बातें बाद में, पहले {p} रुपये!', 'Chat later, ₹{p} first!'],
};

const lead = (events) => ['deal', 'called_back', 'let_go', 'kicked', 'closed'].map((id) => events.find((e) => e.id === id)).find(Boolean) ?? events.at(-1);
export const canned = (events, price) => {
  const [hi, en] = CANNED[lead(events).id].map((l) => l.replace('{p}', price));
  return { hi, en };
};

// Reject a line that is too long or quotes a price the rules did not set.
export function checkLine(raw, allowed, mustSay) {
  // The model sometimes answers in several "Hindi ||| English" lines. Join them.
  const pairs = raw.replace(/[*"“”]/g, '').split('\n').filter((x) => x.trim()).map((x) => x.split('|||').map((y) => y.trim()));
  const tidy = (i) => pairs.map((x) => x[i] ?? '').join(' ').trim().replace(/[,\s]+$/, '');
  const hi = tidy(0), en = tidy(1);
  if (!hi || !en || hi.length > 130 || en.length > 170 || !/[\u0900-\u097f]/.test(hi) || /[\u0900-\u097f]/.test(en)) return null;
  const said = amounts(hi).map((a) => a.value);
  if (said.some((v) => !allowed.includes(v)) || amounts(en).some((a) => !allowed.includes(a.value))) return null;
  if (mustSay && !said.includes(mustSay)) return null;
  return { hi, en };
}

// The model sometimes slips on digits. Put the real price back and keep the joke.
export function fixPrice(raw, allowed, price) {
  return raw.replace(/\d[\d,]*/g, (n) => {
    const v = Number(n.replace(/,/g, ''));
    return v >= 100 && !allowed.includes(v) ? String(price) : n;
  });
}

// Once the haggling is over, a stray price would only confuse.
export const dropPrice = (raw) => raw.replace(/\s*[₹]?\d[\d,]*(\s*(रुपये|रुपए|rupees))?\s*[।!.]?(?=\s*(\|\|\||$))/g, '');

export async function answer(stall, state, move, events) {
  const price = state.end === 'deal' ? state.paid : state.ask;
  const changed = !state.end && events.some((e) => e.delta);
  const last = state.log.slice(-4, -1).map((l) => l.reply).filter(Boolean);
  const cues = events.map((e) => CUES[e.id]).join(' ');
  const joke = stall.jokes[Math.floor(Math.random() * stall.jokes.length)];
  const system = `You write one spoken line for ${stall.persona}
Style: a stand-up comic doing a Delhi bazaar shopkeeper. Everyday Hindi in Devanagari, punchy, silly and warm. Never vulgar or cruel. Nothing about religion, caste, bodies, hanging, suicide or killing. Never name a real or invented person.
First react to exactly what the customer said, then land one joke.
Hindi must be under 14 words. Do not describe the item or list its features. Facts if asked: ${stall.item.en}, ${stall.facts}.
${state.end ? `Do not mention any price${state.end === 'deal' ? '; you have just handed it over' : ''}.` : `The price is ${price} रुपये. ${changed ? 'You must say this price.' : ''} Never say any other price.`}
Format: Hindi ||| natural English translation. Write prices as digits.

Examples of the right tone:
चार सौ? इतने में तो मैं आपको कुर्ते की फोटो दूँगा! ||| Four hundred? For that I'll give you a photo of the kurta!
शादी कल है? फिर तो ये कुर्ता नहीं, इमरजेंसी है! 1470 रुपये। ||| The wedding is tomorrow? Then this isn't a kurta, it's an emergency! ₹1470.
बटन ढीला नहीं है, हवादार है! चलो, 1040 रुपये। ||| The button isn't loose, it's ventilated! Fine, ₹1040.
ऐसे चुप मत रहो, मेरा बीपी बढ़ता है! 910 रुपये! ||| Don't go quiet like that, my blood pressure is rising! ₹910!`;
  const user = `Customer: "${move.said || (move.kind === 'silence' ? '(silent stare)' : '(walks away)')}"\nDirection: ${cues}\nJoke idea, only if it fits: ${joke}.${last.length ? `\nAlready used, do not reuse these jokes: ${last.join(' / ')}` : ''}`;
  try {
    const raw = await write([{ role: 'system', content: system }, { role: 'user', content: user }]);
    const allowed = [price, move.offer].filter(Boolean);
    const line = checkLine(state.end ? dropPrice(raw) : fixPrice(raw, allowed, price), allowed, changed ? price : null);
    if (line) return line;
    console.warn('Rejected line:', raw);
  } catch (e) { console.warn('105B unavailable, using a stock line:', e.message); }
  return canned(events, price);
}
