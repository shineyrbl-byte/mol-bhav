import { STALLS } from '../lib/stalls.js';
import { newGame } from '../lib/engine.js';
import { seal } from '../lib/seal.js';
import { handle } from '../lib/http.js';

export const POST = handle(async (request) => {
  const { stall: id = 'pappu' } = await request.json().catch(() => ({}));
  const stall = Object.hasOwn(STALLS, id) ? STALLS[id] : STALLS.pappu;
  const state = newGame(stall);
  return Response.json({
    state: seal('game', state), ask: state.ask, mood: state.mood,
    line: { ...stall.opening, audio: seal('line', { text: stall.opening.hi, voice: stall.voice, lang: stall.lang }) },
  });
});
