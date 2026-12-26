// Les autres espèces de familiers, dessinées exactement comme Lilou et Lola (le cavalier de familiers.js) : de profil vers la droite,
// avec les pièces ombrées et cernées de noir de la Toile des personnages, même grain, même échelle, mêmes poses.
// o : q queue, t tête [x, y], p quatre pattes, s assis, c couché, g gueule, l langue, o oreille, d dos, clos yeux fermés
import { Toile, rampe, hex } from './sprites.js?v=411';
const X = x => 50 + x, Y = y => 90 - y, NOIR = [24, 18, 20], BLANC = [255, 252, 244], ROSE = [232, 120, 136], GUEULE = [196, 74, 84];
const fin = T => { const k = document.createElement('canvas'); k.width = T.W; k.height = T.H; k.getContext('2d').putImageData(new ImageData(T.d, T.W, T.H), 0, 0); const r = document.createElement('canvas'); r.width = 56; r.height = 44; r.getContext('2d').drawImage(k, -(50 - 27), -(90 - 40)); return r; };
const raccord = (T, formes, pal) => T.piece(formes, pal, { contour: false });
const pts = (T, l, c) => T.pts(l.map(([a, b]) => [X(a), Y(b)]), c), poly = l => ['p', l.map(([a, b]) => [X(a), Y(b)])];
// l'œil du cavalier : quatre pixels sombres, un reflet ; fermé, un trait
const oeil = (T, x, y, clos, iris) => { if (clos) return pts(T, [[x, y + 1], [x + 1, y], [x + 2, y + 1]], NOIR); pts(T, [[x, y], [x + 1, y], [x + 2, y], [x, y + 1], [x + 1, y + 1], [x + 2, y + 1], [x + 1, y + 2], [x, y + 2]], [30, 18, 14]); if (iris) pts(T, [[x + 2, y], [x + 2, y + 1]], iris); pts(T, [[x + 1, y + 2]], BLANC); };

