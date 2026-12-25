import { createScene, drawMummy } from './art.js';
import { wake, say, hush, fx, setMuted, audioContext } from './sound.js';

const $ = (id) => document.getElementById(id);
const scene = createScene($('scene'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rupees = (n) => '₹' + n.toLocaleString('en-IN');
const G = { state: null, ask: 1200, busy: true, over: true, quiet: null, silences: 0, round: 0, result: null };
const HOME = -56;

const FACES = { love: 'greedy', urgent: 'greedy', flaw: 'hurt', compare: 'hurt', flatter: 'blush', sob: 'cry', rude: 'angry', insult: 'shock', offer: 'shock', silence: 'sweat', bored: 'angry', called_back: 'shout', let_go: 'angry', kicked: 'angry', closed: 'angry', deal: 'cry' };

function place() {
  const [, by] = scene.at(0, 47), [tx, ty] = scene.at(57, 121), st = $('stage').style;
  st.setProperty('--by', Math.max(by, 24) + '%'); st.setProperty('--tx', tx + '%'); st.setProperty('--ty', ty + '%');
}
addEventListener('resize', () => setTimeout(place, 50));

function lock(b) {
  G.busy = b;
  for (const id of ['walk', 'pay']) $(id).disabled = b || G.over;
  $('mic').disabled = (b || G.over) && !rec.on;
  $('typed').querySelector('button').disabled = b || G.over;
}
function price(n) { G.ask = n; scene.s.price = n; $('payp').textContent = rupees(n); }
function mood(n) { scene.s.mood = n; const u = $('patience').querySelector('u'); u.style.width = n + '%'; u.style.background = n < 30 ? 'var(--pink)' : n < 50 ? 'var(--gold)' : 'var(--teal)'; }

async function perform(line, shout) {
  $('hi').textContent = line.hi; $('en').textContent = line.en;
  $('bubble').classList.toggle('shout', !!shout); $('bubble').hidden = false; place();
  await say(line.audio, (v) => { scene.s.talk = v; });
}

function pop(e, i) {
  const d = document.createElement('div');
  d.className = 'pop ' + (e.delta > 0 ? 'up' : e.delta < 0 ? 'down' : '');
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
  }, 8000);
}

