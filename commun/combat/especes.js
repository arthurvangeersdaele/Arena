// Les autres espèces de familiers, dessinées à la main pixel par pixel : grosse tête, corps rond, pattes à part. Chaque pièce a son propre contour noir, puis on les empile (pattes du fond, queue, corps, pattes de devant, tête).
// o : q queue, t tête [x, y], p quatre pattes, s assis, c couché, g gueule, l langue, d dos, clos yeux fermés
const W = 56, H = 44, CONTOUR = [20, 16, 26];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const clair = c => mix(c, [255, 250, 235], .35), sombre = c => mix(c, [20, 14, 30], .32);
// lettres : b robe, l robe claire, d robe sombre, w ventre, p rose (oreille), n nez, e œil, h reflet, y iris, m museau, M museau sombre, k taches, g lunettes, G reflet, c corne, f sabot, q queue, r rose vif
function palette(R) {
  const b = hex(R.dos), w = hex(R.ventre || R.dos), m = hex(R.museau || R.ventre || R.dos), q = hex(R.queue || R.oreille || R.dos);
  return { b, l: clair(b), d: sombre(b), w, p: hex(R.oreille || '#f2a0b0'), n: hex(R.nez || '#e07888'), e: [20, 16, 26], h: [255, 255, 255], y: hex(R.oeil || '#14101a'), m, M: sombre(m), k: hex(R.taches || '#3a2414'), g: [16, 16, 24], G: [170, 184, 220], c: [239, 226, 192], f: [44, 30, 22], q, Q: sombre(q), r: [244, 150, 160] };
}
// une pièce : des lignes de lettres, « . » est vide ; fond : la pièce est de l'autre côté du corps, un ton plus sombre
function colle(img, P, grille, x0, y0, fond) {
  const h = grille.length, w = Math.max(...grille.map(r => r.length)), plein = (x, y) => y >= 0 && y < h && x >= 0 && x < w && !!grille[y][x] && grille[y][x] !== '.', px = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; img[i] = c[0]; img[i + 1] = c[1]; img[i + 2] = c[2]; img[i + 3] = 255; };
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (!plein(x, y) && (plein(x - 1, y) || plein(x + 1, y) || plein(x, y - 1) || plein(x, y + 1))) px(x0 + x, y0 + y, CONTOUR);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (plein(x, y)) { const c = P[grille[y][x]] || P.b; px(x0 + x, y0 + y, fond ? sombre(c) : c); }
}
const toile = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const dessine = (R, pieces, P0) => { const c = toile(), g = c.getContext('2d'), im = g.createImageData(W, H), P = P0 || palette(R); for (const [gr, x, y, fond, pal] of pieces) colle(im.data, pal ? palette(pal) : P, gr, x, y, fond); g.putImageData(im, 0, 0); return c; };
const rd = Math.round, jambe = (v, k = 1.6) => [rd((v || 0) * k), (v || 0) > .35 ? -1 : 0];
const retouche = (gr, l) => { const r = gr.map(s => s.split('')); for (const [x, y, c] of l) if (r[y]?.[x] !== undefined) r[y][x] = c; return r.map(s => s.join('')); }; // yeux fermés, gueule ouverte…