// ---------- le chat : souple, oreilles pointues, longue queue ; tigré si la robe a des rayures ----------
function dessineChat(T, R, o, dx = 0) {
  const x = v => v + dx, N = rampe(R.dos), B = rampe(R.ventre || R.dos), oreille = hex(R.oreille || '#e8a0a8'), iris = R.oeil ? hex(R.oeil) : null, { q = 0, t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, o: or = 0, d = 0, clos = 0 } = o;
  const raies = R.rayures ? (a, b) => (a + Math.floor(b / 3)) % 4 === 0 ? 1 : 0 : undefined, hx = x(10) + t[0], hy = (c ? 9 : 19) + t[1] + d;
  const patte = (a0, a, h, sombre) => { const pied = a0 + Math.sin(a) * h * .8; T.piece([['k', X(x(a0)), Y(h), 1.8, X(x(pied)), Y(1.6), 1.5], ['e', X(x(pied) + .8), Y(1.1), 2.2, 1.3]], N, { sombre: sombre ? 1 : 0 }); if (R.ventre) T.piece([['e', X(x(pied) + .9), Y(1), 2, 1.1]], B, { contour: false, sombre: sombre ? 1 : 0 }); };
  // la queue, longue, relevée en crosse
  { const b = s || c ? [x(-8), 2.5] : [x(-9), 12.5 + d], a = (c ? 85 : s ? 70 : 20) - q * 22, r = a * Math.PI / 180, m = [b[0] - Math.sin(r) * 6, b[1] + Math.cos(r) * 6], u = [m[0] - (c || s ? 5 : 1.5), m[1] + (c || s ? -.5 : 5.5)];
    T.piece([['k', X(b[0]), Y(b[1]), 1.6, X(m[0]), Y(m[1]), 1.5], ['k', X(m[0]), Y(m[1]), 1.5, X(u[0]), Y(u[1]), 1.3]], N, { plis: raies }); }
  if (c) { T.piece([['e', X(x(-1)), Y(4.5), 11, 4.6]], N, { metal: 1, plis: raies }); T.piece([['k', X(x(5)), Y(1.8), 1.7, X(x(12)), Y(1.4), 1.5]], N, {}); if (R.ventre) T.piece([['e', X(x(12)), Y(1.2), 2, 1.1]], B, { contour: false }); }
  else if (s) { patte(4, .05, 9, 1); T.piece([['k', X(x(-5)), Y(6), 5.2, X(x(4)), Y(12 + d), 4.4]], N, { metal: 1, plis: raies }); T.piece([['e', X(x(-5)), Y(4), 4.8, 4]], N, { plis: raies }); if (R.ventre) T.piece([['e', X(x(6)), Y(10 + d), 2.2, 3.4]], B, { contour: false }); patte(6.5, .02, 8, 0); raccord(T, [['k', X(x(6.5)), Y(9.6), 2.1, X(x(6.6)), Y(6.8), 1.8]], N); }
  else {
    patte(-7, p[2], 8, 1); patte(5, p[0], 8, 1);
    T.piece([['k', X(x(-6)), Y(11 + d), 4.8, X(x(5)), Y(12 + d), 4.9]], N, { metal: 1, plis: raies }); if (R.ventre) T.piece([['e', X(x(4)), Y(9 + d), 3.6, 2.4]], B, { contour: false });
    patte(-5, p[3], 8, 0); patte(7, p[1], 8, 0);
    for (const [a0, a] of [[-5, p[3]], [7, p[1]]]) raccord(T, [['k', X(x(a0)), Y(9.8 + d), 2.2, X(x(a0 + Math.sin(a) * 1.4)), Y(6.6), 1.8]], N);
  }
  // la tête : ronde, museau court, oreilles pointues
  T.piece([poly([[hx - 4.6, hy + 2.4], [hx - 3.8 - or, hy + 8.6], [hx - .6, hy + 4.6]])], N, { sombre: 1 });
  if (g) T.piece([['e', X(hx + 5), Y(hy - 3.6), 2.4, 1.5]], N, {});
  T.piece([['c', X(hx), Y(hy), 5.4], ['e', X(hx + 4), Y(hy - 1.6 + g * .5), 3, 2.4]], N, { metal: 1, plis: raies });
  if (R.ventre) T.piece([['e', X(hx + 4.6), Y(hy - 2.4 + g * .5), 2.4, 1.6], ['e', X(hx + 2.5), Y(hy - 3.6), 2.2, 1.3]], B, { contour: false });
  raccord(T, [['k', X(hx - 3.2), Y(hy - 3), 2.4, X(c ? x(5) : s ? x(3) : x(3.5)), Y(c ? 6 : 11 + d), 2.8]], N);
  T.piece([poly([[hx - 1.4, hy + 4.6], [hx + 1.6 - or * .5, hy + 9.6], [hx + 3.8, hy + 3.8]])], N, {}); pts(T, [[hx + 1.2, hy + 6.2], [hx + 1.4, hy + 7.2], [hx + 2, hy + 5.6]], oreille);
  pts(T, [[hx + 7, hy - 1 + g * .5]], hex(R.nez || '#d07080')); if (g) pts(T, [[hx + 4, hy - 4], [hx + 5, hy - 4], [hx + 6, hy - 4]], GUEULE); if (l) pts(T, [[hx + 5, hy - 5], [hx + 6, hy - 5]], ROSE);
  oeil(T, hx + 1, hy, clos, iris);
  if (!c) pts(T, [[hx + 8, hy - 2], [hx + 9, hy - 2], [hx + 8, hy - 3.2], [hx + 9, hy - 3.8]], [236, 232, 224]);
}
export const chat = (R, o = {}) => { const T = new Toile(1); dessineChat(T, R, o); return fin(T); };
// deux chattes : la seconde un peu derrière et décalée dans ses gestes
export const chats = (R, o = {}) => { const T = new Toile(1); dessineChat(T, R.b, { ...o, t: [o.t?.[0] || 0, -(o.t?.[1] || 0) * .5], q: -(o.q || 0), p: (o.p || [0, 0, 0, 0]).map(v => -v), clos: o.clos && !o.s }, -11); dessineChat(T, R.a, o, 6); return fin(T); };