async function api(path, body) {
  const res = await fetch(path, { method: 'POST', body, signal: AbortSignal.timeout(30000) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || 'The bazaar went quiet. Try again.');
  return j;
}

async function start() {
  const round = ++G.round;
  hush(); $('bill').close(); document.body.dataset.screen = 'game';
  Object.assign(G, { silences: 0, over: false, result: null }); Object.assign(scene.s, { title: false, player: -170, target: HOME, faceUntil: 0 });
  $('you').textContent = 'Hold the button (or the space bar) and talk to him.'; $('bubble').hidden = true; lock(true); mood(60); price(1200);
  try {
    const r = await api('/api/start', JSON.stringify({ stall: 'pappu' }));
    if (round !== G.round) return;
    G.state = r.state; price(r.ask); mood(r.mood); lock(false);
    await perform(r.line); if (round === G.round && !G.busy) watchSilence();
  } catch (e) { $('you').textContent = e.message; G.over = true; lock(true); $('title').querySelector('small').textContent = e.message; document.body.dataset.screen = 'title'; }
}

async function turn(fields) {
  if (G.busy || G.over) return;
  clearTimeout(G.quiet); hush(); lock(true);
  const round = G.round, form = new FormData();
  form.set('state', G.state); for (const [k, v] of Object.entries(fields)) form.set(k, v);
  let r;
  const leaving = fields.kind === 'walk';
  if (leaving) stroll();
  try { [r] = await Promise.all([api('/api/turn', form), leaving && sleep(1700)]); }
  catch (e) { scene.s.target = HOME; $('you').textContent = e.name === 'TimeoutError' ? 'He got distracted by another customer. Say it again.' : e.message; lock(false); watchSilence(); return; }
  if (round !== G.round) return;
  if (r.unheard) { $('you').textContent = "Too much bazaar noise. He didn't catch that. Try again."; lock(false); watchSilence(); return; }

  G.state = r.state;
  if (r.heard) $('you').textContent = '“' + r.heard + '”';
  if (r.kind === 'walk' && !leaving) { stroll(); await sleep(1500); }
  const lead = r.events.findLast((e) => FACES[e.id]);
  const back = r.events.some((e) => e.id === 'called_back');
  scene.react(lead ? FACES[lead.id] : 'idle', 4500);
  $('pops').replaceChildren();
  r.events.forEach((e, i) => setTimeout(() => pop(e, i), i * 550));
  const delta = r.ask - G.ask;
  if (r.end === 'deal') fx.sale(); else if (r.end) fx.lose(); else if (delta > 0) fx.up(); else if (delta < 0) fx.down(); else if (lead?.id === 'insult') fx.hit();
  price(r.end === 'deal' ? r.bill.paid : r.ask); mood(r.mood);
  if (back) setTimeout(() => { scene.s.target = HOME; }, 1100);
  G.over = !!r.end; lock(G.over);
  if (r.end === 'kicked') scene.s.target = -260;
  await perform(r.line, back || r.end === 'kicked');
  if (round !== G.round) return;
  if (r.end) return showBill(r);
  if (!G.busy) watchSilence();
}
function stroll() { scene.s.target = -260; for (let i = 0; i < 6; i++) setTimeout(fx.step, i * 210); }

const HEADS = { great: 'Bargain king!', good: 'Not bad at all', bad: 'You got looted', walked: 'He let you go', kicked: 'Thrown out!', closed: 'Shop closed' };
function showBill(r) {
  const b = r.bill, deal = b.end === 'deal';
  G.result = b;
  $('b-title').textContent = deal ? HEADS[b.grade] : HEADS[b.end];
  $('b-sub').textContent = deal ? `One blue kurta, ${b.turns} rounds of drama.` : 'No kurta. Only memories.';
  const rows = [['First price', rupees(b.start)], ["Lowest he'd have taken", rupees(b.floor)], deal ? ['You paid', rupees(b.paid)] : ['You paid', 'Nothing']];
  $('b-sums').replaceChildren(...rows.flatMap(([k, v], i) => ['dt', 'dd'].map((tag, j) => { const el = document.createElement(tag); el.textContent = j ? v : k; if (i === 2) el.className = 'tot'; return el; })));
  const item = (cls, head, e) => { const d = document.createElement('p'); d.className = cls; const s = document.createElement('b'); s.textContent = `${head} (${e.delta > 0 ? '+' : '−'}${rupees(Math.abs(e.delta))}) `; d.append(s, e.said ? `“${e.said}”` : e.label + '.'); return d; };
  $('b-lines').replaceChildren(...[b.worst && item('bad', 'Costliest line', b.worst), b.best && item('ok', 'Best move', b.best)].filter(Boolean));
  $('b-tip').textContent = b.tip; $('m-hi').textContent = r.mummy.hi; $('m-en').textContent = r.mummy.en; drawMummy($('mum'), b.grade);
  $('brag').textContent = 'Copy result'; $('bubble').hidden = true; $('bill').showModal(); $('again').focus();
  setTimeout(() => $('bill').open && say(r.mummy.audio, () => {}), 700);
}

// Push to talk
const rec = { on: false, want: false, stream: null, mr: null };
async function talkStart(e) {
  e?.preventDefault?.();
  if (G.busy || G.over || rec.on || rec.want) return;
  rec.want = true; clearTimeout(G.quiet); hush(); wake();
  if (!rec.stream?.active) $('you').textContent = 'Allow the microphone so he can hear you.';
  try { if (!rec.stream?.active) rec.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
  catch { rec.want = false; $('you').textContent = 'No microphone here. Type to him instead.'; $('msg').focus(); return; }
  if (!rec.want) { $('you').textContent = 'Mic ready. Hold the button while you talk.'; watchSilence(); return; }
  if (G.busy || G.over) { rec.want = false; return; }
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported(t));
  const chunks = [], began = performance.now(), mr = rec.mr = new MediaRecorder(rec.stream, type ? { mimeType: type } : {});
  mr.ondataavailable = (ev) => ev.data.size && chunks.push(ev.data);
  mr.onstop = () => {
    rec.on = false; $('mic').classList.remove('rec'); $('mic').style.removeProperty('--lvl'); $('mic').firstElementChild.textContent = 'Hold to talk';
    if (performance.now() - began < 350) { $('you').textContent = 'Hold the button while you talk.'; watchSilence(); return; }
    $('you').textContent = 'He is listening…';
    turn({ audio: new Blob(chunks, { type: mr.mimeType }) });
  };
  mr.start(); rec.on = true; $('mic').classList.add('rec'); $('mic').firstElementChild.textContent = 'Let go to send'; $('you').textContent = '';
  const an = audioContext().createAnalyser(), src = audioContext().createMediaStreamSource(rec.stream), d = new Uint8Array(an.fftSize); src.connect(an);
  const meter = setInterval(() => { if (!rec.on) { clearInterval(meter); src.disconnect(); return; } an.getByteTimeDomainData(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v - 128)); $('mic').style.setProperty('--lvl', Math.min(1, m / 60)); }, 60);
  rec.cap = setTimeout(talkEnd, 15000);
}
function talkEnd() { rec.want = false; clearTimeout(rec.cap); if (rec.mr?.state === 'recording') rec.mr.stop(); }
$('mic').addEventListener('pointerdown', (e) => { $('mic').setPointerCapture(e.pointerId); talkStart(e); });
for (const ev of ['pointerup', 'pointercancel']) $('mic').addEventListener(ev, talkEnd);
$('mic').addEventListener('contextmenu', (e) => e.preventDefault());
const isTalkKey = (e) => e.code === 'Space' && document.body.dataset.screen === 'game' && !$('bill').open && e.target.tagName !== 'INPUT' && !(e.target.tagName === 'BUTTON' && e.target.id !== 'mic');
addEventListener('keydown', (e) => { if (isTalkKey(e)) { e.preventDefault(); if (!e.repeat) talkStart(e); } });
addEventListener('keyup', (e) => { if (e.code === 'Space' && (rec.want || rec.on)) { e.preventDefault(); talkEnd(); } });
addEventListener('blur', talkEnd);

