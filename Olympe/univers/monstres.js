// Têtes et corps des monstres. Même technique que sprites.js : des formes ombrées et cernées de noir.
import { rampe, hex, rad, bout, NOIR, PX, PY } from '../../commun/combat/sprites.js?v=508';
import * as MT from '../../commun/combat/matiere.js?v=508';
import * as HY from './hydre-images.js?v=508';
import * as CB from './cerbere-images.js?v=508';
const BLANC = [250, 246, 230], ROUGE = [178, 44, 40];
const oeilMal = (T, l) => T.pts(l, NOIR);

export const TETES = {
  taureau(T, at, { P, ap, peau, chev, ty, tx }) {
    const corne = rampe('#efe4c8'), m = P.mord * 3;
    T.piece([['p', [at(-5, -6), at(-11, -9), at(-14, -16), at(-11, -15), at(-8, -11), at(-2, -10)]]], corne, { sombre: 1 });
    T.piece([['c', tx - 3, ty + 2, 9], ['c', tx - 6, ty + 8, 6]], chev, {});
    T.piece([['p', [at(-7, -7), at(4, -9), at(9, -4), at(15, 1), at(16, 5), at(12, 7), at(4, 5), at(-4, 6)]]], chev, {});
    T.piece([['p', [at(3, 6), at(13, 7 + m), at(11, 10 + m), at(3, 10)]]], chev, { sombre: 1 });
    if (m > 1) T.pts([at(6, 7), at(8, 7), at(10, 7), at(12, 8)], BLANC);
    T.piece([['p', [at(10, 0), at(16, 1), at(17, 5), at(13, 7), at(9, 5)]]], rampe('#b98a78'), {}); T.pts([at(14, 3), at(15, 3)], NOIR);
    for (let a = 0; a < 6.3; a += .4) T.px(tx + 15 + Math.cos(a) * 2.4, ty + 8 + Math.sin(a) * 2.6, [240, 185, 58]);
    T.piece([['p', [at(0, -7), at(7, -8), at(15, -11), at(19, -19), at(15, -17), at(11, -13), at(5, -12), at(-1, -11)]]], corne, {});
    T.piece([['e', tx - 8, ty - 3, 4, 2]], chev, { sombre: 1 });
    if (P.mal > .5) oeilMal(T, [at(5, -4), at(6, -3), at(7, -2), at(6, -1), at(5, -1)]); else { T.pts([at(5, -3), at(6, -3), at(7, -3), at(6, -2), at(7, -2)], P.lueur > .5 ? [255, 240, 160] : [255, 70, 40]); } T.pts([at(4, -5), at(5, -5), at(6, -4), at(7, -4), at(8, -4)], NOIR);
  },
  cyclope(T, at, { P, peau, chev, tx, ty }) {
    T.piece([['p', [at(-9, -7), at(-4, -12), at(5, -12), at(10, -6), at(10, 4), at(8, 9), at(0, 10), at(-6, 6), at(-9, 0)]]], peau, {});
    T.piece([['e', tx - 7, ty + 1, 2.4, 3.2]], peau, {});
    if (P.mal > .5) { for (let x = 0; x < 8; x++) T.px(...at(x, -2 + (x > 3 ? (x - 4) * .5 : 0)), NOIR); T.pts([at(1, -3), at(6, -3), at(2, -1), at(6, 0)], NOIR); }
    else { T.piece([['e', tx + 4, ty - 2, 4.4, 3.8]], rampe('#fbf6e6'), {}); T.piece([['c', tx + 5.4, ty - 2, 1.9]], rampe(P.lueur > .5 ? '#ffe27a' : '#c8641e'), { contour: false }); T.pts([at(5, -2), at(6, -2), at(5, -1)], NOIR); }
    for (let x = -1; x < 10; x++) T.pts([at(x, -7 + Math.abs(x - 4) * .3), at(x, -6 + Math.abs(x - 4) * .3)], chev[2]);
    const m = Math.max(P.mord * 3, P.mal * 2) | 0; for (let y = 5; y <= 6 + m; y++) for (let x = 1; x < 9; x++) T.px(...at(x, y), [66, 20, 24]); T.pts([at(2, 5), at(4, 5), at(7, 5), at(2, 4), at(7, 4)], BLANC);
    T.pts([at(7, 2), at(8, 3), at(6, 3)], peau[2]); T.piece([['p', [at(-1, -11), at(1, -18), at(4, -11)]]], rampe('#e8dcc0'), {});
    T.piece([['c', tx - 9, ty - 3, 2.6], ['c', tx - 8, ty + 4, 2.6], ['c', tx - 6, ty - 9, 2.8]], chev, { boucles: 1 });
  },
  crane(T, at, { P, ap, peau, met, tx, ty }) {
    const m = Math.max(P.mord * 3, P.mal * 2) | 0;
    T.piece([['e', tx, ty - 3, 9, 8]], peau, {}); T.piece([['p', [at(-1, 3), at(8, 3), at(8, 6), at(0, 6)]]], peau, {}); T.piece([['p', [at(-2, 6 + m), at(8, 6 + m), at(7, 9 + m), at(0, 9 + m)]]], peau, { sombre: 1 });
    for (const x of [1, 3, 5, 7]) T.pts([at(x, 5), at(x, 7 + m)], NOIR);
    for (const [x, y, w] of [[0, -4, 4], [6, -4, 3]]) for (let i = 0; i < w; i++) for (let k = 0; k < 4; k++) T.px(...at(x + i, y + k), NOIR); const f = hex(ap.aura); if (P.mal < .5) T.pts([at(1, -2), at(2, -2), at(7, -2)], f); T.pts([at(4, 1), at(5, 2), at(5, 1)], NOIR);
    if (ap.capuche) { const h = rampe(ap.capuche); T.piece([['p', [at(10, -7), at(6, -13), at(-2, -15), at(-10, -11), at(-13, -2), at(-12, 9), at(-5, 11), at(-4, 4), at(-5, -3), at(0, -8)]]], h, { plis: (x, y) => (x - y + 400) % 5 === 0 ? 1 : 0 }); T.pts([at(10, -6), at(6, -8), at(1, -8), at(-3, -6)], rampe(ap.metal)[1]); return; }
    const cr = rampe(ap.crete); T.piece([['p', [at(5, -15), at(6, -18), at(-2, -20), at(-10, -15), at(-13, -5), at(-11, -3), at(-8, -10), at(0, -13)]]], cr, { plis: (x, y) => (x + y) % 4 === 0 ? 1 : 0 });
    T.piece([['p', [at(-9, 3), at(-11, -4), at(-8, -11), at(-1, -13), at(6, -12), at(10, -7), at(9, -6), at(0, -6), at(-5, -3), at(-5, 3)]]], met, { metal: 1 });
  },
  gorgone(T, at, { P, ap, peau, tx, ty }) {
    const s = rampe('#5f9a4a'); let n = 0;
    for (const [a, l] of [[-150, 13], [-118, 15], [-88, 14], [-60, 15], [-32, 13], [-178, 12], [150, 12], [125, 11]]) { const q = []; for (let i = 0; i <= 6; i++) { const t = i / 6, b = rad(a) + Math.sin(t * 4 + n * 1.7 + P.t * 6.28) * .35; q.push([tx - 2 + Math.cos(b) * (6 + l * t), ty - 3 + Math.sin(b) * (5 + l * t), 1.9 - t * .5]); } T.piece(q.slice(0, -1).map((v, i) => ['k', ...v, ...q[i + 1]]), s, { sombre: n % 2 }); const e = q[6]; T.piece([['e', e[0], e[1], 2.6, 1.9]], s, {}); T.px(e[0] + 1, e[1] - 1, [255, 220, 80]); T.px(e[0] + 3, e[1] + 1, ROUGE); n++; }
    T.piece([['p', [at(-6, -8), at(8, -8), at(9.5, -4), at(9, 4), at(6, 9), at(0, 9), at(-5, 5), at(-7, 0)]]], peau, {});
    if (P.mal > .5) oeilMal(T, [at(1, -2), at(2, -1), at(3, 0), at(2, 1), at(7, 0), at(8, -1)]); else { const c = P.lueur > .5 ? [255, 255, 255] : [255, 226, 70]; T.pts([at(1, -1), at(2, -1), at(3, -1), at(1, 0), at(2, 0), at(3, 0), at(7, -1), at(7, 0), at(8, -1)], c); T.pts([at(2, 0), at(2, -1), at(7, 0)], P.lueur > .5 ? hex(ap.aura) : NOIR); } T.pts([at(0, -3), at(1, -3), at(2, -2), at(3, -2), at(4, -2), at(7, -2), at(8, -3)], NOIR);
    const m = P.mord * 3 | 0; for (let y = 4; y <= 5 + m; y++) T.pts([at(3, y), at(4, y), at(5, y), at(6, y), at(7, y)], [110, 24, 34]); T.pts([at(3, 5), at(3, 6), at(7, 5), at(7, 6)], BLANC);
  },
  talos(T, at, { P, ap, peau, tx, ty }) {
    T.piece([['p', [at(-9, 5), at(-10, -6), at(-5, -13), at(5, -13), at(10, -7), at(10, 5), at(6, 10), at(-3, 9)]]], peau, { metal: 1 }); const f = hex(P.lueur > .5 ? '#ffffff' : ap.aura);
    for (let x = -1; x < 10; x++) T.pts([at(x, -3), at(x, 0)], NOIR); if (P.mal < .5) for (let x = 0; x < 10; x++) T.pts([at(x, -2), at(x, -1)], f); else T.pts([at(2, -2), at(3, -1), at(7, -2)], f);
    for (let y = 2; y < 9; y++) T.px(...at(4, y), NOIR); for (const y of [4, 6]) for (let x = 0; x < 9; x++) T.px(...at(x, y), peau[3]); T.pts([at(-7, -4), at(-7, 2), at(-3, -10), at(4, -10)], peau[0]); T.piece([['p', [at(-3, -12), at(-1, -19), at(3, -19), at(5, -12)]]], peau, { metal: 1, sombre: 1 });
    if (P.mal > .5) T.pts([at(-6, -6), at(-5, -5), at(-5, -4), at(-4, -3), at(-4, -2)], f);
  }
};

