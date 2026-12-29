// Observatório: a Lua de hoje (8 fases) nasce atrás das montanhas; lago, telescópio e gato. Precisa da 1.28.0 (time.moon).
const { cena, backLayers, anim, clock, text, write, saida, DATE } = require('./cena.cjs');
const { NEVE, obj, cola, fatias, disco, GATO, PGATO, rabo } = require('./pecas.cjs');
const c = cena({ pal: { ...NEVE, m: '#263767', M: '#5a72b4', q: '#1d2b55', f: '#13203f', a: '#1f3264', A: '#3a5596', g: '#142c33', G: '#1f463f', l: '#33684f', L: '#6da67a', d: '#c25a2a', D: '#a8452a', u: '#ffb56a', O: '#f08a3c' } });
const { P, R, H } = c, rnd = c.rng(9);
c.gradient('#0b112e', '#2c4180', [0, 10, 19, 27, 34, 41, 47], 1.2);
const LX = 54, LY = 44, r = 12.6;
// montanhas: a face voltada para a Lua recebe um filete claro
const pico = [[-6, 60], [6, 53], [14, 58], [27, 49], [36, 56], [44, 52], [51, 57], [62, 53], [70, 57], [80, 50], [90, 58]];
for (let x = 0; x < 80; x++) { let i = 0; while (pico[i + 1][0] <= x) i++; const [xa, ya] = pico[i], [xb, yb] = pico[i + 1], t = Math.round(ya + (yb - ya) * (x - xa) / (xb - xa)), luz = (x < LX) === (yb > ya);
  for (let y = t; y < 64; y++) P(x, y, y === t ? (luz ? 'M' : 'm') : luz && y - t < 5 - ((x * 3) % 4) ? 'm' : 'q'); }
