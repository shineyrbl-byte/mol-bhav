import { open } from '../lib/seal.js';
import { speak } from '../lib/sarvam.js';
import { handle } from '../lib/http.js';

// Only speaks lines this server sealed, so it can't be used as a free voice API.
export const GET = handle(async (request) => {
  const line = open('line', new URL(request.url).searchParams.get('t'));
  const audio = await speak(line);
  return new Response(audio.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=3600' } });
});
