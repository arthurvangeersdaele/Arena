// Les familiers : de petits compagnons qui suivent leur maître dans l'arène et sur la fiche. Dessinés comme les personnages, avec des pièces ombrées et cernées.
// Un familier vient de data/garderobe.json : { espece, robe: { dos, feu }, aide: { type, toutes_les, ... } }
import { Toile, rampe, hex as hexa } from './sprites.js?v=569';
import { chat, chats, chihuahua, vache, souris, tortue } from './especes.js?v=569';
const hasard = (a, b) => a + Math.random() * (b - a), APLAT = .55, dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / APLAT);
const X = x => 50 + x, Y = y => 90 - y, TRUFFE = [24, 18, 20], BLANC = [255, 252, 244];

// cavalier king charles, de profil vers la droite. o : q queue, t tête [x, y], p quatre pattes, s assis, c couché, g gueule, l langue, o oreille, d dos
function cavalier(R, o = {}) {
  const T = new Toile(1), N = rampe(R.dos), F = rampe(R.feu), B = rampe(R.bout || R.feu), S = hexa(R.sourcil || R.feu), V = rampe(R.oreille || R.dos), { q = 0, t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, o: or = 0, d = 0, clos = 0 } = o, hx = 9 + t[0], hy = (c ? 11 : 19) + t[1] + d;
  const patte = (x, a, h, pal) => { T.piece([['k', X(x), Y(h), 2, X(x + Math.sin(a) * h * .8), Y(1.6), 1.7], ['e', X(x + Math.sin(a) * h * .8 + 1), Y(1.2), 2.4, 1.5]], pal, {}); if (!s && !c) T.piece([['k', X(x), Y(h + .5), 2.1, X(x + Math.sin(a) * h * .3), Y(h * .72), 2]], N, { contour: false }); if (R.bout) T.piece([['e', X(x + Math.sin(a) * h * .8 + 1.2), Y(1), 2, 1.1]], B, { contour: false }); };
  // queue en panache
  { const b = s || c ? [-9, 4] : [-10, 12 + d], a = (c ? 80 : 40) - q * 30, u = [b[0] - Math.sin(a * Math.PI / 180) * 8, b[1] + Math.cos(a * Math.PI / 180) * 8]; T.piece([['k', X(b[0]), Y(b[1]), 1.8, X(u[0]), Y(u[1]), 2.8], ['c', X(u[0] - 1), Y(u[1] - 1.5), 2.6]], N, { plis: (x, y) => (x + y * 2) % 5 === 0 ? 1 : 0 }); }
  if (c) { T.piece([['e', X(-1), Y(5), 11, 5]], N, { metal: 1 }); T.piece([['k', X(5), Y(2), 2, X(13), Y(1.5), 1.8]], F, {}); T.piece([['e', X(-7), Y(3), 4, 3]], N, {}); }
  else if (s) { patte(4, .05, 9, F); T.piece([['k', X(-5), Y(6), 5.6, X(4), Y(12 + d), 4.8]], N, { metal: 1 }); T.piece([['e', X(-5), Y(4), 5, 4]], N, {}); T.piece([['k', X(-5), Y(1.4), 1.8, X(0), Y(1.2), 1.6]], F, {}); T.piece([['k', X(7), Y(12 + d), 2.2, X(6.5), Y(8), 2.2]], R.bout ? B : F, { plis: (x, y) => (x + y) % 4 === 0 ? 1 : 0 }); patte(6, .02, 8, F); }
  else {
    patte(-7, p[2], 7, F); patte(6, p[0], 7, F);
    T.piece([['k', X(-6), Y(10.5 + d), 5.6, X(5), Y(11.5 + d), 5.7]], N, { metal: 1 }); T.piece([['k', X(8), Y(12 + d), 2.3, X(7), Y(8.5 + d), 2.4]], R.bout ? B : F, { plis: (x, y) => (x + y) % 4 === 0 ? 1 : 0 });
    T.pts([[-3, 5], [-1, 4.5], [1, 5], [-5, 5], [-2, 4], [2, 4.4]].map(([x, y]) => [X(x), Y(y + d)]), N[2]); patte(-5, p[3], 7, F); patte(7, p[1], 7, F);
  }
  // tête : crâne rond, museau court, grands yeux
  if (g) T.piece([['e', X(hx + 6), Y(hy - 4.2), 3, 1.8]], F, {});
  T.piece([['c', X(hx), Y(hy), 6.2], ['e', X(hx + 5), Y(hy - 1.8 + g * .6), 4, 3]], N, { metal: 1 }); T.piece([['e', X(hx + 5.2), Y(hy - 2.2 + g * .6), 3.5, 2.3], ['e', X(hx + 2), Y(hy - 3.6), 2.6, 1.6]], F, { contour: false });
  if (g) T.pts([[4, 5], [5, 5], [6, 5], [5, 6]].map(([a, b]) => [X(hx + a), Y(hy - b + .4)]), [196, 74, 84]); if (l) T.pts([[6, 4], [6, 5], [7, 5], [7, 4], [6, 6]].map(([a, b]) => [X(hx + a), Y(hy - b)]), [232, 120, 136]);
  T.pts([[8, 1], [9, 1], [8, 2], [9, 2]].map(([a, b]) => [X(hx + a), Y(hy - b + g * .6 + .5)]), TRUFFE); T.pts([[2, 4], [3, 4], [4, 3]].map(([a, b]) => [X(hx + a), Y(hy + b)]), S);
  if (clos) T.pts([[2, 1], [3, 0], [4, 1]].map(([a, b]) => [X(hx + a), Y(hy + b)]), TRUFFE); else { T.pts([[2, 0], [3, 0], [4, 0], [2, 1], [3, 1], [4, 1], [3, 2], [2, 2]].map(([a, b]) => [X(hx + a), Y(hy + b)]), [30, 18, 14]); T.pts([[3, 2]].map(([a, b]) => [X(hx + a), Y(hy + b)]), BLANC); }
  // longue oreille ondulée, posée devant
  T.piece([['k', X(hx - 3), Y(hy + 2.2), 2.2, X(hx - 4.2 - or * 3), Y(hy - 2.6 + Math.abs(or) * 2), 3.1]], V, { metal: 1, plis: (x, y) => (x * 2 + y) % 5 === 0 ? 1 : 0 });
  const k = document.createElement('canvas'); k.width = T.W; k.height = T.H; k.getContext('2d').putImageData(new ImageData(T.d, T.W, T.H), 0, 0); const r = document.createElement('canvas'); r.width = 56; r.height = 44; r.getContext('2d').drawImage(k, -(50 - 27), -(90 - 40)); return r;
}
// border collies (Bubble, Scott et Peanut), dessinés comme le cavalier : même corps, mêmes poses ; museau plus long, liste blanche sur le chanfrein,
// poitrail, pattes et bout de queue blancs, oreilles mi-dressées pliées au bout. R.col : collerette blanche ; R.feu : marques feu ; R.taches : marbrures.
function dessineCollie(T, R, o, dx) {
  const X = x => 50 + x + dx, N = rampe(R.dos), W = rampe(R.blanc), F = R.feu && rampe(R.feu), { q = 0, t = [0, 0], p = [0, 0, 0, 0], s = 0, c = 0, g = 0, l = 0, o: or = 0, d = 0, clos = 0 } = o;
  const patte = (x, a, h) => { T.piece([['k', X(x), Y(h), 2, X(x + Math.sin(a) * h * .8), Y(1.6), 1.7], ['e', X(x + Math.sin(a) * h * .8 + 1), Y(1.2), 2.4, 1.5]], W, {}); if (!s && !c) T.piece([['k', X(x), Y(h + .5), 2.1, X(x + Math.sin(a) * h * .3), Y(h * .62), 2]], N, { contour: false }); };
  { const b = s || c ? [-9, 4] : [-10, 12 + d], a = (c ? 80 : 40) - q * 30, u = [b[0] - Math.sin(a * Math.PI / 180) * 8, b[1] + Math.cos(a * Math.PI / 180) * 8]; T.piece([['k', X(b[0]), Y(b[1]), 1.8, X(u[0]), Y(u[1]), 2.8]], N, { plis: (x, y) => (x + y * 2) % 5 === 0 ? 1 : 0 }); T.piece([['c', X(u[0] - 1), Y(u[1] - 1.5), 2.6]], W, {}); }
  if (c) { T.piece([['e', X(-1), Y(5), 11, 5]], N, { metal: 1 }); T.piece([['k', X(5), Y(2), 2, X(13), Y(1.5), 1.8]], W, {}); T.piece([['e', X(-7), Y(3), 4, 3]], N, {}); }
  else if (s) { patte(4, .05, 9); T.piece([['k', X(-5), Y(6), 5.6, X(4), Y(12 + d), 4.8]], N, { metal: 1 }); T.piece([['e', X(-5), Y(4), 5, 4]], N, {}); T.piece([['k', X(-5), Y(1.4), 1.8, X(0), Y(1.2), 1.6]], W, {}); T.piece([['k', X(7), Y(12 + d), 2.6, X(6.5), Y(7.5), 2.4]], W, { plis: (x, y) => (x + y) % 4 === 0 ? 1 : 0 }); patte(6, .02, 8); }
  else { patte(-7, p[2], 7); patte(6, p[0], 7); T.piece([['k', X(-6), Y(10.5 + d), 5.6, X(5), Y(11.5 + d), 5.7]], N, { metal: 1 }); T.piece([['k', X(8), Y(12.5 + d), 2.6, X(7), Y(8 + d), 2.6]], W, { plis: (x, y) => (x + y) % 4 === 0 ? 1 : 0 }); patte(-5, p[3], 7); patte(7, p[1], 7); }
  if (R.taches) T.pts([[-8, 12], [-7, 12], [-4, 14], [-3, 14], [-3, 13], [0, 11], [1, 11], [2, 15], [-6, 9], [-5, 9]].map(([x, y]) => [X(x), Y(y + (c ? -6 : s ? -2 : d))]), hexa(R.taches));
  const hx = 9 + t[0], hy = (c ? 11 : 19) + t[1] + d;
  if (R.col) T.piece([['k', X(hx - 6), Y(hy - 4.5), 2.6, X(hx - 1.5), Y(hy - 5.5), 2.4]], W, {}); // collerette blanche
  T.piece([['k', X(hx - 2), Y(hy + 4), 1.6, X(hx - 3.2 - or * 1.5), Y(hy + 8.5), 1.1]], N, {}); // oreille de derrière
  if (g) T.piece([['e', X(hx + 6.5), Y(hy - 4.4), 3.2, 1.6]], W, {});
  T.piece([['c', X(hx), Y(hy), 5.4], ['e', X(hx + 5.8), Y(hy - 2.2 + g * .6), 4.6, 2.5]], N, { metal: 1 });
  T.piece([['e', X(hx + 6.4), Y(hy - 3 + g * .6), 3.6, 1.7], ['e', X(hx + 1.8), Y(hy - 3.8), 2.6, 1.5]], F && !R.joueBlanche ? F : W, { contour: false });
  if (F) T.piece([['e', X(hx + 6.6), Y(hy - 3.4 + g * .6), 2.6, 1.2]], W, { contour: false });
  T.pts([[1, 4], [2, 3], [3, 2], [4, 1], [5, 0], [6, 0]].map(([a, b]) => [X(hx + a), Y(hy + b - 1)]), hexa(R.blanc));
  if (F) T.pts([[1, 3], [2, 3]].map(([a, b]) => [X(hx + a - 1), Y(hy + b)]), hexa(R.feu)); // sourcil feu
  if (g) T.pts([[5, 5], [6, 5], [7, 5], [6, 6]].map(([a, b]) => [X(hx + a), Y(hy - b + .4)]), [196, 74, 84]); if (l) T.pts([[7, 4], [7, 5], [8, 5], [8, 4], [7, 6]].map(([a, b]) => [X(hx + a), Y(hy - b)]), [232, 120, 136]);
  T.pts([[9, 2], [10, 2], [9, 3], [10, 3]].map(([a, b]) => [X(hx + a), Y(hy - b + g * .6 + 1)]), TRUFFE);
  if (clos) T.pts([[1, 1], [2, 0], [3, 1]].map(([a, b]) => [X(hx + a), Y(hy + b)]), TRUFFE); else { T.pts([[1, 0], [2, 0], [3, 0], [1, 1], [2, 1], [3, 1]].map(([a, b]) => [X(hx + a), Y(hy + b)]), [92, 56, 30]); T.pts([[2, 1]].map(([a, b]) => [X(hx + a), Y(hy + b)]), BLANC); }
  T.piece([['k', X(hx - .5), Y(hy + 4), 1.8, X(hx - .8 - or), Y(hy + 8.2), 1.2]], N, { metal: 1 }); T.pts([[0, 9], [1, 9]].map(([a, b]) => [X(hx - or + a - 1), Y(hy + b - .4)]), N[1]); // oreille de devant, bout plié
}
// trois chiens : chacun décalé dans l'espace et dans ses gestes, le dernier devant
function collies(R, o = {}) {
  const T = new Toile(1), L = R.chiens || [R], deca = (k, o) => k === 1 ? o : { ...o, t: [o.t?.[0] || 0, (o.t?.[1] || 0) * (k ? -.6 : .5)], q: (o.q || 0) * (k ? -1 : .7), p: (o.p || [0, 0, 0, 0]).map(v => k ? -v : v * .6), clos: o.clos && !o.s, g: k === 2 ? 0 : o.g };
  const pos = [-15, -2, 11]; L.slice(0, 3).forEach((r, k) => dessineCollie(T, r, deca(L.length === 1 ? 1 : k, o), pos[L.length === 1 ? 1 : k]));
  const k = document.createElement('canvas'); k.width = T.W; k.height = T.H; k.getContext('2d').putImageData(new ImageData(T.d, T.W, T.H), 0, 0); const r = document.createElement('canvas'); r.width = 74; r.height = 46; r.getContext('2d').drawImage(k, -(50 - 36), -(90 - 42)); r.ox = 36; r.oy = 42; return r;
}
export const OX = 27, OY = 40; // position des pattes dans l'image
const cycle = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2)), POSES = {
  repos: { fps: 6, l: cycle(6, a => ({ s: 1, q: Math.sin(a) * 1.2, t: [0, Math.sin(a) > .5 ? .6 : 0], clos: a > 5 })) },
  debout: { fps: 7, l: cycle(6, a => ({ q: Math.sin(a) * 1.4, l: 1, t: [0, Math.sin(a) > 0 ? .5 : 0] })) },
  marche: { fps: 13, l: cycle(6, a => ({ p: [Math.sin(a) * .7, -Math.sin(a) * .7, -Math.sin(a) * .7, Math.sin(a) * .7], d: Math.abs(Math.cos(a)) * 1.4, o: Math.sin(a) * .6, q: 1, l: 1 })) },
  aboie: { fps: 11, l: [{ t: [-1, 0], q: 1.4 }, { t: [2, 2], g: 1, q: 1.4, o: .7, d: 1 }, { t: [2, 1.5], g: 1, q: .6, o: .4 }, { t: [0, 0], q: 1 }] },
  leche: { fps: 8, l: cycle(4, a => ({ t: [1, 3 + Math.sin(a)], l: 1, q: Math.sin(a * 2) * 1.5, clos: 1, p: [-.2, -.2, .1, .1] })) },
  couche: { fps: 3, l: cycle(4, a => ({ c: 1, q: .2, t: [0, Math.sin(a) * .4 - .5], clos: Math.sin(a) < 0 })) }
}, ESPECES = { cavalier, collies, chat, chats, chihuahua, vache, souris, tortue }, cache = new Map();
export function chenil(f) { const k = `${f.espece}|${JSON.stringify(f.robe)}`; if (!cache.has(k)) { const E = ESPECES[f.espece] || cavalier, o = {}; for (const n in POSES) { const P = POSES[n]; o[n] = { fps: P.fps, l: P.l.map(p => { let v; return () => v ||= E(f.robe, p); }) }; } cache.set(k, o); } return cache.get(k); }
// les espèces dessinées en plus grand portent leur propre point d'ancrage (im.ox, im.oy)
export function dessineFamilier(g, f, n, t, x, y, dir = 1, z = 1, fx) { const P = chenil(f)[n] || chenil(f).repos, im = P.l[Math.floor(Math.max(0, t) * P.fps) % P.l.length](); g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(dir * z, z); g.drawImage(fx ? fx(im) : im, -(im.ox ?? OX), -(im.oy ?? OY)); g.restore(); }