for (let x = -1; x < 82; x += 2 + (rnd() * 2 | 0)) { const h = 3 + (rnd() * 4 | 0); for (let j = 0; j < h; j++) H(x - (j >> 1), x + (j >> 1), 62 - h + j, 'f'); }
R(0, 62, 80, 1, 'f');
// lago
R(0, 63, 80, 9, 'a');
for (const [x, y, w] of [[32, 64, 6], [70, 64, 7], [37, 66, 5], [66, 67, 8], [40, 69, 7], [71, 70, 6]]) H(x, x + w, y, 'A');
// margem e morro
c.floor(73, 'g');
for (let x = 0; x < 80; x++) { const t = Math.round(x < 40 ? 67 + Math.pow(x / 40, 3) * 6 : x > 56 ? 73 - Math.min(3, (x - 56) / 4) : 73); for (let y = t; y <= 73; y++) P(x, y, y === t ? (x % 7 < 3 ? 'L' : 'l') : y === t + 1 ? 'G' : 'g'); }
for (let i = 0; i < 20; i++) { const x = rnd() * 78 | 0, y = 75 + (rnd() * 5 | 0); if (x > 22 && x < 58) continue; P(x, y, 'G'); P(x + 1, y - 1, 'l'); P(x + 2, y, 'G'); }
const pinho = (cx, base, h) => { obj(c, o => { for (let t = 0; t < 4; t++) { const th = Math.ceil(h / 4) + 2, top = base - h + t * (th - 3), mw = 2 + t * 1.5; for (let j = 0; j < th; j++) { const w = Math.round(j / (th - 1) * mw); for (let i = -w; i <= w; i++) o.P(cx + i, top + j, (i > 0) === (cx < LX) ? (j === th - 1 ? 'L' : 'l') : 'G'); } } }); R(cx - 1, base + 1, 2, 2, 'k'); H(cx - 4, cx + 2, base + 3, 'k'); };
pinho(2, 66, 21); pinho(75, 69, 25);
// observatório: parede cilíndrica, cúpula com fenda acesa, telescópio apontado para a Lua
const X = 9, W = 19, base = 69;
H(X - 5, X + W - 1, base + 1, 'k'); H(X - 3, X + W - 4, base + 2, 'k');
obj(c, o => { // cúpula
  const cx = X + 9, cy = 55, rr = 10.4;
  for (let y = -11; y <= 0; y++) for (let x = -11; x <= 11; x++) { const d = Math.hypot(x, y); if (d > rr) continue; const v = (x * .8 - y * .7) / rr; let q = v > .62 ? 'w' : v > .12 ? 'n' : v > -.3 ? 's' : 'h'; const fx = Math.sqrt(1 - (y / rr) ** 2) * 2.5; if (Math.abs(x - 2.5 * (1 + y / 22)) <= fx - .6 && y < -1) q = x < 2 ? 'o' : 'y'; else if (Math.abs(x + 5 * Math.sqrt(1 - (y / rr) ** 2)) < .5) q = 'h'; else if (Math.abs(x - 7.6 * Math.sqrt(1 - (y / rr) ** 2)) < .5) q = 's'; o.P(cx + x, cy + y, q); }
});
obj(c, o => { // telescópio saindo da fenda, apontado para a Lua
  for (let i = 0; i < 9; i++) for (let w = 0; w < 4; w++) { const x = 18 + i + (w >> 1), y = 47 - i + w - (w >> 1); o.P(x, y, i === 5 ? 'R' : w < 1 ? 'w' : w < 2 ? 'n' : w < 3 ? 's' : 'h'); if (i < 8) o.P(x + 1, y, i === 5 ? 'R' : w < 2 ? 'n' : 's'); }
  for (const [x, y] of [[26, 38], [27, 38], [27, 39], [28, 39], [28, 40]]) o.P(x, y, 'y');
});
obj(c, o => { // parede
  for (let i = 0; i < W; i++) { const q = i < 4 ? 'h' : i < 9 ? 's' : i < 15 ? 'n' : 'w'; for (let y = 57; y <= base; y++) o.P(X + i, y, q); o.P(X + i, 57, i < 6 ? 'R' : 'r'); o.P(X + i, 58, 'R'); o.P(X + i, base, i < 9 ? 'H' : 's'); }
  for (const [i, y] of [[2, 61], [6, 65], [16, 61], [13, 67], [1, 66]]) { o.P(X + i, y, i < 5 ? 'H' : i < 9 ? 'h' : 's'); o.P(X + i + 1, y, i < 5 ? 'H' : i < 9 ? 'h' : 's'); }
  o.R(X + 6, 61, 5, 9, 'k'); o.R(X + 7, 62, 3, 8, 'B'); o.R(X + 7, 62, 1, 8, 'b'); o.P(X + 9, 66, 'y'); // porta
  o.R(X + 13, 60, 4, 5, 'k'); o.R(X + 13, 61, 4, 3, 'k'); o.R(X + 14, 61, 2, 3, 'y'); o.P(X + 14, 63, 'o'); o.P(X + 15, 63, 'o');
});
// luz quente na grama e caminho de pedras
H(X + 6, X + 11, base + 1, 'B'); H(X + 13, X + 16, base + 1, 'l');
for (const [x, y, w] of [[16, 72, 3], [14, 74, 4], [10, 76, 5]]) { H(x, x + w, y, 's'); H(x, x + w, y + 1, 'H'); }
// pedra e gato na beira do lago; juncos
H(56, 71, 73, 'k');
obj(c, o => { for (let j = 0; j < 5; j++) o.H(58 - j / 2, 68 + j / 2, 68 + j, j < 1 ? 'n' : j < 3 ? 's' : 'h'); o.H(57, 61, 71, 'H'); o.P(62, 70, 'h'); o.H(64, 66, 69, 'n'); });
obj(c, o => cola(o.P, 58, 55, GATO.map(l => l.replace(/h/g, 'u').replace(/o/g, 'O'))));
for (const [x, h] of [[30, 6], [32, 9], [34, 7], [36, 4]]) { for (let j = 0; j < h; j++) P(x + (j > h - 3 ? 1 : 0), 72 - j, j > h - 3 ? 'e' : 'l'); P(x - 1, 72, 'G'); P(x + 1, 72, 'l'); }
const tiles = fatias(c, [[16, 48], [48, 80]]);

