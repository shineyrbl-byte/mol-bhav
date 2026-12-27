// What a seller says about one particular thing. A question gets its real answer, and a
// complaint about the stitching gets a joke about the stitching, not about the button.
// Each entry: [words that name the subject, jokes that answer it].
export const ANSWERS = {
  sabzi: [
    [/taz[aei]|ताज़|ताज|fresh|\bbasi\b|बासी|kab (ka|ke|aay)/i, ['they are fresh, they left the farm this morning and have not even had breakfast', 'so fresh that they still think they are on the plant']],
    [/kahan|kaha se|कहाँ|कहां|where|khet|खेत|farm/i, ['they come from a farm near Delhi, they travelled standing in the truck']],
    [/kha[t]+[aei]|खट्ट|meeth|मीठ|taste|sweet|sour|swad|स्वाद/i, ['they are a little sweet and a little sour, exactly like me']],
    [/organic|dawa|दवा|chemical|spray/i, ['no chemicals at all, I raised them only on love and water']],
    [/kais[aei] ho|kaise hain|कैसे ह|how are you|namaste|नमस्ते/i, ['I am fine, and the tomatoes also say namaste', 'all good here, only the onions make me cry']],
  ],
  pappu: [
    [/brand|asli|असली|original|branded|ब्रांड|company|कंपनी/i, ['the brand is me, Pappu, famous in this whole lane and nowhere else', 'yes it is original, my own tailor stitched it and nobody has dared to copy it']],
    [/rang|रंग|colou?r|dho[nt]|धो|wash/i, ['the colour will not run, only customers run when they hear the price']],
    [/size|साइज|साइज़|fit|chhota|bada hai|naap|नाप/i, ['I have every size, and if it is loose we call it fashion']],
    [/kapda|कपड़|cotton|सूती|cloth|fabric|material/i, ['it is pure cotton, so soft that I wipe my own tears with it']],
    [/kahan|कहाँ|कहां|where|bana|बना|made in/i, ['it is made in Delhi, by my tailor, while I gave him useless advice']],
    [/return|wapas|वापस|exchange|badal|बदल|guarantee|गारंटी/i, ['you can exchange it, but I will cry in front of you the whole time']],
    [/kais[aei] ho|kaise hain|कैसे ह|how are you|dhandha|धंधा/i, ['the shop is running well, only my film career is a little slow']],
  ],
  saree: [
    [/asli|असली|original|real|pure|resham|रेशम|silk|nakli|नकली/i, ['it is real silk, more real than the promises of my relatives']],
    [/kahan|कहाँ|कहां|where|bana|बना|made in/i, ['it came all the way from Kanchipuram, and it never once complained about the train']],
    [/dho[nt]|धो|wash|dry ?clean/i, ['give it for dry cleaning, and please do not put it in the machine with your socks']],
    [/behe?n|बहन|बहिन|sister|mummy|mumm?y|मम्मी|माँ|maa\b|pasand aay|पसंद आ/i, ['the whole family will like it so much that they will fight over who wears it first', 'they will like it, and then they will ask why you never bought one before']],
    [/rang|रंग|colou?r/i, ['this purple looks good on everybody, even on my grumpy neighbour']],
    [/kais[aei] h|कैसी ह|how are you/i, ['I am fine, my knee hurts a little, and you have still not bought anything']],
  ],
  antique: [
    [/kis|किस|raja|राजा|king|whose|rani|रानी/i, ['it belonged to a king who was so secret that even his queen did not know his name', 'the king who owned it asked me not to tell, he is a little shy']],
    [/purana|पुराना|how old|saal|साल|kab ka|कब का|umar|उम्र/i, ['it is so old that it remembers when this market was a jungle']],
    [/kahan|कहाँ|कहां|where|mila|मिला/i, ['I found it in a palace, please do not ask which palace']],
    [/jal[tn]|जल|chal[tn]a|work|light|kaam kart/i, ['yes, it lights up, and on some nights it does so without asking anybody']],
    [/jinn|जिन|genie|bhoot|भूत|ghost/i, ['there is a genie inside, but he only works on weekdays']],
    [/peetal|पीतल|brass|sona|सोना|gold/i, ['it is brass, but it thinks it is gold, please do not tell it']],
  ],
  auto: [
    [/petrol|पेट्रोल|diesel|\bcng\b|सीएनजी|fuel/i, ['petrol may be cheap, but my auto runs on CNG and compliments']],
    [/kitni door|kitna door|कितनी दूर|कितना दूर|how far|distance|\bkm\b/i, ['your home is not far, but my stories make the road longer']],
    [/kitni der|कितनी देर|how long|kab tak|time|jaldi pahunch/i, ['we will get there before your phone battery ends, if the cows agree']],
    [/\bac\b|एसी|garmi|गर्मी|hawa|हवा/i, ['of course there is air conditioning, it comes in from both sides']],
    [/upi|cash|कैश|online pay|khulle|खुल्ले|chhutt|change/i, ['I take cash and UPI, only excuses are not accepted here']],
    [/raasta|rasta|रास्ता|route|traffic|ट्रैफिक|jaam|जाम/i, ['I know a road with no traffic, that is because it is not really a road']],
    [/safe|speed|tez|तेज़|dheere|धीरे|license|लाइसेंस/i, ['I drive so safely that bicycles overtake me and wave']],
  ],
};
export const FLAWS = {
  sabzi: [
    [/chhot|chot[aei]|छोट|small|tiny/i, ['they are not small, they are still children', 'small tomatoes have big dreams']],
    [/pichk|पिचक|squash|dab[ae]|दबा|naram|नरम|soft/i, ['this tomato is not squashed, it is resting', 'it has a soft heart, that is all']],
    [/kach+[aei]|कच्च|hara|हरा|green|unripe/i, ['it is not unripe, it is still at school']],
    [/sad[aei]|सड़|rotten|purane|पुरान|basi|बासी|old/i, ['it is not old, it is experienced']],
  ],
  pappu: [
    [/chh?[ou]+t|छूट|nikal|निकल|\bruns?\b|bleed/i, ['the colour will not run, only customers run when they hear the price']],
    [/button|बटन/i, ['this button is not loose, it is the latest design', 'the button is loose so that the air can come in', 'one loose button means it is handmade with love', 'the button is free, it just likes to dance']],
    [/sila[iy]|सिलाई|stitch|tedh|टेढ़|crooked|dhaag|धाग|thread/i, ['the stitching is not crooked, my tailor was dancing that day', 'the stitching is straight, it is this lane that is crooked', 'my tailor stitches the way I drive, with full emotion']],
    [/rang|रंग|colou?r|fade|feeka|फीका/i, ['the colour is not faded, it is just a little shy', 'this is not a faded blue, it is a sky after the rain']],
    [/patl[aei]|पतल|thin|kapd|कपड़|cloth|fabric|quality|क्वालिटी/i, ['the cloth is not thin, it has natural air conditioning']],
    [/size|साइज|bada|बड़ा|chhot|छोट|loose|tight|dheel|ढील/i, ['it is not the wrong size, it leaves space for one more samosa']],
  ],
  saree: [
    [/dhaag|धाग|thread|dhaga/i, ['that thread is not loose, it is waving at you', 'you can find that thread but you cannot find your own socks']],
    [/rang|रंग|colou?r|fade|feeka|फीका|dark|bright/i, ['the colour is perfect, it is your phone that has spoiled your eyes']],
    [/border|बॉर्डर|zari|ज़री|जरी|gold/i, ['the border shines so much that I switch off the lights to save money']],
    [/purana|पुरान|old|fashion|फैशन/i, ['it is not old fashioned, fashion goes around and comes back to my shop']],
  ],
  antique: [
    [/scratch|kharonch|खरोंच|nishaan|निशान|mark|daag|दाग/i, ['that is not a scratch, a queen signed it', 'that mark is a map to a treasure, probably']],
    [/toot|टूट|broken|crack|tedh|टेढ़|dent/i, ['it is not broken, history has touched it']],
    [/gand|गंद|dirty|dhool|धूल|zang|ज़ंग|rust/i, ['that is not dirt, it is royal dust, I should charge extra']],
  ],
  auto: [
    [/awaa?z|आवाज|आवाज़|noise|shor|शोर|sound/i, ['that sound is not a problem, it is background music']],
    [/hil|हिल|shak|jhatk|झटक/i, ['the auto does not shake, it dances']],
    [/seat|सीट|phat|फट|torn/i, ['the seat is torn because everybody who sits there refuses to get up']],
    [/purana|पुरान|old|khatara|खटारा|toot|टूट/i, ['my auto is not old, it is full of memories']],
  ],
};
// Questions that any of them may get
const COMMON = [
  [/(duka+n|dukan|दुकान|shop|store).*(band|बंद|khul|खुल|close|open)|kab tak khul|closing time/i, ['I close when you finally buy something', 'I am open until the last customer stops arguing']],
];
// The seller who sells fakes needs the right excuse for the right clue.
export const FAKES = [
  [/sticker|स्टिकर|price tag|label|लेबल/i, ["that sticker is the king's visiting card", 'kings also liked to put price stickers on things']],
  [/paint|पेंट|smell|badbu|बदबू|khushbu|खुशबू|mehek|महक|rang|रंग/i, ["that is not fresh paint, it is the king's perfume"]],
  [/china|चाइना|चीन|chinese/i, ['made in China, yes, by a Chinese king', 'the king went to China for shopping, everybody did']],
];

