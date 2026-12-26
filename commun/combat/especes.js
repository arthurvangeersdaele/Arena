// Les autres espèces de familiers : un quadrupède réglable (chat, chihuahua, vache naine, souris) et la tortue. Même grain et mêmes poses que le cavalier.
// o : q queue, t tête [x, y], p quatre pattes, s assis, c couché, g gueule, l langue, o oreille, d dos, clos yeux fermés
import { Toile, rampe, hex } from './sprites.js?v=399';
const X0 = 50, Y0 = 90, NOIR = [24, 18, 20], BLANC = [255, 252, 244], ROSE = [232, 120, 136], GUEULE = [140, 40, 56];
const fin = T => { const k = document.createElement('canvas'); k.width = T.W; k.height = T.H; k.getContext('2d').putImageData(new ImageData(T.d, T.W, T.H), 0, 0); const r = document.createElement('canvas'); r.width = 56; r.height = 44; r.getContext('2d').drawImage(k, -(50 - 27), -(90 - 40)); return r; };

// k : z taille, ox décalage, L demi-longueur du corps, B rayon du corps, H hauteur des pattes, h rayon de la tête, m museau [long, rayon], e oreilles, qu queue
function quadrupede(T, R, o, k) {
  const z = k.z || 1, ox = k.ox || 0, X = x => X0 + ox + x * z, Y = y => Y0 - y * z, r = v => Math.max(.6, v * z), pt = (l, c) => T.pts(l.map(([a, b]) => [Math.round(X(a)), Math.round(Y(b))]), c);
  const N = rampe(R.dos), V = rampe(R.ventre || R.dos), O = rampe(R.oreille || R.dos), P = rampe(R.pattes || R.dos), { q = 0, t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, o: or = 0, d = 0, clos = 0 } = o;
  const { L, B, H, h, m, e, qu } = k, by = c ? B * .9 : H + B * .75 + d * .6;
  const avant = s ? [L * .45, H + B * 1.5] : [L, by + B * .1], arriere = s ? [-L * .55, B * .9] : [-L, by];
  const hx = avant[0] + h * .55 + (c ? 1 : 0) + t[0], hy = (c ? B + h * .55 : avant[1] + B * .55 + h * .45) + t[1];
  const patte = (x, a, pal, haut = H + B * .4) => { if (c) return; const pied = x + Math.sin(a) * H * .7; T.piece([['k', X(x), Y(haut), r(B * .3), X(pied), Y(.9), r(Math.max(.9, B * .24))], ['e', X(pied + .5), Y(.7), r(Math.max(1.2, B * .3)), r(.9)]], pal, {}); };
  // la queue
  { const b = arriere, a = (qu === 'souris' ? 70 : qu === 'vache' ? 15 : 40) - q * 25, n = qu === 'souris' ? 12 : qu === 'vache' ? 9 : 10, u = [b[0] - Math.sin(a * Math.PI / 180) * n, b[1] + Math.cos(a * Math.PI / 180) * n * (qu === 'vache' ? -.4 : 1)];
    if (qu === 'souris') T.piece([['k', X(b[0]), Y(b[1] - B * .3), r(.7), X(u[0]), Y(u[1] - 6), r(.5)], ['k', X(u[0]), Y(u[1] - 6), r(.5), X(u[0] + 3), Y(u[1] - 2), r(.45)]], rampe(R.queue || R.oreille || R.dos), {});
    else { T.piece([['k', X(b[0]), Y(b[1]), r(qu === 'vache' ? .9 : 1.1), X(u[0]), Y(u[1]), r(qu === 'vache' ? .7 : 1)]], N, {}); if (qu === 'vache') T.piece([['e', X(u[0] - .5), Y(u[1] - 1), r(1.6), r(2)]], rampe(R.touffe || R.dos), {}); } }
  // le corps et les pattes
  patte(arriere[0] + 1.5, p[2], P); patte(avant[0] - 1, p[0], P);
  if (c) { T.piece([['e', X(0), Y(B * .9), r(L + B * .6), r(B * .95)]], N, { metal: 1 }); T.piece([['k', X(L * .6), Y(1), r(1), X(L + 3), Y(.9), r(.9)]], P, {}); }
  else T.piece([['k', X(arriere[0]), Y(arriere[1]), r(B), X(avant[0]), Y(avant[1]), r(B * .95)]], N, { metal: 1 });
  if (!c && R.ventre) T.piece([['k', X(arriere[0] * .5), Y((s ? arriere[1] : by) - B * .55), r(B * .4), X(avant[0] * .8), Y(avant[1] - B * .55), r(B * .45)]], V, { contour: false });
  if (s) { T.piece([['e', X(arriere[0] + 1), Y(B * .7), r(B * .9), r(B * .7)]], N, {}); patte(avant[0] + 1.2, .02, P, avant[1] - B * .3); }
  else { patte(arriere[0] + 3, p[3], P); patte(avant[0] + 1, p[1], P); }
  if (k.pis && !c && !s) T.piece([['e', X(-L * .2), Y(by - B * .95), r(1.6), r(1.1)]], rampe('#f0a0b0'), {});
  // la tête
  const yeux = [hx + h * .3, hy + h * .2], bout = [hx + h * .7 + m[0] * .6, hy - h * .25];
  if (e === 'pointue' || e === 'grande') { const n = e === 'grande' ? 1.35 : 1, ar = [hx - h * .45, hy + h * .55]; T.piece([['k', X(ar[0]), Y(ar[1]), r(1.5 * n), X(ar[0] - 1.6 * n - or), Y(ar[1] + 3.4 * n), r(.45)]], N, {}); }
  if (e === 'ronde') T.piece([['c', X(hx - h * .5), Y(hy + h * .75), r(h * .7)]], O, {});
  if (e === 'vache') { T.piece([['k', X(hx - h * .45), Y(hy + h * .85), r(.9), X(hx - h * .75), Y(hy + h * 1.45), r(.55)]], rampe('#efe2c0'), {}); }
  if (g) T.piece([['e', X(bout[0]), Y(bout[1] - m[1] * .7), r(m[0] * .7), r(m[1] * .5)]], V, {});
  T.piece([['c', X(hx), Y(hy), r(h)], ['e', X(bout[0] - m[0] * .3), Y(bout[1] + g * .4), r(m[0]), r(m[1])]], N, { metal: 1 });
  T.piece([['e', X(bout[0]), Y(bout[1] + g * .4), r(m[0] * .8), r(m[1] * .8)]], rampe(R.museau || R.ventre || R.dos), { contour: false });
  if (e === 'pointue' || e === 'grande') { const n = e === 'grande' ? 1.4 : 1, av = [hx + h * .1, hy + h * .75]; T.piece([['k', X(av[0]), Y(av[1]), r(1.6 * n), X(av[0] - .8 * n - or * .6), Y(av[1] + 3.6 * n), r(.5)]], N, {}); pt([[av[0] - .3 * n, av[1] + 1.4 * n]], hex(R.oreille || '#e8a0a8')); }
  if (e === 'ronde') { T.piece([['c', X(hx + h * .15), Y(hy + h * .85), r(h * .72)]], O, {}); pt([[hx + h * .15, hy + h * .85]], hex(R.oreilleIn || '#f2b8c0')); }
  if (e === 'vache') { T.piece([['k', X(hx + h * .05), Y(hy + h * .9), r(.95), X(hx + h * .55), Y(hy + h * 1.55), r(.5)]], rampe('#efe2c0'), {}); T.piece([['k', X(hx - h * .55), Y(hy + h * .45), r(1), X(hx - h * 1.45 - or), Y(hy + h * .2), r(1.3)]], O, {}); }
  pt([[bout[0] + m[0] * .7, bout[1] + .6 + g * .4]], hex(R.nez || '#2a1a1a')); if (m[0] > 2) pt([[bout[0] + m[0] * .7, bout[1] - .2 + g * .4]], hex(R.nez || '#2a1a1a'));
  if (g) pt([[bout[0], bout[1] - m[1] * .6], [bout[0] + 1, bout[1] - m[1] * .6]], GUEULE); if (l) pt([[bout[0] + 1, bout[1] - m[1] * .9], [bout[0] + 1, bout[1] - m[1] * .9 - 1]], ROSE);
  if (k.lunettes) { const a = Math.round(X(yeux[0])) - 2, b = Math.round(Y(yeux[1])) - 1, VERRE = [16, 16, 24], CERCLE = [10, 8, 12]; for (let y = -1; y <= 3; y++) for (let x = -1; x <= 5; x++) { const bord = y === -1 || y === 3 || x === -1 || x === 5; if (bord && (x === -1 || x === 5) && (y === -1 || y === 3)) continue; T.px(a + x, b + y, bord ? CERCLE : VERRE); } T.px(a + 3, b, [230, 236, 255]); T.px(a + 4, b, [150, 160, 190]); T.px(a + 3, b + 1, [150, 160, 190]); for (let x = 1; x <= 4; x++) T.px(a - 1 - x, b, CERCLE); }
  else if (clos) pt([[yeux[0] - .8, yeux[1]], [yeux[0], yeux[1] - .4], [yeux[0] + .8, yeux[1]]], NOIR);
  else { const ex = Math.round(X(yeux[0])), ey = Math.round(Y(yeux[1])), oe = k.oeil ? hex(k.oeil) : NOIR; if (k.oeil) { T.px(ex - 1, ey, oe); T.px(ex, ey, NOIR); T.px(ex - 1, ey - 1, oe); T.px(ex, ey - 1, oe); } else { T.px(ex, ey, NOIR); T.px(ex - 1, ey, NOIR); T.px(ex, ey - 1, NOIR); T.px(ex - 1, ey - 1, BLANC); } if (k.gros) { T.px(ex + 1, ey, NOIR); T.px(ex + 1, ey - 1, NOIR); T.px(ex, ey + 1, NOIR); } }
  if (k.moustaches && !c) { const a = Math.round(X(bout[0] + m[0] * .2)), b = Math.round(Y(bout[1] - .2)); for (const [dx, dy] of [[2, -1], [3, -1], [2, 1], [3, 1]]) T.px(a + dx, b + dy, [235, 235, 235]); }
}
const REGLAGES = {
  chat: { L: 7, B: 4, H: 6, h: 4.4, m: [1.6, 1.6], e: 'pointue', qu: 'chat', moustaches: 1 },
  chihuahua: { z: .9, L: 5, B: 3.3, H: 6, h: 4.6, m: [1.7, 1.5], e: 'grande', qu: 'chat', gros: 1 },
  vache: { z: .95, L: 8.5, B: 5.4, H: 5, h: 5, m: [2.8, 2.6], e: 'vache', qu: 'vache', pis: 1, lunettes: 1 },
  souris: { z: .7, L: 6, B: 3.6, H: 2.5, h: 3.6, m: [2.4, 1.6], e: 'ronde', qu: 'souris', moustaches: 1 }
};
export const chat = (R, o) => { const T = new Toile(1); quadrupede(T, R, o, { ...REGLAGES.chat, oeil: R.oeil }); return fin(T); };
export const chihuahua = (R, o) => { const T = new Toile(1); quadrupede(T, R, o, { ...REGLAGES.chihuahua, oeil: R.oeil }); return fin(T); };
export const vache = (R, o) => { const T = new Toile(1); quadrupede(T, R, o, REGLAGES.vache); return fin(T); };
export const souris = (R, o) => { const T = new Toile(1); quadrupede(T, R, o, REGLAGES.souris); return fin(T); };
// deux chats côte à côte : le second, un peu derrière et décalé dans le temps
export const chats = (R, o) => { const T = new Toile(1), b = { ...o, t: [o.t?.[0] || 0, -(o.t?.[1] || 0) * .5], q: -(o.q || 0), clos: o.clos && !o.s }; quadrupede(T, R.b, b, { ...REGLAGES.chat, z: .78, ox: -9, oeil: R.b.oeil }); quadrupede(T, R.a, o, { ...REGLAGES.chat, z: .82, ox: 5, oeil: R.a.oeil }); return fin(T); };
// la tortue : une carapace bombée, quatre pattes courtes, une tête qui sort ou rentre
export function tortue(R, o = {}) {
  const T = new Toile(1), X = x => X0 + x, Y = y => Y0 - y, C = rampe(R.carapace), K = rampe(R.peau), E = rampe(R.ecaille || R.carapace), { t = [0, 0], p = [0, 0, 0, 0], c = 0, g = 0, l = 0, d = 0, clos = 0, s = 0 } = o, sort = c ? 0 : 1, by = 3.4 + d * .3;
  const patte = (x, a) => T.piece([['k', X(x), Y(by), 1.8, X(x + Math.sin(a) * 2), Y(.9), 1.6]], K, {});
  patte(-6, p[2]); patte(4, p[0]);
  // la tête au bout du cou
  const hx = 10 + (sort ? 2 + t[0] : -2) + (s ? -1 : 0), hy = by + 3 + t[1] * .7 + (s ? 1 : 0);
  T.piece([['k', X(5), Y(by + 1.5), 1.8, X(hx - 1), Y(hy), 1.7], ['e', X(hx), Y(hy), 2.8, 2.3]], K, { metal: 1 });
  if (!(c && clos)) { const ex = Math.round(X(hx + .6)), ey = Math.round(Y(hy + .6)); if (clos) { T.px(ex - 1, ey, NOIR); T.px(ex, ey + 1, NOIR); T.px(ex + 1, ey, NOIR); } else { T.px(ex, ey, NOIR); T.px(ex, ey - 1, BLANC); } }
  if (g) T.pts([[Math.round(X(hx + 1.5)), Math.round(Y(hy - 1.2))], [Math.round(X(hx + 2.5)), Math.round(Y(hy - 1.2))]], GUEULE); if (l) T.pts([[Math.round(X(hx + 2.8)), Math.round(Y(hy - 1.5))]], [120, 200, 90]);
  T.piece([['k', X(-9), Y(by), 1, X(-11.5), Y(by - .8), .5]], K, {});
  // la carapace : un dôme, une bordure, des écailles
  T.piece([['e', X(0), Y(by + 1.4), 9.5, 6.5], ['k', X(-9.5), Y(by), 1.6, X(9.5), Y(by), 1.6]], C, { metal: 1, plis: (x, y) => ((x + 2 * y) % 7 === 0 || (2 * x - y) % 9 === 0) ? 1 : 0 });
  T.piece([['k', X(-9.6), Y(by - .2), 1.1, X(9.6), Y(by - .2), 1.1]], E, { contour: false });
  for (const [x, y] of [[-4, 7], [1, 8], [5, 6], [-1, 4.6], [-6, 4.4], [4, 3.6]]) T.pts([[Math.round(X(x)), Math.round(Y(by + y - 2))], [Math.round(X(x + 1)), Math.round(Y(by + y - 2))]], hex(R.ecaille || '#e0c070'));
  for (const [x, a] of [[-3.5, p[3]], [6.5, p[1]]]) T.piece([['k', X(x), Y(by - 1.7), 1.6, X(x + Math.sin(a) * 2), Y(.9), 1.6]], K, {});
  return fin(T);
}
