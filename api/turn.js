import { STALLS, MUMMY } from '../lib/stalls.js';
import { play, bill } from '../lib/engine.js';
import { seal, open } from '../lib/seal.js';
import { hear } from '../lib/sarvam.js';
import { understand, answer } from '../lib/talk.js';
import { handle } from '../lib/http.js';

const line = (who, l) => ({ ...l, audio: seal('line', { text: l.hi, voice: who.voice, lang: who.lang }) });

export const POST = handle(async (request) => {
  const form = await request.formData();
  const prev = open('game', form.get('state'));
  if (prev.end) throw Object.assign(new Error('This game is over.'), { status: 400 });
  const stall = STALLS[prev.stall];
  const kind = form.get('kind');
  let move = { kind: ['silence', 'walk', 'pay'].includes(kind) ? kind : 'say', said: '' };

  if (move.kind === 'say') {
    const audio = form.get('audio');
    if (audio?.size > 1_500_000) throw Object.assign(new Error('That was a speech! Keep it short.'), { status: 413 });
    const said = (audio?.size ? await hear(audio, ['रुपये', 'भैया', 'कुर्ता', stall.name]) : String(form.get('text') ?? '')).trim().slice(0, 300);
    if (!said) return Response.json({ unheard: true });
    move = await understand(said, stall, prev.ask);
  }

  const { state, events } = play(prev, move);
  const reply = await answer(stall, state, move, events);
  state.log.at(-1).reply = reply.hi;
  const out = { state: seal('game', state), heard: move.said, kind: move.kind, events, ask: state.ask, mood: state.mood, end: state.end, line: line(stall, reply) };
  if (state.end) {
    out.bill = bill(state);
    out.mummy = line(MUMMY, MUMMY[out.bill.grade]);
  }
  return Response.json(out);
});
