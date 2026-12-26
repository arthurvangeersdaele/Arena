// Les autres espèces de familiers, dessinées à la main pixel par pixel, dans l'esprit du pixel art « mignon » : grosse tête, corps rond, trois tons, pattes séparées.
// Chaque pièce a son propre contour noir ; on les empile : pattes du fond (plus sombres), queue, corps, pattes de devant, tête.
// o : q queue, t tête [x, y], p quatre pattes, s assis, c couché, g gueule, l langue, d dos, clos yeux fermés
const W = 56, H = 44, CONTOUR = [22, 16, 28];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const clair = c => mix(c, [255, 250, 235], .38), sombre = c => mix(c, [24, 14, 34], .34);
// lettres : b robe, l clair, d sombre, D très sombre, w blanc, W ombre du blanc, p rose, P rose sombre, n nez, e œil, h reflet, y iris, m museau, M museau sombre, k tache, K tache sombre, g verre, G reflet du verre, c corne, C corne sombre, f sabot, q queue, r joue
function palette(R) {
  const b = hex(R.dos), w = hex(R.ventre || '#f4f0ea'), m = hex(R.museau || R.ventre || R.dos), q = hex(R.queue || R.dos), k = hex(R.taches || '#3a2414'), p = hex(R.oreille || '#f2a0b0');
  return { b, l: clair(b), d: sombre(b), D: sombre(sombre(b)), w, W: mix(w, [150, 140, 170], .35), p, P: sombre(p), n: hex(R.nez || '#e07888'), e: [22, 16, 28], h: [255, 255, 255], y: hex(R.oeil || '#22161c'), m, M: sombre(m), k, K: sombre(k), g: [18, 18, 28], G: [176, 190, 228], c: [240, 228, 196], C: [196, 176, 136], f: [48, 32, 24], q, Q: sombre(q), r: [246, 156, 168] };
}
function colle(img, P, grille, x0, y0, fond) {
  const h = grille.length, w = Math.max(...grille.map(r => r.length)), plein = (x, y) => y >= 0 && y < h && x >= 0 && x < w && !!grille[y][x] && grille[y][x] !== '.', px = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; img[i] = c[0]; img[i + 1] = c[1]; img[i + 2] = c[2]; img[i + 3] = 255; };
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (!plein(x, y) && (plein(x - 1, y) || plein(x + 1, y) || plein(x, y - 1) || plein(x, y + 1))) px(x0 + x, y0 + y, CONTOUR);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (plein(x, y)) { const c = P[grille[y][x]] || P.b; px(x0 + x, y0 + y, fond ? sombre(c) : c); }
}
const retouche = (gr, l) => { const r = gr.map(s => s.split('')); for (const [x, y, c] of l) if (r[y]?.[x] !== undefined) r[y][x] = c; return r.map(s => s.join('')); };
// les yeux fermés : le bloc de l'œil prend la couleur voisine, avec un trait en bas ; [x0, y0, x1, y1] dans la grille de la tête
const ferme = (gr, [x0, y0, x1, y1]) => { const l = [], fond = gr[y0][x0 - 1]; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) l.push([x, y, y === y1 ? 'e' : fond]); return retouche(gr, l); };

// une espèce : ses pièces, et pour chaque posture (debout, assis, couche) la liste [pièce, x, y, rôle] ; rôles : j0 j1 (devant, fond puis près), j2 j3 (derrière), tete, queue, corps
function anime(E, o, dx = 0, pal = null) {
  const { t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, d = 0, clos = 0, q = 0 } = o, b = d > .7 ? 1 : 0, tx = Math.round((t[0] || 0) * .6), ty = Math.round(-(t[1] || 0) * .35);
  let tete = E.tete; if (clos && E.oeil) tete = ferme(tete, E.oeil); if (g && E.gueule) tete = retouche(tete, E.gueule); if (l && E.langue) tete = retouche(tete, E.langue);
  const L = (c ? E.couche : s ? E.assis : E.debout) || E.debout, out = [];
  for (const [n, x, y, role] of L) {
    const gr = n === 'tete' ? tete : n === 'queue' && q > .6 && E.queueHaut ? E.queueHaut : E[n]; let X = x + dx, Y = y; const fond = role === 'j0' || role === 'j2';
    if (role?.[0] === 'j' && !s && !c) { const v = p[+role[1]] || 0; X += Math.round(v * (E.pas || 1.6)); if (v > .35) Y -= 1; }
    if (role === 'tete') { X += tx; Y += ty + (s || c ? 0 : b); } else if (role === 'corps' || role === 'queue') Y += s || c ? 0 : b;
    out.push([gr, X, Y, fond, pal]);
  }
  return out;
}
const dessine = (R, listes) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H); for (const [gr, x, y, fond, pal] of listes) colle(im.data, palette(pal || R), gr, x, y, fond); g.putImageData(im, 0, 0); return c; };