// ---------- Lua ----------
const PL = { 1: '#fff8e0', 2: '#f0e2ba', 3: '#d9c592', 4: '#b7a276' };
const mar = [[-4, -6, 4.2, 3.1], [-7, 1, 2.8, 4.2], [3, -5, 3, 2.6], [6, -1, 2.7, 2.6], [-2, 6, 3.6, 2.2], [8.5, 4, 1.6, 2]], cra = [[2, 9], [-7, 8], [4, 4], [10, -5], [-10, -4], [0, 0]];
const N = 25, C = 12;
const cor = (x, y) => { const d = Math.hypot(x, y); if (d > r) return null; let q = d > 11.4 ? 2 : 1; for (const [a, b, e, h] of mar) { const m = Math.hypot((x - a) / e, (y - b) / h); if (m < .8) q = 3; else if (m < 1.05) q = Math.max(q, 2); } for (const [a, b] of cra) { if (x === Math.round(a) && y === b) q = 4; if (x === Math.round(a) + 1 && y === b) q = 3; if (x === Math.round(a) && y === b + 1) q = 1; } if (x + y > 14 && q < 3) q++; return String(q); };
const mk = (n, f) => { const px = []; for (let y = -C; y <= C; y++) { let s = ''; for (let x = -C; x <= C; x++) s += (cor(x, y) && f(x, y)) || '.'; px.push(s); } let a = 99, b = -1; px.forEach(l => [...l].forEach((q, i) => { if (q !== '.') { a = Math.min(a, i); b = Math.max(b, i); } })); const pal = {}; const cut = px.map(l => l.slice(a, b + 1)); cut.join('').replace(/\./g, '').split('').forEach(q => pal[q] = q === 'x' ? '#1f2d5a' : PL[q]); c.sprites[n] = { pal, px: cut }; return { type: 'sprite', sprite: n, size: 3, x: (LX - C + a) * 3, y: (LY - C) * 3 }; };
const el = (x, y) => Math.abs(x) <= Math.sqrt(Math.max(0, r * r - y * y)) * .62;
const D = mk('dir', (x, y) => x >= 0 && cor(x, y)), E = mk('esq', (x, y) => x <= 0 && cor(x, y)), M = mk('meio', (x, y) => el(x, y) && cor(x, y)), S = mk('sombra', (x, y) => el(x, y) && 'x');
const q = (s, n) => ({ ...s, when: 'time.moon=' + n });
const lua = [q(D, 1), q(S, 1), q(D, 2), q(D, 3), q(M, 3), q(D, 4), q(E, 4), q(E, 5), q(M, 5), q(E, 6), q(E, 7), q(S, 7)];
// reflexo no lago: faixas que alongam e encurtam
anim(c, 'reflexo', 15, 8, 4, 2, { a: '#f0e2ba', b: '#8d9cc4', c: '#56709f' }, (Pp, f) => { [4, 5, 3, 5, 3, 4, 2, 3].forEach((w, y) => { const v = Math.round(w + Math.sin(f * Math.PI / 2 + y * 1.9) * 1.3), d = [0, 1, -1, 0, 1, 0, -1, 0][y]; for (let i = -v; i <= v; i++) Pp(7 + d + i, y, Math.abs(i) > v - 1 ? 'c' : Math.abs(i) > 1 || y > 5 ? 'b' : 'a'); }); });
anim(c, 'rabo', 7, 7, 4, 2, PGATO, rabo);
anim(c, 'estrela', 3, 3, 4, 1, { a: '#fff6d8', b: '#7f93cc' }, (Pp, f) => { Pp(1, 1, f === 3 ? 'b' : 'a'); if (f === 1) { Pp(0, 1, 'b'); Pp(2, 1, 'b'); Pp(1, 0, 'b'); Pp(1, 2, 'b'); } });
const est = [[36, 33], [6, 34], [75, 33]].map(([x, y]) => ({ type: 'sprite', sprite: 'estrela', size: 3, x: x * 3, y: y * 3 }));
const L = [...backLayers(c).filter(l => l.y < 219), ...disco(LX, LY, 14.8, '#263a74').filter((_, i) => i % 2 === 0), ...disco(LX, LY, r, '#1f2d5a').filter((_, i) => i % 2 === 0 || i < 2), ...lua, ...est,
  { type: 'rect', x: 0, y: 219, w: 240, h: 21, color: c.PAL.g }, ...tiles,
  { type: 'sprite', sprite: 'reflexo', size: 3, x: 47 * 3 - 21, y: 64 * 3, when: '' }, { type: 'sprite', sprite: 'rabo', size: 3, x: 67 * 3, y: 62 * 3 },
  ...clock({ x: 120, y: 14, color: '#f6f1e4', shadow: '#060a1a' }), text(120, 76, '#b8c5ea', DATE), text(120, 222, '#8fb79a', { pt: 'lua {time.illum}%', en: 'moon {time.illum}%', es: 'luna {time.illum}%' })];
for (const l of L) if (l.when === '') delete l.when;
write(c, { id: 'noite-de-lua', name: 'Observatório', name_en: 'Observatory', name_es: 'Observatorio', author: 'davicorrea0', desc: 'A Lua como ela está hoje, nascendo atrás das montanhas, com o lago, o telescópio e o gato', desc_en: "Tonight's Moon rising behind the mountains, with the lake, the telescope and the cat", desc_es: 'La Luna como está hoy, detrás de las montañas, con el lago, el telescopio y el gato', bg: c.bands[0][1] }, L, saida('noite-de-lua'));