// ---------- le chihuahua : petit corps, pattes fines, tête en pomme, oreilles immenses, gros yeux ----------
export function chihuahua(R, o = {}) {
  const T = new Toile(1), N = rampe(R.dos), B = rampe(R.ventre || R.dos), oreille = hex(R.oreille || '#e8a0a0'), { q = 0, t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, o: or = 0, d = 0, clos = 0 } = o, hx = 8 + t[0], hy = (c ? 9 : 17.5) + t[1] + d;
  const patte = (a0, a, h, sombre) => { const pied = a0 + Math.sin(a) * h * .8; T.piece([['k', X(a0), Y(h), 1.3, X(pied), Y(1.4), 1.1], ['e', X(pied + .6), Y(1), 1.6, 1]], N, { sombre: sombre ? 1 : 0 }); };
  { const b = s || c ? [-6, 2.5] : [-6.5, 11 + d], a = (c ? 80 : s ? 60 : 15) - q * 25, r = a * Math.PI / 180, m = [b[0] - Math.sin(r) * 4.5, b[1] + Math.cos(r) * 4.5], u = [m[0] + 1.5, m[1] + 2.5];
    T.piece([['k', X(b[0]), Y(b[1]), 1, X(m[0]), Y(m[1]), .9], ['k', X(m[0]), Y(m[1]), .9, X(u[0]), Y(u[1]), .7]], N, {}); }
  if (c) T.piece([['e', X(0), Y(3.8), 8, 3.6]], N, { metal: 1 });
  else if (s) { patte(3.5, .04, 8, 1); T.piece([['k', X(-3.5), Y(5), 3.8, X(3), Y(10 + d), 3.4]], N, { metal: 1 }); T.piece([['e', X(-3.5), Y(3.4), 3.6, 3]], N, {}); T.piece([['e', X(4.6), Y(8.5 + d), 1.6, 2.6]], B, { contour: false }); patte(5.5, .02, 7, 0); }
  else { patte(-5, p[2], 7.5, 1); patte(4, p[0], 7.5, 1); T.piece([['k', X(-4.5), Y(10 + d), 3.6, X(4), Y(10.6 + d), 3.6]], N, { metal: 1 }); T.piece([['e', X(3), Y(8.2 + d), 2.6, 1.6]], B, { contour: false }); patte(-3.5, p[3], 7.5, 0); patte(5.5, p[1], 7.5, 0); for (const [a0, a] of [[-3.5, p[3]], [5.5, p[1]]]) raccord(T, [['k', X(a0), Y(9 + d), 1.6, X(a0 + Math.sin(a)), Y(6.4), 1.3]], N); }
  // oreilles en ailes de chauve-souris, tête ronde, museau court et clair
  T.piece([poly([[hx - 3.8, hy + 2.2], [hx - 7 - or, hy + 10.5], [hx - .4, hy + 4.4]])], N, { sombre: 1 });
  if (g) T.piece([['e', X(hx + 4.6), Y(hy - 3.2), 2, 1.3]], N, {});
  T.piece([['c', X(hx), Y(hy), 4.9], ['e', X(hx + 3.8), Y(hy - 1.6 + g * .5), 2.4, 1.9]], N, { metal: 1 });
  T.piece([['e', X(hx + 4.2), Y(hy - 2 + g * .5), 2, 1.4]], rampe(R.museau || R.ventre || R.dos), { contour: false });
  raccord(T, [['k', X(hx - 2.8), Y(hy - 2.8), 2.2, X(c ? 4 : s ? 2.5 : 3), Y(c ? 5 : 10 + d), 2.6]], N);
  T.piece([poly([[hx - 1.2, hy + 4.2], [hx + 1 - or * .5, hy + 12.4], [hx + 3.8, hy + 3.4]])], N, {}); pts(T, [[hx + 1, hy + 6], [hx + 1.2, hy + 7], [hx + 1.4, hy + 8], [hx + 1.8, hy + 5.4], [hx + 1, hy + 9]], oreille);
  pts(T, [[hx + 6, hy - 1.2 + g * .5], [hx + 6, hy - 2 + g * .5]], NOIR); if (g) pts(T, [[hx + 3.5, hy - 3.6], [hx + 4.5, hy - 3.6], [hx + 5.5, hy - 3.6]], GUEULE); if (l) pts(T, [[hx + 4.5, hy - 4.6], [hx + 5.5, hy - 4.6]], ROSE);
  // de gros yeux ronds et brillants
  if (clos) pts(T, [[hx, hy + 1], [hx + 1, hy], [hx + 2, hy + 1]], NOIR); else { pts(T, [[hx, hy], [hx + 1, hy], [hx + 2, hy], [hx, hy + 1], [hx + 1, hy + 1], [hx + 2, hy + 1], [hx, hy + 2], [hx + 1, hy + 2], [hx + 2, hy + 2], [hx + 1, hy - 1]], [30, 18, 14]); pts(T, [[hx + 1, hy + 2], [hx + 2, hy + 2]], BLANC); }
  return fin(T);
}