// ---------- le chat tigré : rayures, museau et poitrail blancs, pattes blanches ----------
const CHAT = {
  tete: ['..b...........b..', '.bpb.........bpb.', '.bppb.......bppb.', '.bpPpbbbbbbbbpPb.', 'bbbbbbdbdbdbbbbbb', 'lbbbbbbdbdbbbbbbb', 'lbbbbbbbbbbbbbbb.', 'bbbbbbbbbbhebbbw.', 'bbbbbbbbbeyebbwww', 'dbbbbbbbbeeebwwww', 'dbbbbbbbbbbwwwwwn', '.dbbbbbbbbrwwwwP.', '..dbbbbbbwwwwww..', '...ddbbbbwwwww...', '.....dddddWW.....'],
  oeil: [9, 7, 11, 9], gueule: [[13, 12, 'e'], [14, 12, 'e'], [13, 13, 'r']], langue: [[14, 13, 'r'], [14, 14, 'r']],
  corps: ['...llllllllllll...', '.llbbbbbbbbbbbbbl.', 'lbbbdbbbdbbbdbbbbl', 'bbbbdbbbdbbbbdbbbb', 'bbbbbdbbbdbbbbbbww', 'dbbbbbbbbbbbbbbwww', 'dbbbbbbbbbbbbbwwww', 'ddbbbbbbbbbbbbwwwW', '.ddbbbbbbbbbbbbWW.', '...dddddddddddd...'],
  jambe: ['bbbb', 'bdbb', 'bbbb', 'bbbb', 'bbbb', 'bwww', 'wwww', 'wWwW'],
  cuisse: ['.bbbb', 'bbdbb', 'bbbbb', '.bbbb', '.bbbb', '.bwww', '.wwww', '.wWwW'],
  queue: ['....bb.', '...bdb.', '..bbd..', '.bdb...', '.bbd...', 'bdb....', 'bbd....', 'bdb....', '.bbd...', '..bdb..', '...bb..'],
  queueHaut: ['.bb....', 'bdb....', 'bbd....', 'bdb....', 'bbd....', '.bdb...', '..bbd..', '...bdb.', '....bb.'],
  corpsAssis: ['....bbbbbb...', '..bbbbbbbbbw.', '.bbbdbbbbbwww', 'bbbbdbbbbwwww', 'bbbbbdbbbwwww', 'lbbbbbbbbbwww', 'bbbbbbbbbbbww', 'dbbbbbbbbbbbw', 'dbbbdbbbbbbbb', 'ddbbbdbbbbbbb', 'ddbbbbbbbbbbd', '.dddddddddddd'],
  queueSol: ['.bdbdbbbb', 'bb.......'], pattes: ['wwww.wwww', 'wWwW.wWwW'],
  corpsCouche: ['....lllllllllllll....', '..llbbbdbbbdbbbdbbl..', '.lbbbbbdbbbdbbbdbbbb.', 'bbbbbbbbbbbbbbbbbbwww', 'dbbbbbbbbbbbbbbbbwwww', '.dddddddddddddddWWW..'],
  debout: [['jambe', 15, 32, 'j2'], ['jambe', 25, 32, 'j0'], ['queue', 7, 16, 'queue'], ['corps', 11, 23, 'corps'], ['cuisse', 11, 32, 'j3'], ['jambe', 23, 32, 'j1'], ['tete', 23, 11, 'tete']],
  assis: [['queueSol', 5, 37, 'queue'], ['corpsAssis', 11, 26, 'corps'], ['jambe', 20, 31, 'j1'], ['pattes', 12, 38], ['tete', 16, 12, 'tete']],
  couche: [['queueSol', 3, 37, 'queue'], ['corpsCouche', 9, 33, 'corps'], ['pattes', 25, 38], ['tete', 25, 24, 'tete']]
};
// le chihuahua : tête en pomme, oreilles immenses, gros yeux humides, museau plus foncé, pattes fines
const CHI = {
  tete: ['b............b', 'bb..........bb', 'bpb........bpb', 'bppb......bppb', 'bpPpb....bpPpb', '.bppbbbbbbppb.', '.bbbbbbbbbbbb.', 'lbbbbbbbhhebb.', 'lbbbbbbbheeyb.', 'bbbbbbbbeeeebb', 'bbbbbbbbbbbmmm', '.bbbbbbbrmmmmn', '..bbbbbbmmmMM.', '...dddddMMM...'],
  oeil: [8, 7, 11, 9], gueule: [[10, 12, 'e'], [11, 12, 'e'], [11, 13, 'r']], langue: [[11, 13, 'r'], [12, 13, 'r']],
  corps: ['..lllllllll..', '.lbbbbbbbbbl.', 'lbbbbbbbbbbbl', 'bbbbbbbbbbwww', 'dbbbbbbbbwwww', '.dddddddwwwW.', '...dddddd....'],
  jambe: ['bb', 'bb', 'bb', 'bb', 'bb', 'bb', 'bb', 'll'], cuisse: ['bbb', 'bbb', '.bb', '.bb', '.bb', '.bb', '.bb', '.ll'],
  queue: ['...b', '..bb', '.bb.', 'bb..', 'b...', 'bb..', '.b..'], queueHaut: ['b...', 'bb..', '.bb.', '..bb', '...b'],
  corpsAssis: ['...bbbb..', '.bbbbbbw.', 'bbbbbbwww', 'bbbbbbwww', 'lbbbbbbww', 'bbbbbbbbw', 'dbbbbbbbb', 'ddbbbbbbd', '.dddddddd'], queueSol: ['bbbbb'], pattes: ['ll.ll'],
  corpsCouche: ['..lllllllllll..', '.lbbbbbbbbbbbl.', 'bbbbbbbbbbbwwww', '.ddddddddddWWW.'],
  pas: 1.3,
  debout: [['jambe', 16, 32, 'j2'], ['jambe', 24, 32, 'j0'], ['queue', 10, 21, 'queue'], ['corps', 13, 26, 'corps'], ['cuisse', 13, 32, 'j3'], ['jambe', 22, 32, 'j1'], ['tete', 21, 14, 'tete']],
  assis: [['queueSol', 11, 38, 'queue'], ['corpsAssis', 16, 30, 'corps'], ['jambe', 22, 32, 'j1'], ['pattes', 16, 38], ['tete', 17, 17, 'tete']],
  couche: [['queueSol', 8, 37, 'queue'], ['corpsCouche', 12, 35, 'corps'], ['pattes', 25, 38], ['tete', 23, 24, 'tete']]
};
// la vache naine : grosse tête, museau pêche à naseaux, oreilles en ailes roses, cornes, lunettes de soleil ; robe à taches, sabots, queue à touffe
const VACHE = {
  tete: ['.....cc......cc.....', '.....cC......cC.....', 'pPb...bbbbbbbb...bPp', 'ppPbbbbbbbbbbbbbbPpp', '.pppbbbbbbbbbbbbbpp.', '...bbbbbbbbbbbbbb...', '...bgggggbbgggggb...', '...bgGgggbbgGgggbb..', '...bggggbbbbggggb...', '...bbbbbbbbbbbbbb...', '..lbbbbbbbbbbbbbbd..', '..mmmmmmmmmmmmmmmm..', '.mmmmmmmmmmmmmmmmmm.', '.mmMMmmmmmmmmmMMmmm.', '.mmMMmmmmmmmmmMMmmm.', '.mmmmmmmmmmmmmmmmmm.', '..mmmmmmmmmmmmmmmm..', '...MMMMMMMMMMMMMM...'],
  gueule: [[7, 16, 'e'], [8, 16, 'e'], [9, 16, 'e'], [10, 16, 'e'], [11, 16, 'e'], [12, 16, 'e']], langue: [[9, 17, 'r'], [10, 17, 'r']],
  corps: ['...lllllllllllllllll...', '.llbbbbbbkkkkbbbbbbbbl.', 'lbbbbbbbkkKKkbbbbbbbbbl', 'bkkkbbbbbkkkbbbbbbbkkbb', 'bkKkkbbbbbbbbbbbbbkkKkb', 'bkkkkbbbbbbbbbbbbbbkkbb', 'dbkkbbbbbbbbbbbbbbbbbbd', 'ddbbbbbbbbbbbbbbbbbbbdd', '.ddbbbbbbbbbbbbbbbbbdd.', '...dddddddpppddddddd...'],
  jambe: ['bbbb', 'bbbb', 'bbbb', 'bbbb', 'bbbb', 'ffff', 'f.ff'],
  queue: ['bb.', '.b.', '.b.', '.b.', '.b.', '.b.', 'kkk', 'kkk', '.k.'], queueHaut: ['bb..', '.bb.', '..b.', '..b.', '.kkk', '.kkk', '..k.'],
  corpsAssis: ['....bbbbbbbbb..', '..bbbbkkkkbbbbb', '.bbbbkkKKkbbbbb', 'bbkkbbkkkbbbbbb', 'bkKkbbbbbbbbbbb', 'bkkkbbbbbbbbbbb', 'dbkbbbbbbbbbbbb', 'ddbbbbbbbbbbbbd', '.ddddddddddddd.'], queueSol: ['bbbbbkk', '.....kk'], pattes: ['ffff.ffff'],
  corpsCouche: ['....lllllllllllllll....', '..llbbbbbbkkkkbbbbbbl..', '.lbkkkbbbkkKKkbbbbkkbb.', 'bbkKkkbbbbkkkbbbbkkKkbb', 'dbbkkbbbbbbbbbbbbbkkbbd', '.ddddddddddddddddddddd.'],
  pas: 1.2,
  debout: [['jambe', 12, 33, 'j2'], ['jambe', 26, 33, 'j0'], ['queue', 5, 25, 'queue'], ['corps', 7, 24, 'corps'], ['jambe', 9, 33, 'j3'], ['jambe', 23, 33, 'j1'], ['tete', 22, 11, 'tete']],
  assis: [['queueSol', 4, 37, 'queue'], ['corpsAssis', 10, 30, 'corps'], ['jambe', 20, 33, 'j1'], ['pattes', 11, 38], ['tete', 15, 12, 'tete']],
  couche: [['queueSol', 1, 37, 'queue'], ['corpsCouche', 6, 33, 'corps'], ['pattes', 22, 38], ['tete', 22, 19, 'tete']]
};
// la souris : boule grise à ventre blanc, grandes oreilles roses bordées de gris, joue rose, longue queue rose enroulée
const SOURIS = {
  oreille: ['..bbbb..', '.bppppb.', 'bppPPppb', 'bpPPPPpb', 'bppPPppb', '.bppppb.', '..bbbb..'],
  tete: ['....bbbbbb...', '..bbbbbbbbbb.', '.lbbbbbbbbbb.', 'lbbbbbbbhebbb', 'lbbbbbbbeeebw', 'bbbbbbbbeeeww', 'bbbbbbbrrwwww', '.bbbbbbrwwwwn', '..bbbbwwwwww.', '...wwwwwwW...'],
  oeil: [8, 3, 10, 5], gueule: [[10, 8, 'e'], [10, 9, 'r']],
  corps: ['....lllll....', '..llbbbbbll..', '.lbbbbbbbbbb.', 'lbbbbbbbbbbww', 'bbbbbbbbbbwww', 'bbbbbbbbbwwww', 'dbbbbbbbbwwww', 'dbbbbbbbwwwwW', '.ddbbbbbwwwW.', '...ddddWWW...'],
  jambe: ['pp', 'PP'], main: ['ppp', '.pp'],
  queue: ['..........qq', '.........q..', '.........q..', 'qq......q...', '..qq..qq....', '....qq......'],
  queueHaut: ['qq.........', 'q..........', '.q.........', '..q.....qq.', '...qqqqq...'],
  corpsCouche: ['.....lllllll....', '..llbbbbbbbbbl..', '.lbbbbbbbbbbbbw.', 'dbbbbbbbbbbwwwww', '.ddddddddddWWWW.'],
  pas: 1,
  debout: [['jambe', 17, 37, 'j2'], ['jambe', 24, 37, 'j0'], ['queue', 4, 30, 'queue'], ['corps', 13, 28, 'corps'], ['oreille', 19, 15, 'tete'], ['jambe', 15, 37, 'j3'], ['jambe', 22, 37, 'j1'], ['tete', 21, 20, 'tete'], ['main', 27, 34], ['oreille', 25, 13, 'tete']],
  assis: [['queueHaut', 4, 33, 'queue'], ['corps', 13, 27, 'corps'], ['oreille', 19, 14, 'tete'], ['jambe', 15, 37], ['jambe', 22, 37], ['tete', 20, 19, 'tete'], ['main', 26, 31], ['oreille', 24, 12, 'tete']],
  couche: [['queue', 3, 33, 'queue'], ['corpsCouche', 12, 34, 'corps'], ['oreille', 21, 22, 'tete'], ['jambe', 24, 38], ['tete', 24, 27, 'tete'], ['oreille', 27, 21, 'tete']]
};
export const chat = (R, o = {}) => dessine(R, anime(CHAT, o));
export const chihuahua = (R, o = {}) => dessine(R, anime(CHI, o));
export const vache = (R, o = {}) => dessine(R, anime(VACHE, o));
export const souris = (R, o = {}) => dessine(R, anime(SOURIS, o));
// deux chattes : la seconde derrière, à gauche, décalée dans ses gestes
export const chats = (R, o = {}) => { const b = { ...o, t: [o.t?.[0] || 0, -(o.t?.[1] || 0)], q: o.q > .6 ? 0 : 1, p: (o.p || [0, 0, 0, 0]).map(v => -v), clos: o.clos && !o.s }; return dessine(R.a, [...anime(CHAT, b, -9, R.b), ...anime(CHAT, o, 8, R.a)]); };

