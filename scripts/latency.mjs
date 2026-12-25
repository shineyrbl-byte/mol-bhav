// Times one haggling turn: speech-to-text -> tactic -> reply -> first audio.
// Run: node scripts/latency.mjs      (reads SARVAM_API_KEY from .env)
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const env = readFileSync(new URL('.env', root), 'utf8');
const KEY = env.match(/^SARVAM_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
if (!KEY) { console.error('SARVAM_API_KEY is empty. Paste your key into .env first.'); process.exit(1); }

const API = process.env.SARVAM_BASE || 'https://api.sarvam.ai';
const RUNS = 3;
const now = () => performance.now();

async function call(path, body) {
  const form = body instanceof FormData;
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'api-subscription-key': KEY, ...(form ? {} : { 'Content-Type': 'application/json' }) },
    body: form ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`${path} -> ${res.status} ${(await res.text()).slice(0, 400)}`);
  return res;
}

const voice = (text) => call('/text-to-speech/stream', {
  text, model: 'bulbul:v4-flash', language_code: 'hi-IN', speaker: 'ashok_hi_character', output_audio_codec: 'mp3',
});

async function reply(model, heard, tactic) {
  const t = now();
  const res = await call('/v2/chat/completions', {
    model, stream: true, ...(model === 'sarvam-105b' && { reasoning_effort: 'none' }), max_tokens: 120, temperature: 0.8,
    messages: [
      { role: 'system', content: 'You are Pappu, a dramatic, funny kurta seller at Sarojini Nagar, Delhi. Reply in spoken Hindi in Devanagari, at most two short sentences. Your price is exactly 900 rupees. Never offer another price.' },
      { role: 'user', content: `Customer said: "${heard}"\nTheir tactic: ${tactic}` },
    ],
  });
  let buf = '', text = '', first = null;
  const dec = new TextDecoder();
  for await (const chunk of res.body) {
    buf += dec.decode(chunk, { stream: true });
    const lines = buf.split('\n');
    buf = lines.pop();
    for (const line of lines) {
      if (!line.startsWith('data:') || line.includes('[DONE]')) continue;
      const piece = JSON.parse(line.slice(5)).choices?.[0]?.delta?.content;
      if (piece) { first ??= now() - t; text += piece; }
    }
  }
  if (!text) throw new Error(`${model} returned no text`);
  return { text: text.trim(), first, ms: now() - t };
}

console.log('Making a sample customer line...');
const sample = Buffer.from(await (await voice('भैया, बारह सौ तो बहुत ज़्यादा है। चार सौ में दे दो, नहीं तो रहने दो।')).arrayBuffer());

for (const model of ['sarvam-105b-conversations', 'sarvam-105b']) {
  console.log(`\n=== ${model} ===`);
  const totals = [];
  for (let i = 1; i <= RUNS; i++) {
    try {
      const start = now();
      const form = new FormData();
      form.set('file', new Blob([sample], { type: 'audio/mpeg' }), 'customer.mp3');
      form.set('model', 'saaras:v4');
      form.set('mode', 'codemix');
      form.set('language_code', 'unknown');
      const heard = (await (await call('/speech-to-text', form)).json()).transcript;
      const stt = now() - start;

      let t = now();
      const { answers } = await (await call('/v2/systemone', {
        model: 'sarvam-prism', state: heard,
        questions: { tactic: { type: 'choice', instructions: 'Which haggling tactic is the customer using?', criteria: {
          flattery: 'Praises the seller or the goods', lowball: 'Offers a far lower price',
          walk_away: 'Says they will leave or drop the purchase', compare: 'Says it is cheaper elsewhere', other: 'Anything else',
        } } },
      })).json();
      const tactic = answers.tactic.choice, prism = now() - t;

      const said = await reply(model, heard, tactic);

      t = now();
      const audio = await voice(said.text);
      const parts = [];
      let tts;
      for await (const c of audio.body) { tts ??= now() - t; parts.push(c); }
      writeFileSync(new URL('scripts/reply.mp3', root), Buffer.concat(parts));

      const total = stt + prism + said.ms + tts;
      totals.push(total);
      const r = Math.round;
      console.log(`#${i} total ${r(total)}ms | hear ${r(stt)} | tactic ${r(prism)} | reply ${r(said.ms)} (first word ${r(said.first)}) | first audio ${r(tts)}`);
      if (i === 1) console.log(`   heard: ${heard}\n   tactic: ${tactic}\n   reply: ${said.text}`);
    } catch (e) { console.log(`#${i} FAILED: ${e.message}`); }
  }
  if (totals.length) console.log(`median ${Math.round(totals.sort((a, b) => a - b)[Math.floor(totals.length / 2)])}ms over ${totals.length}/${RUNS} runs`);
}
