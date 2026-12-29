import { createScene, drawMummy, portrait } from './art.js';
import { wake, say, hush, fx, setMuted, audioContext } from './sound.js';

const $ = (id) => document.getElementById(id);
const scene = createScene($('scene'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rupees = (n) => '₹' + n.toLocaleString('en-IN');
const G = { state: null, ask: 1200, busy: true, over: true, quiet: null, silences: 0, round: 0, result: null, trip: null, stall: null, only: null, next: null, ulta: false, daily: false, today: null, leaving: null };
const HOME = -56;

const FACES = { love: 'greedy', urgent: 'greedy', flaw: 'hurt', compare: 'hurt', flatter: 'blush', sob: 'cry', rude: 'angry', insult: 'shock', offer: 'shock', silence: 'sweat', bored: 'angry', called_back: 'shout', let_go: 'angry', kicked: 'angry', closed: 'angry', deal: 'cry', dhaniya: 'shock', hero: 'blush', tamil: 'blush', fake: 'sweat', meter: 'sweat', today: 'sweat', broke: 'shock',
  praise: 'idle', scarce: 'sweat', gift: 'greedy', firm: 'hurt', desperate: 'greedy', price: 'shock', big_drop: 'greedy', begged: 'greedy', saved: 'blush', came_back: 'sweat', stormed: 'angry', lost: 'angry', tomato: 'cry', son: 'cry', story: 'shock', loud: 'greedy' };
// In your own shop the customer enjoys what a seller would hate.
const faceOf = (id) => (G.ulta && id === 'flaw' ? 'greedy' : FACES[id]);

function place() {
  const [, by] = scene.at(0, 47), [tx, ty] = scene.at(57, 121), st = $('stage').style;
  st.setProperty('--by', Math.max(by, 24) + '%'); fit(); st.setProperty('--tx', tx + '%'); st.setProperty('--ty', ty + '%');
}
// Keep the whole speech bubble on screen: use the space between the chips, then smaller text, then slide down.
function fit() {
  const b = $('bubble');
  if (b.hidden) return;
  const s = $('stage').getBoundingClientRect(), mid = s.left + s.width / 2;
  const chips = [...$('hud').children].map((c) => c.getBoundingClientRect()).filter((r) => r.width);
  const gap = Math.min(...chips.map((r) => (r.right < mid ? mid - r.right : r.left > mid ? r.left - mid : 0)));
  const w = Math.min(s.width - 28, Math.max(470, Math.min(640, 2 * gap - 24)));
  const top = w / 2 + 6 > gap ? Math.max(...chips.map((r) => r.bottom)) - s.top + 10 : 10;
  b.style.width = w + 'px'; b.style.marginTop = 0;
  for (const z of [1, 0.92, 0.84, 0.76]) { b.style.setProperty('--fs', z); if (b.getBoundingClientRect().top - s.top >= top) return; }
  b.style.marginTop = top - (b.getBoundingClientRect().top - s.top) + 'px';
}
addEventListener('resize', () => setTimeout(place, 50));

function lock(b) {
  G.busy = b;
  for (const id of ['walk', 'pay']) $(id).disabled = b || G.over || (id === 'walk' && G.ulta && !G.leaving);
  $('mic').disabled = (b || G.over) && !rec.on;
  $('typed').querySelector('button').disabled = b || G.over;
}
function price(n) { G.ask = n; scene.s.price = n; $('payp').textContent = rupees(n); }
function mood(n) { scene.s.mood = n; const u = $('patience').querySelector('u'); u.style.width = n + '%'; u.style.background = n < 30 ? 'var(--pink)' : n < 50 ? 'var(--gold)' : 'var(--teal)'; }

async function perform(line, shout) {
  $('hi').textContent = line.hi; $('hi').lang = (line.lang ?? 'hi-IN').slice(0, 2); $('en').textContent = line.en;
  $('bubble').classList.toggle('shout', !!shout); $('bubble').hidden = false; place();
  await say(line.audio, (v) => { scene.s.talk = v; });
}

function pop(e, i) {
  const d = document.createElement('div');
  d.className = 'pop ' + (e.delta ? ((e.delta > 0) !== G.ulta ? 'up' : 'down') : '');
  if (e.delta) { const b = document.createElement('b'); b.textContent = (e.delta > 0 ? '+' : '−') + rupees(Math.abs(e.delta)); d.append(b); }
  d.append(e.label); d.style.marginTop = i * 36 + 'px'; $('pops').append(d);
  // Keep the label inside the stage on narrow screens
  const s = $('stage').getBoundingClientRect(), r = d.getBoundingClientRect(), over = r.right - s.right + 10;
  if (over > 0) d.style.marginLeft = -over + 'px';
  setTimeout(() => d.remove(), 2600);
}

// Staying quiet is a real move. It plays itself if you say nothing.
function watchSilence() {
  clearTimeout(G.quiet);
  if (G.over || G.silences >= 3) return;
  G.quiet = setTimeout(() => {
    if (G.busy || G.over || rec.on || $('msg').value || document.hidden) return;
    G.silences++; $('you').textContent = '…'; turn({ kind: 'silence' });
  }, G.leaving ? 6000 : 8000);
}

async function api(path, body) {
  const res = await fetch(path, { method: 'POST', body, signal: AbortSignal.timeout(30000) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || 'The bazaar went quiet. Try again.');
  return j;
}

// Jokes already heard on this device, so the next game sounds different.
const memory = { seen: [], greeted: '' };
try { Object.assign(memory, JSON.parse(localStorage.getItem('molbhav') || '{}')); } catch { /* private mode */ }
if (!Array.isArray(memory.seen)) memory.seen = [];
const remember = () => { try { localStorage.setItem('molbhav', JSON.stringify(memory)); } catch { /* private mode */ } };

const NAMES = { sabzi: 'Ramu', pappu: 'Pappu', saree: 'Aunty', antique: 'Chandu', auto: 'Bittu' };

// only: a single stall. trip: the sealed trip so far, to walk on to the next stall.
async function start({ only = null, trip = null, ulta = G.ulta, daily = false } = {}) {
  const round = ++G.round, moving = document.body.dataset.screen === 'game';
  hush(); if ($('bill').open) $('bill').close();
  G.ulta = ulta; G.daily = daily; G.today = null; document.body.dataset.day = ''; document.body.dataset.mode = ulta ? 'ulta' : 'shop';
  $('wname').textContent = ulta ? 'Profit' : 'Wallet'; $('walk').textContent = ulta ? 'Let them go' : 'Walk away'; $('payw').textContent = ulta ? 'Sell for' : 'Pay';
  $('msg').placeholder = 'or type what you say';
  Object.assign(G, { leaving: null, silences: 0, over: true, result: null, trip: null, next: null }); if (!trip) G.only = only;
  $('bubble').hidden = true; $('card').hidden = true; $('pops').replaceChildren(); $('you').textContent = ''; lock(true);
  const w = $('wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go');
  if (moving) { if (!ulta) scene.s.target = 260; for (let i = 0; i < 5; i++) setTimeout(fx.step, i * 130); }
  let r;
  try { [r] = await Promise.all([api(ulta ? '/api/ulta' : '/api/start', JSON.stringify({ ...(trip ? { trip } : { stall: only, daily }), seen: memory.seen, greeted: memory.greeted })), sleep(520)]); }
  catch (e) {
    if (round !== G.round) return;
    if (trip) { G.trip = trip; $('b-tip').textContent = e.message; $('bill').showModal(); return; }
    $('note').textContent = e.message; document.body.dataset.screen = 'title'; return;
  }
  if (round !== G.round) return;
  document.body.dataset.screen = 'game';
  Object.assign(scene.s, { title: false, player: -190, target: HOME, price: r.ask });
  scene.stall(r.stall.id, ulta); scene.s.shown = r.ask;
  memory.greeted = r.line.hi; remember();
  G.today = r.today ?? null; document.body.dataset.day = r.today?.kind ?? '';
  G.state = r.state; G.stall = r.stall; G.over = false; price(r.ask); mood(r.mood);
  $('wallet').textContent = rupees(r.wallet); $('stop').textContent = r.today ? `Today: ${r.today.name}` : r.solo ? (ulta ? 'One customer' : 'One stall') : `${r.stop} of ${r.stops}`;
  $('c-item').textContent = ulta ? `${r.stall.name} wants your ${r.stall.item}. You paid ₹${r.stall.cost}.` : `On the list: ${r.stall.item}`; $('c-hint').textContent = r.stall.hint; $('card').hidden = false;
  // The example always fits the price on the board
  G.try = ulta ? `ek hi bacha hai, ${r.ask} lagega` : `bhaiya, ${Math.max(10, Math.round(r.ask / 20) * 10)} mein de do`;
  $('msg').placeholder = `or type: ${G.try}`;
  $('you').textContent = ulta ? `Name your price and sell it! Tap the yellow button and talk to ${r.stall.name}.` : `Tap the yellow button and talk to ${r.stall.name}. Ask for a lower price!`;
  await sleep(600); if (round !== G.round) return;
  lock(false);
  await perform(r.line); if (round === G.round && !G.busy) watchSilence();
}

async function turn(fields) {
  if (G.busy || G.over) return;
  clearTimeout(G.quiet); hush(); lock(true); $('card').hidden = true;
  const round = G.round, form = new FormData();
  form.set('state', G.state); for (const [k, v] of Object.entries(fields)) form.set(k, v);
  let r;
  const leaving = fields.kind === 'walk';
  if (leaving) stroll();
  try { [r] = await Promise.all([api(G.ulta ? '/api/ulta' : '/api/turn', form), leaving && sleep(1700)]); }
  catch (e) { if (!G.ulta) scene.s.target = HOME; if (fields.text && !$('msg').value) $('msg').value = fields.text; $('you').textContent = ['TimeoutError', 'TypeError'].includes(e.name) ? 'Another customer interrupted. Say it again.' : e.message; lock(false); watchSilence(); return; }
  if (round !== G.round) return;
  if (r.unheard) { $('you').textContent = "Too much bazaar noise. Nobody caught that. Try again."; lock(false); watchSilence(); return; }

  G.state = r.state;
  if (r.joke) { memory.seen = [...memory.seen.filter((j) => j !== r.joke), r.joke].slice(-80); remember(); }
  if (r.heard) $('you').textContent = '“' + r.heard + '”';
  if (r.lost) { $('card').hidden = false; $('you').textContent = `Try saying: “${G.try}”`; }
  if (r.kind === 'walk' && !leaving) { stroll(); await sleep(1500); }
  const lead = r.events.findLast((e) => faceOf(e.id));
  const back = r.events.some((e) => e.id === 'called_back');
  scene.react(lead ? faceOf(lead.id) : 'idle', 4500);
  $('pops').replaceChildren();
  r.events.forEach((e, i) => setTimeout(() => pop(e, i), i * 550));
  const delta = (r.ask - G.ask) * (G.ulta ? -1 : 1); // good news sounds the same on both sides
  G.leaving = r.leaving ?? null;
  if (G.ulta) scene.s.sTarget = r.end === 'deal' ? 0 : r.end ? 210 : r.leaving === 'bluff' ? 46 : r.leaving ? 96 : 0;
  if (r.end === 'deal') fx.sale(); else if (r.end) fx.lose(); else if (delta > 0) fx.up(); else if (delta < 0) fx.down(); else if (lead?.id === 'insult') fx.hit();
  price(r.end === 'deal' ? r.bill.paid : r.ask); mood(r.mood);
  if (back) setTimeout(() => { scene.s.target = HOME; }, 1100);
  G.over = !!r.end; lock(G.over);
  if (r.end === 'kicked') scene.s.target = -260;
  await perform(r.line, back || r.end === 'kicked' || r.leaving);
  if (round !== G.round) return;
  if (G.leaving && !G.busy) $('you').textContent = `${G.stall.name} is walking out. Call them back, or let them go?`;
  if (r.end) { if (r.wallet !== undefined) $('wallet').textContent = rupees(r.wallet); return showBill(r); }
  if (!G.busy) watchSilence();
}
function stroll() { scene.s.target = -260; for (let i = 0; i < 6; i++) setTimeout(fx.step, i * 210); }

const HEADS = { great: 'Bargain king!', good: 'Not bad at all', bad: 'You got looted', walked: 'Nobody stopped you', kicked: 'Thrown out!', closed: 'Shop closed' };
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const fillSums = (rows) => $('b-sums').replaceChildren(...rows.flatMap(([k, v], i) => { const c = i === rows.length - 1 ? 'tot' : ''; return [make('dt', k, c), make('dd', v, c)]; }));

function showBill(r) {
  if (G.ulta) return showLedger(r);
  const b = r.bill, deal = b.end === 'deal';
  G.result = r; G.trip = r.trip ?? null; G.next = r.next ?? null;
  $('b-title').textContent = deal ? HEADS[b.grade] : HEADS[b.end];
  $('b-sub').textContent = deal ? `${G.stall.name} sold you: ${G.stall.item}.` : `No ${G.stall.item}. Only memories.`;
  fillSums([['First price', rupees(b.start)], ['Would have taken', rupees(b.floor)], ['You paid', deal ? rupees(b.paid) : 'Nothing']]);
  const item = (cls, head, e) => { const d = make('p', undefined, cls); d.append(make('b', `${head} (${e.delta > 0 ? '+' : '−'}${rupees(Math.abs(e.delta))}) `), e.said ? `“${e.said}”` : e.label + '.'); return d; };
  $('b-lines').replaceChildren(...[b.worst && item('bad', 'Costliest line', b.worst), b.best && item('ok', 'Best move', b.best)].filter(Boolean));
  $('b-tip').textContent = b.tip; $('b-tip').hidden = false; $('b-lines').hidden = false; $('b-trip').hidden = true; showReplay(b);
  if (G.today) {
    const old = memory.day?.key === G.today.day ? memory.day.best : null, best = deal ? Math.min(b.paid, old ?? b.paid) : old;
    if (best) { memory.day = { key: G.today.day, best }; remember(); }
    $('b-sub').textContent += best ? (deal && old && b.paid < old ? ` A new best for today! It was ${rupees(old)}.` : ` Your best today: ${rupees(best)}.`) : ' You can try again until midnight.';
  }
  $('mumbox').hidden = !!r.next || !!r.home;
  $('again').textContent = r.next ? `Next: ${r.next.name}` : r.home ? 'Go home to Mummy' : 'Haggle again';
  $('brag').textContent = r.next || r.home ? 'Quit' : 'Copy result';
  if (r.mummy && !r.home) mummySays(r.mummy, b.grade);
  open();
}
// The replay: how the price moved, with a red pen for the mistakes.
function showReplay(b) {
  const box = $('b-replay'), { lines, lost } = b.replay ?? { lines: [] }; box.hidden = !lines.length; box.open = false;
  if (box.hidden) return;
  const slips = lines.filter((l) => l.fix).length;
  box.querySelector('summary').textContent = slips ? `${lost ? `${rupees(lost)} lost to your own words.` : slips === 1 ? 'One line to fix.' : `${slips} lines to fix.`} See what to say instead` : 'No mistakes. See the whole haggle';
  box.querySelector('ol').replaceChildren(...lines.map((l) => {
    const li = make('li', undefined, l.bad ? 'slip' : ''), d = l.to - l.from || l.cost, said = make(l.fix ? 's' : 'span', l.said);
    li.append(said, make('b', d ? signed(d) : '·'));
    if (l.fix) li.append(make('em', l.fix));
    return li;
  }));
  box.ontoggle = () => { if (box.open) { graph(lines, b); box.scrollIntoView({ block: 'nearest' }); } };
}
function graph(lines, b) {
  const cv = $('b-graph'), k = Math.min(2, devicePixelRatio), w = cv.clientWidth, h = cv.clientHeight, c = cv.getContext('2d'); cv.width = w * k; cv.height = h * k; c.scale(k, k);
  const v = [lines[0].from, ...lines.map((l) => l.to)], edge = b.max ?? b.floor, lo = Math.min(...v, edge), hi = Math.max(...v, edge), x = (i) => 10 + (i * (w - 20)) / (v.length - 1), y = (n) => 12 + ((hi - n) / (hi - lo || 1)) * (h - 24);
  c.strokeStyle = '#2a143355'; c.setLineDash([4, 4]); c.lineWidth = 2; c.beginPath(); c.moveTo(0, y(edge)); c.lineTo(w, y(edge)); c.stroke(); c.setLineDash([]);
  c.lineWidth = 4; lines.forEach((l, i) => { c.strokeStyle = l.bad && l.from !== l.to ? '#d81e4a' : '#0b6b66'; c.beginPath(); c.moveTo(x(i), y(v[i])); c.lineTo(x(i + 1), y(v[i + 1])); c.stroke(); });
  v.forEach((n, i) => { c.fillStyle = i && lines[i - 1].bad ? '#d81e4a' : '#0b6b66'; c.fillRect(x(i) - 4, y(n) - 4, 8, 8); });
}
const LEDGER = { great: 'Master seller!', good: 'Good business', bad: 'They got a bargain', loss: 'Sold at a loss!', lost: 'They left', stormed: 'They stormed out', closed: 'Too slow' };
const signed = (n) => (n < 0 ? '−' : '+') + rupees(Math.abs(n));
function showLedger(r) {
  const b = r.bill, deal = b.end === 'deal';
  G.result = r; G.trip = r.trip ?? null; G.next = r.next ?? null;
  $('b-title').textContent = LEDGER[deal ? b.grade : b.end];
  $('b-sub').textContent = deal ? `${G.stall.name} bought your ${G.stall.item}.` : `You still have the ${G.stall.item}.`;
  fillSums([['You paid', rupees(b.cost)], ['Would have paid you', rupees(b.max)], ['Sold for', deal ? rupees(b.paid) : 'Nothing'], ['Profit', deal ? signed(b.profit) : '₹0']]);
  const item = (cls, head, e) => { const d = make('p', undefined, cls); d.append(make('b', `${head} (${signed(e.delta)}) `), e.said ? `“${e.said}”` : e.label + '.'); return d; };
  $('b-lines').replaceChildren(...[b.best && item('ok', 'Best line', b.best), b.worst && item('bad', 'Costliest line', b.worst)].filter(Boolean));
  $('b-tip').textContent = b.tip; $('b-tip').hidden = false; $('b-lines').hidden = false; $('b-trip').hidden = true; $('mumbox').hidden = true; showReplay(b);
  $('again').textContent = r.next ? `Next: ${r.next.name}` : r.home ? 'Close the shop' : 'Sell again';
  $('brag').textContent = r.next || r.home ? 'Quit' : 'Copy result';
  open();
}
function showEvening(r) {
  const h = r.home; $('bill').close(); r.homeShown = true;
  $('b-title').textContent = h.rank; $('b-sub').textContent = `Selling score: ${h.score} out of 100`;
  $('b-trip').replaceChildren(...h.stops.map((s) => { const li = make('li'), c = make('canvas'), got = s.end === 'deal'; portrait(c, s.id); const v = make('span'); v.append(make('b', got ? signed(s.profit) : 'Left', got && s.profit >= 0 ? '' : 'miss')); li.append(c, make('span', s.item), v); return li; }));
  fillSums([['Rent for the day', rupees(h.rent)], ['Your profit', signed(h.profit)]]);
  $('b-trip').hidden = false; $('b-lines').hidden = true; $('b-tip').hidden = $('b-replay').hidden = true; $('mumbox').hidden = false;
  $('again').textContent = 'Open again tomorrow'; $('brag').textContent = 'Copy result';
  h.profit >= h.rent ? fx.sale() : fx.lose();
  mummySays(r.mummy, h.verdict === 'rich' ? 'great' : h.verdict === 'paid' ? 'good' : 'bad'); open();
}
function mummySays(m, grade) { $('m-hi').textContent = m.hi; $('m-en').textContent = m.en; drawMummy($('mum'), grade); setTimeout(() => $('bill').open && say(m.audio, () => {}), 700); }
function open() { $('bubble').hidden = true; $('bill').showModal(); $('again').focus({ preventScroll: true }); $('bill').scrollTop = 0; }

// The end of a full trip: Mummy goes through the bags.
function showHome(r) {
  const h = r.home; $('bill').close(); r.homeShown = true;
  $('b-title').textContent = h.rank; $('b-sub').textContent = `Haggling score: ${h.score} out of 100`;
  $('b-trip').replaceChildren(...h.stops.map((s) => { const li = make('li'), c = make('canvas'), got = s.end === 'deal'; portrait(c, s.id); const v = make('span'); if (got) v.append(make('s', rupees(s.start)), make('b', rupees(s.paid))); else v.append(make('b', s.id === 'auto' ? 'Walked' : 'Missing', 'miss')); li.append(c, make('span', s.item), v); return li; }));
  fillSums([['Saved by haggling', rupees(h.saved)], ['Spent', rupees(h.spent)], ['Left in wallet', rupees(h.wallet)]]);
  $('b-trip').hidden = false; $('b-lines').hidden = true; $('b-tip').hidden = $('b-replay').hidden = true; $('mumbox').hidden = false;
  $('again').textContent = 'Shop again'; $('brag').textContent = 'Copy result';
  h.score >= 50 ? fx.sale() : fx.lose();
  mummySays(r.mummy, h.verdict === 'perfect' ? 'great' : h.verdict === 'good' ? 'good' : 'bad'); open();
}

// Push to talk
const rec = { on: false, want: false, stream: null, mr: null };
async function talkStart(e) {
  e?.preventDefault?.();
  if (G.busy || G.over || rec.on || rec.want) return;
  rec.want = true; clearTimeout(G.quiet); hush(); wake();
  if (!rec.stream?.active) $('you').textContent = 'Allow the microphone so they can hear you.';
  try { if (!rec.stream?.active) rec.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch { rec.want = rec.latch = false; $('you').textContent = 'No microphone here. You can type instead.'; $('msg').focus(); return; }
  if (!rec.want) { $('you').textContent = 'Mic ready. Tap the button and talk.'; watchSilence(); return; }
  if (G.busy || G.over) { rec.want = rec.latch = false; return; }
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported(t));
  const chunks = [], began = performance.now(), mr = rec.mr = new MediaRecorder(rec.stream, type ? { mimeType: type } : {});
  mr.ondataavailable = (ev) => ev.data.size && chunks.push(ev.data);
  mr.onstop = () => {
    rec.on = false; $('mic').classList.remove('rec'); $('mic').style.removeProperty('--lvl'); $('mic').firstElementChild.textContent = 'Tap to talk'; rec.latch = false;
    if (performance.now() - began < 350) { $('you').textContent = 'That was very short. Tap, talk, then tap again.'; watchSilence(); return; }
    $('you').textContent = 'Listening…';
    turn({ audio: new Blob(chunks, { type: mr.mimeType }) });
  };
  mr.start(); rec.on = true; $('mic').classList.add('rec'); sendLabel(); $('you').textContent = '';
  const an = audioContext().createAnalyser(), src = audioContext().createMediaStreamSource(rec.stream), d = new Uint8Array(an.fftSize); src.connect(an);
  const meter = setInterval(() => { if (!rec.on) { clearInterval(meter); src.disconnect(); return; } an.getByteTimeDomainData(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v - 128)); $('mic').style.setProperty('--lvl', Math.min(1, m / 60)); }, 60);
  rec.cap = setTimeout(talkEnd, 15000);
}
const sendLabel = () => { $('mic').firstElementChild.textContent = rec.latch ? 'Tap to send' : 'Let go to send'; };
// Tap, talk, tap again. Or hold the button while you talk: a long press ends when you let go.
function press(e) { if (rec.latch) { talkEnd(); return; } rec.down = performance.now(); talkStart(e); }
function release() { if (rec.latch || !(rec.want || rec.on)) return; if (performance.now() - rec.down < 350) { rec.latch = true; if (rec.on) sendLabel(); } else talkEnd(); }
function talkEnd() { rec.want = rec.latch = false; clearTimeout(rec.cap); if (rec.mr?.state === 'recording') rec.mr.stop(); }
$('mic').addEventListener('pointerdown', (e) => { $('mic').setPointerCapture(e.pointerId); press(e); });
$('mic').addEventListener('pointerup', release); $('mic').addEventListener('pointercancel', talkEnd);
$('mic').addEventListener('contextmenu', (e) => e.preventDefault());
const isTalkKey = (e) => e.code === 'Space' && document.body.dataset.screen === 'game' && !$('bill').open && e.target.tagName !== 'INPUT' && !(e.target.tagName === 'BUTTON' && e.target.id !== 'mic');
addEventListener('keydown', (e) => { if (isTalkKey(e)) { e.preventDefault(); if (!e.repeat) press(e); } });
addEventListener('keyup', (e) => { if (e.code === 'Space' && (rec.want || rec.on)) { e.preventDefault(); release(); } });
addEventListener('blur', talkEnd);

const home = () => { ++G.round; hush(); clearTimeout(G.quiet); G.over = true; if ($('bill').open) $('bill').close(); document.body.dataset.screen = 'title'; scene.s.title = true; scene.stall('pappu'); };
$('enter').onclick = () => { wake(); fx.click(); $('enter').blur(); start({ ulta: false }); };
$('ulta').onclick = () => { wake(); fx.click(); $('ulta').blur(); start({ ulta: true }); };
$('again').onclick = () => {
  fx.click(); $('again').blur(); const r = G.result;
  if (r?.home && !r.homeShown) return G.ulta ? showEvening(r) : showHome(r);
  start(G.trip ? { trip: G.trip } : { only: G.only, daily: G.daily });
};
for (const [id, name] of Object.entries(NAMES)) {
  const b = make('button'), c = make('canvas'); portrait(c, id); b.append(c, make('span', name)); b.onclick = () => { wake(); fx.click(); b.blur(); start({ only: id, ulta: false }); }; $('pickrow').append(b);
}
const wanted = new URLSearchParams(location.search).get('stall');
if (Object.hasOwn(NAMES, wanted ?? '')) { scene.stall(wanted); $('enter').textContent = `Haggle with ${wanted === 'saree' ? 'Lakshmi Aunty' : NAMES[wanted]}`; $('enter').onclick = () => { wake(); fx.click(); start({ only: wanted, ulta: false }); }; }
if (new URLSearchParams(location.search).has('ulta')) { $('modes').prepend($('ulta')); scene.stall('pappu', true); scene.s.sx = 0; }
// The deal of the day: the same seller and the same trouble for everybody.
fetch('/api/start').then((r) => (r.ok ? r.json() : null)).then((t) => {
  if (!t) return;
  $('today-say').textContent = `${t.name} at ${t.seller}'s stall`; $('today').hidden = false;
  if (new URLSearchParams(location.search).has('today')) { $('modes').before($('today')); $('today').classList.add('big'); scene.stall(t.stall); }
}).catch(() => { /* the other modes still work */ });
$('today').onclick = () => { wake(); fx.click(); $('today').blur(); start({ ulta: false, daily: true }); };
$('bill').addEventListener('cancel', (e) => e.preventDefault());
$('walk').onclick = () => { $('walk').blur(); $('you').textContent = G.ulta ? '(You let them go…)' : '(You walk away…)'; turn({ kind: G.ulta ? 'let' : 'walk' }); };
$('pay').onclick = () => { $('pay').blur(); $('you').textContent = G.ulta ? '(You take their offer.)' : '(You hand over the money.)'; turn({ kind: G.ulta ? 'sell' : 'pay' }); };
$('typed').onsubmit = (e) => { e.preventDefault(); const text = $('msg').value.trim(); if (!text || G.busy || G.over) return; $('msg').value = ''; turn({ text }); };
$('msg').oninput = () => clearTimeout(G.quiet);
$('mute').onclick = () => { const m = $('mute').getAttribute('aria-pressed') !== 'true'; $('mute').setAttribute('aria-pressed', m); $('mute').textContent = m ? 'Sound off' : 'Sound on'; setMuted(m); $('mute').blur(); };
$('brag').onclick = async () => {
  const r = G.result, b = r.bill;
  if (r.next || (r.home && !r.homeShown)) return home();
  let msg, url = location.origin;
  if (G.ulta) {
    url += '/?ulta';
    const box = (s) => (s.end !== 'deal' || s.profit < 0 ? '⬛' : s.score >= 70 ? '🟩' : s.score >= 40 ? '🟨' : '🟥');
    msg = r.home ? `Ulta Mol-Bhav: ${r.home.rank}\n${r.home.stops.map(box).join('')}\nI ran the shop and made ${signed(r.home.profit)}. Beat that:` : `I sold ${G.stall.name} a ${G.stall.item} for ${rupees(b.paid ?? 0)}. Can you do better?`;
  } else if (G.today) {
    url += '/?today';
    const when = new Date(G.today.day + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    msg = `Mol-Bhav, ${when}: ${G.today.name} at ${G.today.seller}'s stall\n${b.end === 'deal' ? `${rupees(b.start)} → ${rupees(b.paid)} ${b.score >= 70 ? '🟩' : b.score >= 40 ? '🟨' : '🟥'}` : 'I came home with nothing ⬛'}\nSame seller, same trouble for everyone today:`;
  } else if (r.home) {
    const box = (s) => (s.end !== 'deal' ? '⬛' : s.score >= 70 ? '🟩' : s.score >= 40 ? '🟨' : '🟥');
    msg = `Mol-Bhav: ${r.home.rank} (${r.home.score}/100)\n${r.home.stops.map(box).join('')}\nI saved ${rupees(r.home.saved)} by arguing out loud. Beat that:`;
  } else {
    url += '/?stall=' + G.stall.id;
    msg = b.end === 'deal' ? `${G.stall.name} wanted ${rupees(b.start)}. I paid ${rupees(b.paid)}. Can you beat me?` : `${G.stall.name} ${b.end === 'kicked' ? 'threw me out' : 'sent me home empty-handed'}. Can you do better?`;
  }
  try { await navigator.clipboard.writeText(`${msg} ${url}`); $('brag').textContent = 'Copied!'; } catch { $('brag').textContent = 'Copy blocked'; }
};
place();