// ---------- la tortue : haute carapace à grandes écailles cernées, tête et pattes vertes à reflets ----------
// lettres propres : s écaille, S écaille claire, z joint, Z bordure, v peau, V peau claire, x peau sombre
const TORTUE = {
  carapace: ['........zzzzzzzz.........', '......zzSSSzsssszz.......', '.....zSSSSSzsssssszz.....', '....zSSSSSzzssssssssz....', '...zSSSSzzsszzzsssssszz..', '..zSSSzzssssssszzsssssz..', '..zSSzssssssssssszssssssz.', '.zSSzssssssssssssszsssssz.', '.zSzzzzzzssssssssszzzzszz.', 'zSzsssssszzzzzzzzzsssszsz.', 'zzssssssssssszssssssssszz.', 'zzzzzzzzzzzzzzzzzzzzzzzzz.', 'ZZZZZZZZZZZZZZZZZZZZZZZZZ.'],
  tete: ['..vvvvv..', '.vVVvvvv.', 'vVVvvhev.', 'vVvvveeev', 'vvvvvvvvv', 'vvvvvvvee', 'xvvvvvvv.', '.xxxxxx..'],
  oeil: [5, 2, 7, 3], gueule: [[6, 5, 'e'], [7, 5, 'e'], [8, 5, 'e']], langue: [[7, 6, 'r']],
  cou: ['vvvv', 'vVvv', 'vvvv', 'xxxx'],
  jambe: ['vvvv', 'vVVv', 'vVvv', 'vvvv', 'xxxx'], jambeDevant: ['vvvv.', 'vVVvv', '.vVvv', '.vvvv', '.xxxx'], queue: ['vvvv', '.vv.'],
  pas: 1.2,
  debout: [['jambe', 13, 35, 'j2'], ['jambe', 27, 35, 'j0'], ['queue', 8, 34, 'queue'], ['cou', 30, 30, 'tete'], ['tete', 32, 23, 'tete'], ['carapace', 9, 24, 'corps'], ['jambe', 15, 36, 'j3'], ['jambeDevant', 25, 36, 'j1']],
  couche: [['jambe', 13, 36], ['jambe', 27, 36], ['tete', 29, 29], ['carapace', 9, 25, 'corps'], ['jambe', 15, 37], ['jambe', 25, 37]]
};
export function tortue(R, o = {}) {
  const k = hex(R.carapace), v = hex(R.peau), P = { ...palette({ dos: R.carapace }), s: k, S: clair(k), z: sombre(sombre(k)), Z: hex(R.ecaille || R.carapace), v, V: clair(v), x: sombre(v) };
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H);
  for (const [gr, x, y, fond] of anime(TORTUE, { ...o, s: 0 })) colle(im.data, P, gr, x, y, fond); g.putImageData(im, 0, 0); return c;
}
