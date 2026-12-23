// Chalé: dentro da casa da neve. O tempo de agora aparece pela janela e os 3 próximos dias na lousa. Precisa da 1.28.0.
const { cena, anim, clock, text, write, saida, DATE, FOCOS } = require('./cena.cjs');
const { NEVE, obj, cola, fatias, disco, GATO, PGATO, rabo } = require('./pecas.cjs');
const c = cena({ pal: { ...NEVE, p: '#5e3829', P: '#6d4330', v: '#3a211f', f: '#173a3d', F: '#24564c', t: '#20332f', T: '#2f4a42', O: '#f08a3c', u: '#ffb56a', d: '#c25a2a', D: '#a8452a', g: '#2e7d5b', G: '#54a86e' } });
const { P, R, H } = c, rnd = c.rng(5);
const X0 = 5, X1 = 46, Y0 = 34, Y1 = 60; // vidro
c.floor(69, 'B');
// parede de troncos em volta da janela (em cima da linha 29 ela é feita de retângulos)
const LINHAS = [29, 38, 47, 56, 65];
R(0, 29, 80, 40, 'p');
for (const y of LINHAS) { H(0, 79, y, 'v'); H(0, 79, y + 1, 'P'); }
for (const [x, y, w] of [[50, 32, 5], [70, 33, 6], [50, 50, 4], [1, 51, 2], [52, 63, 6], [66, 64, 8]]) H(x, x + w, y, 'b');
for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) c.cv[y][x] = null;
// pinheiros lá fora
for (let x = X0 - 1; x < X1 + 3; x += 3 + (rnd() * 2 | 0)) { const h = 5 + (rnd() * 4 | 0); for (let j = 0; j < h; j++) for (let i = -(j >> 1); i <= (j >> 1); i++) if (x + i >= X0 && x + i <= X1) P(x + i, 57 - h + j, 'f'); }
for (const [cx, h] of [[34, 15], [40, 11]]) for (let j = 0; j < h; j++) { const w = Math.round((j % 5) * .6 + j * .22); for (let i = -w; i <= w; i++) P(cx + i, 59 - h + j, i < 0 ? 'F' : 'f'); }
// moldura, travessas e peitoril
R(X0 - 2, Y0 - 2, X1 - X0 + 5, 2, 'e'); R(X0 - 2, Y0, 2, Y1 - Y0 + 1, 'e'); R(X1 + 1, Y0, 2, Y1 - Y0 + 1, 'B');
H(X0 - 3, X1 + 3, Y0 - 3, 'k'); for (let y = Y0 - 2; y <= Y1; y++) { P(X0 - 3, y, 'k'); P(X1 + 3, y, 'k'); P(X0 - 1, y, 'b'); } H(X0 - 1, X1 + 1, Y0 - 1, 'b');
for (let y = Y0; y <= Y1; y++) { P(25, y, 'e'); P(26, y, 'b'); } H(X0, X1, 45, 'e'); H(X0, X1, 46, 'b'); P(25, 46, 'e');
// cortinas
const cort = (x, s) => { for (let y = Y0 - 1; y < 57; y++) { const w = y < 46 ? 7 - Math.round((y - Y0) / 4) : 4 + Math.round((y - 46) / 5); for (let i = 0; i < w; i++) P(x + s * i, y, i === w - 1 ? 'k' : (i + (y > 46 ? 1 : 0)) % 3 === 2 ? 'R' : 'r'); } R(s > 0 ? x : x - 3, 46, 4, 2, 'y'); };
cort(X0 - 1, 1); cort(X1 + 1, -1);
H(1, 50, Y0 - 3, 'e'); H(1, 50, Y0 - 2, 'b'); P(0, Y0 - 3, 'y'); P(51, Y0 - 3, 'y'); P(0, Y0 - 2, 'y'); P(51, Y0 - 2, 'y');
R(0, Y1 + 1, 52, 2, 'e'); H(0, 51, Y1 + 1, 'y'); H(0, 51, Y1 + 3, 'k'); H(0, 51, Y1 + 2, 'e'); P(52, Y1 + 1, 'k'); P(52, Y1 + 2, 'k'); H(2, 53, Y1 + 4, 'v');
// lousa
obj(c, o => { o.R(52, 33, 27, 29, 'e'); o.H(52, 78, 61, 'B'); o.R(78, 33, 1, 29, 'B'); o.R(53, 34, 25, 27, 't'); });
H(53, 77, 34, 'k'); H(56, 60, 59, 'T'); H(70, 75, 36, 'T'); H(66, 69, 61, 'w'); H(71, 72, 61, 'y');
for (const x of [54, 55, 74]) P(x, 60, 'T');
// gato no peitoril e vaso
obj(c, o => cola(o.P, 10, 48, GATO.map(l => l.replace(/h/g, 'u').replace(/o/g, 'O'))));
obj(c, o => { for (const [x, y] of [[36, 53], [37, 52], [38, 51], [38, 53], [39, 50], [39, 52], [39, 54], [40, 51], [40, 53], [41, 52], [41, 54], [42, 53], [40, 49], [38, 55], [40, 55]]) { o.P(x, y, (x + y) % 3 ? 'g' : 'G'); o.P(x + 1, y, 'g'); } o.R(37, 56, 6, 1, 'o'); o.R(37, 57, 6, 1, 'r'); o.R(38, 58, 4, 3, 'r'); o.P(41, 58, 'R'); o.P(41, 59, 'R'); o.P(41, 60, 'R'); o.P(38, 58, 'o'); });
// mesa: tampo claro, veio e sombras dos objetos
H(0, 79, 68, 'k'); H(0, 79, 69, 'y'); H(0, 79, 70, 'e');
for (const [x, y, w] of [[2, 73, 12], [6, 78, 9], [62, 75, 12], [68, 78, 9]]) H(x, x + w, y, 'b');
H(55, 68, 72, 'b'); H(26, 36, 72, 'b'); H(70, 78, 72, 'b');
obj(c, o => { // livros
  o.R(53, 68, 14, 3, 'H'); o.H(53, 66, 68, 'h'); o.R(65, 69, 2, 1, 'w'); o.P(56, 69, 'y'); o.P(56, 70, 'y');
  o.R(55, 65, 11, 3, 'g'); o.H(55, 65, 65, 'G'); o.R(64, 66, 2, 1, 'w'); o.P(58, 66, 'y'); });
