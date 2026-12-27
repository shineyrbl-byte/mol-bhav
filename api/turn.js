import { MUMMY } from '../lib/stalls.js';
import { stallOn } from '../lib/daily.js';
import { play, bill } from '../lib/engine.js';
import { addStop, nextStall, homecoming } from '../lib/trip.js';
import { seal, open } from '../lib/seal.js';
import { hear } from '../lib/sarvam.js';
import { detect } from '../lib/langs.js';
import { understand, answer } from '../lib/talk.js';
import { LOST } from '../lib/about.js';
import { handle } from '../lib/http.js';

const line = (who, l) => ({ ...l, audio: seal('line', { text: l.hi, voice: who.voice, lang: l.lang ?? who.lang }) });

export const POST = handle(async (request) => {
  const form = await request.formData();
  const prev = open('game', form.get('state'));
  if (prev.end) throw Object.assign(new Error('This game is over.'), { status: 400 });
  const stall = stallOn(prev.stall, prev.trip.day);
  const kind = form.get('kind');
  let move = { kind: ['silence', 'walk', 'pay'].includes(kind) ? kind : 'say', said: '' };

  if (move.kind === 'say') {
    const audio = form.get('audio');
    if (audio?.size > 1_500_000) throw Object.assign(new Error('That was a speech! Keep it short.'), { status: 413 });
    const heard = audio?.size ? await hear(audio, [stall.name, stall.item.hi]) : { text: String(form.get('text') ?? '').trim() };
    const said = heard.text.slice(0, 300);
    if (!said) return Response.json({ unheard: true });
    prev.lang = detect(said, heard.lang, prev.lang);
    move = await understand(said, stall, prev.ask);
  }

  const { state, events } = play(prev, move, stall);
  const reply = await answer(stall, state, move, events);
  state.log.at(-1).reply = reply.hi;
  const out = { joke: state.log.at(-1).joke, state: seal('game', state, 180), heard: move.said, lost: LOST.test(move.said ?? ''), kind: move.kind, events, ask: state.ask, mood: state.mood, end: state.end, line: line(stall, reply) };
  if (state.end) {
    out.bill = bill(state, stall);
    const trip = addStop(state.trip, out.bill);
    const next = nextStall(trip);
    out.wallet = trip.wallet;
    if (next) Object.assign(out, { trip: seal('trip', trip, 180), next: { id: next.id, name: next.name } });
    else if (trip.solo) out.mummy = line(MUMMY, MUMMY[out.bill.grade]);
    else { out.home = homecoming(trip); out.mummy = line(MUMMY, out.home.line); }
  }
  return Response.json(out);
});