// ---------- la vache naine : corps trapu à taches, pattes courtes à sabots, museau rose, cornes, oreilles en ailes, lunettes de soleil ----------
export function vache(R, o = {}) {
  const T = new Toile(1), N = rampe(R.dos), K = rampe(R.taches || '#4a2a16'), M = rampe(R.museau || '#f0b0a8'), SABOT = rampe('#3a2618'), CORNE = rampe('#efe2c0'), oreille = hex(R.oreille || '#f0a8a8'), { q = 0, t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, o: or = 0, d = 0 } = o, hx = 12 + t[0], hy = (c ? 10 : 17.5) + t[1] + d;
  const patte = (a0, a, sombre) => { const pied = a0 + Math.sin(a) * 4; T.piece([['k', X(a0), Y(7), 2.2, X(pied), Y(2), 2]], N, { sombre: sombre ? 1 : 0 }); T.piece([['e', X(pied + .3), Y(1.1), 2.4, 1.2]], SABOT, { sombre: sombre ? 1 : 0 }); };
  const taches = yb => { T.piece([['e', X(-5), Y(yb + 2), 3.2, 2.4]], K, { contour: false }); T.piece([['e', X(2.5), Y(yb + 3.2), 2.4, 1.8]], K, { contour: false }); T.piece([['e', X(-9), Y(yb - 1), 1.6, 2]], K, { contour: false }); T.piece([['e', X(4), Y(yb - 1.6), 2, 1.6]], K, { contour: false }); };
  // la queue fine qui pend, la touffe au bout
  { const b = s || c ? [-10, 3] : [-12.5, 13 + d], u = s || c ? [-16, 2] : [-14 - q * 1.5, 6.5 + d]; T.piece([['k', X(b[0]), Y(b[1]), .9, X(u[0]), Y(u[1]), .8]], N, {}); T.piece([['e', X(u[0]), Y(u[1] - .8), 1.4, 1.8]], K, {}); }
  if (c) { T.piece([['e', X(-1), Y(5), 12.5, 5]], N, { metal: 1 }); taches(4); T.piece([['e', X(9), Y(1.2), 2.4, 1.2]], SABOT, {}); }
  else if (s) { T.piece([['k', X(-6), Y(6.5), 6.2, X(4), Y(11 + d), 5.4]], N, { metal: 1 }); taches(7); patte(6, 0, 0); }
  else {
    patte(-9, p[2], 1); patte(5, p[0], 1);
    T.piece([['k', X(-8), Y(11.5 + d), 6, X(5), Y(12 + d), 6]], N, { metal: 1 }); taches(10 + d); T.piece([['e', X(-2), Y(5.8 + d), 1.8, 1.1]], rampe('#f2a8b8'), {});
    patte(-7, p[3], 0); patte(7, p[1], 0);
    for (const [a0, a] of [[-7, p[3]], [7, p[1]]]) raccord(T, [['k', X(a0), Y(8.4 + d), 2.6, X(a0 + Math.sin(a) * 1.5), Y(5.6), 2.2]], N);
  }
  // oreille du fond, cornes, tête, museau, oreille de devant
  T.piece([['k', X(hx - 3), Y(hy + 3), 1.2, X(hx - 7.5 - or), Y(hy + 2), 1.6]], N, { sombre: 1 });
  T.piece([['k', X(hx - 2.2), Y(hy + 4.6), 1.1, X(hx - 2.8), Y(hy + 7.6), .8], ['k', X(hx + 1.6), Y(hy + 4.6), 1.1, X(hx + 2.2), Y(hy + 7.6), .8]], CORNE, {});
  T.piece([['e', X(hx), Y(hy), 4.8, 5.2], ['k', X(hx), Y(hy - 2), 3.8, X(hx + 3), Y(hy - 3.4), 3.4]], N, { metal: 1 });
  raccord(T, [['k', X(hx - 2.6), Y(hy - 3.2), 3, X(c ? 6 : s ? 3 : 4), Y(c ? 6 : 11 + d), 3.4]], N);
  if (g) T.piece([['e', X(hx + 4), Y(hy - 7), 2.2, 1.2]], M, {});
  T.piece([['e', X(hx + 3.6), Y(hy - 4.2 + g * .4), 3.6, 2.7]], M, { metal: 1 }); pts(T, [[hx + 3, hy - 3.6], [hx + 6, hy - 3.6]], [110, 56, 56]); if (l) pts(T, [[hx + 4, hy - 7.2], [hx + 5, hy - 7.2]], ROSE);
  T.piece([['k', X(hx - 2.4), Y(hy + 2.2), 1.2, X(hx - 6.5 - or), Y(hy + .6), 1.7]], N, {}); pts(T, [[hx - 5, hy + 1], [hx - 4, hy + 1.2]], oreille);
  // les lunettes de soleil : un verre noir, un reflet, la branche jusqu'à l'oreille
  { const l = []; for (let a = -1; a <= 4; a++) for (let b = -1; b <= 2; b++) if (!((a === -1 || a === 4) && (b === -1 || b === 2))) l.push([hx + a, hy + b]); pts(T, [...l, [hx - 2, hy + 1.6], [hx - 3, hy + 1.8], [hx - 4, hy + 2]], [16, 16, 24]); }
  pts(T, [[hx + 2, hy + 2], [hx + 3, hy + 1], [hx + 3, hy + 2]], [200, 214, 244]);
  return fin(T);
}

