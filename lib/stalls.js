// Fixed facts live here so a shopkeeper can never change his story.
export const STALLS = {
  pappu: {
    id: 'pappu', name: 'Pappu', shop: 'Pappu Kurta House', place: 'Sarojini Nagar, Delhi',
    item: { en: 'blue cotton kurta', hi: 'नीला सूती कुर्ता' }, facts: 'plain cotton, sky blue, one button is loose, made in Delhi',
    ask: 1200, floor: 380, mood: 60, voice: 'chirag_hi_social', lang: 'hi-IN',
    persona: 'Pappu, a middle-aged kurta seller who thinks he is a tragic film hero. Every low offer is a personal betrayal. He adores praise.',
    jokes: ['his seven children (or was it four)', 'a film hero fainting dramatically', 'his wife finding out', 'a famous film star, never named, who almost bought it', 'the loose button, defended as a design feature', 'his blood pressure', 'the rival shop next door', 'his late grandfather watching from the photo', 'the chai he can no longer afford', 'becoming a monk in the Himalayas', 'calling the customer a business genius in despair', 'the empty cash box'],
    opening: { hi: 'आइए आइए! ये कुर्ता सिर्फ 1200 रुपये का, और आप पर तो बहुत जँचेगा!', en: 'Come, come! This kurta is just ₹1,200, and it was made for you!' },
  },
};

export const MUMMY = {
  voice: 'vandana_hi_ecomm', lang: 'hi-IN',
  great: { hi: 'हम्म। ठीक है। पर शर्मा जी का बेटा आधे में लाया था।', en: "Hmm. Fine. But Sharma ji's son got it for half." },
  good: { hi: 'इतने का? मैं होती तो सौ रुपये और कम करवाती।', en: 'This much? I would have got another hundred off.' },
  bad: { hi: 'हे भगवान! दुकानदार ने तुम्हें देखा और दिवाली मना ली!', en: 'Oh God! The shopkeeper saw you and celebrated Diwali!' },
  none: { hi: 'खाली हाथ आ गए? एक कुर्ता लाने भेजा था, बस एक कुर्ता!', en: 'You came back empty-handed? I sent you for one kurta. One!' },
};
