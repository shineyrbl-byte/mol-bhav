// Fixed facts live here so a shopkeeper can never change his story.
export const STALLS = {
  pappu: {
    id: 'pappu', name: 'Pappu', shop: 'Pappu Kurta House', place: 'Sarojini Nagar, Delhi',
    item: { en: 'blue cotton kurta', hi: 'नीला सूती कुर्ता' }, facts: 'plain cotton, sky blue, one button is loose, made in Delhi',
    ask: 1200, floor: 380, mood: 60, voice: 'ashok_hi_character', lang: 'hi-IN',
    persona: 'Pappu, a dramatic, funny middle-aged kurta seller. He takes every low offer as a personal tragedy, mentions his poor children (the number of children keeps changing), and adores being praised.',
    opening: { hi: 'आइए आइए! ये कुर्ता सिर्फ 1200 रुपये का, और आप पर तो बहुत जँचेगा!', en: 'Come, come! This kurta is just ₹1,200, and it was made for you!' },
  },
};

export const MUMMY = {
  voice: 'aarti_hi_customer', lang: 'hi-IN',
  great: { hi: 'हम्म। ठीक है। पर शर्मा जी का बेटा आधे में लाया था।', en: "Hmm. Fine. But Sharma ji's son got it for half." },
  good: { hi: 'इतने का? मैं होती तो सौ रुपये और कम करवाती।', en: 'This much? I would have got another hundred off.' },
  bad: { hi: 'हे भगवान! दुकानदार ने तुम्हें देखा और दिवाली मना ली!', en: 'Oh God! The shopkeeper saw you and celebrated Diwali!' },
  none: { hi: 'खाली हाथ आ गए? एक कुर्ता लाने भेजा था, बस एक कुर्ता!', en: 'You came back empty-handed? I sent you for one kurta. One!' },
};