// ---------- la souris : petit corps rond, ventre blanc, grandes oreilles rondes roses, museau pointu, longue queue rose ----------
export function souris(R, o = {}) {
  const T = new Toile(1), N = rampe(R.dos), B = rampe(R.ventre || '#f2f0ec'), Ro = rampe(R.oreille || '#f0a0b0'), Q = rampe(R.queue || R.oreille || '#e8a0b0'), { q = 0, t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, d = 0, clos = 0 } = o, hx = (c ? 7 : 6) + t[0] * .7, hy = (c ? 4.6 : s ? 9 : 7) + t[1] * .5 + d * .6;
  // la queue, longue et fine, en S
  { const b = [-7, c ? 2 : 4 + d * .5], w = q * 1.5; T.piece([['k', X(b[0]), Y(b[1]), .7, X(-12), Y(1.2), .6], ['k', X(-12), Y(1.2), .6, X(-16 - w), Y(4), .55], ['k', X(-16 - w), Y(4), .55, X(-15 - w), Y(8), .5]], Q, {}); }
  const pied = (a0, a, sombre) => T.piece([['e', X(a0 + Math.sin(a) * 1.5), Y(.9), 1.6, 1]], Ro, { sombre: sombre ? 1 : 0 });
  if (!c) { pied(-4, p[2], 1); pied(2, p[0], 1); }
  T.piece([['e', X(-1), Y(c ? 3.4 : s ? 5.4 : 4.6), c ? 7.5 : s ? 5.6 : 6.6, c ? 3.4 : s ? 5.4 : 4.2]], N, { metal: 1 });
  T.piece([['e', X(1.5), Y(c ? 2.2 : s ? 4.2 : 3), c ? 4.5 : 3.6, c ? 1.4 : s ? 3.2 : 2.2]], B, { contour: false });
  if (!c) { pied(-2.5, p[3], 0); pied(3.5, p[1], 0); }
  // oreille du fond, tête et museau pointu, oreille de devant
  T.piece([['c', X(hx - 2.6), Y(hy + 3.6), 2.8]], N, { sombre: 1 }); T.piece([['c', X(hx - 2.6), Y(hy + 3.6), 1.6]], Ro, { contour: false, sombre: 1 });
  T.piece([['c', X(hx), Y(hy), 3.6], ['k', X(hx + 1), Y(hy - .4), 2.6, X(hx + 5.2), Y(hy - 1.6), 1]], N, { metal: 1 });
  raccord(T, [['k', X(hx - 1.6), Y(hy - 2), 2, X(2), Y(c ? 4 : s ? 7 : 6), 2.4]], N);
  T.piece([['e', X(hx + 2.4), Y(hy - 1.8), 2.2, 1.1]], B, { contour: false });
  T.piece([['c', X(hx - .2), Y(hy + 4.2), 3.1]], N, {}); T.piece([['c', X(hx), Y(hy + 4), 1.8]], Ro, { contour: false });
  pts(T, [[hx + 6, hy - 1.6]], hex(R.nez || '#e07888')); if (g) pts(T, [[hx + 3.5, hy - 2.8], [hx + 4.5, hy - 2.8]], GUEULE);
  if (clos) pts(T, [[hx, hy + .4], [hx + 1, hy - .2], [hx + 2, hy + .4]], NOIR); else { pts(T, [[hx + 1, hy], [hx + 2, hy], [hx + 1, hy + 1], [hx + 2, hy + 1]], [30, 18, 14]); pts(T, [[hx + 1, hy + 1]], BLANC); }
  pts(T, [[hx + 6.5, hy - 1], [hx + 7.5, hy - .6], [hx + 6.5, hy - 2.4], [hx + 7.5, hy - 2.8]], [230, 226, 222]);
  return fin(T);
}