obj(c, o => { // caneca de chocolate
  o.R(26, 64, 8, 7, 'r'); o.R(26, 64, 2, 7, 'o'); o.R(32, 64, 2, 7, 'R'); o.H(26, 33, 64, 'w'); o.H(27, 32, 64, 'b'); o.P(34, 66, 'r'); o.P(35, 67, 'r'); o.P(35, 68, 'R'); o.P(34, 69, 'R'); o.P(29, 67, 'w'); o.P(30, 68, 'w'); o.P(31, 67, 'w'); o.P(30, 66, 'w'); });
obj(c, o => { // lampião
  o.R(71, 70, 7, 1, 'h'); o.R(72, 69, 5, 1, 's'); o.R(72, 63, 5, 6, 'o'); o.R(73, 64, 3, 5, 'y'); o.R(74, 65, 1, 3, 'w'); o.R(71, 62, 7, 1, 's'); o.R(72, 61, 5, 1, 'h'); o.P(74, 60, 's'); });
H(68, 79, 71, 'y'); H(70, 78, 72, 'e');
const tiles = fatias(c, [[29, 61], [61, 80]]);

// ---------- lá fora ----------
const gx = X0 * 3, gw = (X1 - X0 + 1) * 3, faixa = (y, h, color, when) => ({ type: 'rect', x: gx, y: y * 3, w: gw, h: h * 3, color, ...(when ? { when } : {}) });
const ceu = [faixa(34, 27, '#5fa8e0'), faixa(46, 11, '#a9d6f2'), faixa(57, 4, '#5f9f63')];
for (const [w, a, b] of [['clouds', '#7f9fbd', '#b3c6d6'], ['fog', '#8f9caa', '#b9c2c9'], ['rain', '#4c607c', '#7386a0'], ['snow', '#7487a6', '#a9b8d0'], ['storm', '#2f3a55', '#4d5a78']]) ceu.push(...(w === 'rain' || w === 'storm' ? [faixa(34, 12, a, w), faixa(46, 11, b, w)] : [faixa(34, 23, b, w)]));
anim(c, 'sol', 13, 13, 2, 1, { a: '#fff3b8', b: '#ffd36b', c: '#f5a23c' }, (Pp, f) => { for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const d = Math.hypot(x - 6, y - 6); if (d <= 4.6) Pp(x, y, d > 3.7 && x + y > 13 ? 'c' : Math.hypot(x - 5, y - 5) < 2.4 ? 'a' : 'b'); } (f ? [[6, 0], [0, 6], [12, 6], [6, 12]] : [[2, 2], [10, 2], [2, 10], [10, 10]]).forEach(([x, y]) => Pp(x, y, 'b')); (f ? [[2, 2], [10, 2], [2, 10], [10, 10]] : [[6, 0], [0, 6], [12, 6], [6, 12]]).forEach(([x, y]) => Pp(x, y, 'c')); });
anim(c, 'nuvem', 19, 8, 1, 1, { a: '#eef3ff', b: '#c4d2ee', c: '#8da0cf' }, Pp => { for (let y = 0; y < 8; y++) for (let x = 0; x < 19; x++) { let q = null; for (const [a, b, e] of [[4, 5, 2.9], [9, 3.6, 3.7], [14, 5, 2.9]]) if (Math.hypot(x - a, y - b) <= e) { const v = (x - a) * .5 + (y - b); const k = v < -.6 ? 'a' : v < 1.4 ? 'b' : 'c'; if (!q || k < q) q = k; } if (y === 7 && x > 2 && x < 17) q = 'c'; Pp(x, y, q); } });
anim(c, 'chuva', 11, 12, 4, 5, { a: '#e4f2ff', b: '#9cc4f0' }, (Pp, f) => { for (const [x, y] of [[1, 0], [5, 5], [9, 2], [3, 8], [8, 9], [6, 0], [0, 6]]) { Pp(x, (y + f * 3) % 12, 'b'); Pp(x, (y + f * 3 + 1) % 12, 'a'); } });
anim(c, 'neve', 11, 12, 4, 2, { a: '#ffffff', b: '#c4d2ee' }, (Pp, f) => { [[1, 0], [6, 4], [9, 9], [3, 7], [8, 1]].forEach(([x, y], i) => Pp(x + ((f + i) % 4 === 1 ? 1 : 0), (y + f * 3) % 12, i % 2 ? 'b' : 'a')); });
anim(c, 'vapor', 6, 9, 6, 3, { a: '#d8c4b4', b: '#a08674' }, (Pp, f) => { for (let k = 0; k < 3; k++) { const i = (f + k * 2) % 6, y = 8 - i * 1.4, x = 2.5 + Math.sin(i * 1.1 + k) * 1.4; Pp(x, y, i > 3 ? 'b' : 'a'); Pp(x, y - 1, i > 2 ? 'b' : 'a'); if (i === 2) Pp(x + 1, y, 'b'); } });
anim(c, 'rabo', 7, 7, 4, 2, PGATO, rabo);
const sp = (sprite, x, y, when) => ({ type: 'sprite', sprite, size: 3, x: x * 3, y: y * 3, ...(when ? { when } : {}) });
const px = (x, y, w, h, color, when) => ({ type: 'rect', x: x * 3, y: y * 3, w: w * 3, h: h * 3, color, when });
const L = [{ type: 'rect', x: 0, y: 207, w: 240, h: 33, color: c.PAL.B },
  ...ceu, sp('sol', 27, 33, 'clear'),
  faixa(34, 13, '#101a3c', 'night'), faixa(47, 10, '#22346a', 'night'), ...disco(33, 40, 3.4, '#fff3d1', 'night').slice(0, 3), faixa(57, 4, '#1c3b44', 'night'), faixa(57, 4, '#c4d2ee', 'snow'),
  sp('nuvem', 26, 35, '!'), sp('nuvem', 27, 35, 'rain'), sp('nuvem', 25, 36, 'snow'), px(20, 35, 2, 5, '#ffe06a', 'storm'), px(18, 39, 2, 5, '#ffe06a', 'storm'),
  sp('chuva', 13, 36, 'rain'), sp('chuva', 28, 43, 'rain'), sp('neve', 14, 38, 'snow'), sp('neve', 29, 45, 'snow'), ...[[43, 2], [51, 3]].map(([y, h]) => faixa(y, h, '#d3dade', 'fog')),
  ...tiles, sp('vapor', 27, 54), sp('rabo', 19, 55),
  ...clock({ x: 120, y: 14, color: '#f6e9d2', shadow: '#1c0f10' }), text(120, 74, '#d9b58c', DATE),
  text(120, 222, '#e2b98a', FOCOS), ...[1, 2, 3].flatMap(i => { const y = 108 + (i - 1) * 24; return [text(162, y, '#e6efe6', `{F${i}_WD}`, 'left'), text(233, y, '#ffd36b', `{F${i}_TMAX}`, 'right')]; })];
for (const l of L) if (l.when === '!') l.when = 'clouds';
write(c, { id: 'chale', name: 'Chalé', name_en: 'Cabin', name_es: 'Cabaña', author: 'davicorrea0', desc: 'Dentro da casa da neve: o tempo de agora pela janela e os próximos 3 dias na lousa', desc_en: 'Inside the snow cabin: the weather right now through the window and the next 3 days on the chalkboard', desc_es: 'Dentro de la casa de la nieve: el tiempo de ahora por la ventana y los próximos 3 días en la pizarra', bg: '#4a2b24' }, L, saida('chale'));
