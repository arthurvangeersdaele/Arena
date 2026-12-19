// Décor de l'arène, dessiné pixel par pixel : terrasse de l'Olympe au-dessus des nuages, temple en ruine, bassin, arbres.
export const L = 640, H = 360, CENTRE = [320, 222], RAYONS = [262, 108];
export const COLONNES = [[168, 182], [472, 182], [148, 272], [492, 272]]; // colonnes destructibles
export const ARBRES = [[34, 3, 38, 150], [24, 5, 92, 118], [46, 9, 20, 338], [48, 4, 612, 344], [26, 8, 618, 205]]; // taille, graine, x, y
const PIERRE = ['#eadfca', '#cdbb9f', '#a89478', '#77674f', '#4d4234'], MARBRE0 = ['#ffffff', '#e4e9f1', '#b7c2d3', '#8290a8', '#4c5a74'];
let g0 = 7; const al = () => (g0 = (g0 * 16807) % 2147483647) / 2147483647;
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const grille = Array.from({ length: 4096 }, al);
const bruit = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), n = (a, b) => grille[(a & 63) + (b & 63) * 64]; return (n(X, Y) * (1 - u) + n(X + 1, Y) * u) * (1 - v) + (n(X, Y + 1) * (1 - u) + n(X + 1, Y + 1) * u) * v; };
const poly = (g, p, c) => { // polygone sans lissage
  g.fillStyle = c; const ys = p.map(q => q[1]);
  for (let y = Math.ceil(Math.min(...ys)); y < Math.max(...ys); y++) {
    const xs = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y)) xs.push(p[i][0] + (y - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1]));
    xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) g.fillRect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1);
  }
};
const bord = x => 92 + Math.round(5 * Math.sin(x * .031) + 4 * Math.sin(x * .083 + 1) + 3 * bruit(x * .2, 3)); // bord arrière de la terrasse
const bassin = (x, y) => ((x - 548) / 62) ** 2 + ((y - 128) / 19) ** 2;

// fût cannelé ; r = demi-largeur
function fut(g, x, y, h, r, pal = PIERRE) {
  for (let i = -r; i < r; i++) { const k = i < -r + 2 ? 1 : i < -r * .3 ? 0 : i < r * .4 ? 1 : i < r - 2 ? 2 : 3; g.fillStyle = pal[(i + r) % 4 === 3 ? Math.min(3, k + 1) : k]; g.fillRect(x + i, y - h, 1, h); }
  g.fillStyle = pal[4]; g.fillRect(x - r - 1, y - h, 1, h); g.fillRect(x + r, y - h, 1, h);
}
function bloc(g, x, y, w, h, pal = PIERRE) { // dalle vue de face avec dessus éclairé
  g.fillStyle = pal[4]; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = pal[1]; g.fillRect(x, y, w, h); g.fillStyle = pal[0]; g.fillRect(x, y, w, Math.max(1, h >> 1)); g.fillStyle = pal[2]; g.fillRect(x + w - 2, y, 2, h); g.fillRect(x, y + h - 1, w, 1);
}

