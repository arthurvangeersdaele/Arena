// Têtes et corps des monstres. Même technique que sprites.js : des formes ombrées et cernées de noir.
import { rampe, hex, rad, bout, NOIR, PX, PY } from '../../commun/combat/sprites.js?v=344';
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
  cerbere(T, ap, P, usure) {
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
  // serpent à cinq têtes
  hydre(T, ap, P, usure) {
    const c = rampe(ap.peau), v = rampe(ap.cheveux), x = PX - 8 + P.av * .6, y = PY - 12 + P.y, oeil = hex(P.lueur > .5 ? '#ffffff' : ap.aura), mal = P.mal > .5;
    const q = []; for (let i = 0; i <= 10; i++) q.push([x - 10 - i * 2.6, PY - 4 - Math.sin(i * .62) * 7, 5.4 - i * .45]); T.piece(q.slice(0, -1).map((a, i) => ['k', ...a, ...q[i + 1]]), c, { plis: (a, b) => (a + b) % 7 === 0 ? 1 : 0 });
    const cous = [[-12, -50, 1, .75], [4, -57, 1, .8], [17, -24, 1, .75], [20, -50, 0, .9], [26, -36, 0, .95]];
    const tete = cous.map(([a, b], i) => { const w = P.t * 6.28 + i * 1.3, k = P.av * .5; return [x + a + Math.sin(w) * 2 + k * (1 + i * .2) + P.tete[0], y + b + 8 + Math.cos(w) * 1.6 - P.pen * -.25 + P.tete[1]]; });
    const cou = i => { const [hx, hy] = tete[i], n = cous[i][2], l = []; for (let k = 0; k <= 9; k++) { const t = k / 9, e = Math.sin(t * Math.PI) * (i < 2 ? -9 : 7) * (i === 2 ? -.6 : 1); l.push([x + 2 + i * 1.5 + (hx - 4 - x - 2 - i * 1.5) * t + e * .6, y - 4 + (hy + 2 - y + 4) * t + (t < 1 ? Math.sin(t * 3.14) * 4 : 0), 5 - t * 1.7]); } T.piece(l.slice(0, -1).map((a, k) => ['k', ...a, ...l[k + 1]]), c, { sombre: n, plis: (a, b) => (a * 2 + b * 3) % 9 === 0 ? 1 : 0 }); gueule(T, hx, hy, cous[i][3], Math.max(.12, P.mord * (.6 + i * .1)), n ? c : v, { oeil, mal }); for (const u of [-5, -2]) T.piece([['p', [[hx + u, hy - 4], [hx + u - 3, hy - 9], [hx + u + 2, hy - 5]]]], rampe('#d8432f'), { sombre: n }); };
    cou(0); cou(1); cou(2); T.piece([['e', x, y + 1, 18, 12], ['e', x + 10, y + 3, 12, 10]], c, { plis: (a, b) => (a + b * 2) % 8 === 0 ? 1 : 0 }); T.piece([['e', x + 12, y + 5, 7, 6.6]], v, { plis: (a, b) => b % 4 === 0 ? 1 : 0 }); cou(3); cou(4);
    for (const [a, n] of [[-9, 1], [13, 0]]) { T.piece([['e', x + a, PY - 1, 7, 3.2]], c, { sombre: n }); T.pts([[x + a + 6, PY], [x + a + 3, PY + 1], [x + a, PY + 1]], BLANC); }
    if (usure) coups(T, [[x - 9, y - 4], ...(usure > 1 ? [[x + 1, y - 2], [x + 12, y - 1], [x - 4, y + 3]] : [])]);
  }
};
