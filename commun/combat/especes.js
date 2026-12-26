// Les autres espèces de familiers, en pixel art rétro dessiné case par case : chaque pièce est une grille de lettres (une lettre = une couleur d'une palette courte).
// Chaque pièce reçoit un contour sombre d'un pixel (il sépare les membres entre eux), puis toute la silhouette un second pixel de contour : trait épais à l'extérieur.
// Pas de lissage, pas de dégradé : trois tons par couleur (reflet, base, ombre), posés à la main.
// o : q queue, t tête [x, y], p quatre pattes, s assis, c couché, g gueule, l langue, d dos, clos yeux fermés
const W = 64, H = 48, AX = 24, AY = 46, TRAIT = [26, 18, 26];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const clair = c => mix(c, [255, 252, 238], .4), sombre = c => mix(c, [30, 18, 40], .36);
// lettres : b robe, l reflet, d ombre, w blanc, W blanc ombré, p rose, P rose sombre, n nez, e œil, h reflet de l'œil, m museau, M museau sombre, k tache, K tache sombre, g verre, G reflet du verre, c corne, C corne sombre, f sabot, q queue, r joue
function palette(R) {
  const b = hex(R.dos), w = hex(R.ventre || '#f4f1ec'), m = hex(R.museau || R.ventre || R.dos), k = hex(R.taches || '#3a2414'), p = hex(R.oreille || '#f2a0b0'), q = hex(R.queue || R.dos);
  return { b, l: R.reflet ? hex(R.reflet) : clair(b), d: R.ombre ? hex(R.ombre) : sombre(b), w, W: mix(w, [140, 150, 176], .32), p, P: sombre(p), n: hex(R.nez || '#e07888'), e: [26, 18, 26], h: [255, 255, 255], m, M: sombre(m), k, K: sombre(k), g: [20, 20, 30], G: [178, 194, 230], c: [240, 228, 196], C: [198, 176, 134], f: [52, 34, 26], q, r: [246, 150, 166] };
}
function colle(img, P, grille, x0, y0, fond) {
  const h = grille.length, w = Math.max(...grille.map(r => r.length)), plein = (x, y) => y >= 0 && y < h && x >= 0 && x < w && !!grille[y][x] && grille[y][x] !== '.', px = (x, y, c) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; img[i] = c[0]; img[i + 1] = c[1]; img[i + 2] = c[2]; img[i + 3] = 255; };
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) if (!plein(x, y) && (plein(x - 1, y) || plein(x + 1, y) || plein(x, y - 1) || plein(x, y + 1))) px(x0 + x, y0 + y, TRAIT);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (plein(x, y)) { const c = P[grille[y][x]] || P.b; px(x0 + x, y0 + y, fond ? sombre(c) : c); }
}
const retouche = (gr, l) => { const r = gr.map(s => s.split('')); for (const [x, y, c] of l) if (r[y]?.[x] !== undefined) r[y][x] = c; return r.map(s => s.join('')); };
// yeux fermés : chaque bloc d'œil [x0, y0, x1, y1] prend la couleur voisine, avec un trait en bas
const ferme = (gr, blocs) => { const l = []; for (const [x0, y0, x1, y1] of blocs) { const fond = gr[y0][x0 - 1] === '.' ? 'b' : gr[y0][x0 - 1]; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) l.push([x, y, y === y1 ? 'e' : fond]); } return retouche(gr, l); };
// une espèce : ses pièces, et pour chaque posture (debout, assis, couche) la liste [pièce, x, y, rôle] ; rôles : j0 j1 (devant : fond, près), j2 j3 (derrière), tete, queue, corps
function anime(E, o, dx = 0, pal = null) {
  const { t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, d = 0, clos = 0, q = 0 } = o, b = d > .7 ? 1 : 0, tx = Math.round((t[0] || 0) * .5), ty = Math.round(-(t[1] || 0) * .3);
  let tete = E.tete; if (clos && E.yeux) tete = ferme(tete, E.yeux); if (g && E.gueule) tete = retouche(tete, E.gueule); if (l && E.langue) tete = retouche(tete, E.langue);
  const L = (c ? E.couche : s ? E.assis : E.debout) || E.debout, out = [];
  for (const [n, x, y, role] of L) {
    if (n === 'queue' && o.sansQueue) continue;
    const gr = n === 'tete' ? tete : n === 'queue' && q > .6 && E.queueHaut ? E.queueHaut : E[n]; let X = x + dx, Y = y; const fond = role === 'j0' || role === 'j2';
    if (role?.[0] === 'j' && !s && !c) { const v = p[+role[1]] || 0; X += Math.round(v * (E.pas || 1.5)); if (v > .35) Y -= 1; }
    if (role === 'tete' || role === 'oreille') { X += tx; Y += ty + (s || c ? 0 : b); } else if (role === 'corps' || role === 'queue') Y += s || c ? 0 : b;
    out.push([gr, X, Y, fond, pal]);
  }
  return out;
}
// on pose les pièces, puis le second pixel de contour autour de toute la silhouette
function dessine(R, listes, P0) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  for (const [gr, x, y, fond, pal] of listes) colle(d, P0 || palette(pal || R), gr, x, y, fond);
  const a = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3], l = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) l.push((y * W + x) * 4);
  for (const i of l) { d[i] = TRAIT[0]; d[i + 1] = TRAIT[1]; d[i + 2] = TRAIT[2]; d[i + 3] = 255; }
  g.putImageData(im, 0, 0); c.ox = AX; c.oy = AY; return c;
}

