import { RUPEE as RUPEE_WORDS, plainDigits } from './langs.js';

// Finds rupee amounts in Hindi, English or mixed speech, as digits or words.
const norm = (s) => s.normalize('NFD').replace(/\u093c/g, '').toLowerCase();

const UNITS = {
  1: 'एक ek one', 2: 'दो do two', 3: 'तीन teen tin three', 4: 'चार char chaar four', 5: 'पांच पाँच panch paanch five',
  6: 'छह छः छे che chhe chhah six', 7: 'सात saat sat seven', 8: 'आठ aath ath eight', 9: 'नौ nau nine', 10: 'दस das ten',
  11: 'ग्यारह gyarah eleven', 12: 'बारह barah baarah twelve', 13: 'तेरह terah thirteen', 14: 'चौदह chaudah fourteen',
  15: 'पंद्रह पन्द्रह pandrah fifteen', 16: 'सोलह solah sixteen', 17: 'सत्रह satrah seventeen', 18: 'अठारह atharah eighteen',
  19: 'उन्नीस unnis nineteen', 20: 'बीस bees twenty', 25: 'पच्चीस pachees pachchis', 30: 'तीस tees thirty', 40: 'चालीस chalis chaalis forty',
  50: 'पचास pachas pachaas fifty', 60: 'साठ saath sixty', 70: 'सत्तर sattar seventy', 75: 'पचहत्तर pachattar', 80: 'अस्सी assi eighty',
  90: 'नब्बे nabbe ninety', 99: 'निन्यानवे ninyanve',
};
const WORD = new Map(Object.entries(UNITS).flatMap(([n, ws]) => ws.split(' ').map((w) => [norm(w), Number(n)])));
const TAMIL = { நூறு: 100, இருநூறு: 200, முந்நூறு: 300, நானூறு: 400, ஐநூறு: 500, அறுநூறு: 600, எழுநூறு: 700, எண்ணூறு: 800, தொள்ளாயிரம்: 900, ஆயிரம்: 1000 };
for (const [w, n] of Object.entries(TAMIL)) WORD.set(norm(w), n);
const SCALE = new Map([['सौ', 100], ['sau', 100], ['so', 100], ['hundred', 100], ['हजार', 1000], ['hazar', 1000], ['hazaar', 1000], ['thousand', 1000]]);
const HALF = new Map([['साढे', 0.5], ['sadhe', 0.5], ['saadhe', 0.5], ['पौने', -0.25], ['paune', -0.25], ['सवा', 0.25], ['sava', 0.25]]);
const WHOLE = new Map([['डेढ', 1.5], ['dedh', 1.5], ['ढाई', 2.5], ['dhai', 2.5]]);

const RUPEE = new Set(['रुपये', 'रुपए', 'रुपया', 'rupee', 'rupees', 'rupaye', 'rupaiya', 'rs', 'bucks', ...RUPEE_WORDS].map(norm));

// "400 years old" is a story, not a price.
const NOT_MONEY = /^(साल|सालों|बरस|year|years|saal|मिनट|minute|minutes|किलोमीटर|km|kilometre|बजे|घंटे|पीढ़ी)$/;

export function amounts(text) {
  const clean = norm(plainDigits(text))
    .replace(/(\d),(?=\d)/g, '$1');
  const tokens = clean.match(/\d+|[\p{L}\p{M}]+/gu) ?? [];
  const out = [];
  let i = 0;
  while (i < tokens.length) {
    const start = i;
    let total = 0, part = null, nudge = 0, scaled = false;
    while (i < tokens.length) {
      const t = tokens[i];
      if (/^\d+$/.test(t)) {
        if (part !== null || total) break;
        part = Number(t);
      } else if (HALF.has(t)) { if (part !== null) break; nudge = HALF.get(t); }
      else if (WHOLE.has(t)) { if (part !== null) break; part = WHOLE.get(t); }
      else if (WORD.has(t)) {
        const v = WORD.get(t);
        if (part === null) part = v;
        else if (part >= 20 && part < 100 && part % 10 === 0 && v < 10 && /^[a-z]+$/.test(t) && t !== 'do') part += v;
        else break;
      } else if (SCALE.has(t)) {
        if (t === 'so' && part === null) break;
        total += ((part ?? 1) + nudge) * SCALE.get(t);
        part = null; nudge = 0; scaled = true;
      } else if (t === 'and' && scaled) { /* five hundred and fifty */ }
      else break;
      i++;
    }
    if (i === start) { i++; continue; }
    const trailing = part ?? 0;
    // "chaar sau do" means "give it for 400", not 402.
    const value = Math.round(scaled && trailing < 10 ? total : total + trailing);
    // Tiny numbers are usually grammar ("ek kurta", "de do") unless money is mentioned.
    const money = RUPEE.has(tokens[i]) || new RegExp(`₹\\s*${value}(?!\\d)`).test(clean);
    if (tokens[i] && NOT_MONEY.test(tokens[i])) continue;
    if (value >= 20 || (value > 0 && money)) out.push({ value, before: tokens.slice(Math.max(0, start - 2), start), after: tokens.slice(i, i + 3) });
  }
  return out;
}

const LESS = new Set(['कम', 'kam', 'less', 'off', 'discount', 'छूट', 'chhoot']);
const UNDER = new Set(['से', 'se']);

// What is the customer offering, given the price on the tag?
export function findOffer(text, ask) {
  const offers = amounts(text).map(({ value, after }) => {
    const k = after.findIndex((w) => LESS.has(w));
    if (k >= 0 && !after.slice(0, k).some((w) => UNDER.has(w)) && value < ask) return ask - value;
    return value;
  }).filter((v) => v !== ask);
  return offers.filter((v) => v < ask).at(-1) ?? offers.at(-1) ?? null;
}
