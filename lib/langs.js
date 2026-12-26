// Languages a customer can haggle in. The seller answers in the language he hears.
// re: the script. rupee: the word after a price. last: a stock line if the model fails.
export const LANGS = {
  'hi-IN': { name: 'Hindi', script: 'Devanagari', re: /[\u0900-\u097f]/, rupee: 'रुपये', last: 'आखिरी दाम {p} रुपये!' },
  'mr-IN': { name: 'Marathi', script: 'Devanagari', re: /[\u0900-\u097f]/, rupee: 'रुपये', last: 'शेवटची किंमत {p} रुपये!' },
  'bn-IN': { name: 'Bengali', script: 'Bengali', re: /[\u0980-\u09ff]/, rupee: 'টাকা', last: 'শেষ দাম {p} টাকা!' },
  'pa-IN': { name: 'Punjabi', script: 'Gurmukhi', re: /[\u0a00-\u0a7f]/, rupee: 'ਰੁਪਏ', last: 'ਆਖਰੀ ਕੀਮਤ {p} ਰੁਪਏ!' },
  'gu-IN': { name: 'Gujarati', script: 'Gujarati', re: /[\u0a80-\u0aff]/, rupee: 'રૂપિયા', last: 'છેલ્લો ભાવ {p} રૂપિયા!' },
  'od-IN': { name: 'Odia', script: 'Odia', re: /[\u0b00-\u0b7f]/, rupee: 'ଟଙ୍କା', last: 'ଶେଷ ଦାମ {p} ଟଙ୍କା!' },
  'ta-IN': { name: 'Tamil', script: 'Tamil', re: /[\u0b80-\u0bff]/, rupee: 'ரூபாய்', last: 'கடைசி விலை {p} ரூபாய்!' },
  'te-IN': { name: 'Telugu', script: 'Telugu', re: /[\u0c00-\u0c7f]/, rupee: 'రూపాయలు', last: 'చివరి ధర {p} రూపాయలు!' },
  'kn-IN': { name: 'Kannada', script: 'Kannada', re: /[\u0c80-\u0cff]/, rupee: 'ರೂಪಾಯಿ', last: 'ಕೊನೆಯ ಬೆಲೆ {p} ರೂಪಾಯಿ!' },
  'ml-IN': { name: 'Malayalam', script: 'Malayalam', re: /[\u0d00-\u0d7f]/, rupee: 'രൂപ', last: 'അവസാന വില {p} രൂപ!' },
};
export const RUPEE = Object.values(LANGS).map((l) => l.rupee);

// Which language was that? The script decides. Marathi shares its script with Hindi, so trust Saaras there.
// Numbers, English and romanised Hindi say nothing new, so the talk carries on in the same language.
export function detect(text, heard, current = 'hi-IN') {
  const count = (re) => (text.match(new RegExp(re.source, 'g')) ?? []).length;
  const [best] = Object.entries(LANGS).filter(([id]) => id !== 'mr-IN').map(([id, l]) => [id, count(l.re)]).sort((a, b) => b[1] - a[1]);
  if (best[1] < 3) return /[a-z]{3}/i.test(text) && heard === 'hi-IN' ? 'hi-IN' : current;
  if (best[0] !== 'hi-IN') return best[0];
  if (heard === 'mr-IN' || (!heard && /(^|\s)(आहे|नाही|खूप|द्या|करा|काय|मला|पाहिजे|किती)(?=[\s,.?!।]|$)/.test(text))) return 'mr-IN';
  return heard || current !== 'mr-IN' ? 'hi-IN' : current;
}
// 0-9 in any Indian script
export const plainDigits = (s) => s.replace(/[\u0966-\u096f\u09e6-\u09ef\u0a66-\u0a6f\u0ae6-\u0aef\u0b66-\u0b6f\u0be6-\u0bef\u0c66-\u0c6f\u0ce6-\u0cef\u0d66-\u0d6f]/g, (d) => (d.charCodeAt(0) & 0x7f) % 0x80 % 16 - 6);
