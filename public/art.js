// All pixel art is drawn here with rectangles. No image files.
const C = { ink:'#24122c', skin:'#c07f4e', skin2:'#9c5f39', hair:'#1d1220', white:'#fff1d6', shade:'#dcc3a8', vest:'#a02345', vest2:'#7a1737', gold:'#ffc53d', pink:'#f0476f', teal:'#12908a', wood:'#7b4426', wood2:'#5b2f1f', wood3:'#a05e33' };
const GLYPH = Object.fromEntries(Object.entries({
  A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101111011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',
  0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001011001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001001010010',8:'111101111101111',9:'111101111001111','₹':'111011111010001',' ':'000000000000000','-':'000000111000000','!':'010010010000010',
}));

const DUSK = ['#3b1d4d', '#5a2757', '#86325b', '#b8465a', '#e2694f', '#f79a52', '#ffc46b'];
export const LOOK = {
  sabzi: { sign: 'RAMU FRESH SABZI', awning: ['#3f8f4e', '#2a6b38'], back: '#39452c', sky: ['#4aa3c7', '#6fb8cc', '#98cccd', '#c3dcc3', '#ecdfae', '#f8d48a', '#fbc56f'], town: ['#8d7c8c', '#a08c98'], sun: '#fff6d0',
    skin: '#a9683d', skin2: '#85502d', hair: '#2a1a1c', top: '#8cc0d6', side: '#8cc0d6', side2: '#6ba2ba', sleeve: '#8cc0d6', stache: 1, scarf: '#e0303f', cap: '#fff1d6' },
  pappu: { sign: 'PAPPU KURTA HOUSE', awning: ['#12908a', '#0b6b66'], back: '#4a2038', sky: DUSK, town: ['#4c2350', '#63305f'], sun: '#ffe59a',
    skin: '#c07f4e', skin2: '#9c5f39', hair: '#1d1220', top: '#fff1d6', side: '#a02345', side2: '#7a1737', sleeve: '#fff1d6', stache: 3, chain: 1, tilak: '#e0303f' },
  saree: { sign: 'LAKSHMI SILKS', awning: ['#a02345', '#7a1737'], back: '#3a1c3f', sky: ['#2b1a4a', '#432458', '#6a2f66', '#94406c', '#bd566b', '#db7a66', '#eda06d'], town: ['#3d2150', '#54305f'], sun: '#ffd18a',
    skin: '#9a5c38', skin2: '#7b4527', hair: '#2b1a24', top: '#0f7a5a', side: '#0f7a5a', side2: '#0a5a42', sleeve: '#d9a127', aunty: 1, tilak: '#e0303f' },
  antique: { sign: 'CHANDU ROYAL ANTIQUES', awning: ['#5b3f8f', '#432d6e'], back: '#2b2033', sky: ['#1a1440', '#251a4d', '#35225a', '#4a2c66', '#63386e', '#7d4774', '#965878'], town: ['#251a40', '#382852'], sun: '#e9e4ff',
    skin: '#b98257', skin2: '#93623e', hair: '#d9d2dc', top: '#2f3557', side: '#2f3557', side2: '#22273f', sleeve: '#e6dccb', stache: 2, beard: 1, monocle: 1, stacheC: '#d9d2dc' },
  auto: { sign: 'BITTU AUTO', awning: ['#ffc53d', '#d99a1e'], back: '#1d2a2a', sky: ['#0d0e2b', '#121435', '#181a40', '#20204c', '#2a2858', '#353064', '#423a70'], town: ['#171634', '#272548'], sun: '#fffbe6',
    skin: '#b07146', skin2: '#8a5431', hair: '#17111b', top: '#b8935a', side: '#a37f49', side2: '#86673a', sleeve: '#a37f49', stache: 1, shades: 1, scarf: '#f0476f' },
  shop: { sign: 'AAPKI DUKAAN', awning: ['#f0476f', '#c9285a'], back: '#3b2a4d', sky: ['#3f6fb0', '#5a86bd', '#7da0c6', '#a5bccb', '#d3d3c0', '#f2d9a0', '#fbcb7f'], town: ['#75708f', '#8b85a0'], sun: '#fff6d0' },
};