// o = options d'un autre décor (voir decors.js) ; sans option, c'est le Panthéon en ruine
export function fond(o = {}) {
  const pal = o.pal || PIERRE, frise = o.frise || '#2f6fc4', dal = o.dalles || ['#c2ae90', '#cdbb9f', '#d8c9af', '#e1d4bd'], or = o.or || ['#c98f2c', '#e8b440', '#f5cf6a', '#d69c33'], mousse = o.mousse || '#86b159', avecEau = o.bassin !== false;
  g0 = 7; const c = toile(L, H), g = c.getContext('2d'), im = g.createImageData(L, H), d = im.data;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const ciel = ['#2f7fd0', '#4f9ce4', '#7fbdf0', '#b4dcf8', '#e6f5ff'].map(hex), herbe = (o.sol || ['#6f9a4c', '#86b159', '#9cc468', '#b7d680']).map(hex), roc = ['#c9b898', '#a08c70', '#75664f'].map(hex), eau = (o.eau || ['#3f86c4', '#62a9dc', '#8cc9ec', '#d4f0fb']).map(hex), loinC = hex(o.brume || '#bedeec'), rives = (o.rives || ['#b9b7b2', '#9d9b98', '#858483']).map(hex);
  const pose = (x, y, q, o = 1) => { const i = (y * L + x) * 4; d[i] = q[0] * o; d[i + 1] = q[1] * o; d[i + 2] = q[2] * (o < 1 ? o + .1 : 1); d[i + 3] = 255; };
  const arbres = o.ombres || [[38, 150, 34], [92, 118, 24], [20, 330, 46], [612, 338, 48], [618, 205, 26]];
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    if (y < bord(x)) continue; // le ciel est dessiné à part, il bouge
    const b = !avecEau ? 9 : bassin(x, y) + (bruit(x * .12, y * .2) - .5) * .25;
    if (b < 1) { const n = bruit(x * .05 + y * .03, y * .16) + bruit(x * .15, y * .4) * .3; pose(x, y, eau[b > .84 ? 0 : n > .95 ? 3 : n > .72 ? 2 : n > .45 ? 1 : 0]); continue; }
    if (b < 1.45) { const n = (Math.floor(x / 7 + (y % 3)) + Math.floor(y / 4)) % 3; pose(x, y, b < 1.07 ? hex('#5b5a5a') : rives[n]); continue; }
    const n = bruit(x * .018, y * .045) * .65 + bruit(x * .06, y * .13) * .35 + (grille[(x * 7 + y * 131) & 4095] - .5) * .05;
    // ombres portées, vers la gauche
    let o = 1; for (const [ax, ay, r] of arbres) if (((x - ax + r * .7) / (r * 1.5)) ** 2 + ((y - ay - 2) / (r * .42)) ** 2 + (bruit(x * .2, y * .3) - .5) * .5 < 1) o = .7;
    // perspective aérienne : le fond s'éclaircit vers le bleu, l'avant s'assombrit
    const q = herbe[n > .66 ? 3 : n > .5 ? 2 : n > .33 ? 1 : 0], loin = Math.max(0, 1 - (y - 90) / 62) * .42, pres = Math.max(0, (y - 285) / 75) * .34; pose(x, y, [0, 1, 2].map(i => (q[i] + (loinC[i] - q[i]) * loin) * (1 - pres)), o);
  }
  g.putImageData(im, 0, 0);
  // nuages et mont au loin
  for (let x = 0; x < L; x++) { const y = bord(x); g.fillStyle = (o.bords || ['#4f7a3c', '#d2e796'])[0]; g.fillRect(x, y, 1, 2); g.fillStyle = (o.bords || ['#4f7a3c', '#d2e796'])[1]; g.fillRect(x, y - (x * 7 % 5 < 2 ? 2 : 1), 1, 1); }
  o.avant?.(g);
  if (o.temple !== false) {
  const TX = 222, TL = 196, TY = 122;
  g.fillStyle = 'rgba(40,80,80,.35)'; for (let i = 0; i < 12; i++) g.fillRect(TX - 30 + i, TY - 2 + i, TL + 20, 1);
  for (let i = 0; i < 3; i++) bloc(g, TX - 12 + i * 5, TY + 2 - i * 6, TL + 24 - i * 10, 6, pal);
  const haut = [58, 58, 58, 30, 58, 58, 22], ox = i => TX + 14 + i * 28;
  haut.forEach((h, i) => { fut(g, ox(i), TY - 10, h, 7, pal); bloc(g, ox(i) - 9, TY - 14, 18, 4, pal); if (h > 50) { bloc(g, ox(i) - 8, TY - 10 - h, 16, 3, pal); bloc(g, ox(i) - 10, TY - 14 - h, 20, 4, pal); } else { g.fillStyle = pal[0]; g.fillRect(ox(i) - 7, TY - 11 - h, 10, 2); g.fillRect(ox(i) - 5, TY - 13 - h, 4, 2); } });
  bloc(g, ox(0) - 13, TY - 84, 83, 9, pal); bloc(g, ox(4) - 12, TY - 84, 52, 9, pal);
  for (let x = ox(0) - 9; x < ox(2) + 8; x += 9) { g.fillStyle = frise; g.fillRect(x, TY - 82, 4, 5); }
  for (let x = ox(4) - 8; x < ox(5) + 8; x += 9) { g.fillStyle = frise; g.fillRect(x, TY - 82, 4, 5); }
  poly(g, [[ox(0) - 17, TY - 85], [ox(2) + 2, TY - 111], [ox(2) + 8, TY - 104], [ox(2) + 5, TY - 96], [ox(2) + 13, TY - 85]], pal[4]); poly(g, [[ox(0) - 12, TY - 86], [ox(2) + 1, TY - 109], [ox(2) + 6, TY - 103], [ox(2) + 3, TY - 96], [ox(2) + 10, TY - 86]], pal[1]); poly(g, [[ox(0) + 4, TY - 88], [ox(2), TY - 103], [ox(2) + 1, TY - 96], [ox(2) + 4, TY - 88]], pal[2]);
  }
  // dallage de l'arène : losanges, usés vers le bord
  for (let j = -9; j < 10; j++) for (let i = -9; i < 10; i++) {
    const x = CENTRE[0] + (i - j) * 25, y = CENTRE[1] + (i + j) * 11, q = ((x - CENTRE[0]) / 240) ** 2 + ((y - CENTRE[1]) / 96) ** 2, a = al(), k = al();
    if (q > 1 || q > .35 && a < (q - .25) * .75) continue;
    const p = (e, z = 0) => [[x, y - 11 + e + z], [x + 25 - e * 2, y + z], [x, y + 11 - e + z], [x - 25 + e * 2, y + z]];
    poly(g, p(0, 3), o.tranche || '#6f6049'); poly(g, p(0), pal[3]); poly(g, p(1), pal[k < .5 ? 1 : 0]); poly(g, p(2), dal[k < .25 ? 0 : k < .5 ? 1 : k < .8 ? 2 : 3]);
    g.fillStyle = pal[2]; for (let n = 0; n < 5; n++) g.fillRect(x - 12 + al() * 24 | 0, y - 4 + al() * 8 | 0, 2 + al() * 4 | 0, 1);
    if (a > .8) { let cx = x - 8, cy = y - 2; g.fillStyle = pal[3]; for (let n = 0; n < 12; n++) { g.fillRect(cx | 0, cy | 0, 1, 1); cx += 1; cy += al() * 2 - .9; } }
    if (a < .22) { g.fillStyle = mousse; for (let n = 0; n < 8; n++) g.fillRect(x - 14 + al() * 28 | 0, y + al() * 6 | 0, 1, 2); }
  }
  // emblème central : soleil d'or à seize branches
  for (let n = 0; n < 16; n++) { const a = n * Math.PI / 8, r = n % 2 ? 30 : 42; poly(g, [[CENTRE[0] + Math.cos(a - .14) * 13, CENTRE[1] + Math.sin(a - .14) * 6], [CENTRE[0] + Math.cos(a) * r, CENTRE[1] + Math.sin(a) * r * .45], [CENTRE[0] + Math.cos(a + .14) * 13, CENTRE[1] + Math.sin(a + .14) * 6]], n % 2 ? or[0] : or[1]); }
  for (let y = -6; y <= 6; y++) { const w = Math.sqrt(1 - (y / 6.5) ** 2) * 12 | 0; g.fillStyle = y < 2 ? or[2] : or[3]; g.fillRect(CENTRE[0] - w, CENTRE[1] + y, w * 2, 1); }
  // touffes, fleurs, blocs tombés
  for (let n = 0; n < 420; n++) { const x = al() * L | 0, y = 100 + al() * 255 | 0, q = ((x - 320) / 225) ** 2 + ((y - 222) / 88) ** 2; if (q < 1 || avecEau && bassin(x, y) < 1.6 || x > 205 && x < 435 && y < 132) continue; g.fillStyle = al() < .5 ? (o.touffes || ['#cfe394', '#5f8a44'])[0] : (o.touffes || ['#cfe394', '#5f8a44'])[1]; g.fillRect(x, y, 1, 2); g.fillRect(x + 1, y - 1, 1, 2); g.fillRect(x + 2, y, 1, 2); if (al() < .13) { g.fillStyle = (o.fleurs || ['#ffffff', '#ffd75e', '#e2719a', '#8fb8f0'])[al() * 4 | 0]; g.fillRect(x, y - 2, 2, 2); } }
  for (const [x, y, w, h] of [[130, 138, 22, 10], [156, 146, 12, 7], [452, 138, 18, 9], [70, 226, 16, 8], [560, 262, 20, 9], [200, 336, 18, 9], [430, 342, 24, 10]]) { g.fillStyle = 'rgba(40,80,70,.4)'; g.fillRect(x - 6, y + h - 3, w + 6, 5); bloc(g, x, y, w, h, pal); g.fillStyle = pal[3]; g.fillRect(x + w / 2 | 0, y + 2, 1, h - 3); }
  o.apres?.(g);
  return c;
}
// colonne destructible : 0 intacte, 1 fendue, 2 très abîmée, 3 à terre
export const CLAIRE = ['#f8f0df', '#e2d5bb', '#beab8c', '#857358', '#4d4234']; // la pierre du temple, en plus clair
export function colonne(e, MARBRE = MARBRE0, filet = '#e8b440') {
  const c = toile(46, 92), g = c.getContext('2d'), x = 23, y = 86;
  bloc(g, x - 14, y - 2, 28, 6, MARBRE); bloc(g, x - 12, y - 7, 24, 5, MARBRE);
  if (e < 3) {
    fut(g, x, y - 7, 62, 9, MARBRE); bloc(g, x - 11, y - 73, 22, 4, MARBRE); bloc(g, x - 13, y - 78, 26, 5, MARBRE); g.fillStyle = filet; g.fillRect(x - 13, y - 75, 26, 1);
    const fend = (px, py, n, s) => { g0 = s; g.fillStyle = MARBRE[4]; for (let i = 0; i < n; i++) { g.fillRect(px | 0, py | 0, 2, 1); px += al() * 2.4 - 1.2; py++; } };
    if (e > 0) { fend(x - 2, y - 60, 24, 11); fend(x + 3, y - 34, 14, 5); } if (e > 1) { fend(x - 5, y - 50, 36, 23); fend(x + 5, y - 66, 26, 9); g.clearRect(x + 5, y - 50, 5, 7); g.clearRect(x - 10, y - 30, 4, 8); }
  } else { fut(g, x, y - 7, 14, 9, MARBRE); g.clearRect(x - 10, y - 22, 7, 5); g.clearRect(x + 3, y - 22, 8, 3); g.fillStyle = MARBRE[0]; g.fillRect(x - 3, y - 21, 6, 2); bloc(g, 1, y + 1, 9, 5, MARBRE); bloc(g, 35, y - 1, 10, 6, MARBRE); }
  return c;
}
export function arbre(r, graine) {
  g0 = graine; const w = r * 3, h = r * 3 + 6, c = toile(w, h), g = c.getContext('2d'), x = w / 2 | 0, y = h - 3, V = ['#2f6a55', '#3f7f52', '#5c9c4e', '#8cbf5a'];
  g.fillStyle = '#4d3a2c'; g.fillRect(x - 4, y - r, 8, r); g.fillStyle = '#86674a'; g.fillRect(x - 3, y - r, 4, r);
  const b = Array.from({ length: 16 }, () => { const a = al() * 6.28, q = Math.sqrt(al()) * r * .8; return [x + Math.cos(a) * q, y - r * 1.6 + Math.sin(a) * q * .95, r * (.35 + al() * .2)]; }).sort((p, q) => p[1] - q[1]);
  b.unshift([x, y - r * 1.6, r * .9]);
  for (const [k, dx, dy, f] of [[0, 1, 2, 1], [1, 0, 0, .95], [2, -1.5, -2, .74], [3, -2.5, -4, .4]]) for (const [bx, by, br] of b) for (let j = -br; j < br; j++) for (let i = -br; i < br; i++) if (i * i + j * j < (br * f) ** 2 * (.72 + al() * .34)) { g.fillStyle = V[k]; g.fillRect(bx + i + dx | 0, by + j + dy | 0, 1, 1); }
  return c;
}