$('enter').onclick = () => { wake(); fx.click(); $('enter').blur(); start(); };
$('again').onclick = () => { fx.click(); start(); $('again').blur(); };
$('bill').addEventListener('cancel', (e) => e.preventDefault());
$('walk').onclick = () => { $('walk').blur(); $('you').textContent = '(You walk away…)'; turn({ kind: 'walk' }); };
$('pay').onclick = () => { $('pay').blur(); $('you').textContent = '(You hand over the money.)'; turn({ kind: 'pay' }); };
$('typed').onsubmit = (e) => { e.preventDefault(); const text = $('msg').value.trim(); if (!text || G.busy || G.over) return; $('msg').value = ''; turn({ text }); };
$('msg').oninput = () => clearTimeout(G.quiet);
$('mute').onclick = () => { const m = $('mute').getAttribute('aria-pressed') !== 'true'; $('mute').setAttribute('aria-pressed', m); $('mute').textContent = m ? 'Sound off' : 'Sound on'; setMuted(m); $('mute').blur(); };
$('brag').onclick = async () => {
  const b = G.result;
  const msg = b.end === 'deal' ? `I haggled Pappu from ${rupees(b.start)} down to ${rupees(b.paid)}. Mummy is ${b.grade === 'great' ? 'almost' : 'not'} proud. Can you beat me?` : `Pappu ${b.end === 'kicked' ? 'threw me out of his shop' : 'let me walk away empty-handed'}. Can you do better?`;
  try { await navigator.clipboard.writeText(`${msg} ${location.origin}`); $('brag').textContent = 'Copied!'; } catch { $('brag').textContent = 'Copy blocked'; }
};
place();
