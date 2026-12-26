const hits = new Map();
// Best effort per server instance, to protect the API credit.
export function limit(request, max = 300) {
  const ip = (request.headers.get('x-forwarded-for') ?? 'local').split(',')[0];
  const now = Date.now(), recent = (hits.get(ip) ?? []).filter((t) => now - t < 60000);
  if (recent.length >= max) throw Object.assign(new Error('Too fast! Take a breath and try again.'), { status: 429 });
  hits.set(ip, [...recent, now]);
  if (hits.size > 5000) hits.clear();
}
export const handle = (fn) => async (request) => {
  try { limit(request); return await fn(request); }
  catch (e) {
    if (!e.status) console.error(e);
    return Response.json({ error: e.status ? e.message : 'The bazaar is too crowded right now. Try again.' }, { status: e.status ?? 502 });
  }
};
