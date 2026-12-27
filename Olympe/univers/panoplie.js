// Armes, coiffes et tenues des nouveaux personnages. Même technique que sprites.js : des pièces ombrées et cernées de noir.
const R0 = {}; export const R = (h, rampe) => R0[h] ||= rampe(h);
// h = { T, q(l, w), manche(a, b, pal, r), poly(pts, pal, o), ampe } : l = distance le long de l'arme, w = écart
const rond = (h, l, w, r, c, o = {}) => h.T.piece([['c', ...h.q(l, w), r]], h.r(c), o), feu = (h, l) => { h.poly([[l - 2, -2.4], [l + 2, -2], [l + 2, 2], [l - 2, 2.4]], h.r('#3a1a0c'), {}); h.poly([[l + 1, -1.6], [l + 2.6, -1], [l + 2.6, 1], [l + 1, 1.6]], h.r('#f08a2a'), { contour: false }); h.T.feu = h.q(l + 2, 0); }; // la braise au bout ; la flamme vivante est dessinée par-dessus pendant le jeu (commun/combat/flamme.js)
const BO = '#7a5230', OR = '#d9a53a', FE = '#b9c3cf';
export const ARMES = {
  torche(h) { h.manche(-8, 13, h.r(BO), 1.2); rond(h, 14, 0, 2.6, OR, { metal: 1 }); feu(h, 16); },
  fenouil(h) { h.manche(-10, 18, h.r('#6f8f45'), 1.2); feu(h, 18); },
  faucille(h) { h.manche(-4, 5, h.r(BO), 1.3); h.poly([[5, -1], [12, -7], [19, -6], [23, 0], [22, 7], [19, 2], [15, -2], [11, -1], [6, 2]], h.r(OR)); },
  faux(h) { h.manche(-20, 24, h.r(BO), 1.2); h.poly([[22, -1], [26, -2], [27, 8], [23, 18], [15, 24], [20, 15], [21, 6]], h.r(FE)); },
  thyrse(h) { h.manche(-16, 17, h.r(BO), 1); for (const [l, w] of [[17, -2], [17, 2], [20, -3], [20, 3], [23, 0], [20, 0]]) rond(h, l, w, 2.2, '#8a5a34'); for (const [l, w] of [[12, -3], [9, 3], [5, -3]]) rond(h, l, w, 1.8, '#567536'); },
  syrinx(h) { for (let i = 0; i < 5; i++) h.poly([[2, -5 + i * 2.4], [14 - i * 1.7, -5 + i * 2.4], [14 - i * 1.7, -3 + i * 2.4], [2, -3 + i * 2.4]], h.r('#c9a45a'), {}); h.poly([[4, -6], [6, -6], [6, 7], [4, 7]], h.r('#7a5230'), {}); },
  pavots(h) { for (const w of [-4, 0, 4]) { h.poly([[-4, w * .3 - .6], [12, w - .6], [12, w + .6], [-4, w * .3 + .6]], h.r('#6f8f45'), {}); rond(h, 14, w, 2.8, h.ap.aura); } },
  roue(h) { h.T.piece([['c', ...h.q(7), 8]], h.r(OR), { metal: 1 }); h.T.piece([['c', ...h.q(7), 5.6]], h.r('#4a2a20'), {}); for (const a of [0, 1.57, 3.14, 4.71]) h.T.piece([['k', ...h.q(7), .6, ...h.q(7 + Math.cos(a) * 6, Math.sin(a) * 6), .6]], h.r(OR), { contour: false }); rond(h, 7, 0, 1.8, OR, { metal: 1 }); },
  couronne(h) { for (let i = 0; i < 11; i++) { const a = -2.6 + i * .52; h.T.piece([['e', ...h.q(8 + Math.cos(a) * 7, Math.sin(a) * 7), 2.4, 1.8]], h.r(OR), { metal: 1 }); } },
  aiguiere(h) { h.poly([[0, -3], [6, -5], [11, -2], [15, -3], [15, 3], [11, 2], [6, 5], [0, 3]], h.r('#b9c3cf')); },
  serpent(h) { h.manche(-18, 20, h.r(BO), 1.2); for (let i = 0; i < 22; i++) h.T.piece([['c', ...h.q(-8 + i * 1.25, Math.sin(i * .62) * 3.4), 1.5]], h.r('#6f9a6a'), {}); rond(h, 20, 2, 2.4, '#6f9a6a'); },
  chaine(h) { for (let i = 0; i < 6; i++) h.T.piece([['e', ...h.q(1 + i * 3.6, i % 2), 2.4, 1.8]], h.r(FE), { metal: 1 }); },
  baton(h) { h.manche(-18, 19, h.r(BO), 1.3); },
  rouleau(h) { h.poly([[0, -3], [15, -3], [15, 3], [0, 3]], h.r('#eadcb8'), {}); for (const l of [0, 15]) h.poly([[l - 1, -5], [l + 1, -5], [l + 1, 5], [l - 1, 5]], h.r(BO), {}); },
  lanterne(h) { h.manche(-1, 6, h.r(OR), .8); h.poly([[6, -5], [8, -5], [8, 5], [6, 5]], h.r(OR)); h.poly([[8, -4], [17, -4], [17, 4], [8, 4]], h.r('#f7dc8c'), {}); h.poly([[17, -5], [19, -5], [19, 5], [17, 5]], h.r(OR)); },
  equerre(h) { h.poly([[0, -2], [18, -2], [18, 1], [3, 1], [3, 13], [0, 13]], h.r(OR)); },
  solide(h) { h.poly([[4, -6], [11, -7], [16, 0], [11, 7], [4, 6], [1, 0]], h.r(OR)); },
  coupe(h) { h.manche(0, 5, h.r(OR), 1); h.poly([[5, -2], [13, -6], [13, 6], [5, 2]], h.r(OR)); },
  levier(h) { h.manche(-10, 24, h.r(BO), 1.6); h.poly([[22, -2], [27, -3], [27, 3], [22, 2]], h.r(OR)); },
  compas(h) { h.poly([[17, -1], [19, 0], [0, 6], [0, 4]], h.r(OR)); h.poly([[19, 0], [17, 1], [0, -4], [0, -6]], h.r(OR)); rond(h, 18, 0, 2.2, OR, { metal: 1 }); },
  hydrie(h) { h.poly([[0, -4], [8, -6], [13, -2], [16, -3], [16, 3], [13, 2], [8, 6], [0, 4]], h.r('#a9542b'), {}); },
  colis(h) { h.poly([[1, -6], [13, -6], [13, 6], [1, 6]], h.r('#b98a58'), {}); h.poly([[6, -6], [8, -6], [8, 6], [6, 6]], h.r('#d8763a'), { contour: false }); },
  molette(h) { h.manche(-6, 14, h.r(FE), 1.4); h.poly([[13, -4], [20, -5], [20, -2], [16, 0], [20, 2], [20, 5], [13, 4]], h.r(FE)); },
  cle(h) { h.manche(-6, 17, h.r(OR), 1.3); for (const [l, w] of [[12, 3], [16, 3]]) h.poly([[l - 1.4, 0], [l + 1.4, 0], [l + 1.4, w + 3], [l - 1.4, w + 3]], h.r(OR)); for (const [l, w] of [[-9, -3], [-9, 3], [-13, 0]]) rond(h, l, w, 3, OR, { metal: 1 }); },
  rose(h) { h.manche(-12, 16, h.r('#4f7a3c'), .8); for (const [l, w] of [[-4, 2], [2, -2], [8, 2]]) h.poly([[l - 1, 0], [l + 1, w * 1.6], [l + 2, 0]], h.r('#3b5a2c'), {}); rond(h, 18, 0, 4.2, '#d94f78'); rond(h, 18.6, -.6, 2.2, '#f09ab4', { contour: false }); },
  baguette(h) { h.poly([[-6, -2], [20, -2.4], [23, 0], [20, 2.4], [-6, 2]], h.r('#d49a52'), {}); for (const l of [0, 6, 12]) h.poly([[l, -1.6], [l + 3, 1.6], [l + 2, 1.8], [l - 1, -1.4]], h.r('#f5deb4'), { contour: false }); }
};
// c = { T, at(x, y), tx, ty, r(hex), ap, P }
const feuil = (c, l, col) => { for (const [x, y, r] of l) c.T.piece([['e', c.tx + x, c.ty + y, r || 2.8, (r || 2.8) * .72]], c.r(col), {}); }, p = (c, l, col, o = {}) => c.T.piece([['p', l.map(v => c.at(...v))]], c.r(col), o);
export const COIFFES = {
  vigne(c) { feuil(c, [[-9, -3], [-6, -7], [-1, -9], [4, -9], [8, -6]], '#567536'); for (const [x, y] of [[-8, 1], [-10, 3], [-7, 4], [9, -3], [10, 0]]) c.T.piece([['c', c.tx + x, c.ty + y, 2]], c.r('#7a4a78'), {}); },
  ble(c) { for (const [x, y, a] of [[-9, -5, -14], [-6, -8, -18], [-1, -10, -20], [4, -10, -19], [8, -7, -15]]) p(c, [[x - 1.5, y + 2], [x - 2.5, a + 4], [x + (x > 0 ? 2 : -2), a], [x + 2.5, a + 4], [x + 1.5, y + 2]], OR); feuil(c, [[-8, -3], [0, -7], [8, -5]], '#78964c'); },
  roses(c) { for (const [x, y] of [[-8, -4], [-4, -8], [2, -9], [7, -7]]) c.T.piece([['c', c.tx + x, c.ty + y, 2.6]], c.r('#d97a78'), {}); },
  voile(c) { p(c, [[9, -7], [5, -12], [-3, -14], [-11, -10], [-14, -1], [-15, 12], [-12, 19], [-6, 16], [-6, 4], [-5, -3], [1, -7]], c.ap.voile || c.ap.tissu, { plis: (x, y) => (x * 2 + (y >> 2)) % 7 < 2 ? 1 : 0 }); },
  capuche(c) { p(c, [[10, -7], [6, -13], [-2, -15], [-10, -11], [-13, -2], [-12, 9], [-5, 11], [-4, 4], [-5, -3], [0, -8]], c.ap.voile || c.ap.tissu, { plis: (x, y) => (x - y + 400) % 5 === 0 ? 1 : 0 }); },
  lunes(c) { for (let x = -9; x <= 9; x++) c.T.px(...c.at(x, -5 - Math.round((1 - (x / 9) ** 2) * 1.5)), c.r(FE)[1]); c.T.piece([['c', c.tx + 2, c.ty - 13, 4]], c.r('#dfe6ee'), { metal: 1 }); for (const s of [-1, 1]) p(c, [[2 + s * 6, -17], [2 + s * 10, -13], [2 + s * 6, -9], [2 + s * 7, -13]], '#dfe6ee'); },
  tempes(c) { p(c, [[-4, -3], [-9, -14], [-14, -17], [-13, -11], [-16, -10], [-13, -6], [-14, -3], [-8, 0]], c.ap.plumage || '#dfe6ee', { plis: (x, y) => (x + y) % 4 === 0 ? 1 : 0 }); },
  ocornes(c) { for (const [a, n] of [[-5, 1], [4, 0]]) p(c, [[a - 2, -7], [a - 4, -13], [a - 9, -17], [a - 14, -14], [a - 10, -14], [a - 5, -11], [a + 2, -6]], '#cdb892', { sombre: n }); p(c, [[-6, -1], [-15, -4], [-12, 1], [-6, 3]], c.ap.peau); },
  montagne(c) { for (const [x, h, w] of [[-7, -17, 5], [6, -16, 5], [0, -22, 6]]) { p(c, [[x - w, -5], [x, h], [x + w, -5]], '#75624e'); p(c, [[x - 2, h + 5], [x, h], [x + 2, h + 5]], '#f0f0ea', { contour: false }); } feuil(c, [[-9, -4], [-4, -6], [3, -6], [9, -5]], '#78964c'); },
  diademe(c) { for (let x = -9; x <= 9; x++) { const y = -5 - Math.round((1 - (x / 9) ** 2) * 1.5); c.T.px(...c.at(x, y), c.r(OR)[1]); c.T.px(...c.at(x, y + 1), c.r(OR)[2]); } p(c, [[0, -7], [3, -13], [6, -7]], OR, { metal: 1 }); c.T.piece([['c', c.tx + 3, c.ty - 8, 1.6]], c.r(c.ap.aura), {}); },
  coquille(c) { for (const [x, y, r] of [[-7, -6, 2.6], [-2, -9, 3], [4, -9, 2.6], [8, -6, 2]]) c.T.piece([['c', c.tx + x, c.ty + y, r]], c.r(x % 2 ? '#e8d9cf' : '#d99a8c'), { metal: 1 }); },
  royale(c) { for (let x = -9; x <= 9; x++) { const y = -5 - Math.round((1 - (x / 9) ** 2) * 1.5); c.T.px(...c.at(x, y + 1), c.r(OR)[2]); } for (const [x, h] of [[-7, -13], [-2, -17], [3, -19], [8, -14]]) p(c, [[x - 2.6, -6], [x, h], [x + 2.6, -6]], OR, { metal: 1 }); for (const [x, y, k] of [[-9, -4, '#e88aa8'], [-5, -7, '#fbf3ee'], [0, -8, '#d94f78'], [5, -8, '#fbf3ee'], [9, -5, '#e88aa8']]) { c.T.piece([['c', c.tx + x, c.ty + y, 2.7]], c.r(k), {}); c.T.px(...c.at(x, y), c.r(OR)[0]); } },
  velo(c) { p(c, [[-11, -3], [-10, -10], [-5, -15], [3, -15], [9, -11], [11, -4], [0, -5]], '#e0b63c', { metal: 1 }); for (const x of [-5, 0, 5]) p(c, [[x - 1, -8], [x, -13], [x + 1.6, -8]], '#3a3326', { contour: false }); c.T.pts([c.at(-5, 2), c.at(-4, 4), c.at(-2, 6), c.at(0, 8)], [40, 34, 26]); },
  soudure(c) { p(c, [[-9, -8], [9, -9], [9, -5], [-9, -4]], '#4a3526'); for (const x of [2, 8]) { c.T.piece([['c', c.tx + x, c.ty - 7, 3]], c.r('#b5894e'), { metal: 1 }); c.T.piece([['c', c.tx + x, c.ty - 7, 1.7]], c.r('#4f7f86'), { contour: false }); } },
  toque(c) { p(c, [[-8, -4], [-9, -10], [8, -11], [8, -5]], '#f2efe6'); for (const [x, y, r] of [[-7, -15, 5], [0, -18, 6], [7, -15, 5]]) c.T.piece([['c', c.tx + x, c.ty + y, r]], c.r('#fbf9f2'), {}); p(c, [[-8, -10], [8, -11], [6, -16], [-6, -16]], '#fbf9f2', { contour: false }); }
};