// ---------- le chat : robe à plages sombres, masque et poitrail blancs, pattes blanches, oreilles roses ----------
const CHAT = {
  tete: ['.dd.......dd...', '.dpd.....dpd...', '.dppd...dppd...', 'dbbbbdbdbbbbbb.', 'dbbbbbdbbbbbbbb', 'lbbbbbbbbbbbbbb', 'lbbbhebbbbhebbw', 'bbbbeebbbbeewww', 'dbbbeebwwweewww', 'dbbbrbwwwnwwrww', '.dbbbwwwewewww.', '..ddWwwwwwwWW..'],
  yeux: [[4, 6, 5, 8], [10, 6, 11, 8]], gueule: [[8, 10, 'e'], [9, 10, 'e'], [10, 10, 'e'], [9, 11, 'r']], langue: [[9, 11, 'r'], [9, 10, 'r']],
  corps: ['...lllllllll....', '.llbbddbbbbbbll.', 'lbbbdddbbbbddbbb', 'bbbbbddbbbbdbbbw', 'bbbbbbbbbbbbbbww', 'dbbbbbbbbbbbbwww', 'ddbbbbbbbbbbwwwW', '.dddddddddddWWW.'],
  jambe: ['bbbb', 'bbbb', 'bdbb', 'bbbb', 'bwww', 'wwww', 'wWWw'], cuisse: ['.bbbb', 'bbbbb', 'bbdbb', '.bbbb', '.bwww', '.wwww', '.wWWw'],
  queue: ['...dd', '..ddb', '..db.', '.db..', 'db...', 'db...', 'bb...', 'bb...', '.bb..', '..bb.'],
  queueHaut: ['.dd..', 'ddb..', 'db...', 'db...', 'db...', 'bb...', '.bb..', '..bb.', '...bb'],
  corpsAssis: ['...bbbbbb...', '..bbddbbbbw.', '.bbbdddbbww.', 'bbbbbddbbwww', 'bbbbbbbbbwww', 'lbbbbbbbbbww', 'bbbbbbbbbbbw', 'dbbbbbbbbbbb', 'dbbbbbbbbbbb', 'ddbbbbbbbbbd', '.ddddddddddd'],
  queueSol: ['.ddbbbbbb', 'db.......'], pattes: ['wwww.wwww', 'wWWw.wWWw'],
  corpsCouche: ['....lllllllllll.....', '..llbbddbbbbbddbll..', '.lbbbdddbbbbbbdbbbb.', 'bbbbbbbbbbbbbbbbbwww', 'dbbbbbbbbbbbbbbbwwww', '.ddddddddddddddWWWW.'],
  debout: [['jambe', 18, 39, 'j2'], ['jambe', 28, 39, 'j0'], ['queue', 11, 24, 'queue'], ['corps', 16, 32, 'corps'], ['cuisse', 14, 39, 'j3'], ['jambe', 26, 39, 'j1'], ['tete', 28, 22, 'tete']],
  assis: [['queueSol', 7, 43, 'queue'], ['corpsAssis', 15, 34, 'corps'], ['jambe', 23, 39, 'j1'], ['pattes', 14, 44], ['tete', 19, 24, 'tete']],
  couche: [['queueSol', 4, 43, 'queue'], ['corpsCouche', 12, 40, 'corps'], ['pattes', 28, 44], ['tete', 28, 31, 'tete']]
};
// le chihuahua : tête en pomme, oreilles immenses roses dedans, gros yeux brillants, museau clair, pattes fines
const CHI = {
  tete: ['d...........d..', 'dd.........dd..', 'dpd.......dpd..', 'dppd.....dppd..', 'dpppd...dpppd..', '.dppbbbbbppd...', '.bbbbbbbbbbbb..', 'lbbbhhebbhhebb.', 'lbbbheebbheebbb', 'bbbbeeebbeeebmm', '.bbrbbbbbbrmmmn', '..bbbbbbbbmmem.', '...ddbbbbmMM...'],
  yeux: [[4, 7, 6, 9], [9, 7, 11, 9]], gueule: [[11, 11, 'e'], [12, 11, 'e'], [12, 12, 'r']], langue: [[12, 12, 'r'], [13, 12, 'r']],
  corps: ['..lllllll...', '.lbbbbbbbbl.', 'lbbbbbbbbbbw', 'bbbbbbbbbbww', 'dbbbbbbbbwww', '.ddddddddWW.'],
  jambe: ['bb', 'bb', 'bb', 'bb', 'bb', 'bb', 'bb', 'll'], cuisse: ['.bb', 'bbb', 'bbb', '.bb', '.bb', '.bb', '.bb', '.ll'],
  queue: ['...b', '..bb', '.bb.', 'bb..', 'b...', 'b...'], queueHaut: ['b...', 'bb..', '.bb.', '..bb', '...b'],
  corpsAssis: ['...bbbb..', '.bbbbbbw.', 'bbbbbbwww', 'bbbbbbwww', 'lbbbbbbww', 'bbbbbbbbw', 'dbbbbbbbb', 'ddbbbbbbd', '.dddddddd'], queueSol: ['bbbbb'], pattes: ['ll.ll'],
  corpsCouche: ['..lllllllllll..', '.lbbbbbbbbbbbl.', 'bbbbbbbbbbbwwww', '.ddddddddddWWW.'],
  pas: 1.3,
  debout: [['jambe', 19, 38, 'j2'], ['jambe', 26, 38, 'j0'], ['queue', 15, 29, 'queue'], ['corps', 17, 33, 'corps'], ['cuisse', 16, 38, 'j3'], ['jambe', 24, 38, 'j1'], ['tete', 25, 20, 'tete']],
  assis: [['queueSol', 13, 45, 'queue'], ['corpsAssis', 18, 37, 'corps'], ['jambe', 24, 38, 'j1'], ['pattes', 18, 45], ['tete', 19, 24, 'tete']],
  couche: [['queueSol', 10, 44, 'queue'], ['corpsCouche', 14, 42, 'corps'], ['pattes', 27, 45], ['tete', 26, 30, 'tete']]
};
// la vache naine : robe à grandes taches, cornes courtes, oreilles roses, lunettes de soleil, museau rose à deux naseaux, sabots, queue à touffe
const VACHE = {
  tete: ['..cc........cc...', '..cC........Cc...', 'pp.dbbbbbbbbd.pp.', 'ppPbbbbbbbbbbPpp.', '.ppbbkkbbbbbbbpp.', '...bkkkbbbbbbb...', '..bggggggggggb...', '..bgGGggggGGgb...', '..bbggggbggggbb..', '..lbbbbbbbbbbbd..', '..mmmmmmmmmmmm...', '.mmmmmmmmmmmmmm..', '.mmMmmmmmmmMmmm..', '.mmmmmeeeemmmmm..', '..MMmmmmmmmmMM...'],
  gueule: [[6, 13, 'e'], [7, 13, 'r'], [8, 13, 'r'], [9, 13, 'e']], langue: [[7, 14, 'r'], [8, 14, 'r']],
  corps: ['...lllllllllllll....', '.llbbbbbkkkbbbbbbl..', 'lbbbbbbkkkkbbbbbbbl.', 'bkkbbbbbkkbbbbbkkbbb', 'bkkkbbbbbbbbbbkkkbbb', 'bkkbbbbbbbbbbbbkbbbb', 'dbbbbbbbbbbbbbbbbbbd', 'ddbbbbbbbbbbbbbbbbdd', '.ddbbbbbbbbbbbbbbdd.', '...ddddddpppdddddd..'],
  jambe: ['bbbb', 'bbbb', 'bbbb', 'bdbb', 'ffff', 'f.ff'],
  queue: ['bb.', '.b.', '.b.', '.b.', '.b.', 'kkk', 'kkk', '.k.'], queueHaut: ['bb..', '.bb.', '..b.', '..b.', '.kkk', '.kkk', '..k.'],
  corpsAssis: ['....bbbbbbbbb..', '..bbbbkkkkbbbbb', '.bbbbkkkkbbbbbb', 'bbkkbbkkbbbbbbb', 'bkkkbbbbbbbbbbb', 'bkkbbbbbbbbbbbb', 'dbbbbbbbbbbbbbb', 'ddbbbbbbbbbbbbd', '.ddddddddddddd.'], queueSol: ['bbbbbkk', '.....kk'], pattes: ['ffff.ffff'],
  corpsCouche: ['....lllllllllllllll....', '..llbbbbbbkkkkbbbbbbl..', '.lbkkkbbbkkkkkbbbbkkbb.', 'bbkkkkbbbbkkkbbbbkkkkbb', 'dbbkkbbbbbbbbbbbbbkkbbd', '.ddddddddddddddddddddd.'],
  pas: 1.2,
  debout: [['jambe', 13, 40, 'j2'], ['jambe', 25, 40, 'j0'], ['queue', 7, 33, 'queue'], ['corps', 10, 31, 'corps'], ['jambe', 11, 40, 'j3'], ['jambe', 23, 40, 'j1'], ['tete', 26, 17, 'tete']],
  assis: [['queueSol', 6, 44, 'queue'], ['corpsAssis', 12, 37, 'corps'], ['jambe', 22, 40, 'j1'], ['pattes', 13, 45], ['tete', 18, 22, 'tete']],
  couche: [['queueSol', 2, 44, 'queue'], ['corpsCouche', 9, 40, 'corps'], ['pattes', 26, 45], ['tete', 25, 26, 'tete']]
};
// la souris : boule grise à ventre blanc, grandes oreilles rondes roses bordées de gris, joue rose, longue queue rose
const SOURIS = {
  oreille: ['..bbbb..', '.bppppb.', 'bppPPppb', 'bpPPPPpb', 'bpPPPPpb', 'bppPPppb', '.bppppb.', '..bbbb..'],
  tete: ['....bbbbb....', '..bbbbbbbbb..', '.lbbbbbbbbbb.', 'lbbbbbbbhebb.', 'lbbbbbbbeebbw', 'bbbbbbrbeebww', 'bbbbbbbbbwwww', '.bbbbbbwwwwwn', '..bbbwwwwwew.', '...WwwwwwW...'],
  yeux: [[8, 3, 9, 5]], gueule: [[10, 8, 'e'], [11, 8, 'e'], [10, 9, 'r']],
  corps: ['....lllll....', '..llbbbbbll..', '.lbbbbbbbbbb.', 'lbbbbbbbbbbww', 'bbbbbbbbbbwww', 'bbbbbbbbbwwww', 'dbbbbbbbbwwww', 'dbbbbbbbwwwwW', '.ddbbbbbwwwW.', '...ddddWWW...'],
  pied: ['ppp', 'PPP'], main: ['pp', 'pp'],
  queue: ['...........q', '..........q.', 'q........q..', '.q......q...', '..qq..qq....', '....qq......'],
  queueHaut: ['qq..........', 'q...........', '.q..........', '..q.....qq..', '...qqqqq....'],
  corpsCouche: ['.....lllllll....', '..llbbbbbbbbbl..', '.lbbbbbbbbbbbbw.', 'dbbbbbbbbbbwwwww', '.ddddddddddWWWW.'],
  pas: 1,
  debout: [['pied', 20, 44, 'j2'], ['pied', 27, 44, 'j0'], ['queue', 5, 37, 'queue'], ['corps', 17, 35, 'corps'], ['oreille', 23, 20, 'oreille'], ['pied', 18, 44, 'j3'], ['pied', 25, 44, 'j1'], ['tete', 25, 27, 'tete'], ['main', 31, 39], ['oreille', 29, 19, 'oreille']],
  assis: [['queueHaut', 6, 39, 'queue'], ['corps', 17, 34, 'corps'], ['oreille', 23, 19, 'oreille'], ['pied', 18, 44], ['pied', 25, 44], ['tete', 25, 26, 'tete'], ['main', 30, 37], ['oreille', 29, 18, 'oreille']],
  couche: [['queue', 4, 39, 'queue'], ['corpsCouche', 15, 41, 'corps'], ['oreille', 24, 28, 'oreille'], ['pied', 28, 45], ['tete', 28, 33, 'tete'], ['oreille', 31, 27, 'oreille']]
};
export const chat = (R, o = {}) => dessine(R, anime(CHAT, o));
export const chihuahua = (R, o = {}) => dessine(R, anime(CHI, o));
export const vache = (R, o = {}) => dessine(R, anime(VACHE, o));
export const souris = (R, o = {}) => dessine(R, anime(SOURIS, o));
// deux chattes : la seconde derrière, à gauche, décalée dans ses gestes ; celle de devant n'a pas de queue qui lui passerait devant
export const chats = (R, o = {}) => { const b = { ...o, t: [o.t?.[0] || 0, -(o.t?.[1] || 0)], q: o.q > .6 ? 0 : 1, p: (o.p || [0, 0, 0, 0]).map(v => -v), clos: o.clos && !o.s }; return dessine(R.a, [...anime(CHAT, b, -9, R.b), ...anime(CHAT, { ...o, sansQueue: 1 }, 8, R.a)]); };