// Somebody who is lost gets help from the seller, not another joke about tomatoes.
export const LOST = /what (do|should|can|must) i (do|say)|how (do|does|to|can) .*(play|work|start|buy|talk)|^help\b|i don'?t (know|understand|get it)|(don'?t|not) know (what|how)|kya kar(na|oon|un|u)\b|kaise khel|kya bol(na|oon|un|u)\b|samajh nahi|क्या कर(ना|ूँ|ूं)|क्या बोल(ना|ूँ|ूं)|कैसे खेल|समझ नहीं/i;
const HELP = ['it is easy, you say a smaller price, I pretend to cry, and then we meet in the middle', 'tell me a lower price, or find something wrong with it, that is how everybody does it here'];

// The jokes for the subject the customer named, or null if they named none we know.
export function about(stall, events, said) {
  const has = (id) => events.some((e) => e.id === id);
  if (has('chat') && LOST.test(said ?? '')) return HELP;
  const list = has('fake') ? FAKES : has('flaw') ? FLAWS[stall.id] : has('chat') ? [...ANSWERS[stall.id], ...COMMON] : null;
  return list?.find(([words]) => words.test(said ?? ''))?.[1] ?? null;
}
export const allAbout = (id) => [...COMMON, ...(ANSWERS[id] ?? []), ...(FLAWS[id] ?? []), ...(id === 'antique' ? FAKES : [])].flatMap(([, l]) => l).filter((j, i, l) => l.indexOf(j) === i);