// ---------- le chat : tête ronde, oreilles pointues roses dedans, queue en crochet ----------
const CHAT = {
  tete: ['.b.......b..', '.pb.....bpb.', 'bppbbbbbbppb', 'bbbbbbbbbbbb', 'lbbbbbbbheb.', 'bbbbbbbbyebw', 'bbbbbbbbbbww', 'bbbbbbbwwwnw', '.bbbbbwwwwww', '..bbbbbwwww.', '...bbbbbb...'],
  corps: ['..lllllllll..', '.lbbbbbbbbbb.', 'bbbbbbbbbbbbb', 'bbbbbbbbbbbbb', 'dbbbbbbbbwwwb', 'ddbbbbbbwwwwd', '.ddddddddddd.'],
  assis: ['...bbbb..', '..bbbbbb.', '.bbbbbbww', 'bbbbbbwww', 'bbbbbbwww', 'bbbbbbbww', 'lbbbbbbbw', 'bbbbbbbbb', 'dbbbbbbbb', 'ddbbbbbbd', '.dddddddd'],
  couche: ['...lllllllll...', '.lbbbbbbbbbbbl.', 'bbbbbbbbbbbbbbb', 'dbbbbbbbbbbwwwb', '.dddddddddddddd'],
  jambe: ['bbb', 'bbb', 'bbb', 'bbb', 'bbb', 'lll'], patte: ['llll'],
  queue: ['...bb', '..bb.', '.bb..', 'bb...', 'bb...', 'bb...', '.bb..', '..bb.', '...b.'],
  queueHaut: ['.bb..', 'bb...', 'bb...', 'bb...', '.bb..', '..bb.', '...bb', '....b'],
  queueSol: ['.bbbbbb', 'bb.....']
};
function chatPieces(o, dx = 0, pal = null) {
  const { t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, d = 0, clos = 0, q = 0 } = o, A = CHAT, x = v => v + dx;
  let tete = A.tete; if (clos) tete = retouche(tete, [[8, 4, 'b'], [9, 4, 'b'], [8, 5, 'e'], [9, 5, 'e']]); if (g) tete = retouche(tete, [[9, 8, 'e'], [10, 8, 'e'], [9, 9, 'r']]); if (l) tete = retouche(tete, [[10, 9, 'r'], [10, 10, 'r']]);
  const tx = rd(t[0] * .6), ty = rd(-t[1] * .35), b = d > .7 ? 1 : 0, j = i => jambe(p[i]);
  if (c) return [[A.queueSol, x(6), 37, 0, pal], [A.couche, x(12), 34, 0, pal], [A.patte, x(25), 38, 0, pal], [tete, x(23 + tx), 27 + ty, 0, pal]];
  if (s) return [[A.queueSol, x(9), 37, 0, pal], [A.assis, x(16), 28, 0, pal], [A.patte, x(15), 38, 0, pal], [A.jambe, x(21), 33, 0, pal], [A.jambe, x(23), 33, 0, pal], [tete, x(17 + tx), 18 + ty, 0, pal]];
  return [[A.jambe, x(15 + j(2)[0]), 33 + j(2)[1], 1, pal], [A.jambe, x(21 + j(0)[0]), 33 + j(0)[1], 1, pal], [q > .6 ? A.queueHaut : A.queue, x(8), 18 + b, 0, pal], [A.corps, x(12), 26 + b, 0, pal],
    [A.jambe, x(13 + j(3)[0]), 33 + j(3)[1], 0, pal], [A.jambe, x(23 + j(1)[0]), 33 + j(1)[1], 0, pal], [tete, x(23 + tx), 18 + ty + b, 0, pal]];
}
export const chat = (R, o = {}) => dessine(R, chatPieces(o));
// deux chattes : la seconde un peu derrière, décalée dans ses gestes
export const chats = (R, o = {}) => { const b = { ...o, t: [o.t?.[0] || 0, -(o.t?.[1] || 0)], q: o.q > .6 ? 0 : 1, p: (o.p || [0, 0, 0, 0]).map(v => -v), clos: o.clos && !o.s }; return dessine(R.a, [...chatPieces(b, -10, R.b), ...chatPieces(o, 5, R.a)]); };

// ---------- le chihuahua : tête en pomme, immenses oreilles, gros yeux, pattes fines ----------
const CHI = {
  tete: ['b..........b', 'bb........bb', 'bpb......bpb', 'bppb....bppb', '.bppbbbbppb.', '.bbbbbbbbbbb', 'lbbbbbbhebbb', 'bbbbbbbeyeb.', 'bbbbbbbbbbmm', '.bbbbbbmmmmn', '..bbbbbmmmm.', '...bbbbb....'],
  corps: ['.lllllllll.', 'lbbbbbbbbbl', 'bbbbbbbbbbb', 'dbbbbbbwwwb', '.ddddwwwwd.'],
  assis: ['..bbbb..', '.bbbbbbw', 'bbbbbbww', 'bbbbbbww', 'lbbbbbbw', 'bbbbbbbb', 'dbbbbbbb', 'ddbbbbbd', '.ddddddd'],
  couche: ['..lllllllll..', '.lbbbbbbbbbl.', 'dbbbbbbbbwwwb', '.ddddddddddd.'],
  jambe: ['bb', 'bb', 'bb', 'bb', 'bb', 'bb', 'll'], patte: ['lll'],
  queue: ['..b', '.bb', 'bb.', 'b..', 'b..', 'bb.'], queueHaut: ['b..', 'bb.', '.b.', '.bb', '..b'], queueSol: ['bbbb.']
};
export function chihuahua(R, o = {}) {
  const { t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, d = 0, clos = 0, q = 0 } = o, A = CHI;
  let tete = A.tete; if (clos) tete = retouche(tete, [[7, 6, 'b'], [8, 6, 'b'], [7, 7, 'e'], [8, 7, 'e'], [9, 7, 'b']]); if (g) tete = retouche(tete, [[8, 10, 'e'], [9, 10, 'e'], [9, 11, 'r']]); if (l) tete = retouche(tete, [[9, 11, 'r'], [10, 11, 'r']]);
  const tx = rd(t[0] * .6), ty = rd(-t[1] * .35), b = d > .7 ? 1 : 0, j = i => jambe(p[i], 1.4);
  if (c) return dessine(R, [[A.queueSol, 9, 37], [A.couche, 13, 35], [A.patte, 24, 38], [tete, 22 + tx, 27 + ty]]);
  if (s) return dessine(R, [[A.queueSol, 11, 38], [A.assis, 16, 30], [A.patte, 15, 38], [A.jambe, 21, 32], [A.jambe, 23, 32], [tete, 17 + tx, 19 + ty]]);
  return dessine(R, [[A.jambe, 15 + j(2)[0], 32 + j(2)[1], 1], [A.jambe, 21 + j(0)[0], 32 + j(0)[1], 1], [q > .6 ? A.queueHaut : A.queue, 11, 22 + b], [A.corps, 13, 28 + b], [A.jambe, 14 + j(3)[0], 32 + j(3)[1]], [A.jambe, 22 + j(1)[0], 32 + j(1)[1]], [tete, 21 + tx, 17 + ty + b]]);
}

