const STALL = 8000;
let ctx, out, analyser, muted = false, el, timer;
export function wake() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.connect(ctx.destination);
    el = new Audio(); analyser = ctx.createAnalyser(); analyser.fftSize = 512;
    ctx.createMediaElementSource(el).connect(analyser); analyser.connect(out);
  }
  ctx.resume();
}
export const audioContext = () => ctx;
export function setMuted(m) { muted = m; if (out) out.gain.value = m ? 0 : 1; }
const tone = (f, at, len, type = 'square', v = 0.05, to = f) => {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len);
};
export const fx = {
  up: () => [330, 440, 587].forEach((f, i) => tone(f, i * 0.07, 0.11)),
  down: () => [523, 392].forEach((f, i) => tone(f, i * 0.09, 0.13, 'triangle', 0.12)),
  hit: () => tone(190, 0, 0.3, 'sawtooth', 0.07, 60),
  step: () => tone(130, 0, 0.05, 'triangle', 0.16, 70),
  sale: () => { [784, 988, 1319, 1568].forEach((f, i) => tone(f, i * 0.08, 0.2)); },
  lose: () => [392, 349, 311, 233].forEach((f, i) => tone(f, i * 0.2, 0.26, 'triangle', 0.12)),
  click: () => tone(660, 0, 0.04),
};
export function hush() { clearInterval(timer); if (el) { el.pause(); el.dispatchEvent(new Event('hushed')); } }
// Resolves when the line ends, is interrupted, or fails to load.
export function say(token, onLevel) {
  hush();
  return new Promise((done) => {
    const data = new Uint8Array(analyser.fftSize);
    const stop = () => { clearInterval(timer); onLevel(0); done(); };
    for (const ev of ['ended', 'error', 'hushed']) el.addEventListener(ev, stop, { once: true });
    el.src = '/api/speak?t=' + token;
    el.play().catch(stop);
    let at = -1, since = performance.now();
    timer = setInterval(() => {
      // A clip that stalls must not hold up the game: after 8 seconds without progress, move on.
      if (el.currentTime !== at) { at = el.currentTime; since = performance.now(); } else if (performance.now() - since > STALL) { hush(); return; }
      analyser.getByteTimeDomainData(data); let m = 0; for (const v of data) m = Math.max(m, Math.abs(v - 128)); onLevel(m / 128);
    }, 60);
  });
}
