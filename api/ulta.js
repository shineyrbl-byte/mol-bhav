import { CUSTOMERS, QUEUE, EVENING } from '../lib/customers.js';
import { newVisit, serve, ledger, newDay, addVisit, closing, RENT } from '../lib/ulta.js';
import { seal, open } from '../lib/seal.js';
import { hear } from '../lib/sarvam.js';
import { detect } from '../lib/langs.js';
import { understand, reply } from '../lib/counter.js';
import { MUMMY } from '../lib/stalls.js';
import { anyOf } from '../lib/talk.js';
import { LOST } from '../lib/about.js';
import { handle } from '../lib/http.js';

const line = (who, l) => ({ ...l, audio: seal('line', { text: l.hi, voice: who.voice, lang: l.lang ?? who.lang }) });
const wrong = (message, status = 400) => Object.assign(new Error(message), { status });

// JSON starts a day (or calls in the next customer). A form is one turn at the counter.
export const POST = handle(async (request) => ((request.headers.get('content-type') ?? '').includes('multipart/form-data') ? turn(await request.formData()) : start(await request.json().catch(() => ({})))));

function start(body) {
  const day = body.trip ? open('day', body.trip) : newDay(QUEUE, body.stall);
  const c = CUSTOMERS[day.route[day.stops.length]];
  if (!c) throw wrong('The shop is closed for today.');
  const known = new Set(Object.values(c.jokes).flat());
  const state = { ...newVisit(c), day, seen: (Array.isArray(body.seen) ? body.seen : []).slice(-80).filter((j) => known.has(j)) };
  const [hi, en] = anyOf(c.openings.filter(([h]) => h !== body.greeted));
  return Response.json({
    state: seal('visit', state, 180), ask: state.offer, mood: state.mood, wallet: day.profit, solo: day.solo, stop: day.stops.length + 1, stops: day.route.length, rent: RENT,
    stall: { id: c.id, name: c.name, item: c.item.en, hint: c.hint, cost: c.cost }, line: line(c, { hi, en }),
  });
}

async function turn(form) {
  const prev = open('visit', form.get('state'));
  if (prev.end) throw wrong('This customer has gone.');
  const c = CUSTOMERS[prev.customer], kind = form.get('kind');
  let move = { kind: ['silence', 'let', 'sell'].includes(kind) ? kind : 'say', said: '' };
  if (move.kind === 'say') {
    const audio = form.get('audio');
    if (audio?.size > 1_500_000) throw wrong('That was a speech! Keep it short.', 413);
    const heard = audio?.size ? await hear(audio, [c.name, c.item.hi]) : { text: String(form.get('text') ?? '').trim() };
    const said = heard.text.slice(0, 300);
    if (!said) return Response.json({ unheard: true });
    prev.lang = detect(said, heard.lang, prev.lang);
    move = await understand(said, c, prev.offer);
  }
  const { state, events } = serve(prev, move, c);
  const answer = await reply(c, state, move, events);
  state.log.at(-1).reply = answer.hi;
  const out = { joke: state.log.at(-1).joke, state: seal('visit', state, 180), heard: move.said, lost: LOST.test(move.said ?? ''), kind: move.kind, events, ask: state.offer, mood: state.mood, leaving: state.leaving, end: state.end, line: line(c, answer) };
  if (state.end) {
    out.bill = ledger(state, c);
    const day = addVisit(state.day, out.bill), next = CUSTOMERS[day.route[day.stops.length]];
    out.wallet = day.profit;
    if (next) Object.assign(out, { trip: seal('day', day, 180), next: { id: next.id, name: next.name } });
    else if (!day.solo) {
      const home = closing(day);
      out.home = { ...home, stops: home.stops.map((s) => ({ ...s, item: CUSTOMERS[s.id].item.en, name: CUSTOMERS[s.id].name })) };
      out.mummy = line(MUMMY, EVENING[home.verdict]);
    }
  }
  return Response.json(out);
}