export function createScene(canvas, still = false) {
  const g = canvas.getContext('2d', { alpha: false });
  let W = 320, H = 180, cx = 160, oy = 0, t = 0;
  const S = { face: 'idle', faceUntil: 0, talk: 0, price: 1200, shown: 1200, tagShake: 0, player: -56, target: -56, facing: 1, title: true, shake: 0, cow: null, mood: 60, stall: 'pappu', shop: false, sx: 0, sTarget: 0 };
  let L = LOOK.pappu, P = LOOK.pappu;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + cx), Math.round(y + oy), w, h); };
  // Rounded pixel block with an outline
  const B = (x, y, w, h, c, o = C.ink) => { R(x, y - 1, w, h + 2, o); R(x - 1, y, w + 2, h, o); R(x, y, w, h, c); };
  const text = (s, x, y, c, k = 1) => { for (const ch of String(s)) { const m = GLYPH[ch] ?? GLYPH[' ']; for (let i = 0; i < 15; i++) if (m[i] === '1') R(x + (i % 3) * k, y + Math.floor(i / 3) * k, k, k, c); x += 4 * k; } };
  const width = (s, k = 1) => String(s).length * 4 * k - k;

  function resize() {
    const r = canvas.getBoundingClientRect(), a = r.width / Math.max(1, r.height);
    if (a >= 0.95) { H = 180; W = Math.round(180 * Math.min(a, 3)); } else { W = 171; H = Math.round(171 / a); }
    canvas.width = W; canvas.height = H; cx = Math.floor(W / 2); oy = Math.round((H - 180) * 0.6);
  }

  function sky() {
    L.sky.forEach((c, i) => R(-cx, i ? i * 13 - 8 : -oy, W, i ? 14 : oy + 6, c));
    R(-cx, 82, W, 42, L.sky[6]);
    const sy = { sabzi: 24, pappu: 38, saree: 52 }[S.stall] ?? 18; R(-116, sy, 18, 18, L.sun); R(-119, sy + 3, 24, 12, L.sun);
    if (S.stall === 'auto' || S.stall === 'antique') for (let i = 0; i < 40; i++) if ((i + Math.floor(t / 9)) % 7) R(((i * 97) % W) - cx, ((i * 41) % 60) - oy * ((i % 3) / 2), 1, 1, '#fff');
    for (let i = -7; i < 8; i++) {
      const h = 34 + ((i * 37 + 700) % 5) * 9, x = i * 31;
      R(x, 88 - h, 28, h + 40, L.town[0]); R(x, 88 - h, 28, 2, L.town[1]);
      for (let k = 0; k < 6; k++) if ((i * 13 + k * 7 + 140) % 3) R(x + 5 + (k % 2) * 12, 94 - h + Math.floor(k / 2) * 12, 5, 6, (i + k) % 4 ? '#f7b95f' : L.town[1]);
      if (i % 3 === 0) { R(x + 8, 78 - h, 10, 10, L.town[1]); }
    }
  }
  function kite() { const x = 74 + Math.sin(t / 21) * 14, y = 17 + Math.sin(t / 13) * 5; for (let i = 0; i < 5; i++) { R(x - i, y + i, i * 2 + 1, 1, C.pink); R(x - 4 + i, y + 5 + i, 9 - i * 2, 1, C.teal); } for (let i = 0; i < 9; i++) R(x + i * 2, y + 10 + i * 4, 1, 3, '#fff1d688'); }
  function ground() {
    R(-cx, 122, W, H, '#c67b4c'); R(-cx, 122, W, 3, '#8c4c3b');
    for (let i = -14; i < 15; i++) for (let j = 0; j * 13 + 130 < H - oy; j++) R(i * 26 + (j % 2) * 13, 130 + j * 13, 12, 2, j % 3 ? '#b56c43' : '#d68c58');
    const dark = { saree: '#2a173333', antique: '#1a144066', auto: '#0d0e2b88' }[S.stall]; if (dark) R(-cx, 122, W, H, dark);
  }
  function sideStalls() {
    // fruit cart
    const f = -170; R(f, 88, 66, 5, C.wood3); B(f + 2, 95, 62, 24, C.wood); R(f + 2, 105, 62, 2, C.wood2);
    [['#ff8a2b', 0], ['#e0303f', 21], ['#8cc63f', 42]].forEach(([c, dx]) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { R(f + 4 + dx + k * 5 + r * 2.5, 90 - r * 5, 4, 4, c); R(f + 5 + dx + k * 5 + r * 2.5, 90 - r * 5, 1, 1, '#fff8'); } });
    B(f + 10, 120, 10, 10, C.ink); R(f + 13, 123, 4, 4, C.wood3); B(f + 46, 120, 10, 10, C.ink); R(f + 49, 123, 4, 4, C.wood3);
    for (let i = 0; i < 11; i++) R(f - 2 + i * 7, 56, 7, 9 + (i % 2) * 2, i % 2 ? '#fff1d6' : '#3f8f4e'); R(f, 66, 2, 30, C.wood2); R(f + 64, 66, 2, 30, C.wood2);
    // juttis and bangles
    const b = 106; B(b, 92, 70, 34, '#31577e'); for (let i = 0; i < 11; i++) R(b - 3 + i * 7, 54, 7, 9 + (i % 2) * 2, i % 2 ? C.gold : '#7b3aa0'); R(b, 64, 2, 30, C.wood2); R(b + 68, 64, 2, 30, C.wood2);
    for (let i = 0; i < 6; i++) { const c = ['#f0476f', '#ffc53d', '#12d0b8', '#ff8a2b', '#c77dff', '#8cc63f'][i]; R(b + 5 + i * 11, 72, 7, 2, c); R(b + 5 + i * 11, 76, 7, 2, c); R(b + 5 + i * 11, 80, 7, 2, '#fff1d6'); R(b + 8 + i * 11, 66, 1, 20, '#0004'); R(b + 4 + i * 11, 97, 8, 3, c); R(b + 11 + i * 11, 95, 2, 3, c); }
  }
  function walkers() {
    for (let i = 0; i < 4; i++) {
      const span = W + 60, d = i % 2 ? 1 : -1, x = ((((t * (0.35 + i * 0.09) * d + i * 131) % span) + span) % span) - span / 2, c = ['#e07a3f', '#3a7d8c', '#9b3b7a', '#6a8f3c'][i], bob = Math.floor(t / 3 + i) % 2;
      R(x - 4, 97 + bob, 9, 16, c); R(x - 3, 89 + bob, 7, 8, C.skin2); R(x - 4, 87 + bob, 9, 4, C.hair); R(x - 3 + bob * 2, 113, 3, 10, '#3b2038'); R(x + 2 - bob * 2, 113, 3, 10, '#3b2038');
    }
  }
  function kurta(x, y, c, dark, i) {
    const s = Math.round(Math.sin(t / 9 + i * 1.4) * 1.4);
    R(x + 7, y - 6, 1, 6, C.ink); R(x + 2, y, 11, 2, C.ink); R(x, y + 2, 15, 8, c); R(x - 3, y + 3, 3, 11, c); R(x + 15, y + 3, 3, 11, c); R(x + 1 + s / 2, y + 10, 13, 9, c); R(x + s, y + 19, 15, 9, c);
    R(x + 7, y + 2, 1, 11, dark); R(x + 5, y + 2, 5, 1, C.white); R(x + s, y + 26, 15, 2, dark);
  }
  const shelf = (x, y, w) => { R(x, y, w, 2, C.wood3); R(x, y + 2, w, 1, C.wood2); };
  const BACK = {
    pappu() {
      for (let i = 0; i < 6; i++) { R(-84, 66 + i * 9, 24, 7, ['#f0476f', '#ffc53d', '#12908a', '#c77dff', '#ff8a2b', '#fff1d6'][i]); R(-84, 71 + i * 9, 24, 2, '#0003'); }
      R(-85, 62, 1, 60, C.wood3); R(-59, 62, 1, 60, C.wood3);
      kurta(-49, 62, '#ff8a2b', '#b8531a', 0); kurta(31, 62, '#5fb6e8', '#2c7fb5', 1); kurta(53, 62, '#7ccf6a', '#3c8d44', 2);
      B(74, 66, 11, 13, '#e8c48b', C.gold); R(77, 69, 5, 5, '#9c5f39'); R(77, 68, 5, 1, C.white); R(77, 72, 5, 1, C.white); R(76, 75, 7, 4, '#4a4a58'); for (let i = 0; i < 6; i++) R(72 + (i > 2 ? 13 : 0), 66 + (i % 3) * 5, 2, 3, '#ff9d1f');
    },
    sabzi() {
      // garlic strings, bananas and a weighing scale
      for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { R(-80 + k * 13 + (i % 2) * 3, 58 + i * 6, 5, 5, k === 1 ? '#c9483a' : '#fff1d6'); R(-79 + k * 13 + (i % 2) * 3, 58 + i * 6, 1, 2, '#0002'); }
      for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) R(34 + k * 17 + i * 2, 58 + i * 3 + k * 2, 5, 10, i % 2 ? '#ffd23d' : '#e8b422');
      const s = Math.round(Math.sin(t / 8) * 2); R(74, 56, 1, 14, C.ink); R(64, 70, 21, 1, '#d9eef0'); R(65, 71, 1, 9 + s, '#d9eef0'); R(83, 71, 1, 9 - s, '#d9eef0'); R(60, 80 + s, 11, 3, C.gold); R(78, 80 - s, 11, 3, C.gold); R(63, 77 + s, 4, 3, '#e0303f');
    },
    saree() {
      const c = ['#f0476f', '#7b3aa0', '#12908a', '#ff8a2b', '#2c7fb5', '#c9285a'];
      for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) { const x = (k ? 30 : -84) + i * 19, w = Math.round(Math.sin(t / 10 + i + k) * 1); if (k && i > 2) continue; R(x, 57, 16, 46, c[i + k * 3]); R(x + 3, 57, 2, 46, '#0002'); R(x + 10, 57, 2, 46, '#fff2'); R(x + w, 98, 16, 5, C.gold); R(x + w, 103, 16, 1, '#a8791a'); for (let j = 0; j < 4; j++) R(x + 6 + (j % 2) * 4, 63 + j * 9, 2, 2, C.gold); }
      for (let i = 0; i < 22; i++) R(-86 + i * 8, 53 + (i % 2) * 2, 4, 4, i % 2 ? '#ff9d1f' : '#ffd23d');
    },
    antique() {
      shelf(-84, 82, 40); shelf(-84, 108, 40); shelf(34, 82, 50);
      // gramophone, "ancient" keyboard, clock, vase, mask, a very modern mug
      R(-80, 74, 13, 8, C.wood3); R(-75, 66, 2, 8, C.gold); R(-80, 58, 12, 8, C.gold); R(-78, 60, 8, 4, '#a8791a');
      B(-60, 66, 12, 15, C.wood); R(-58, 68, 8, 7, '#fff1d6'); R(-54, 69, 1, 3, C.ink); R(-54 + (Math.floor(t / 8) % 2 ? 1 : -2), 77, 2, 3, C.gold);
      R(-81, 101, 22, 6, '#cfd3da'); for (let i = 0; i < 7; i++) { R(-80 + i * 3, 102, 2, 1, C.ink); R(-80 + i * 3, 104, 2, 1, C.ink); }
      R(-54, 96, 8, 12, '#3a7dd8'); R(-52, 93, 4, 3, '#3a7dd8'); R(-54, 101, 8, 2, '#fff1d6');
      R(38, 68, 12, 14, '#c9793a'); R(40, 71, 3, 2, C.ink); R(45, 71, 3, 2, C.ink); R(41, 77, 6, 2, C.ink); R(36, 66, 16, 3, C.gold);
      R(58, 72, 9, 10, '#fff'); R(67, 74, 2, 5, '#fff'); text('I', 59, 74, C.ink); R(63, 75, 3, 3, C.pink); R(74, 64, 8, 18, '#6b7f6a'); R(72, 80, 12, 2, '#55664f'); R(76, 60, 4, 4, '#6b7f6a');
      for (let i = 0; i < 3; i++) { const p = (t / 3 + i * 40) % 90; R(-40 + i * 40 + Math.sin(p / 8) * 6, 115 - p * 0.7, 2, 2, '#fff3'); }
    },
    shop() {
      shelf(-84, 80, 44); shelf(-84, 107, 44); shelf(38, 80, 46); shelf(38, 107, 46);
      // umbrella, tiffin, mirror, clock, horn: one for each visitor
      R(-79, 64, 14, 3, '#2a2a38'); R(-77, 61, 10, 3, '#2a2a38'); R(-73, 58, 2, 3, '#2a2a38'); R(-73, 67, 2, 11, C.wood3); R(-73, 78, 5, 2, C.wood3);
      for (let i = 0; i < 3; i++) R(-59, 65 + i * 5, 12, 4, i % 2 ? '#b9c7d1' : '#dce6ec'); R(-57, 61, 8, 4, '#8fa1ae'); R(-60, 65, 1, 14, '#8fa1ae'); R(-47, 65, 1, 14, '#8fa1ae');
      B(-80, 86, 13, 20, '#a9dbe8', C.gold); R(-78, 88, 2, 10, '#fff9'); R(-74, 88, 1, 6, '#fff9');
      [['#e0303f', 0], ['#ffc53d', 8], ['#12908a', 16]].forEach(([c, d]) => { R(-60 + d, 97, 6, 10, c); R(-59 + d, 94, 4, 3, C.white); });
      B(43, 65, 14, 14, C.wood3); R(45, 67, 10, 10, C.white); R(50, 68, 1, 5, C.ink); R(50, 72, 1 + Math.floor(t / 14) % 3, 1, C.ink);
      R(66, 70, 9, 5, C.gold); R(75, 67, 4, 11, C.gold); R(79, 65, 2, 15, '#d99a1e'); B(61, 69, 5, 7, C.ink);
      for (let i = 0; i < 4; i++) R(42 + i * 10, 98 - (i % 2) * 3, 8, 9 + (i % 2) * 3, ['#c77dff', '#ff8a2b', '#5fb6e8', '#8cc63f'][i]);
      for (let i = 0; i < 22; i++) R(-86 + i * 8, 53 + (i % 2) * 2, 4, 4, i % 2 ? '#ff9d1f' : '#ffd23d');
    },
    auto() {
      R(-84, 62, 168, 58, '#253536'); R(-70, 96, 140, 24, '#7a1737'); R(-70, 96, 140, 3, '#a02345'); for (let i = 0; i < 8; i++) R(-62 + i * 18, 102, 1, 16, '#0004');
      // family photo of the auto itself, lemon and chillies
      B(-66, 66, 16, 12, '#e8c48b', C.gold); R(-63, 70, 10, 5, '#3f8f4e'); R(-62, 68, 8, 2, C.gold); const s = Math.round(Math.sin(t / 5) * 2);
      R(-38, 52, 1, 8, C.ink); R(-40 + s / 2, 60, 5, 5, '#ffe23d'); R(-39 + s, 66, 2, 7, '#3f8f4e'); R(-36 + s, 66, 2, 6, '#3f8f4e');
      for (let i = 0; i < 9; i++) R(28 + i * 6, 54 + (i % 2) * 2, 3, 3, ['#f0476f', '#12d0b8', '#ffc53d'][(i + Math.floor(t / 4)) % 3]);
    },
  };
  function stallBack() { R(-88, 48, 176, 74, L.back); R(-88, 48, 176, 12, '#0004'); BACK[S.stall](); }
  function stallFront() {
    R(-91, 34, 4, 112, C.wood2); R(87, 34, 4, 112, C.wood2); R(-90, 34, 1, 112, C.wood3); R(88, 34, 1, 112, C.wood3);
    for (let i = 0; i < 16; i++) { const x = -96 + i * 12, c = S.stall === 'auto' ? L.awning[0] : i % 2 ? C.white : L.awning[0], d = i % 2 && S.stall !== 'auto' ? C.shade : L.awning[1]; R(x, 32, 12, 18, c); R(x + 1, 50, 10, 2, c); R(x + 3, 52, 6, 1, c); R(x, 46, 12, 2, d); }
    R(-96, 30, 192, 3, C.ink);
    B(-62, 14, 124, 15, C.vest); R(-60, 16, 120, 1, C.gold); R(-60, 26, 120, 1, C.gold); const n = L.sign; text(n, -width(n) / 2, 19, C.gold);
    for (let i = 0; i < 25; i++) { const y = 54 + Math.round(Math.sin(i * 0.8) * 2); R(-94 + i * 8, y, 2, 3, (i + Math.floor(t / 6)) % 3 ? '#ffe59a' : '#ff8a2b'); }
  }
  const pile = (x, y, c, n, r = 4) => { for (let j = 0; j < n; j++) for (let i = 0; i < n + 2 - j; i++) { R(x + i * r + j * (r / 2), y - j * (r - 1), r, r, c); R(x + 1 + i * r + j * (r / 2), y - j * (r - 1), 1, 1, '#fff7'); } };
  function counter() {
    if (S.stall === 'auto') {
      // the front of an auto rickshaw
      B(-86, 112, 172, 40, '#2f8f4e'); R(-86, 112, 172, 4, C.gold); R(-86, 116, 172, 1, '#1d5c31'); R(-86, 144, 172, 8, '#1d5c31');
      for (const x of [-74, 60]) { B(x, 121, 15, 15, '#fffbe0'); R(x + 3, 124, 5, 4, '#fff'); R(x - 1, 137, 17, 2, C.gold); }
      B(-18, 122, 36, 24, '#ffc53d'); R(-18, 122, 36, 3, '#fff3'); text('HORN', -8, 125, C.ink); text('OK', -4, 132, C.ink); text('PLEASE', -12, 139, C.ink);
      for (let i = 0; i < 3; i++) { R(-46 + i * 8, 127, 4, 4, ['#f0476f', '#fff1d6', '#12d0b8'][i]); R(26 + i * 8, 127, 4, 4, ['#12d0b8', '#fff1d6', '#f0476f'][i]); }
      B(-10, 149, 20, 14, C.ink); R(-6, 151, 12, 10, '#4a4a58');
      B(-58, 99, 22, 13, '#3a3a48'); R(-59, 97, 24, 7, '#c9483a'); R(-57, 104, 3, 2, '#c9483a'); text('0', -45, 106, '#7dff9a');
    } else {
      const c = S.stall === 'saree' ? ['#5a2342', '#7d3358', '#3c152c'] : S.stall === 'antique' ? ['#3f2a4d', '#5d4070', '#2a1a35'] : [C.wood, C.wood3, C.wood2];
      B(-86, 118, 172, 34, c[0]); R(-86, 118, 172, 5, c[1]); R(-86, 123, 172, 1, c[2]);
      if (S.stall === 'sabzi') {
        for (let i = 0; i < 4; i++) { B(-83 + i * 43, 128, 37, 21, '#a8753d'); for (let k = 0; k < 4; k++) R(-83 + i * 43, 131 + k * 5, 37, 1, '#7b4426'); }
        pile(-80, 125, '#e0303f', 3, 5); pile(-38, 125, '#c98a4a', 3, 5); pile(6, 125, '#5fae4a', 3, 5); pile(49, 125, '#7b3aa0', 3, 5);
      } else for (let i = 0; i < 7; i++) { R(-86 + i * 25, 124, 1, 28, c[2]); R(-75 + i * 25, 135, 5, 5, C.gold); R(-74 + i * 25, 136, 3, 3, C.vest); }
      if (S.stall === 'pappu') [['#f0476f', -80], ['#5fb6e8', -80], ['#ffc53d', -80]].forEach(([k, x], i) => { R(x, 113 - i * 5, 24, 5, k); R(x, 117 - i * 5, 24, 1, '#0003'); });
      if (S.stall === 'saree') { R(-82, 106, 36, 12, '#7b3aa0'); R(-82, 114, 36, 4, C.gold); R(-82, 106, 36, 2, '#9a55c0'); for (let i = 0; i < 5; i++) R(-79 + i * 7, 110, 2, 2, C.gold); }
      if (S.stall === 'antique') { R(-72, 112, 20, 5, C.gold); R(-66, 107, 8, 5, C.gold); R(-52, 109, 7, 3, C.gold); R(-74, 109, 3, 6, '#a8791a'); R(-70, 113, 16, 1, '#fff6'); const f = Math.floor(t / 3) % 2; R(-47, 102 + f, 3, 7 - f, '#ff8a2b'); R(-46, 104, 1, 4, '#ffe59a'); R(-67, 112, 9, 5, '#fff'); text('₹', -65, 112, C.pink); }
    }
    // the chai glass shows how much patience is left
    const y = S.stall === 'auto' ? -6 : 0, h = Math.round(S.mood / 100 * 9); B(-34, 107 + y, 7, 11, '#d9eef0'); R(-34, 117 - h + y, 7, h, '#b5622c'); if (S.mood > 45) for (let i = 0; i < 3; i++) R(-32 + i * 2 + Math.round(Math.sin(t / 4 + i)), 103 + y - (t / 2 + i * 3) % 7, 1, 2, '#fff8');
  }
  function seller(now) {
    const f = now < S.faceUntil ? S.face : S.mood < 22 ? 'angry' : 'idle';
    const go = S.sTarget - S.sx, walking = Math.abs(go) > 1; if (walking) S.sx += Math.sign(go) * Math.min(3.4, Math.abs(go));
    const breathe = Math.floor(t / 10) % 2, jump = f === 'shock' || f === 'greedy' ? -Math.abs(Math.round(Math.sin(t / 1.6) * 2)) : 0;
    const lean = f === 'shout' ? 5 : 0, y = breathe * 0.6 + jump - (walking ? Math.floor(t / 2) % 2 * 2 : 0);
    const skin = f === 'angry' ? '#cf5b3d' : P.skin, x = lean + Math.round(S.sx);
    // body
    B(x - 19, 89 + y, 38, 32, P.top); R(x - 19, 89 + y, 12, 32, P.side); R(x + 7, 89 + y, 12, 32, P.side); R(x - 9, 89 + y, 2, 32, P.side2); R(x + 7, 89 + y, 2, 32, P.side2);
    if (!P.aunty) { R(x, 94 + y, 1, 20, P.side2); for (let i = 0; i < 3; i++) R(x - 1, 97 + i * 6 + y, 2, 2, C.gold); }
    R(x - 6, 86 + y, 12, 6, P.skin2);
    if (P.chain || P.aunty) for (let i = 0; i < 5; i++) R(x - 6 + i * 3, 91 + y + [0, 2, 3, 2, 0][i], 2, 2, C.gold);
    if (P.scarf) { R(x - 10, 88 + y, 20, 5, P.scarf); R(x - 9, 92 + y, 6, 15, P.scarf); R(x + 4, 92 + y, 6, 11, P.scarf); for (let i = 0; i < 4; i++) { R(x - 9, 94 + i * 4 + y, 6, 1, '#fff9'); if (i < 3) R(x + 4, 94 + i * 4 + y, 6, 1, '#fff9'); } }
    if (P.aunty) { for (let i = 0; i < 14; i++) { R(x - 19 + i * 2, 89 + i * 2 + y, 11, 4, '#0f7a5a'); R(x - 9 + i * 2, 89 + i * 2 + y, 2, 4, C.gold); } R(x + 7, 89 + y, 12, 10, '#d9a127'); }
    // head
    if (P.aunty) { B(x + 8, 50 + y, 14, 13, P.hair); for (let i = 0; i < 5; i++) R(x + 7 + i * 3, 61 + y - (i % 2), 3, 3, i % 2 ? '#fff' : '#ffb347'); }
    B(x - 14, 61 + y, 28, 26, skin); R(x - 13, 85 + y, 26, 2, P.skin2);
    B(x - 18, 71 + y, 3, 7, skin); B(x + 15, 71 + y, 3, 7, skin);
    if (P.aunty) { R(x - 18, 78 + y, 3, 4, C.gold); R(x + 15, 78 + y, 3, 4, C.gold); }
    R(x - 15, 57 + y, 30, 7, P.hair); R(x - 12, 55 + y, 22, 2, P.hair); R(x - 15, 64 + y, 3, 7, P.hair); R(x + 12, 64 + y, 3, 7, P.hair); R(x - 10, 57 + y, 9, 1, '#fff2');
    if (P.aunty) { R(x - 12, 64 + y, 9, 2, P.hair); R(x + 3, 64 + y, 9, 2, P.hair); R(x - 1, 55 + y, 2, 6, '#c9285a'); } else R(x + 3, 64 + y, 9, 2, P.hair);
    if (P.cap) { B(x - 13, 51 + y, 26, 9, P.cap); R(x - 13, 57 + y, 26, 3, C.shade); }
    if (P.shades) { B(x - 12, 58 + y, 10, 5, '#23232e'); B(x + 2, 58 + y, 10, 5, '#23232e'); R(x - 2, 59 + y, 4, 1, C.ink); R(x - 10, 59 + y, 3, 1, '#8196f8'); R(x + 4, 59 + y, 3, 1, '#8196f8'); }
    if (P.tilak) P.aunty ? R(x - 1, 67 + y, 3, 3, P.tilak) : R(x - 1, 63 + y, 2, 5, P.tilak);
    if (P.beard) { R(x - 13, 80 + y, 26, 8, P.hair); R(x - 9, 88 + y, 18, 5, P.hair); R(x - 5, 93 + y, 10, 4, P.hair); }
    // eyes
    const blink = t % 47 < 2 && f === 'idle', look = S.player > 40 ? 1 : S.player < -30 ? -1 : 0;
    const eye = (ex, d) => {
      if (f === 'greedy') { B(ex, 70 + y, 7, 7, C.gold); text('₹', ex + 2, 71 + y, '#8a4b00'); return; }
      if (f === 'cry' || f === 'blush' || blink) { R(ex, 74 + y, 7, 1, C.ink); if (f === 'blush') { R(ex + 1, 73 + y, 5, 1, C.ink); } if (f === 'cry') for (let i = 0; i < 3; i++) R(ex + 2, 76 + ((t + i * 5) % 14) + y, 3, 3, '#7fd8ff'); return; }
      const big = f === 'shock' || f === 'hurt' || f === 'shout';
      R(ex, 71 + y - big, 7, 5 + big * 2, '#fff'); R(ex + 2 + look, 72 + y, big ? 2 : 3, big ? 2 : 3, C.ink);
      const by = f === 'angry' ? (d < 0 ? [67, 68, 69] : [69, 68, 67]) : f === 'hurt' || f === 'sweat' ? (d < 0 ? [69, 68, 67] : [67, 68, 69]) : big ? [66, 65, 66] : [68, 67, 68];
      by.forEach((v, i) => R(ex + i * 3 - 1, v + y, 3, 2, P.hair === '#d9d2dc' ? '#8d8494' : P.hair));
    };
    eye(x - 10, -1); eye(x + 3, 1);
    R(x - 1, 74 + y, 3, 5, P.skin2); if (P.aunty) R(x + 2, 77 + y, 1, 1, C.gold);
    if (P.monocle) { R(x + 2, 69 + y, 9, 1, C.gold); R(x + 2, 77 + y, 9, 1, C.gold); R(x + 1, 70 + y, 1, 7, C.gold); R(x + 11, 70 + y, 1, 7, C.gold); for (let i = 0; i < 6; i++) R(x + 11 + (i % 2), 78 + i * 2 + y, 1, 2, C.gold); }
    if (P.aunty && f !== 'greedy') { for (const g of [x - 11, x + 2]) { R(g, 69 + y, 9, 1, C.ink); R(g, 77 + y, 9, 1, C.ink); R(g, 69 + y, 1, 8, C.ink); R(g + 9, 69 + y, 1, 9, C.ink); } R(x - 2, 72 + y, 4, 1, C.ink); }
    if (f === 'blush') { R(x - 13, 77 + y, 5, 3, '#ff7f8e'); R(x + 8, 77 + y, 5, 3, '#ff7f8e'); }
    // mouth then moustache
    const o = Math.max(S.talk > 0.05 ? Math.min(5, 1 + Math.round(S.talk * 12)) : 0, f === 'shock' ? 3 : 0);
    if (o) { R(x - 4, 82 + y, 8, o, '#4d0f24'); R(x - 3, 82 + y, 6, 1, '#fff'); } else R(x - 3, 83 + y, 6, 1, f === 'hurt' || f === 'angry' ? '#4d0f24' : '#7a2e28');
    const m = P.stacheC ?? P.hair;
    if (P.stache) R(x - (P.stache > 1 ? 9 : 6), 79 + y, P.stache > 1 ? 18 : 12, P.stache > 1 ? 3 : 2, m);
    if (P.stache > 2) { R(x - 11, 78 + y, 3, 2, m); R(x + 8, 78 + y, 3, 2, m); R(x - 12, 76 + y, 2, 2, m); R(x + 10, 76 + y, 2, 2, m); }
    if (P.aunty && !o) R(x - 3, 82 + y, 6, 2, '#a02345');
    if (f === 'sweat') for (let i = 0; i < 3; i++) R(x + [-16, 17, 15][i], 60 + ((t + i * 6) % 16) + y, 2, 3, '#7fd8ff');
    if (f === 'angry') for (let i = 0; i < 2; i++) { const p = (t + i * 4) % 10; R(x + (i ? 19 + p / 2 : -23 - p / 2), 66 - p + y, 4, 3, '#fff9'); }
    // arms
    const arm = (sx, hx, hy) => { const n = 6; for (let i = 0; i <= n; i++) R(sx + (hx - sx) * i / n - 4, 94 + (hy - 94) * i / n + y - 1, 9, 9, C.ink); for (let i = 0; i <= n; i++) R(sx + (hx - sx) * i / n - 3, 94 + (hy - 94) * i / n + y, 7, 7, P.sleeve); B(hx - 3, hy + y, 7, 6, skin); if (P.aunty) R(hx - 3, hy + y, 7, 1, C.gold); };
    const w = Math.round(Math.sin(t / 2) * 4);
    if (f === 'shock') { arm(x - 21, x - 18, 78); arm(x + 21, x + 18, 78); }
    else if (f === 'hurt' || f === 'cry') { arm(x - 21, x - 24, 113); arm(x + 21, x + 6, 98); }
    else if (f === 'shout') { arm(x - 21, x - 28 + w, 74); arm(x + 21, x + 26, 113); }
    else if (f === 'angry') { arm(x - 21, x - 24, 113); arm(x + 21, x + 27, 82 + w); }
    else if (f === 'greedy') { arm(x - 21, x - 6 + w / 2, 103); arm(x + 21, x + 6 - w / 2, 103); }
    else { const talk = S.talk > 0.08 ? w : 0; arm(x - 21, x - 24, 113); arm(x + 21, x + 24, 111 - Math.abs(talk) * 2); }
  }
  function tag() {
    if (S.shown !== S.price) { const d = S.price - S.shown; S.shown += Math.abs(d) <= 10 ? d : Math.trunc(d / 5 / 10) * 10 || Math.sign(d) * 10; S.tagShake = 7; }
    const moving = S.tagShake > 0, sx = moving ? (t % 2 ? 1 : -1) : 0; if (moving) S.tagShake--;
    const s = '₹' + S.shown, k = 2, w = width(s, k) + 10, x = 57 - w / 2 + sx, y = 94;
    R(x + 5, 84, 1, 10, C.white); R(x + w - 6, 84, 1, 10, C.white); B(x, y, w, 19, moving ? C.gold : '#fff8e6'); R(x + 1, y + 16, w - 2, 2, C.pink); text(s, x + 5, y + 4, C.ink, k);
  }
  function player() {
    const d = S.target - S.player, moving = Math.abs(d) > 1; if (moving) { S.player += Math.sign(d) * Math.min(3.2, Math.abs(d)); S.facing = Math.sign(d); }
    const x = S.player, b = moving ? Math.floor(t / 2) % 2 : 0, y = 122 - b, st = moving ? Math.round(Math.sin(t / 1.5) * 5) : 0;
    R(x - 14, 176, 28, 3, '#0003');
    B(x - 8 + st, y + 41, 6, 14, '#33476e'); B(x + 2 - st, y + 41, 6, 14, '#33476e'); R(x - 9 + st, y + 54, 8, 3, '#e0303f'); R(x + 1 - st, y + 54, 8, 3, '#e0303f');
    B(x - 11, y + 18, 22, 24, '#f5b52e'); R(x - 11, y + 38, 22, 3, '#c9861a'); B(x - 15, y + 20, 4, 16, '#f5b52e'); B(x + 11, y + 20, 4, 16, '#f5b52e'); R(x - 15, y + 35, 4, 4, C.skin); R(x + 11, y + 35, 4, 4, C.skin);
    for (let i = 0; i < 10; i++) R(x - 9 + i * 2, y + 19 + i * 2, 3, 2, C.vest); B(x + 8, y + 36, 13, 14, C.vest); R(x + 8, y + 41, 13, 2, C.gold); R(x + 13, y + 45, 3, 3, C.gold);
    B(x - 9, y, 18, 18, C.hair); R(x - 7, y + 2, 8, 2, '#4b3150'); B(x - 12, y + 7, 2, 5, C.skin); B(x + 10, y + 7, 2, 5, C.skin); R(x - 4, y + 17, 8, 3, C.skin);
    if (moving && d) { const fx = S.facing > 0 ? x + 3 : x - 9; R(fx, y + 5, 6, 11, C.skin); R(fx + (S.facing > 0 ? 3 : 1), y + 8, 2, 3, C.ink); }
  }
  function cow() {
    if (!S.cow && Math.random() < 0.0009) S.cow = { x: -cx - 40 };
    if (!S.cow) return; const x = S.cow.x += 0.7, b = Math.floor(t / 4) % 2, y = 140; if (x > cx + 40) { S.cow = null; return; }
    R(x - 20, 171, 46, 2, '#0003'); [-15, -8, 9, 15].forEach((l, i) => R(x + l + ((i + b) % 2 ? 1 : -1), y + 18, 4, 14, '#e8d9c4'));
    B(x - 18, y, 38, 19, '#fff6e6'); R(x - 10, y + 2, 9, 8, '#8a5a3c'); R(x + 5, y + 7, 8, 7, '#8a5a3c'); B(x + 20, y - 5 + b, 13, 12, '#fff6e6'); R(x + 28, y + 2 + b, 5, 5, '#f2a6a0'); R(x + 27, y - 2 + b, 2, 2, C.ink); R(x + 20, y - 9 + b, 2, 4, '#c9a05a'); R(x + 29, y - 9 + b, 2, 4, '#c9a05a'); R(x + 18, y + 7, 3, 4, C.gold); R(x - 21, y + 2, 2, 13, '#e8d9c4');
  }

  function draw(now) {
    t++; S.shakeX = S.shake > 0 ? (S.shake-- % 2 ? 2 : -2) : 0; g.setTransform(1, 0, 0, 1, S.shakeX, 0);
    sky(); kite(); ground(); walkers(); sideStalls(); stallBack(); seller(now); counter(); tag(); stallFront(); cow(); if (!S.title && !S.shop) player();
  }
  if (still) { canvas.width = W; canvas.height = H; }
  else { resize(); addEventListener('resize', resize); new ResizeObserver(resize).observe(canvas); }
  let last = 0; const loop = (n) => { if (n - last > 66) { last = n; draw(performance.now()); } requestAnimationFrame(loop); }; if (!still) requestAnimationFrame(loop);
  return {
    s: S,
    // shop: the same person, standing in your shop instead of theirs
    stall(id, shop = false) { S.shop = shop; S.stall = shop ? 'shop' : id; P = LOOK[id]; L = LOOK[S.stall]; S.sx = shop ? 190 : 0; S.sTarget = 0; S.faceUntil = 0; S.shown = S.price; },
    react(face, ms = 3800) { S.face = face; S.faceUntil = performance.now() + ms; if (face === 'shock' || face === 'angry') S.shake = 6; },
    portrait(to) { t = 10; S.mood = 80; R(-20, 40, 40, 60, L.awning[0]); seller(0); to.width = 40; to.height = 44; to.getContext('2d').drawImage(canvas, cx - 20, 50, 40, 44, 0, 0, 40, 44); },
    // Stage position (in %) of a point in scene coordinates
    at: (x, y) => [((x + cx) / W) * 100, ((y + oy) / H) * 100],
  };
}