// gueule vue de profil ; a = inclinaison, m = ouverture
function gueule(T, x, y, e, m, pal, o) {
  const p = (u, v) => [x + u * e, y + v * e];
  if (o.oreille) T.piece([['p', [p(-4, -4), p(-6, -12), p(0, -6)]]], pal, { sombre: 1 });
  T.piece([['p', [p(-5, 2), p(9, 3 + m * 5), p(8, 6 + m * 5), p(-2, 6)]]], pal, { sombre: 1 });
  if (m > .2) T.piece([['p', [p(0, 2), p(9, 2), p(8, 3 + m * 4), p(0, 3)]]], rampe('#8c1f28'), { contour: false });
  T.piece([['p', [p(-7, 4), p(-7, -5), p(-1, -7), p(4, -4), p(12, -2), p(13, 2), p(0, 3)]]], pal, {});
  if (m > .2) for (const u of [3, 6, 9, 11]) T.piece([['p', [p(u - .8, 2), p(u + .8, 2), p(u, 5)]]], rampe('#fbf6e6'), { contour: false });
  T.pts([p(12, -1), p(11, -1)], NOIR); if (o.mal) T.pts([p(1, -4), p(2, -3), p(3, -2), p(2, -1)], NOIR); else T.pts([p(1, -3), p(2, -3), p(3, -3), p(2, -2)], o.oeil); T.pts([p(0, -5), p(1, -5), p(2, -4), p(3, -4)], NOIR);
}
const coups = (T, l) => { T.pts(l.flatMap(([x, y]) => [[x, y], [x + 1, y + 1], [x + 2, y + 2], [x + 3, y + 3]]), ROUGE); T.pts(l.flatMap(([x, y]) => [[x + 1, y], [x + 2, y + 1]]), [122, 22, 26]); };
export const CORPS = {
  // harpie : un charognard à visage de femme. Voûtée, ailes pour bras, cou décharné dans une collerette d'os, serres énormes
  harpie(T, ap, P, usure) {
    const pl = rampe(ap.plumage), so = rampe(ap.second), pe = rampe(ap.peau), co = rampe(ap.cheveux), os = rampe(ap.metal), ec = rampe('#8a8268'), on = rampe('#2a2523'), mal = P.mal > .5, s = Math.sin(P.t * 6.28), w = (P.bA[1] - 84) / 90, lev = Math.max(-.5, Math.min(1.15, (P.bA[0] - 28) / 130)), pen = rad(P.pen * .8);
    const x = PX + 5 + P.av, y = PY - 31 + P.y + s * .6, H = (u, v) => [x + u * Math.cos(pen) - v * Math.sin(pen), y + u * Math.sin(pen) + v * Math.cos(pen)];
    // aile : bras osseux, trois rangs de rémiges effilochées, griffe au poignet
    const aile = (ep, n, d) => { const o = (n ? -.1 : 0), A = -2.55 + o + lev * .62 - (lev < 0 ? lev * .4 : 0), B = -1.05 + lev * -.95 + w * .2 + o, c = [ep[0] + Math.cos(A) * 18, ep[1] + Math.sin(A) * 18], m = [c[0] + Math.cos(B + Math.PI + .25 - lev * .5) * 15, c[1] + Math.sin(B + Math.PI + .25 - lev * .5) * 13], pts = [ep, c, m], long = [];
      const sur = t => t < .5 ? [ep[0] + (c[0] - ep[0]) * t * 2, ep[1] + (c[1] - ep[1]) * t * 2] : [c[0] + (m[0] - c[0]) * (t * 2 - 1), c[1] + (m[1] - c[1]) * (t * 2 - 1)];
      for (let i = 0; i < 12; i++) { const t = i / 11, [a, b] = sur(1 - t), q = 1.95 + (1 - t) * 1.0 + lev * .55 * (1 - t) - t * .22 + s * .03, L = 15 + Math.sin(Math.min(1, (1 - t) * 1.25) * 2.2) * 14 + (i * 7 % 5); const e = [a + Math.cos(q) * L, b + Math.sin(q) * L], f = [a + Math.cos(q) * L * .55 - 1.2, b + Math.sin(q) * L * .55]; long.push([a, b, e, f, i]); }
      for (const [a, b, e, f, i] of long) { T.piece([['p', [[a - 2.4, b], [a + 2.4, b], [f[0] + 3.1, f[1]], [e[0] + .9, e[1]], [e[0] - 1.2, e[1] - 2.5], [f[0] - 2.2, f[1]]]]], pl, { sombre: n + (i % 3 === 0 ? 1 : 0) }); if (i % 2) T.pts([[e[0], e[1] - 5], [e[0] - 1, e[1] - 7], [f[0] + 1, f[1] + 3]], NOIR); }
      for (let i = 0; i < 10; i++) { const [a, b] = sur(i / 9), q = 1.9 + (i / 9) * .8; T.piece([['k', a, b + 1, 2.8, a + Math.cos(q) * 10, b + Math.sin(q) * 10, 1.2]], i % 2 ? so : pl, { sombre: n }); }
      T.piece([['k', ...ep, 3.6, ...c, 2.6], ['k', ...c, 2.6, ...m, 1.8]], so, { sombre: n }); T.piece([['p', [[c[0] - 1, c[1] + 1], [c[0] - 3, c[1] - 7], [c[0] + 3, c[1] - 2]]]], os, { sombre: n }); T.pts([[c[0], c[1] + 2], [c[0] + 1, c[1] + 2]], co[2]); return c; };
    // patte d'oiseau : cuisse emplumée, tarse écailleux, quatre serres crochues
    const patte = (h, a, b, n) => { const g = [h[0] + Math.sin(rad(a + 24)) * 9, h[1] + 9 - Math.abs(a) * .03], t = [g[0] - 6 + Math.sin(rad(a)) * 9, g[1] + 6], z = Math.min(PY - 2, g[1] + 17 - Math.max(0, -b - 20) * .16), f = [t[0] + 5 + Math.sin(rad(b)) * 8, z]; T.piece([['k', ...h, 7, ...g, 4.6], ['k', ...g, 4.4, ...t, 2.4]], pl, { sombre: n, plis: (u, v) => (u + v * 2) % 5 === 0 ? 1 : 0 }); T.piece([['k', ...t, 1.9, ...f, 1.8]], ec, { sombre: n, plis: (u, v) => v % 2 ? 1 : 0 });
      for (const [u, v, r] of [[-8, 2, 1], [5, 2.4, 1], [10, 1.6, 1.2], [13, -.4, 1.1]]) { const k = [f[0] + u * .62, f[1] - 1.4 + v * .4]; T.piece([['k', ...f, 1.9, ...k, 1.6]], ec, { sombre: n }); T.piece([['p', [[k[0] - Math.sign(u), k[1] - 2], [k[0] + Math.sign(u) * 4.4, k[1] - .8], [k[0] + Math.sign(u) * 4.8, f[1] + 3], [k[0] + Math.sign(u) * 1.4, k[1] + 1.4]]]], on, {}); T.px(k[0] + Math.sign(u) * 2, k[1] - 1, os[1]); } };
    const ep = H(-3, -12); aile([ep[0] + 5, ep[1] - 1], 1);
    // queue déchirée
    for (let i = 0; i < 5; i++) { const b = 2.2 + i * .2 + s * .03, p0 = H(-8, 7); T.piece([['p', [[p0[0] - 2, p0[1] - 2], [p0[0] + 3, p0[1] + 1], [p0[0] + Math.cos(b) * (21 + i % 2 * 5) + 1, p0[1] + Math.sin(b) * 20], [p0[0] + Math.cos(b) * (19 + i % 2 * 5) - 2, p0[1] + Math.sin(b) * 19 - 2]]]], pl, { sombre: i % 2 }); }
    patte(H(1, 7), P.jR[0] * .8, P.jR[1], 1);
    // buste : côtes saillantes sous le duvet rongé
    T.piece([['e', ...H(-3, 2), 10.5, 12], ['e', ...H(2, -8), 9.5, 9]], pl, { plis: (u, v) => (u * 2 + v * 3) % 7 === 0 ? 1 : 0 }); T.piece([['p', [H(2, -13), H(9, -11), H(10, -3), H(7, 5), H(2, 3)]]], pe, { sombre: 1, contour: false }); for (const v of [-9, -6, -3, 0]) T.pts([H(3, v + 1), H(4, v + 1), H(5, v), H(6, v), H(7, v), H(8, v - 1)], pe[3]); for (const v of [-9, -6, -3]) T.pts([H(5, v - 1), H(6, v - 1)], pe[0]);
    patte(H(-4, 8), P.jA[0] * .8, P.jA[1], 0);
    // cou nu de vautour, tendu vers la proie
    const tx = H(13, -24)[0] + P.tete[0] + P.mord * 3, ty = H(13, -24)[1] + P.tete[1], c0 = H(3, -14), c1 = [(c0[0] + tx) / 2 + 3, (c0[1] + ty) / 2 + 5], at = (u, v) => [tx + u, ty + v]; T.piece([['k', ...c0, 4.8, ...c1, 3.4], ['k', ...c1, 3.4, tx - 2, ty + 5, 3.2]], pe, { sombre: 1, plis: (u, v) => (u + v) % 4 === 0 ? 1 : 0 });
    for (let i = 0; i < 9; i++) { const b = -2.7 + i * .42, p0 = [c0[0] + Math.cos(b) * 5, c0[1] + 1 + Math.sin(b) * 4]; T.piece([['p', [[p0[0] - 2, p0[1]], [p0[0] + 2, p0[1] + 1], [p0[0] + Math.cos(b) * 5 + 1, p0[1] + 4 + Math.sin(b) * 5]]]], i % 3 ? os : so, {}); }
    // chevelure noire, en mèches trempées
    for (const [u, v, a, b] of [[-5, -5, -17, 3], [-6, -2, -15, 10], [-5, 1, -11, 15], [-3, -7, -15, -5], [-1, 3, -7, 17]]) T.piece([['p', [at(u - 2, v - 3), at(u + 3, v), at(a + 1 + s, b), at(a - 1 + s, b - 2)]]], co, { sombre: u % 2 ? 1 : 0 });
    // visage émacié : pommettes, orbites creuses, yeux qui luisent, mâchoire qui s'ouvre trop
    const m = Math.max(P.mord * 8, mal ? 5 : 1.4); T.piece([['p', [at(-2, 4 + m * .3), at(6, 5 + m), at(5, 8 + m), at(1, 9 + m), at(-3, 6 + m * .5)]]], pe, { sombre: 1 }); if (m > 1) { T.piece([['p', [at(0, 4), at(8, 4), at(6, 5 + m), at(1, 5 + m * .8)]]], rampe('#4a0f14'), { contour: false, sombre: 1 }); if (m > 4) T.pts([at(3, 4 + m), at(4, 4 + m), at(3, 3 + m), at(4, 5 + m)], [150, 46, 52]); }
    T.piece([['p', [at(-5, -8), at(1, -10), at(6, -8), at(8, -3), at(8.5, 0), at(11, 3), at(8, 4.5), at(2, 5), at(-2, 5), at(-5, 1)]]], pe, {}); T.pts([at(0, 3), at(1, 2), at(2, 2), at(3, 3), at(-2, 2), at(-1, 4)], pe[3]); T.pts([at(2, -7), at(3, -7), at(5, 1), at(4, 1), at(8, 1)], pe[0]);
    T.pts([at(1, -4), at(2, -4), at(3, -4), at(4, -3), at(0, -3), at(0, -2), at(1, -1), at(2, 0), at(3, 0), at(4, -1), at(5, -2), at(7, -3), at(7, -2), at(7, -1), at(1, -3), at(1, -2), at(2, -1), at(3, -1), at(4, -2), at(2, -3), at(3, -3), at(2, -2), at(3, -2)], [26, 16, 18]); if (mal) T.pts([at(1, -3), at(2, -2), at(3, -1), at(3, -2)], co[3]); else { const o = P.lueur > .5 ? [255, 252, 226] : hex(ap.yeux); T.pts([at(2, -2), at(3, -2), at(2, -3)], o); T.px(...at(3, -3), [255, 246, 190]); T.px(...at(7, -2), o); } T.pts([at(0, -5), at(1, -5), at(2, -5), at(3, -5), at(4, -4), at(5, -4), at(7, -4)], co[3]);
    for (const u of [1, 3, 5, 7]) T.pts([at(u, 4), at(u, 5)], BLANC); if (m > 1) for (const u of [2, 4]) T.pts([at(u, 4 + m), at(u, 3 + m)], BLANC); T.pts([at(4, 6), at(4, 7 + m * .4), at(5, 9 + m)], [122, 22, 26]);
    for (const [u, v, a, b] of [[-1, -10, 4, -2], [-4, -9, -3, 7], [2, -10, 7, -5]]) T.piece([['p', [at(u - 2, v), at(u + 2, v), at(a, b), at(a - 1, b - 1)]]], co, {}); // mèches sur le front
    aile(ep, 0); if (usure) coups(T, [[x + 2, y - 4], ...(usure > 1 ? [[x - 7, y - 2], [x - 1, y + 4], [tx - 2, ty + 1]] : [])]);
  },
  // chien à trois têtes
  cerbere(T, ap, P, usure) { cerbereStyle(T, P, usure); },
  cerbereAncien(T, ap, P, usure) {
    const c = rampe(ap.peau), f = rampe(ap.cheveux), x = PX - 4 + P.av, b = P.y - P.pen * .12, y = PY - 25 + b, oeil = hex(P.lueur > .5 ? '#ffffff' : ap.aura), mal = P.mal > .5, o = { oeil, mal, oreille: 1 };
    const patte = (px, py, a, n) => { const g = bout([px, py], 11, a), q = bout(g, PY - 3 - g[1], a * -.25); T.piece([['k', px, py, 5, ...g, 3.4], ['k', ...g, 3.2, q[0], PY - 3, 2.6]], c, { sombre: n }); T.piece([['e', q[0] + 2, PY - 1, 5, 2.6]], c, { sombre: n }); T.pts([[q[0] + 5, PY], [q[0] + 2, PY]], NOIR); };
    const q = []; for (let i = 0; i <= 8; i++) q.push([x - 17 - i * 2.2, y - 2 - Math.sin(i * .5 + P.t * 6.28) * 4 - i * 1.3, 2.6 - i * .16]); T.piece(q.slice(0, -1).map((v, i) => ['k', ...v, ...q[i + 1]]), c, {});
    patte(x - 13, y + 3, P.jR[0], 1); patte(x + 12, y + 3, -P.jR[0] * .8, 1);
    T.piece([['e', x - 11, y, 10, 9], ['e', x, y - 1, 14, 8], ['e', x + 11, y - 2, 10, 11]], c, {});
    patte(x - 10, y + 4, P.jA[0], 0); patte(x + 15, y + 4, -P.jA[0] * .8, 0);
    const t = P.tete, s = Math.sin(P.t * 6.28), cou = (a, k) => T.piece([['k', x + 12, y - 5, 7, a[0] - 4, a[1] + 2, 5]], c, { sombre: k }), A = [x + 13 + t[0], y - 26 + t[1] + s], B = [x + 27 + t[0], y - 17 + t[1] - s], D = [x + 22 + t[0], y - 4 + t[1] + s];
    cou(A, 1); gueule(T, ...A, .9, P.mord * .9, c, o); cou(D, 1); gueule(T, ...D, .95, P.mord * .8, c, o); cou(B, 0); T.piece([0, 1, 2, 3].map(i => ['c', x + 4 + i * 3.6, y - 12 + i * 3, 4.4]), f, { boucles: 1 }); gueule(T, ...B, 1.1, Math.max(.15, P.mord), c, o);
    for (let i = 0; i < 4; i++) T.piece([['c', x + 12 + i * 3, y - 6 + i * 2.2, 1.6]], rampe('#c9d3df'), { metal: 1 });
    if (usure) coups(T, [[x - 8, y - 5], ...(usure > 1 ? [[x + 2, y - 4], [x - 14, y + 1], [x + 24, y - 21]] : [])]);
  },
  // l'Hydre de Lerne, d'après un rendu 3D réaliste (CC0, voir hydre-images.js) : corps, pattes et têtes sont des découpes de cette image,
  // les cinq cous sont des tubes peints aux couleurs mesurées sur ses cous (dos brun sombre à taches, flanc brun, ventre fauve).
  // Tout est assemblé en grand puis pixelisé (méthode Codixel : bandes de lumière, teinte décalée, contour sélectif).
  hydre(T, ap, P, usure) { hydreStyle(T, P, usure); }


};