// ---------- la vache naine : gros museau, cornes, oreilles en ailes, lunettes de soleil ----------
const VACHE = {
  tete: ['....c.....c...', '...cc.....cc..', 'pp.bbbbbbbb.pp', 'ppbbbbbbbbbbpp', '..bbbbbbbbbb..', '..bggggbggggb.', '..bgGggbgGggb.', '..bbggbbbggbb.', '..bbbbbbbbbb..', '.mmmmmmmmmmmm.', 'mmmmmmmmmmmmmm', 'mmnmmmmmmmmnmm', 'mmmmmmmmmmmmmm', '.mmmmmmmmmmmm.', '..MMMMMMMMMM..'],
  corps: ['..lllllllllllll..', '.lbbbbbkkbbbbbbbl', 'bbbbbbkkkkbbbbbbb', 'bkkbbbbkkbbbbbbbb', 'bkkkbbbbbbbbkkbbb', 'dbkbbbbbbbbkkkbbd', 'ddbbbbbbbbbbbbbdd', '.ddddddpppddddd..'],
  assis: ['...bbbbbb..', '..bbbbkkbb.', '.bbbbkkkbbb', 'bbbbbbbbbbb', 'bkkbbbbbbbb', 'bkkkbbbbbbb', 'dbbbbbbbbbb', 'ddbbbbbbbbd', '.dddddddddd'],
  couche: ['...lllllllllll...', '.lbbbbbkkbbbbbbl.', 'bbkkbbkkkkbbbbbbb', 'dbkkbbbbbbbbkkbbd', '.ddddddddddddddd.'],
  jambe: ['bbb', 'bbb', 'bbb', 'bbb', 'fff'], patte: ['fff'],
  queue: ['bb', '.b', '.b', '.b', '.b', 'qq', 'qq'], queueHaut: ['bb.', '.bb', '..b', '..b', '.qq', '.qq'], queueSol: ['bbbbqq']
};
export function vache(R, o = {}) {
  const { t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, d = 0, q = 0 } = o, A = VACHE;
  let tete = A.tete; if (g) tete = retouche(tete, [[4, 13, 'e'], [5, 13, 'e'], [6, 13, 'e'], [7, 13, 'e'], [8, 13, 'e'], [9, 13, 'e']]); if (l) tete = retouche(tete, [[6, 14, 'r'], [7, 14, 'r']]);
  const tx = rd(t[0] * .6), ty = rd(-t[1] * .35), b = d > .7 ? 1 : 0, j = i => jambe(p[i], 1.3);
  if (c) return dessine(R, [[A.queueSol, 3, 37], [A.couche, 8, 34], [A.patte, 22, 38], [tete, 21 + tx, 24 + ty]]);
  if (s) return dessine(R, [[A.queueSol, 6, 37], [A.assis, 12, 30], [A.patte, 11, 38], [A.jambe, 19, 34], [A.jambe, 22, 34], [tete, 16 + tx, 17 + ty]]);
  return dessine(R, [[A.jambe, 10 + j(2)[0], 34 + j(2)[1], 1], [A.jambe, 21 + j(0)[0], 34 + j(0)[1], 1], [q > .6 ? A.queueHaut : A.queue, 6, 27 + b], [A.corps, 7, 26 + b], [A.jambe, 8 + j(3)[0], 34 + j(3)[1]], [A.jambe, 19 + j(1)[0], 34 + j(1)[1]], [tete, 21 + tx, 16 + ty + b]]);
}