// A seller's portrait for the title and bill
export function portrait(canvas, id) {
  const s = createScene(document.createElement('canvas'), true); s.stall(id); s.portrait(canvas);
}

export function drawMummy(canvas, grade) {
  const g = canvas.getContext('2d'), R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  R(0, 0, 40, 40, '#f79a52'); R(6, 28, 28, 12, C.teal); R(8, 5, 24, 26, C.hair); R(5, 9, 8, 31, C.teal); R(5, 9, 2, 31, C.gold); R(12, 3, 17, 5, C.hair); R(27, 8, 7, 9, C.hair);
  R(12, 10, 17, 20, C.skin); R(17, 30, 8, 4, C.skin2); R(20, 12, 2, 2, '#e0303f');
  R(13, 17, 6, 5, '#fff'); R(22, 17, 6, 5, '#fff'); R(15, 18, 2, 3, C.ink); R(24, 18, 2, 3, C.ink); R(19, 18, 3, 1, C.ink); R(12, 16, 7, 1, C.ink); R(22, 16, 7, 1, C.ink);
  if (grade === 'great') { R(13, 14, 5, 1, C.hair); R(23, 14, 5, 1, C.hair); R(17, 26, 7, 1, '#7a1737'); R(16, 25, 1, 1, '#7a1737'); R(24, 25, 1, 1, '#7a1737'); }
  else { R(13, 13, 3, 1, C.hair); R(16, 14, 3, 1, C.hair); R(25, 13, 3, 1, C.hair); R(22, 14, 3, 1, C.hair); R(17, 25, 7, grade === 'good' ? 1 : 3, '#7a1737'); }
  R(11, 24, 1, 3, C.gold); R(29, 24, 1, 3, C.gold);
}