// ---------- l'Hydre de Lerne ----------
// Formes prises sur un rendu 3D réaliste (CC0, voir hydre-images.js), rendues dans le style d'une planche de pixel art classique :
// contour noir d'un pixel autour de chaque partie (les cous et les têtes se détachent les uns des autres), aplats sans tramage,
// dos vert sombre à reflets clairs sur l'arête tournée vers la lumière, ventre en plaques fauves avec un reflet blanc. Pattes raccourcies.
const IMG = {}; await Promise.all(['CORPS', 'JAMBEA', 'JAMBEB', 'JAMBED', 'TETE', 'MACHOIRE'].map(n => { const i = new Image(); i.src = HY[n].src; IMG[n] = i; return i.decode().catch(() => { }); }));
const ECH = .42, FS = .108, SOL = 898, MIL = 676, JAMBE = .62, BAISSE = 92; // pixels du jeu par unité R ; les pattes gardent 62 % de leur hauteur, le corps descend d'autant
const PAL = { noir: [10, 12, 9], v: [[14, 40, 26], [24, 66, 38], [40, 98, 48], [70, 138, 62], [134, 196, 92]], f: [[110, 72, 30], [184, 134, 58], [228, 198, 140], [255, 248, 226]], rouge: [[96, 18, 30], [190, 48, 70]], oeil: [226, 178, 52], blanc: [255, 250, 236], lueur: [214, 255, 138] };
const bas = n => HY[n].coin[1] + IMG[n].height / ECH;
// une partie de la référence ; les pattes : rotation à la hanche, puis tassées vers le pied
const pose = (q, n, a = 0, sy = 1) => { const p = HY[n], i = IMG[n]; q.save(); if (sy !== 1) { const pied = bas(n); q.translate(0, pied); q.scale(1, sy); q.translate(0, -pied); } if (p.pivot && a) { q.translate(...p.pivot); q.rotate(a); q.translate(-p.pivot[0], -p.pivot[1]); } q.drawImage(i, p.coin[0], p.coin[1], i.width / ECH, i.height / ECH); q.restore(); };
const NUQUE = [905, 250], AXE = Math.atan2(372 - 245, 1049 - 905);
const TETES5 = [
  { h: [815, 150], d: -.25, z: 1.05, b: [640, 430], c1: [40, -200], loin: 1 },
  { h: [965, 225], d: .02, z: 1.02, b: [650, 465], c1: [160, -70], loin: 1 },
  { h: [875, 330], d: .12, z: 1.08, b: [645, 500], c1: [30, -150], loin: 0 },
  { h: [1000, 425], d: .22, z: 1.1, b: [630, 535], c1: [140, 60], loin: 0 },
  { h: [865, 545], d: .42, z: 1.04, b: [615, 565], c1: [60, 110], loin: 0 }
];
const bez = (p0, p1, p2, p3, t) => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; };
// un cou : dos brun très sombre, flanc brun, plaques ventrales fauves séparées par un trait (couleurs proches de la référence, que le classement convertit)
function cou(q, b, c1, c2, h, A = 0, ph = 0) {
  // l'ondulation du serpent : une vague qui court du poitrail vers la tête, nulle aux deux bouts (le cou est tenu au corps et la tête vise)
  const N = 48, P0 = Array.from({ length: N + 1 }, (_, i) => bez(b, c1, c2, h, i / N)), P = P0.map(([x, y], i) => { const t = i / N, [xa, ya] = P0[Math.max(0, i - 1)], [xb, yb] = P0[Math.min(N, i + 1)], a = Math.atan2(yb - ya, xb - xa), o = A * Math.sin(Math.PI * t) ** 1.2 * Math.sin(6.283 * 1.25 * t - ph); return [x - Math.sin(a) * o, y + Math.cos(a) * o]; }), r = t => 38 - t * 17; q.lineCap = 'round'; q.lineJoin = 'round';
  for (let i = 0; i < N; i++) { const t = i / N, [x, y] = P[i], [x2, y2] = P[i + 1], R = r(t); q.strokeStyle = '#4a3020'; q.lineWidth = R * 2; q.beginPath(); q.moveTo(x, y); q.lineTo(x2, y2); q.stroke(); }
  for (let i = 0; i < N; i++) { const t = i / N, [x, y] = P[i], [x2, y2] = P[i + 1], R = r(t), a = Math.atan2(y2 - y, x2 - x), nx = -Math.sin(a), ny = Math.cos(a), s = ny >= 0 ? 1 : -1; q.strokeStyle = '#22150f'; q.lineWidth = R * .9; q.beginPath(); q.moveTo(x - nx * s * R * .5, y - ny * s * R * .5); q.lineTo(x2 - nx * s * R * .5, y2 - ny * s * R * .5); q.stroke(); }
  // plaques du ventre, sur le côté tourné vers le bas
  for (let i = 1; i < N; i += 3) { const t = i / N, [x, y] = P[i], [x2, y2] = P[i + 1], R = r(t), a = Math.atan2(y2 - y, x2 - x), nx = -Math.sin(a), ny = Math.cos(a), s = ny >= 0 ? 1 : -1, cx = x + nx * s * R * .42, cy = y + ny * s * R * .42; q.save(); q.translate(cx, cy); q.rotate(a); q.fillStyle = '#d6a466'; q.beginPath(); q.ellipse(0, 0, R * .72, R * .56, 0, 0, 6.283); q.fill(); q.fillStyle = '#f2d8a8'; q.beginPath(); q.ellipse(-R * .2, -R * .1 * s, R * .3, R * .22, 0, 0, 6.283); q.fill(); q.strokeStyle = '#a2682e'; q.lineWidth = 5; q.beginPath(); q.moveTo(R * .62, -R * .5); q.lineTo(R * .62, R * .5); q.stroke(); q.restore(); }
}
function tete(q, h, a, z, ouvre, mal, lueur) {
  q.save(); q.translate(...h); q.rotate(a); q.scale(z, z); q.translate(-NUQUE[0], -NUQUE[1]);
  if (ouvre > .05) { const [cx, cy] = HY.TETE.pivot; q.fillStyle = '#5a1018'; q.beginPath(); q.moveTo(cx - 6, cy); q.lineTo(cx + 132, cy + 46); q.lineTo(cx + 122, cy + 46 + ouvre * 95); q.closePath(); q.fill(); q.fillStyle = '#c23450'; q.beginPath(); q.moveTo(cx, cy + 8); q.lineTo(cx + 104, cy + 52 + ouvre * 40); q.lineTo(cx + 62, cy + 42 + ouvre * 52); q.closePath(); q.fill(); q.fillStyle = '#fbf6ea'; for (const [x, y, l] of [[cx + 114, cy + 42, 30], [cx + 92, cy + 34, 20]]) { q.beginPath(); q.moveTo(x - 6, y); q.lineTo(x + 6, y); q.lineTo(x + 1, y + l); q.closePath(); q.fill(); } }
  pose(q, 'MACHOIRE', ouvre * .62); pose(q, 'TETE');
  q.translate(HY.TETE.coin[0], HY.TETE.coin[1]);
  if (mal) { q.strokeStyle = '#0a0c09'; q.lineWidth = 9; q.beginPath(); q.moveTo(88, 98); q.lineTo(120, 110); q.stroke(); }
  else { q.fillStyle = lueur ? '#d6ff8a' : '#e2b234'; q.beginPath(); q.ellipse(104, 106, 15, 11, .5, 0, 6.283); q.fill(); q.fillStyle = '#0a0c09'; q.fillRect(101, 97, 7, 18); q.fillStyle = '#fffaec'; q.fillRect(94, 99, 6, 6); }
  q.restore();
}
// rend une couche en grand, la réduit (couverture > 50 %), classe chaque pixel dans la palette du style
const SS = 3;
function couche(T, P, dessin, o = { FS, MIL, SOL, classe }) {
  const W = T.W * SS, H = T.H * SS, c = couche.c ||= document.createElement('canvas'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const q = c.getContext('2d', { willReadFrequently: true }); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H);
  q.scale(SS, SS); q.translate(T.ox, T.oy + Math.min(1, P.y || 0) * T.k); q.rotate(rad((P.pen || 0) * .08)); q.scale(o.FS * T.k / 1.45, o.FS * T.k / 1.45); q.translate(-o.MIL, -o.SOL); dessin(q);
  const d = q.getImageData(0, 0, W, H).data, out = new Array(T.W * T.H).fill(null);
  for (let y = 0; y < T.H; y++) for (let x = 0; x < T.W; x++) {
    let r = 0, g = 0, b = 0, a = 0; for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const o = ((y * SS + j) * W + x * SS + i) * 4, al = d[o + 3]; if (al > 100) { r += d[o]; g += d[o + 1]; b += d[o + 2]; a++; } }
    if (a * 2 <= SS * SS) continue; r /= a; g /= a; b /= a; out[y * T.W + x] = o.classe(r, g, b);
  }
  return out;
}
function classe(r, g, b) {
  const M = Math.max(r, g, b) / 255, m = Math.min(r, g, b) / 255, l = (M + m) / 2, dd = M - m, s = dd ? dd / (1 - Math.abs(2 * l - 1)) : 0; let h = 0; if (dd) { const R = r / 255, G = g / 255, B = b / 255; h = M === R ? ((G - B) / dd) % 6 : M === G ? (B - R) / dd + 2 : (R - G) / dd + 4; h = (h * 60 + 360) % 360; }
  if (l > .86 && s < .5) return PAL.blanc;
  if (g > r * 1.15 && g > b * 1.2 && l > .45) return PAL.lueur;
  if ((h < 14 || h > 335) && s > .45 && l > .18) return l > .42 ? PAL.rouge[1] : PAL.rouge[0];
  if (h > 36 && h < 58 && s > .55 && l > .42) return PAL.oeil;
  if (h >= 16 && h <= 52 && s > .4 && l > .44) return l > .8 ? PAL.f[3] : l > .62 ? PAL.f[2] : PAL.f[1];
  if (h >= 16 && h <= 52 && s > .44 && l > .3) return PAL.f[0];
  if (l < .045) return PAL.noir;
  return l < .15 ? PAL.v[0] : l < .3 ? PAL.v[1] : PAL.v[2];
}
function hydreStyle(T, P, usure) {
  const av = P.av || 0, td = P.tete || [0, 0], m = P.mord || 0, w = (P.t || 0) * 6.283, jA = rad((P.jA?.[0] || 0) * .3), jR = rad((P.jR?.[0] || 0) * .3), ko = (P.pen || 0) < -12 && !P.av;
  // l'attaque : une ou deux têtes seulement frappent (la 4e, puis la 3e un peu après) ; elles s'arment (cou replié en S, tête reculée et levée, gueule béante),
  // puis se détendent d'un coup, cou tendu, mâchoire grande ouverte ; les autres reculent et sifflent. Au repos, chacune ondule et siffle à son heure.
  const fr = av > 0 ? av / 13 : 0, arme = av < 0 ? -av / 8 : 0, frappeur = { 3: [1, 66], 2: [.7, 160] };
  const H = TETES5.map((t, i) => { const ph = w + i * 1.7, k = ko ? 1 : 0, F = frappeur[i], f = F ? F[0] : 0, fA = Math.min(1, fr * f / (i === 2 ? .7 : 1)), aA = arme * f, siffle = Math.max(0, Math.sin(w * 2 + i * 2.3)) > .9 ? .35 : 0;
    const x = t.h[0] + Math.sin(ph) * 16 + Math.sin(ph * 2) * 5 + (F ? fA * F[1] - aA * 70 : -18 * (fr + arme)) + td[0] * 6 - k * 60;
    const y = t.h[1] + BAISSE + Math.cos(ph * 1.3) * 12 + (F ? fA * 40 - aA * 50 : 0) + td[1] * 6 + k * (300 - t.h[1] * .45);
    const D = ko ? 1.1 + i * .08 : t.d + Math.sin(ph + .6) * .1 + (F ? fA * .1 - aA * .55 : 0);
    const O = ko ? .6 : Math.max(siffle, F ? Math.max(aA * .75, fA, m * .6) : .2 * (fr + arme) + m * .2);
    return { ...t, H: [x, y], D, O: Math.min(1, O), A: ko ? 6 : F ? 30 * (1 - fA) + 34 * aA : 24, ph: w * 1 + i * 1.9, b: [t.b[0], t.b[1] + BAISSE] }; });
  const haut = f => q => { q.translate(0, BAISSE); f(q); };
  const couches = [];
  const tc = t => [q => cou(q, t.b, [t.b[0] + t.c1[0], t.b[1] + t.c1[1] * (ko ? .3 : 1)], [t.H[0] - Math.cos(t.D) * 150, t.H[1] - Math.sin(t.D) * 150], [t.H[0] + Math.cos(t.D) * 12, t.H[1] + Math.sin(t.D) * 12], t.A, t.ph), q => tete(q, t.H, t.D - AXE, t.z, t.O, P.mal > .5, P.lueur > .5)];
  for (const t of H.filter(t => t.loin)) couches.push(...tc(t));
  couches.push(q => { pose(q, 'JAMBEA', jA, JAMBE); pose(q, 'JAMBED', jR, JAMBE); q.save(); q.translate(0, BAISSE); pose(q, 'CORPS'); q.restore(); pose(q, 'JAMBEB', -jA, JAMBE); }); // corps et pattes : une seule couche, sans trait à la hanche
  for (const t of H.filter(t => !t.loin)) couches.push(...tc(t));
  rendStyle(T, P, usure, couches, { FS, MIL, SOL, classe }, PAL);
}

