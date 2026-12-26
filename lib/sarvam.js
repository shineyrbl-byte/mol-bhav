const API = 'https://api.sarvam.ai';

async function call(path, body, ms = 9000) {
  const form = body instanceof FormData;
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'api-subscription-key': process.env.SARVAM_API_KEY, ...(form ? {} : { 'Content-Type': 'application/json' }) },
    body: form ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(ms),
  });
  if (!res.ok) throw new Error(`Sarvam ${path} ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res;
}

// Saaras: speech to text, keeping mixed Hindi and English as spoken.
export async function hear(audio, keyterms = []) {
  const form = new FormData();
  const type = (audio.type || 'audio/webm').split(';')[0];
  form.set('file', new Blob([await audio.arrayBuffer()], { type }), 'line.' + (type.split('/')[1] || 'webm'));
  form.set('model', 'saaras:v4');
  form.set('mode', 'codemix');
  form.set('language_code', 'unknown');
  if (keyterms.length) form.set('keyterms', JSON.stringify(keyterms));
  const r = await (await call('/speech-to-text', form)).json();
  return { text: (r.transcript ?? '').trim(), lang: r.language_code };
}

// Prism: yes/no judgements with probabilities, all in one call.
export async function judge(state, questions) {
  const body = { model: 'sarvam-prism', state, questions: Object.fromEntries(Object.entries(questions).map(([k, instructions]) => [k, { type: 'noul', instructions }])) };
  const { answers } = await (await call('/v2/systemone', body, 5000)).json();
  return Object.fromEntries(Object.entries(answers).map(([k, a]) => [k, a.noul]));
}

// Sarvam 105B, conversational variant: writes the shopkeeper's line.
export async function write(messages) {
  const res = await call('/v2/chat/completions', { model: 'sarvam-105b-conversations', messages, max_tokens: 160, temperature: 0.6 }, 7000);
  return ((await res.json()).choices?.[0]?.message?.content ?? '').trim();
}

// Bulbul: performs the line, streamed so he starts talking right away.
export const speak = ({ text, voice, lang }) => call('/text-to-speech/stream', {
  text, speaker: voice, language_code: lang, model: 'bulbul:v4-flash', temperature: 0.8, output_audio_codec: 'mp3',
});