// ---------- plans mobiles : c'est leur vitesse différente qui donne la profondeur ----------
const CIEL = [['#1f66bd', '#3f8fdd', '#78b8ef', '#b4dcf8', '#eaf7ff'], ['#0d1030', '#1b2050', '#2f3570', '#4c5590', '#7480b4']];
// passé minuit, la nuit tombe et les feux d'artifice commencent (?minuit=1 pour tester)
const force = typeof location !== 'undefined' && /minuit=1/.test(location.search); export const nuit = () => !jour && (force || new Date().getHours() < 6); let jour = false; export const toujoursJour = () => { jour = true; }; // pour les cartes imprimées

const melange = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t))})`; };
const bosses = [[0, 0, 9], [12, -5, 12], [27, -2, 10], [38, 2, 7], [-10, 3, 6]];
function nuage(g, x, y, s, c, o) { for (const [k, q] of [[2, o], [0, c]]) { g.fillStyle = q; for (const [a, b, r] of bosses) { const R = r * s; for (let j = -R; j < R * .6; j++) { const w = Math.sqrt(R * R - j * j); g.fillRect(x + a * s - w | 0, y + b * s + j + k | 0, w * 2 | 0, 1); } } } }
let ile; function creeIle() { const c = toile(96, 70), g = c.getContext('2d'); g0 = 41; for (let x = 4; x < 92; x++) { const d = 1 - Math.abs(x - 48) / 46, h = d ** .6 * 40 + al() * 5; for (let y = 0; y < h; y++) { g.fillStyle = y < 3 ? '#9cc468' : y < 5 ? '#5f8a44' : (x + y * 2) % 9 < 3 ? '#8a7a9a' : x < 48 ? '#a596b4' : '#75688a'; g.fillRect(x, 26 + y, 1, 1); } } bloc(g, 30, 22, 36, 4); for (const x of [34, 43, 52, 61]) fut(g, x, 22, 15, 2); bloc(g, 30, 4, 36, 3); poly(g, [[29, 4], [48, -4], [67, 4]], PIERRE[1]); g.fillStyle = '#ffd24a'; g.fillRect(47, 0, 2, 2); return c; }
export function lointain(g, T, O, flash, cam) {
  if (nuit()) O = Math.max(O, .86);
  ile ||= creeIle(); const p = (cam.x - 320) * .06, N = 14; for (let i = 0; i < N; i++) { const f = i / (N - 1) * 4, a = Math.min(3, f | 0), q = k => melange(CIEL[k][a], CIEL[k][a + 1], f - a); g.fillStyle = melange2(q(0), q(1), O); g.fillRect(0, i * 7.6 | 0, L, 9); }
  // rayons du soleil derrière le temple, éteints par l'orage
  if (O < .9) { g.globalAlpha = (1 - O) * .2; for (let k = 0; k < 9; k++) { const a = -2.9 + k * .33 + Math.sin(T * .2 + k) * .03; poly(g, [[320, 96], [320 + Math.cos(a) * 420, 96 + Math.sin(a) * 420], [320 + Math.cos(a + .11) * 420, 96 + Math.sin(a + .11) * 420]], '#fff6d0'); } g.globalAlpha = 1; }
  const bl = O > .5 ? ['#3a4272', '#232a54'] : ['#ffffff', '#b4d4f0'];
  for (const [x, y, s, v] of [[60, 26, .7, 2], [260, 18, .6, 1.6], [470, 24, .8, 2.2], [600, 40, .6, 1.8]]) nuage(g, (x + T * v * (1 + O * 4)) % 740 - 50 - p, y, s, O > .5 ? '#4a5286' : '#dff0fb', bl[1]);
  for (const [x, y, s] of [[96, 34, 1], [548, 26, .72]]) { const w = 96 * s, h = 70 * s; g.drawImage(ile, Math.round(x - w / 2 - p * 2), Math.round(y - h / 2 + Math.sin(T * .6 + x) * 3), w, h); }
  if (flash > .05) { g.fillStyle = `rgba(200,220,255,${flash * .5})`; g.fillRect(0, 0, L, 108); g.fillStyle = '#eef6ff'; let x = 380 + Math.sin(T * 3 | 0) * 190, y = 0; while (y < 92) { const n = x + Math.sin(y * 7.3 + (T | 0)) * 9; for (let k = 0; k < 6; k++) g.fillRect(x + (n - x) * k / 6 | 0, y + k, 2, 1); x = n; y += 6; } }
  for (const [x, y, s, v] of [[20, 78, 1.3, 5], [190, 84, 1.1, 6], [360, 80, 1.4, 5.4], [540, 86, 1.2, 6.4], [680, 80, 1.3, 5]]) nuage(g, (x + T * v * (1 + O * 3)) % 780 - 60 - p * 3, y, s, bl[0], bl[1]);
  if (O < .4) { g.fillStyle = '#24405c'; for (let k = 0; k < 5; k++) { const x = (T * 17 + k * 11 + 200) % 760 - 40, y = 30 + k * 4 % 11 + Math.sin(T + k) * 2, b = Math.sin(T * 9 + k) > 0 ? 1 : -1; g.fillRect(x | 0, y | 0, 2, 1); g.fillRect(x - 2 | 0, y - b | 0, 2, 1); g.fillRect(x + 2 | 0, y - b | 0, 2, 1); } }
}
const melange2 = (a, b, t) => { const n = s => s.match(/[\d.]+/g).map(Number), x = n(a), y = n(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t))})`; };
// reflets du bassin, ombres de nuages qui glissent sur l'herbe, brins au vent
export function anime(g, T, O = 0) {
  g.fillStyle = '#eaf8ff'; for (let i = 0; i < 14; i++) { const u = (T * .25 + i * .37) % 1; g.fillRect(505 + (i * 47 % 86) + u * 8 | 0, 117 + (i * 13 % 22), 3 + 4 * Math.sin(u * 3.14) | 0, 1); }
  g.fillStyle = 'rgba(24,52,74,.17)'; for (const [x, y, r] of [[0, 170, 70], [330, 262, 92], [560, 200, 60]]) { const X = (x + T * 11 * (1 + O * 3)) % 860 - 110; for (let j = -r * .34; j < r * .34; j++) { const w = Math.sqrt(1 - (j / (r * .34)) ** 2) * r * (1 + .12 * Math.sin(j * .6)); if (y + j > 108) g.fillRect(X - w | 0, y + j | 0, w * 2, 1); } }
}
// silhouettes tout près de l'objectif : elles défilent plus vite que l'arène
export function premierPlan(g, dx, T, O, z) {
  const W = g.canvas.width, H = g.canvas.height, c = O > .5 ? '#0a0f26' : '#12302c'; g.fillStyle = c;
  for (const [x0, s] of [[-40, 1], [W + 40, -1]]) { const x = x0 - dx * 150 - s * (z - 1) * 60; for (let k = 0; k < 15; k++) { const h = 50 + k * 53 % 78, b = x + s * k * 13, v = Math.sin(T * 1.6 + k * .7) * (9 + O * 22); g.beginPath(); g.moveTo(b - 8, H + 4); g.quadraticCurveTo(b + v * .3, H - h * .5, b + s * 12 + v, H - h); g.quadraticCurveTo(b + 10 + v * .3, H - h * .4, b + 9, H + 4); g.fill(); } }
  g.save(); g.translate(W + 30 - dx * 190, -24); g.rotate(Math.sin(T * .9) * .018 * (1 + O * 2)); g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-120, 70, -250, 60); g.stroke(); for (let k = 0; k < 16; k++) { const t = k / 16, x = -250 * t, y = 12 + 100 * t - 44 * t * t, a = (k % 2 ? 1 : -1) * .9 + 2.6 + Math.sin(T * 1.7 + k) * .09; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(24, 0, 25, 7.5, 0, 0, 6.3); g.fill(); g.restore(); } g.restore();
}

export const id = 'pantheon', nom = 'Le Panthéon';
export { al, toile, bruit, poly, fut, bloc, nuage, melange, melange2, PIERRE, bord }; export const graine = n => { g0 = n; };
