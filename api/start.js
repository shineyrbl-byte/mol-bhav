import { newGame } from '../lib/engine.js';
import { newTrip, nextStall } from '../lib/trip.js';
import { seal, open } from '../lib/seal.js';
import { handle } from '../lib/http.js';

// Starts a trip (or a single stall), or moves on to the next stop of one.
export const POST = handle(async (request) => {
  const body = await request.json().catch(() => ({}));
  const trip = body.trip ? open('trip', body.trip) : newTrip(body.stall);
  const stall = nextStall(trip);
  if (!stall) throw Object.assign(new Error('The shopping is done.'), { status: 400 });
  // Jokes this player heard in earlier games. Only real joke lines are accepted.
  const known = new Set(Object.values(stall.jokes).flat());
  const seen = (Array.isArray(body.seen) ? body.seen : []).slice(-80).filter((j) => known.has(j));
  const state = { ...newGame(stall, trip.wallet), trip, seen };
  const fresh = stall.openings.filter((o) => o.hi !== body.greeted);
  const opening = fresh[Math.floor(Math.random() * fresh.length)];
  return Response.json({
    state: seal('game', state, 180), ask: state.ask, mood: state.mood, wallet: trip.wallet, solo: trip.solo,
    stop: trip.stops.length + 1, stops: trip.route.length,
    stall: { id: stall.id, name: stall.name, shop: stall.shop, item: stall.item.en, hint: stall.hint },
    line: { ...opening, audio: seal('line', { text: opening.hi, voice: stall.voice, lang: stall.lang }) },
  });
});