// ---------- la souris : boule grise, ventre blanc, grandes oreilles roses, longue queue rose ----------
const SOURIS = {
  oreille: ['.bbbb.', 'bppppb', 'bppppb', 'bpppbb', '.bbb..'],
  tete: ['...bbbbb...', '.bbbbbbbbb.', 'bbbbbbbheb.', 'lbbbbbbeebw', 'bbbbbbrbbww', '.bbbbbwwwwn', '..bbbwwwww.', '....wwww...'],
  corps: ['...lllll...', '.lbbbbbbbl.', 'lbbbbbbbbbw', 'bbbbbbbbwww', 'bbbbbbbwwww', 'dbbbbbbwwww', '.dddddwwww.'],
  couche: ['..lllllll..', '.lbbbbbbbl.', 'bbbbbbbbbbw', '.dddddwwww.'],
  jambe: ['pp', 'pp'], patte: ['pp.pp'],
  queue: ['......qq', '.....q..', 'q...q...', '.qqq....'], queueHaut: ['q.......', '.q......', '..q.....', '..q...qq', '...qqq..']
};
export function souris(R, o = {}) {
  const { t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, d = 0, clos = 0 } = o, A = SOURIS;
  let tete = A.tete; if (clos) tete = retouche(tete, [[7, 2, 'b'], [8, 2, 'b'], [7, 3, 'e'], [8, 3, 'e']]); if (g) tete = retouche(tete, [[8, 6, 'e'], [8, 7, 'r']]);
  const tx = rd(t[0] * .6), ty = rd(-t[1] * .35), b = d > .7 ? 1 : 0, j = i => jambe(p[i], 1);
  if (c) return dessine(R, [[A.queue, 6, 36], [A.couche, 14, 35], [A.oreille, 21, 27 + ty], [A.patte, 24, 38], [tete, 23 + tx, 30 + ty], [A.oreille, 24, 26 + ty]]);
  const sy = s ? -2 : 0;
  return dessine(R, [[A.jambe, 16 + j(2)[0], 37 + j(2)[1], 1], [A.jambe, 22 + j(0)[0], 37 + j(0)[1], 1], [s ? A.queueHaut : A.queue, s ? 7 : 6, (s ? 32 : 33) + b], [A.corps, 14, 30 + b + sy], [A.oreille, 21 + tx, 20 + ty + b + sy],
    [A.jambe, 15 + j(3)[0], 37 + j(3)[1]], [A.jambe, 23 + j(1)[0], 37 + j(1)[1]], [tete, 22 + tx, 24 + ty + b + sy], [A.oreille, 24 + tx, 19 + ty + b + sy]]);
}

// ---------- la tortue : haute carapace à écailles, tête et pattes vertes qui sortent ----------
const TORTUE = {
  carapace: ['......zzzzz......', '....zzSSSzzzz....', '...zSSSSzssszz...', '..zSSSSSzsssssz..', '...zzSSSzsssszz..', '..zSSSSzssssssszz.', '.zSSSSzssssssssssz', '.zSSSzzzzzsssssszz', 'zSSSzsssssszssssz.', 'zSSzssssssszzsssz.', 'zzzzzzzzzzzzzzzzz.', 'yyyyyyyyyyyyyyyyyy'],
  tete: ['.vvvv.', 'vVvhev', 'vvvvvv', 'vvvvvx', '.xxx..'],
  cou: ['vvv', 'vvv'],
  jambe: ['vv', 'Vv', 'vv', 'xx'], queue: ['vvv', '.v.']
};
export function tortue(R, o = {}) {
  const k = hex(R.carapace), v = hex(R.peau), P = { ...palette({ dos: R.carapace }), s: k, S: clair(k), z: sombre(sombre(k)), y: hex(R.ecaille || R.carapace), v, V: clair(v), x: sombre(v) }, { t = [0, 0], p = [0, 0, 0, 0], c = 0, g = 0, l = 0, d = 0, clos = 0, s = 0 } = o, A = TORTUE;
  let tete = A.tete; if (clos) tete = retouche(tete, [[3, 1, 'v'], [4, 1, 'e']]); if (g) tete = retouche(tete, [[4, 3, 'e'], [5, 3, 'e']]); if (l) tete = retouche(tete, [[5, 4, 'r']]);
  const j = i => jambe(p[i], 1.2), tx = rd(t[0] * .6) + (s ? -1 : 0), ty = rd(-t[1] * .35), b = d > .7 ? 1 : 0;
  return dessine(null, [[A.jambe, 15 + j(2)[0], 36 + j(2)[1], 1], [A.jambe, 27 + j(0)[0], 36 + j(0)[1], 1], [A.queue, 11, 34 + b], ...(c ? [[tete, 28, 32]] : [[A.cou, 30 + tx, 32 + ty + b], [tete, 32 + tx, 28 + ty + b]]), [A.carapace, 13, 25 + b], [A.jambe, 17 + j(3)[0], 37 + j(3)[1]], [A.jambe, 26 + j(1)[0], 37 + j(1)[1]]], P);
}