// ---------- la tortue : grande carapace bombée à plaques cernées, bordure sombre, tête et pattes vertes ----------
export function tortue(R, o = {}) {
  const T = new Toile(1), C = rampe(R.carapace), K = rampe(R.peau), J = hex(R.ecaille || '#4a2c18'), Bord = rampe(R.ecaille || '#4a2c18'), { t = [0, 0], p = [0, 0, 0, 0], c = 0, g = 0, l = 0, d = 0, clos = 0, s = 0 } = o, by = 3 + d * .3;
  const patte = (a0, a, sombre) => { const pied = a0 + Math.sin(a) * 1.6; T.piece([['k', X(a0), Y(by + 1), 1.9, X(pied), Y(1.2), 1.8], ['e', X(pied + .5), Y(.9), 2.2, 1.1]], K, { sombre: sombre ? 1 : 0, metal: 1 }); };
  patte(-6, p[2], 1); patte(5, p[0], 1);
  T.piece([['k', X(-10), Y(by + .6), 1.1, X(-12.5), Y(by - .2), .6]], K, {});
  // la tête au bout du cou, ou rentrée
  const sort = c ? 0 : 1, hx = (sort ? 13.5 + t[0] * .6 : 9.5) + (s ? -1 : 0), hy = by + (sort ? 4.2 + t[1] * .4 : 2.4);
  if (sort) T.piece([['k', X(7), Y(by + 2), 2, X(hx - 1.5), Y(hy - .2), 1.9]], K, { metal: 1 });
  T.piece([['e', X(hx), Y(hy), 3.4, 2.8]], K, { metal: 1 }); if (sort) raccord(T, [['k', X(hx - 2.4), Y(hy - .4), 1.6, X(hx - 3.6), Y(hy - .8), 1.6]], K);
  if (!(c && clos)) { if (clos || c) pts(T, [[hx, hy + .6], [hx + 1, hy + .2], [hx + 2, hy + .6]], NOIR); else { pts(T, [[hx + 1, hy + 1], [hx + 2, hy + 1], [hx + 1, hy], [hx + 2, hy]], [30, 18, 14]); pts(T, [[hx + 1, hy + 1]], BLANC); } }
  if (g) pts(T, [[hx + 1.6, hy - 1.4], [hx + 2.6, hy - 1.4]], GUEULE); if (l) pts(T, [[hx + 3, hy - 1.6]], [140, 210, 100]);
  // la carapace : un dôme, puis des plaques cernées de brun sombre, puis la bordure
  const dome = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; dome.push([-10.5 * Math.cos(a), by + 1 + 8.4 * Math.sin(a)]); }
  T.piece([poly(dome)], C, { metal: 1 });
  for (const [cx, cy, rx, ry] of [[0, 8.2, 3.4, 2.4], [-5.6, 6.6, 3, 2.4], [5.6, 6.6, 3, 2.4], [-2.6, 4.2, 2.4, 1.6], [2.8, 4.2, 2.4, 1.6], [-8.2, 3.6, 1.6, 1.4], [8.2, 3.6, 1.6, 1.4]]) T.piece([['e', X(cx), Y(by + cy - 2), rx, ry]], C, { cerne: J, metal: 1 });
  T.piece([['k', X(-10.8), Y(by + 1), 1.2, X(10.8), Y(by + 1), 1.2]], Bord, {});
  patte(-3.5, p[3], 0); patte(7.5, p[1], 0);
  return fin(T);
}