// ---------- dans l'arène ----------
export const creeFamilier = (f, j) => ({ f, x: j.x - j.dir * 26, y: j.y + 4, dir: j.dir, n: 'repos', t: 0, calme: 0, aide: hasard(3, 6), but: null, z: 0 });
const dit = (C, o, txt) => C.mots.push({ x: o.x, y: o.y - 34, t: 0, fin: .7, txt, gros: .62, rot: hasard(-.15, .15) });
export function majFamilier(C, j, dt) {
  const F = j.fam, A = F.f.aide || {}, a = C.autre(j); F.t += dt; const pose = n => { if (F.n !== n) { F.n = n; F.t = 0; } }, va = (x, y, v) => { const dx = x - F.x, dy = (y - F.y) / APLAT, d = Math.hypot(dx, dy); if (d < 4) return true; const p = Math.min(d, v * dt); F.x += dx / d * p; F.y += dy / d * p * APLAT; if (Math.abs(dx) > 3) F.dir = Math.sign(dx); pose('marche'); return false; };
  F.z = 0; if (C.mode === 'fini') { // il fête la victoire, ou veille sur son maître
    if (j.etat === 'ko') { if (va(j.x - j.dir * 22, j.y + 5, 150)) pose('couche'); } else { pose('aboie'); F.z = Math.abs(Math.sin(F.t * 7)) * 7; } return; }
  if (C.mode === 'attente') { F.but = null; if (va(j.x - j.dir * 26, j.y + 4, 260)) { pose('repos'); F.dir = j.dir; } return; }
  F.aide -= dt; if (!F.but && F.aide <= 0 && j.etat !== 'ko' && (A.type !== 'leche' || j.pv < j.pvMax - 4 || C.mode === 'libre') && (A.type !== 'aboie' || a && a.etat !== 'ko')) F.but = { t: 0, fait: false };
  if (F.but) {
    const b = F.but, c = A.type === 'leche' ? j : a; b.t += dt; if (!c || b.t > 3.5) { F.but = null; F.aide = hasard(...(A.toutes_les || [8, 12])); return; }
    if (!b.la) { b.la = va(c.x + (c === j ? -j.dir * 17 : Math.sign(F.x - c.x || 1) * 24), c.y + 2, 215); if (b.la) { F.t = 0; b.t = 0; } return; }
    F.dir = Math.sign(c.x - F.x) || 1; pose(A.type === 'leche' ? 'leche' : 'aboie'); F.z = A.type === 'aboie' ? Math.max(0, Math.sin(b.t * 12)) * 4 : 0;
    if (!b.fait && b.t > .12) { b.fait = true; C.ev('familier', A.type);
      if (A.type === 'leche') { if (C.mode === 'combat') j.pv = Math.min(j.pvMax, j.pv + (A.soin || 4)); for (let k = 0; k < 10; k++) C.part.push({ x: j.x + hasard(-12, 12), y: j.y + 2, z: hasard(8, 40), vx: 0, vy: 0, vz: hasard(18, 36), t: hasard(.5, .9), c: k % 2 ? '#ff8fb0' : '#ffd6e2', s: 2 }); }
      else { dit(C, F, A.cri || 'Ouaf !'); if (C.mode === 'combat' && !c.z && dist(c, F) < 46 && !c.immunise && c.invul <= 0 && ['libre', 'attaque'].includes(c.etat)) { c.pv = Math.max(1, c.pv - (A.degats || 2)); c.entrave = { nom: 'etourdi', t: A.duree || .4 }; c.immunise = 1.6; c.flash = .1; } } }
    if (b.t > (A.type === 'leche' ? 1 : .7)) { F.but = null; F.aide = hasard(...(A.toutes_les || [8, 12])); } return;
  }
  const d = Math.hypot(j.x - j.dir * 26 - F.x, (j.y + 4 - F.y) / APLAT); F.suit = d > 30 || F.suit && d > 5;
  if (F.suit) { va(j.x - j.dir * 26, j.y + 4, Math.min(240, 60 + d * 2.4)); F.calme = 0; } else { F.calme += dt; F.dir = j.dir; pose(F.calme > 1.1 ? 'repos' : 'debout'); }
}
