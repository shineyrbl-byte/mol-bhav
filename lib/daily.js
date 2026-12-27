// Deal of the day: one seller with one special problem, the same for everybody until midnight in India.
// "today" is a tactic that only works on that day. It moves the price like a stall's secret does.
import { STALLS, ROUTE } from './stalls.js';

const lever = (ask, words, label, cue) => ({ id: 'today', ask, words, price: -0.12, mood: 12, label, cue });
export const TWISTS = [
  { id: 'rain', name: 'Rain is coming', say: 'Black clouds over the bazaar, and nobody has an umbrella.',
    fact: 'Dark clouds have come and it will rain any minute. You have no umbrella and want to get home dry.',
    opening: ['बादल देखे आपने? जल्दी बताइए, {p} रुपये!', 'Did you see those clouds? Tell me quickly, ₹{p}!'],
    lever: lever('Does the customer mention the rain, the clouds, getting wet or an umbrella?', /baa?rish|बारिश|baadal|बादल|bheeg|भीग|chh?at[ae]|छात|rain|cloud|umbrella|\bwet\b/i, 'You mentioned the rain', 'The customer reminded you of the rain. Look at the sky in panic and come down to finish quickly.'),
    jokes: ['if it rains, my goods will learn to swim before I do', 'my umbrella is at home, enjoying a dry day', 'even the clouds are standing here to hear the final price', 'when it rains, the only thing that stays dry in this shop is my cash box'],
    tip: 'Rain was coming. Tell them they will get wet, and watch the price run for shelter.' },
  { id: 'match', name: 'The match is on', say: 'India needs a few runs, and a small radio is hidden under the counter.',
    fact: 'A cricket match is in its last overs and you are secretly listening to it on a small radio. You hate missing a ball.',
    opening: ['श्श! मैच चल रहा है! {p} रुपये, और धीरे बोलिए!', 'Shh! The match is on! ₹{p}, and speak softly!'],
    lever: lever('Does the customer talk about the cricket match, the score, a wicket, a six or the radio?', /match|मैच|cricket|क्रिकेट|score|स्कोर|wicket|विकेट|\bsix\b|छक्क|chhakk|radio|रेडियो|\bover\b|ओवर|\brun(s)?\b/i, 'You asked about the match', 'The customer asked about the match. You are distracted and excited, and you come down just to get back to the radio.'),
    jokes: ['I missed a six because of you, that is worse than a discount', 'the batsman is under less pressure than I am right now', 'my radio works only when I stand on one leg, so please hurry', 'the umpire takes less time to decide than you do'],
    tip: 'The match was on. Ask for the score, and they will agree to almost anything.' },
  { id: 'saas', name: 'Mother-in-law is watching', say: 'She sits in the corner and says nothing. She is judging everybody.',
    fact: 'Your mother-in-law is sitting in the corner today and watching everything. You badly want to look kind and generous in front of her.',
    opening: ['धीरे! आज मेरी सास साथ बैठी हैं! {p} रुपये, जी!', 'Softly! My mother-in-law is sitting with me today! ₹{p}, please!'],
    lever: lever('Does the customer mention the mother-in-law, greet her, or praise the seller in front of her?', /saas|सास|mother.in.law|aunty ?ji|आंटी ?जी|mata ?ji|माताजी|माता जी|damaad|दामाद|bahu|बहू/i, 'You brought in the mother-in-law', 'The customer spoke about your mother-in-law. Become extremely sweet and generous because she can hear you.'),
    jokes: ['she has not smiled since the wedding, please buy something', 'she counts my discounts and tells the whole family', 'when she is here, even my weighing scale behaves itself', 'speak sweetly to me, she gives marks out of ten'],
    tip: 'The mother-in-law was listening. Say something nice in front of her.' },
  { id: 'power', name: 'Power cut', say: 'The lights went out in the whole lane. There is one candle.',
    fact: 'There is a power cut in the whole lane. It is dark, there is one candle, and the customer can hardly see the goods.',
    opening: ['बिजली चली गई! घबराइए मत, दाम याद है: {p} रुपये!', 'The power is gone! Do not worry, I remember the price: ₹{p}!'],
    lever: lever('Does the customer mention the dark, the power cut, the lights or the candle, or that they cannot see the goods?', /bijli|बिजली|andher|अंधेर|अँधेर|light|लाइट|candle|mombatti|मोमबत्ती|dikh|दिख|dark|can'?t see|torch/i, 'You complained about the dark', 'The customer pointed out that they cannot see anything. Get embarrassed, defend the darkness, and come down.'),
    jokes: ['in the dark everything looks more expensive, that is science', 'this is not a power cut, this is a romantic atmosphere', 'the candle costs extra, but the darkness is free', 'the electricity fainted when it heard my price'],
    tip: 'There was a power cut. Say that you cannot see what you are buying.' },
  { id: 'birthday', name: 'A forgotten birthday', say: 'There is one small cake behind the counter, and nobody has said a word.',
    fact: 'It is your birthday today and nobody has remembered. You keep dropping hints, but you are too proud to say it plainly until the customer does.',
    opening: ['आज बड़ा खास दिन है, पर किसी को याद नहीं! {p} रुपये।', 'Today is a very special day, but nobody remembers! ₹{p}.'],
    lever: lever('Does the customer wish the seller a happy birthday, or ask about the birthday, the special day or the cake?', /birthday|b'?day|बर्थडे|janam ?din|janmdin|जन्मदिन|special day|khaa?s din|खास दिन|ख़ास दिन|cake|केक|mubarak|मुबारक|badhai|बधाई/i, 'You remembered the birthday', 'The customer remembered your birthday! You are deeply moved, and you give them a birthday price.'),
    jokes: ['you are the first to remember, even my phone forgot', 'I bought this cake myself and I also acted surprised', 'my own family thinks that today is just another working day', 'I sang the birthday song alone this morning, in two voices'],
    tip: 'It was their birthday. Nobody had said it. You could have been the first.' },
  { id: 'monkey', name: 'Monkey trouble', say: 'A monkey has stolen the calculator and is sitting on the roof with it.',
    fact: 'A monkey has stolen your calculator and sits on the roof with it, pressing buttons. You cannot do sums without it.',
    opening: ['बचिए! एक बंदर मेरा कैलकुलेटर ले गया! {p} रुपये, शायद!', 'Careful! A monkey took my calculator! ₹{p}, probably!'],
    lever: lever('Does the customer mention the monkey, a banana, the roof or the stolen calculator?', /bandar|बंदर|बन्दर|monkey|kela|केला|केले|banana|calculator|कैलकुलेटर|chh?at\b|छत|roof/i, 'You talked about the monkey', 'The customer mentioned the monkey. Panic about your calculator and get the sums wrong in their favour.'),
    jokes: ['the monkey is better at maths than my last assistant', 'the monkey also wants a discount, and he is offering one banana', 'he pressed the equals button and now he thinks that he owns the shop', 'I asked for my calculator back and he asked for a receipt'],
    tip: 'A monkey had the calculator. Offer it a banana, or offer to do the sums.' },
  { id: 'camera', name: 'Going viral', say: 'Somebody is filming a video in the lane. The seller has combed their hair twice.',
    fact: 'Somebody is filming a video in the lane today. You want to look good in it and are very afraid of a bad review.',
    opening: ['मुस्कुराइए, आज कैमरा चल रहा है! सिर्फ {p} रुपये!', 'Smile, the camera is on today! Only ₹{p}!'],
    lever: lever('Does the customer mention the camera, the video, a review, going viral or posting it online?', /camera|कैमरा|कैमरे|video|वीडियो|viral|वायरल|\breels?\b|रील|review|रिव्यू|\bpost\b|follower|record/i, 'You mentioned the camera', 'The customer reminded you of the camera. Smile at it, speak like a big-hearted star and come down so that you look generous.'),
    jokes: ['please film me from the left, my right side is only for relatives', 'I combed my hair twice today, that is already included in the price', 'if this video goes viral, I will charge people for looking at me', 'please write in the review that I am tall'],
    tip: 'A camera was running. Mention a bad review, sweetly.' },
];

// Which day is it in India? "2026-12-27"
export const dayInIndia = (now = Date.now()) => new Date(now + 5.5 * 3600e3).toISOString().slice(0, 10);
const count = (day) => Math.floor(Date.parse(day + 'T00:00:00Z') / 864e5);
export const deal = (day) => { const n = count(day); return { day, stall: ROUTE[n % ROUTE.length], twist: TWISTS[n % TWISTS.length] }; };

// The stall as it is on that day. Without a day it is the ordinary stall.
export function stallOn(id, day) {
  const s = STALLS[id];
  if (!s || !day) return s;
  const { twist } = deal(day), [hi, en] = twist.opening.map((l) => l.replace('{p}', s.ask));
  return { ...s, twist: twist.lever, today: twist.fact, todayTip: twist.tip, hint: twist.say, jokes: { ...s.jokes, today: twist.jokes }, openings: [{ hi, en }] };
}
export const forToday = (day) => { const d = deal(day), s = STALLS[d.stall]; return { day, name: d.twist.name, say: d.twist.say, kind: d.twist.id, stall: d.stall, seller: s.name }; };