// le rendu commun aux créatures de style planche : chaque couche est contournée de noir, le dos reçoit sa bande d'écailles claires, les bords tournés vers la lumière montent d'un ton
function rendStyle(T, P, usure, couches, o, PAL) {
  const fond = new Array(T.W * T.H).fill(null), W = T.W, Hh = T.H, dans = (L, x, y) => x >= 0 && y >= 0 && x < W && y < Hh && L[y * W + x];
  for (const f of couches) {
    const L = couche(T, P, f, o);
    // contour noir autour de la couche, posé par-dessus ce qui est derrière
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (!L[y * W + x] && (dans(L, x - 1, y) || dans(L, x + 1, y) || dans(L, x, y - 1) || dans(L, x, y + 1))) fond[y * W + x] = PAL.noir;
    // le dos : une bande claire de deux pixels sous l'arête haute, coupée en écailles irrégulières (comme les plaques claires de la planche)
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const c = L[y * W + x]; if (!c || PAL.v.indexOf(c) < 0) continue; const d1 = !dans(L, x, y - 1), d2 = !d1 && !dans(L, x, y - 2), d3 = !d1 && !d2 && !dans(L, x, y - 3); if ((d2 || d3) && ((x * 7 + y * 3) % 11) > 2) L[y * W + x] = d2 ? PAL.v[3] : PAL.v[2]; }
    // liseré de lumière : l'arête haute et gauche monte d'un ton (vert) ou devient blanche (ventre)
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { let c = L[y * W + x]; if (!c) continue; if ((!dans(L, x, y - 1) || !dans(L, x - 1, y)) && dans(L, x + 1, y) && dans(L, x, y + 1)) { const i = PAL.v.indexOf(c), j = PAL.f.indexOf(c); if (i >= 0) c = PAL.v[Math.min(4, i + 2)]; else if (j >= 0 && j < 3) c = PAL.f[j + 1]; } fond[y * W + x] = c; }
  }
  // pixels isolés : retirés
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const c = fond[y * W + x]; if (c && c !== PAL.noir && !dans(fond, x - 1, y) && !dans(fond, x + 1, y) && !dans(fond, x, y - 1) && !dans(fond, x, y + 1)) fond[y * W + x] = null; }
  if (usure) for (const [x0, y0] of [[-8, -30], ...(usure > 1 ? [[2, -24], [-18, -20], [10, -36]] : [])]) for (let i = 0; i < 4; i++) { const x = T.ox + Math.round(x0 * T.k / 1.45) + i, y = T.oy + Math.round(y0 * T.k / 1.45) + i; if (dans(fond, x, y)) fond[y * W + x] = PAL.rouge[1]; if (dans(fond, x + 1, y)) fond[y * W + x + 1] = PAL.rouge[0]; }
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const c = fond[y * W + x]; if (c) T.pose(x, y, c); }
}