// ---------- la tortue : grande carapace brune à plaques cernées (trois bruns), tête et pattes vertes (trois verts), petite queue ----------
const TORTUE = {
  carapace: ['........zzzzzzzz........', '......zzSSSzsssszz......', '.....zSSSSSzssssssz.....', '....zSSSSSzzzsssssszz...', '...zSSSSzzsssszzsssssz..', '..zSSSzzssssssszssssssz.', '..zSSzssssssssssszsssssz', '.zSSzssssssssssssszssssz', '.zSzzzzzzzssssssssszzzzz', 'zSzsssssssszzzzzzzzsssz.', 'zssssssssssszssssssssszz', 'zzzzzzzzzzzzzzzzzzzzzzzz', 'ZZZZZZZZZZZZZZZZZZZZZZZZ'],
  tete: ['..vvvvv..', '.vVVvvvv.', 'vVVvvvhe.', 'vVvvvvee.', 'vvvvvvvvv', 'vvvvvvxxx', 'xvvvvvvx.', '.xxxxxx..'],
  yeux: [[6, 2, 7, 3]], gueule: [[6, 5, 'e'], [7, 5, 'e'], [8, 5, 'e'], [7, 6, 'r']], langue: [[7, 6, 'r']],
  cou: ['vvvv', 'vVvv', 'vvvv', 'xxxx'],
  jambe: ['vvvv', 'vVVv', 'vVvv', 'vvvv', 'xxxx'], jambeDevant: ['vvvv.', 'vVVvv', '.vVvv', '.vvvv', '.xxxx'], queue: ['vvvv', '.vv.'],
  pas: 1.2,
  debout: [['jambe', 15, 41, 'j2'], ['jambe', 30, 41, 'j0'], ['queue', 9, 39, 'queue'], ['cou', 34, 35, 'tete'], ['tete', 37, 29, 'tete'], ['carapace', 12, 29, 'corps'], ['jambe', 17, 42, 'j3'], ['jambeDevant', 28, 42, 'j1']],
  couche: [['jambe', 15, 42], ['jambe', 30, 42], ['tete', 33, 34], ['carapace', 12, 30, 'corps'], ['jambe', 17, 43], ['jambe', 28, 43]]
};
export function tortue(R, o = {}) {
  const k = hex(R.carapace), v = hex(R.peau), P = { ...palette({ dos: R.carapace }), s: k, S: clair(k), z: hex(R.ecaille || '#4a2c18'), Z: sombre(hex(R.ecaille || '#4a2c18')), v, V: clair(v), x: sombre(v), e: [26, 18, 26], h: [255, 255, 255], r: [246, 150, 166] };
  return dessine(null, anime(TORTUE, { ...o, s: 0 }), P);
}