// ---------- Cerbère ----------
// D'après une gravure au trait (voir cerbere-images.js) : le chien de l'Hadès accroupi, prêt à bondir, la queue de serpent dressée.
// Même style que l'Hydre : contour noir, aplats, bande claire sur le dos ; pelage gris-violet charbonneux, gueules rouges, yeux de braise.
const IMC = {}; await Promise.all(['CORPS', 'JAMBE', 'TETE1', 'TETE2'].map(n => { const i = new Image(); i.src = CB[n].src; IMC[n] = i; return i.decode().catch(() => { }); }));
const PALC = { noir: [12, 9, 14], v: [[24, 17, 30], [44, 32, 54], [72, 56, 88], [108, 88, 126], [160, 138, 178]], f: [], rouge: [[110, 14, 24], [214, 44, 52]], oeil: [255, 128, 40], blanc: [255, 246, 232], lueur: [255, 232, 120] };
const poseC = (q, n, a = 0) => { const p = CB[n], i = IMC[n]; q.save(); if (p.pivot && a) { q.translate(...p.pivot); q.rotate(a); q.translate(-p.pivot[0], -p.pivot[1]); } q.drawImage(i, p.coin[0], p.coin[1], i.width / .5, i.height / .5); q.restore(); };
function classeC(r, g, b) {
  if (r > 235 && g > 225 && b > 205) return PALC.blanc;
  if (r > 240 && g > 235 && b > 120) return PALC.lueur;
  if (r > 150 && g < 90 && b < 110) return PALC.rouge[1];
  if (r > 200 && g > 150 && b < 110) return PALC.oeil;
  const l = (r + g + b) / 765; return l < .3 ? PALC.v[0] : l < .48 ? PALC.v[1] : l < .68 ? PALC.v[2] : PALC.v[3];
}
function cerbereStyle(T, P, usure) {
  // Cerbère debout sur ses quatre pattes : la gravure le montre assis, on relève l'arrière-train (le corps pivote autour de l'épaule),
  // la patte avant se redresse sous l'épaule, deux pattes arrière (tirées de la patte avant) portent la hanche ; l'arrière de chaque paire est plus sombre et passe derrière.
  const av = P.av || 0, td = P.tete || [0, 0], m = P.mord || 0, w = (P.t || 0) * 6.283, ko = (P.pen || 0) < -12 && !P.av, jA = rad((P.jA?.[0] || 0) * .35), jR = rad((P.jR?.[0] || 0) * .35);
  const EP = [619, 452], HA = [352, 520], LEVE = ko ? .02 : .11, MONTE = ko ? 20 : 62;
  const corps = f => q => { q.save(); q.translate(0, -MONTE + (P.y || 0) * 4); q.translate(...EP); q.rotate(LEVE); q.translate(-EP[0], -EP[1]); f(q); q.restore(); };
  const jambe = (ou, a) => q => { const p = CB.JAMBE.pivot; q.save(); q.translate(ou[0] - p[0], ou[1] - p[1]); q.translate(...p); q.rotate(a); q.translate(-p[0], -p[1]); poseC(q, 'JAMBE'); q.restore(); };
  // les têtes : celle du bas mord la première, celle du haut ensuite ; armé (tête qui recule et se lève, gueule béante), détente (projetée en avant, crocs plantés), retour
  const fr = av > 0 ? av / 13 : 0, arme = av < 0 ? -av / 8 : 0, FRAP = { 1: [1, 135], 0: [.75, 110] };
  const tete = (n, i, dx, dy) => q => { const ph = w + i * 2.1, F = FRAP[i], f = F ? F[0] : 0, fA = Math.min(1, fr * f / (i === 0 ? .75 : 1)), aA = arme * f, aboie = Math.max(0, Math.sin(w * 2 + i * 2.6)) > .88 ? .5 : 0;
    const O = ko ? .3 : Math.min(1, Math.max(aboie, F ? Math.max(aA * .9, fA, m * .7) : .3 * (fr + arme) + m * .3)), gro = F ? 0 : (fr + arme) * Math.sin(w * 9 + i) * 4;
    const x = dx + (F ? fA * F[1] - aA * 55 : -14 * (fr + arme)) + td[0] * 5 + Math.sin(ph) * 4 + gro - (ko ? 40 : 0), y = dy + Math.sin(ph * 1.3) * 7 + (F ? fA * 30 - aA * 40 : 0) + td[1] * 5 + (ko ? 150 - i * 20 : 0);
    const d = ko ? .55 + i * .1 : (F ? fA * .18 - aA * .32 : 0) + Math.sin(ph * .8) * .05 - O * .06;
    q.save(); q.translate(x, y); const p = CB[n].pivot; q.translate(...p); q.rotate(d); q.scale(1.18, 1.18); q.translate(-p[0], -p[1]);
    const [ex, ey, mx, my] = n === 'TETE1' ? [1040 - 140, 124, 1040 - 92, 168] : [1040 - 172, 330, 1040 - 118, 420];
    // la gueule : l'intérieur rouge s'ouvre sous la tête, crocs du haut et du bas
    poseC(q, n);
    if (O > .05) { q.fillStyle = '#d02c34'; q.beginPath(); q.moveTo(mx - 46, my - 18); q.lineTo(mx + 46, my - 14); q.lineTo(mx + 30, my - 18 + 96 * O); q.closePath(); q.fill(); q.fillStyle = '#5a0c14'; q.beginPath(); q.moveTo(mx - 30, my - 20); q.lineTo(mx + 30, my - 18); q.lineTo(mx + 18, my - 14 + 70 * O); q.closePath(); q.fill();
      q.fillStyle = '#fff6e8'; for (const [fx, fy, l] of [[mx + 34, my - 14, 22], [mx + 10, my - 22, 16]]) { q.beginPath(); q.moveTo(fx - 6, fy); q.lineTo(fx + 6, fy); q.lineTo(fx, fy + l); q.closePath(); q.fill(); } for (const fx of [mx + 26, mx + 4]) { const fy = my - 18 + 88 * O; q.beginPath(); q.moveTo(fx - 5, fy); q.lineTo(fx + 5, fy); q.lineTo(fx, fy - 16); q.closePath(); q.fill(); } }
    q.fillStyle = P.mal > .5 ? '#181018' : P.lueur > .5 ? '#fffa90' : '#ffc030'; q.beginPath(); q.ellipse(ex, ey, 13, 9, 0, 0, 6.283); q.fill(); q.restore(); };
  const couches = [corps(tete('TETE1', 2, -120, -78)), jambe([HA[0] + 30, 712 - 282], .78 - jR), corps(jambe([EP[0] + 24, EP[1] + 8], .52 - jA)),
    q => { corps(q2 => poseC(q2, 'CORPS'))(q); jambe([HA[0] - 10, 712 - 272], .9 + jR)(q); corps(jambe(EP, .42 + jA))(q); },
    corps(tete('TETE1', 0, 0, 0)), corps(tete('TETE2', 1, 0, 0))];
  rendStyle(T, P, usure, couches, { FS: .1, MIL: 545, SOL: 724, classe: P.lueur > .5 ? (r, g, b) => { const c = classeC(r, g, b); return c === PALC.oeil ? PALC.lueur : c; } : classeC }, PALC);
}
