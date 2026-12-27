// Le vivant des coups spéciaux, dessiné d'après photos puis pixelisé (voir REFERENCES_ATTAQUES.md) :
// chaque forme suit l'anatomie réelle, la lumière vient d'en haut à gauche, les ombres sont portées. Rien n'est une forme géométrique de base.
import * as MT from '../matiere.js?v=463';
const TAU = Math.PI * 2;

// ---------- outils de dessin doux (avant pixelisation) ----------
const rgba = (h, a = 1) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
// une plume : rachis courbe, vexille effilée, éclairée du côté du bord d'attaque, avec des barres sombres en travers
function plume(q, x, y, a, L, w, coul, { barres = 0, barre = '#5b4029', bout = null, courbe = .18, clair = null, decal = 0 } = {}) {
  q.save(); q.translate(x, y); q.rotate(a);
  const P = new Path2D(); P.moveTo(0, -w * .35); P.bezierCurveTo(L * .3, -w * 1.05, L * .78, -w * .95 + L * courbe * .3, L, L * courbe * .55); P.bezierCurveTo(L * .8, w * .9 + L * courbe * .4, L * .3, w * 1.05, 0, w * .35); P.closePath();
  const gr = q.createLinearGradient(0, -w, 0, w); gr.addColorStop(0, clair || coul); gr.addColorStop(.55, coul); gr.addColorStop(1, rgba('#000000', .0)); q.fillStyle = coul; q.fill(P); q.fillStyle = gr; q.fill(P);
  if (barres) { q.save(); q.clip(P); q.strokeStyle = rgba(barre, .62); q.lineWidth = L / (barres * 3.6); for (let i = 1; i <= barres; i++) { const u = (i + decal) / (barres + 1); q.beginPath(); q.moveTo(L * u - 2, -w * 1.2); q.quadraticCurveTo(L * u + 3, 0, L * u - 1, w * 1.2); q.stroke(); } q.restore(); }
  if (bout) { q.save(); q.clip(P); const gb = q.createLinearGradient(L * .78, 0, L, 0); gb.addColorStop(0, rgba(bout, 0)); gb.addColorStop(1, rgba(bout, .85)); q.fillStyle = gb; q.fillRect(L * .78, -w * 2, L * .25, w * 4); q.restore(); }
  q.strokeStyle = rgba('#fff8e8', .5); q.lineWidth = .7; q.beginPath(); q.moveTo(1, 0); q.quadraticCurveTo(L * .5, L * courbe * .12, L * .9, L * courbe * .45); q.stroke(); // rachis
  q.strokeStyle = rgba('#1c140c', .35); q.lineWidth = .8; q.stroke(P); q.restore();
}
const ombre = (q, x, y, rx, ry, a = .35) => { const g = q.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, rgba('#000000', a)); g.addColorStop(1, rgba('#000000', 0)); q.save(); q.scale(1, ry / rx); q.fillStyle = g; q.beginPath(); q.arc(x, y * rx / ry, rx, 0, TAU); q.fill(); q.restore(); };

// ---------- la chevêche d'Athéna (Athene noctua), de face, en vol ----------
// Modèles : photos Unsplash de chevêches perchées (tête ronde et plate, yeux jaune vif, sourcils blancs en V, dos brun semé de gouttes blanches,
// poitrine crème rayée de brun) et de hiboux grand-duc et effraies en vol de face (ailes levées en V, dessous crème barré de brun, bouts sombres,
// pattes emplumées tendues vers l'avant au moment de saisir).
const CH = { brun: '#6b4f35', brunF: '#3f2d1d', creme: '#e8dcc2', cremeF: '#c9b893', barre: '#6a4c30', disque: '#9a7d5c', sourcil: '#f3ede0', iris: '#f4c514', bec: '#cdbb8c', serre: '#2f2720' };
function aileChouette(q, s, b) {
  // dessinée pour l'aile droite, puis retournée pour la gauche. b : battement, 1 = ailes hautes (début de l'abattée), -1 = ailes basses
  q.save(); q.scale(s, 1);
  const th = -1.05 + (1 - b) * .55, dir = a => [Math.cos(a), Math.sin(a)], S = [20, -16], E = [S[0] + 40 * dir(th + .3)[0], S[1] + 40 * dir(th + .3)[1]], W = [E[0] + 36 * dir(th - .1)[0], E[1] + 36 * dir(th - .1)[1]], dos = th + Math.PI / 2;
  const sur = t => { const u = 1 - t; return [u * u * S[0] + 2 * u * t * E[0] + t * t * W[0], u * u * S[1] + 2 * u * t * E[1] + t * t * W[1]]; };
  // secondaires : larges et longues (une aile de chouette est très large), bord de fuite festonné ; du corps vers le poignet
  for (let k = 0; k < 12; k++) { const t = k / 11, [x, y] = sur(t * .96); plume(q, x, y, dos - .08 - t * .32 + b * .05, 58 + t * 4, 10, CH.creme, { barres: 3, barre: CH.barre, bout: CH.cremeF, courbe: -.06, clair: '#fff7e6', decal: (k * .37 % 1 - .5) * .35 }); }
  // primaires : de l'intérieur vers le bout ; les plus externes suivent presque l'axe du bras ; bouts sombres, doigts écartés
  for (let k = 0; k < 10; k++) { const t = k / 9, x = W[0] + Math.cos(th) * t * 8, y = W[1] + Math.sin(th) * t * 8; plume(q, x, y, dos - .42 - t * 1.12 - b * .06, 74 - t * 10 - (k === 9 ? 8 : 0), 7.5, CH.creme, { barres: 4, barre: CH.barre, bout: CH.brunF, courbe: .16, clair: '#fbf3e1', decal: (k * .53 % 1 - .5) * .4 }); }
  // couvertures de dessous : rangs de plumes courtes crème, mouchetées de brun près du bord
  for (let r = 0; r < 3; r++) for (let k = 0; k < 11 - r * 2; k++) { const t = (k + .5) / (11 - r * 2), [x, y] = sur(t * (.98 - r * .08)); plume(q, x + Math.cos(dos) * (3 + r * 6), y + Math.sin(dos) * (3 + r * 6), dos - .1 - t * .5, 26 - r * 6, 8 - r, r === 2 ? '#d8c6a2' : CH.creme, { courbe: 0, clair: '#fffaf0', barres: r === 2 ? 1 : 0, barre: '#a07f58' }); }
  // bord d'attaque : le bras sous la peau, couvert de petites plumes brunes à gouttes blanches
  q.lineCap = 'round'; q.strokeStyle = CH.brun; q.lineWidth = 10; q.beginPath(); q.moveTo(...S); q.quadraticCurveTo(...E, ...W); q.stroke(); q.strokeStyle = rgba('#a88a64', .9); q.lineWidth = 4; q.beginPath(); q.moveTo(S[0], S[1] - 2.5); q.quadraticCurveTo(E[0], E[1] - 3, W[0], W[1] - 2.5); q.stroke();
  for (let k = 0; k < 8; k++) { const [x, y] = sur((k + .5) / 8); q.fillStyle = CH.sourcil; q.beginPath(); q.arc(x + 1, y + 1.5, 1.4, 0, TAU); q.fill(); }
  q.restore();
}
function corpsChouette(q, pique) {
  // pattes emplumées et serres, tendues vers l'avant quand elle pique
  for (const s of [-1, 1]) { const x = s * 10, y = 30 + pique * 6; q.fillStyle = CH.creme; q.beginPath(); q.ellipse(x, y, 7, 11 + pique * 4, s * .15, 0, TAU); q.fill(); q.strokeStyle = CH.serre; q.lineWidth = 2.2; q.lineCap = 'round'; for (const a of [-.5, 0, .5]) { q.beginPath(); q.moveTo(x, y + 9 + pique * 4); q.quadraticCurveTo(x + a * 10, y + 16 + pique * 8, x + a * 12 + s, y + 22 + pique * 10); q.stroke(); } }
  // corps trapu en goutte, ventre crème rayé de brun, flancs bruns ; lumière d'en haut à gauche
  const P = new Path2D(); P.moveTo(0, -30); P.bezierCurveTo(30, -28, 34, 10, 22, 30); P.bezierCurveTo(12, 40, -12, 40, -22, 30); P.bezierCurveTo(-34, 10, -30, -28, 0, -30); P.closePath();
  const g = q.createRadialGradient(-8, -12, 4, 0, 4, 40); g.addColorStop(0, '#f2e8d2'); g.addColorStop(.6, CH.creme); g.addColorStop(1, '#a58c68'); q.fillStyle = g; q.fill(P);
  q.save(); q.clip(P); q.strokeStyle = rgba(CH.brun, .85); q.lineWidth = 2.4; q.lineCap = 'round'; for (let r = 0; r < 8; r++) for (let i = -3; i <= 3; i++) { const x = i * 7 + (r % 2) * 3.5, y = -18 + r * 6.5; q.beginPath(); q.moveTo(x, y); q.lineTo(x + .6, y + 4); q.stroke(); }
  q.fillStyle = rgba(CH.brun, .9); q.beginPath(); q.ellipse(-27, 2, 9, 26, .15, 0, TAU); q.ellipse(27, 2, 9, 26, -.15, 0, TAU); q.fill(); q.restore();
  q.save(); q.translate(0, -40); q.scale(1.18, 1.18); q.translate(0, 40);
  // tête ronde, aplatie au sommet, sans aigrettes ; semis de points blancs sur le front
  const T = new Path2D(); T.moveTo(-30, -44); T.bezierCurveTo(-31, -70, 31, -70, 30, -44); T.bezierCurveTo(31, -24, -31, -24, -30, -44); T.closePath();
  const gt = q.createRadialGradient(-10, -60, 3, 0, -46, 36); gt.addColorStop(0, '#8d6f4f'); gt.addColorStop(1, CH.brunF); q.fillStyle = gt; q.fill(T);
  q.save(); q.clip(T); q.fillStyle = CH.sourcil; for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 6 + (i * 7 % 17); q.beginPath(); q.arc(Math.cos(a) * r * 1.3, -60 + Math.sin(a) * r * .35, 1.1, 0, TAU); q.fill(); } q.restore();
  // disque facial clair, sourcils blancs en V, yeux jaunes, bec
  q.fillStyle = CH.disque; q.beginPath(); q.ellipse(-12, -43, 14, 13, 0, 0, TAU); q.ellipse(12, -43, 14, 13, 0, 0, TAU); q.fill();
  for (const s of [-1, 1]) {
    q.strokeStyle = CH.sourcil; q.lineWidth = 3.2; q.lineCap = 'round'; q.beginPath(); q.moveTo(s * 3, -50); q.quadraticCurveTo(s * 12, -57, s * 23, -51); q.stroke();
    q.fillStyle = '#1b130b'; q.beginPath(); q.arc(s * 12, -44, 9, 0, TAU); q.fill();
    const gi = q.createRadialGradient(s * 12 - 2, -46, 1, s * 12, -44, 8); gi.addColorStop(0, '#fff07a'); gi.addColorStop(.6, CH.iris); gi.addColorStop(1, '#b98a08'); q.fillStyle = gi; q.beginPath(); q.arc(s * 12, -44, 7.4, 0, TAU); q.fill();
    q.fillStyle = '#0e0a06'; q.beginPath(); q.arc(s * 12, -44, 3.8, 0, TAU); q.fill(); q.fillStyle = '#ffffff'; q.beginPath(); q.arc(s * 12 - 2.5, -47, 1.6, 0, TAU); q.fill();
    q.strokeStyle = CH.sourcil; q.lineWidth = 1.6; q.beginPath(); q.arc(s * 12, -36, 9, .25 * Math.PI, .75 * Math.PI); q.stroke(); // la moustache blanche sous l'œil
  }
  const B = new Path2D(); B.moveTo(-4, -40); B.quadraticCurveTo(0, -42, 4, -40); B.quadraticCurveTo(2, -31, 0, -29); B.quadraticCurveTo(-2, -31, -4, -40); q.fillStyle = CH.bec; q.fill(B); q.strokeStyle = rgba('#5b4b2a', .8); q.lineWidth = .8; q.stroke(B); q.restore();
}
// la chouette entière : ailes derrière le corps, tête par-dessus ; i = image du battement (0..9)
export function chouetteHD(q, i, pique = 0) { const b = Math.cos(i / 10 * TAU); ombre(q, 0, 92, 70, 12, .25); for (const s of [-1, 1]) aileChouette(q, s, b); corpsChouette(q, pique); }
export function chouette(g, x, y, i, k = 1, pique = 0) {
  const c = MT.pixelise(`chouHD|${i}|${pique}`, -190, -150, 380, 260, q => chouetteHD(q, i, pique), { k: 4 });
  g.drawImage(c, Math.round(x - 190 * k), Math.round(y - 150 * k), Math.round(380 * k), Math.round(260 * k));
}

// ---------- le morio (Nymphalis antiopa), le « papillon du deuil » : celui de Thanatos ----------
// Modèle : photos Unsplash de morios posés ailes ouvertes. Ailes brun-bordeaux veloutées, large bordure crème dentelée,
// juste en dedans une bande noire semée de points bleus ; aile antérieure à l'apex pointu et au bord échancré, postérieure arrondie avec une petite pointe ;
// nervures qui rayonnent depuis la base ; corps velu sombre, antennes fines terminées en massue. En vol, vu d'au-dessus, les ailes se referment (k = largeur apparente).
function ailesMorio(q) {
  const AA = new Path2D(); AA.moveTo(3, -22); AA.bezierCurveTo(26, -40, 52, -54, 80, -58); AA.lineTo(76, -46); AA.lineTo(79, -38); AA.bezierCurveTo(72, -22, 70, -10, 62, 4); AA.lineTo(56, 2); AA.bezierCurveTo(38, 2, 18, 0, 3, -2); AA.closePath();
  const AP = new Path2D(); AP.moveTo(3, -4); AP.bezierCurveTo(26, -6, 52, -4, 64, 8); AP.bezierCurveTo(68, 22, 58, 38, 44, 50); AP.lineTo(40, 60); AP.lineTo(34, 52); AP.bezierCurveTo(22, 52, 10, 40, 4, 26); AP.closePath();
  const BA = new Path2D(); BA.moveTo(80, -58); BA.lineTo(76, -46); BA.lineTo(79, -38); BA.bezierCurveTo(72, -22, 70, -10, 62, 4); BA.lineTo(54, 6);
  const BP = new Path2D(); BP.moveTo(62, 4); BP.bezierCurveTo(68, 22, 58, 38, 44, 50); BP.lineTo(40, 60); BP.lineTo(34, 52); BP.bezierCurveTo(22, 52, 12, 44, 6, 32);
  for (const [P, cx, cy, B] of [[AP, 10, 10, BP], [AA, 10, -14, BA]]) {
    const g = q.createRadialGradient(cx, cy, 2, cx, cy, 80); g.addColorStop(0, '#2c1410'); g.addColorStop(.35, '#5a2219'); g.addColorStop(.8, '#6f2b20'); g.addColorStop(1, '#4b1c15'); q.fillStyle = g; q.fill(P);
    q.save(); q.clip(P);
    q.strokeStyle = 'rgba(30,10,8,.55)'; q.lineWidth = .9; for (let k = 0; k < 8; k++) { const a = -1.05 + k * (P === AA ? .12 : .2) + (P === AA ? 0 : .9); q.beginPath(); q.moveTo(cx - 6, cy); q.quadraticCurveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40 - 4, cx + Math.cos(a) * 90, cy + Math.sin(a) * 90); q.stroke(); }
    q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = '#151010'; q.lineWidth = 19; q.stroke(B); q.strokeStyle = '#e9dba4'; q.lineWidth = 9; q.stroke(B); q.strokeStyle = 'rgba(255,250,225,.6)'; q.lineWidth = 2; q.stroke(B); q.strokeStyle = 'rgba(20,8,6,.5)'; q.lineWidth = 1.2; q.stroke(P);
    q.restore();
  }
  // la rangée de points bleus, dans la bande noire, parallèle au bord
  q.fillStyle = '#5a7fe0'; for (const [x, y] of [[66, -46], [66, -36], [63, -26], [60, -16], [57, -6], [57, 12], [58, 22], [53, 32], [46, 41], [38, 47]]) { q.beginPath(); q.ellipse(x, y, 2.2, 1.6, 0, 0, TAU); q.fill(); }
  q.fillStyle = '#e9dba4'; q.beginPath(); q.ellipse(50, -50, 2.4, 1.4, -.5, 0, TAU); q.ellipse(56, -48, 2, 1.2, -.5, 0, TAU); q.fill(); // les deux taches claires de la côte
}
export function papillonHD(q, k = 1) {
  ombre(q, 0, 66, 40 * Math.max(.3, k), 7, .2);
  for (const s of [-1, 1]) { q.save(); q.scale(s * Math.max(.06, k), 1); ailesMorio(q); q.restore(); }
  // corps velu : thorax, abdomen annelé, tête, antennes en massue
  const g = q.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, '#5c4636'); g.addColorStop(.5, '#2a1d15'); g.addColorStop(1, '#140d09'); q.fillStyle = g;
  q.beginPath(); q.ellipse(0, -10, 5.5, 13, 0, 0, TAU); q.fill(); q.beginPath(); q.ellipse(0, 18, 4, 18, 0, 0, TAU); q.fill(); q.beginPath(); q.arc(0, -26, 4.6, 0, TAU); q.fill();
  q.strokeStyle = 'rgba(120,95,70,.6)'; q.lineWidth = .8; for (let y = 4; y < 34; y += 4) { q.beginPath(); q.moveTo(-3.5, y); q.lineTo(3.5, y); q.stroke(); }
  q.strokeStyle = '#1a120d'; q.lineWidth = 1.1; q.lineCap = 'round'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s * 2, -29); q.quadraticCurveTo(s * 8, -48, s * 15, -60); q.stroke(); q.fillStyle = '#d8c48a'; q.beginPath(); q.ellipse(s * 15.5, -61, 2, 3, s * .4, 0, TAU); q.fill(); }
}
export function papillon(q, i, x = 0, y = 0, z = 1) { const k = [1, .62, .18, .62][i % 4], c = MT.pixelise(`morio|${i % 4}|${z}`, -90, -75, 180, 150, h => papillonHD(h, k), { k: 4 }); q.drawImage(c, Math.round(x - 90 * z), Math.round(y - 75 * z), Math.round(180 * z), Math.round(150 * z)); }

// ---------- l'arc-en-ciel, selon les lois de la lumière ----------
// Modèle : photos d'arcs doubles après l'averse. L'arc primaire (42°) a le rouge à l'extérieur et le violet à l'intérieur ;
// l'arc secondaire (51°), plus large et plus pâle, inverse l'ordre (rouge à l'intérieur) ; entre les deux, la bande sombre d'Alexandre ;
// sous l'arc primaire, le ciel est plus clair. C'est de la lumière : on l'ajoute au décor, on ne le peint pas par-dessus ; il s'efface vers le sol.
const SPECTRE = [[255, 52, 40], [255, 140, 20], [255, 222, 70], [70, 214, 96], [40, 140, 255], [76, 70, 214], [150, 84, 208]];
const ARCS = new Map();
export function arcEnCiel(g, cx, cy, R, u = 1, k = 1, ky = .86) {
  const pas = Math.round(Math.min(1, u) * 16), cle = `${cx}|${cy}|${R}|${pas}|${ky}`; let c = ARCS.get(cle);
  if (!c) {
    if (ARCS.size > 80) ARCS.clear(); const W = 640, H = 360; c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), im = q.createImageData(W, H), d = im.data;
    const w1 = R * .05, R2 = R * 1.215, w2 = w1 * 1.75, lim = Math.PI * (pas / 16);
    for (let y = 0; y < Math.min(H, cy); y++) for (let x = 0; x < W; x++) {
      const dx = x - cx, dy = (y - cy) / ky, dd = Math.hypot(dx, dy), an = Math.atan2(-dy, -dx); if (an < 0 || an > lim) continue;
      const pied = Math.min(1, (cy - y) / (R * .55)) ** .7; let r = 0, v = 0, b = 0, a = 0;
      if (dd <= R && dd > R - w1) { const t = (R - dd) / w1, i = Math.min(6, Math.floor(t * 7)); [r, v, b] = SPECTRE[i]; a = .55 * Math.sin(Math.PI * Math.min(1, t * 1.15 + .05)) ** .5; }
      else if (dd >= R2 - w2 && dd < R2) { const t = (dd - R2 + w2) / w2, i = Math.min(6, Math.floor(t * 7)); [r, v, b] = SPECTRE[i]; a = .24; }
      else if (dd < R - w1) { r = v = b = 255; a = .1 * Math.max(0, 1 - (R - w1 - dd) / (R * .35)); a = Math.round(a * 30) / 30; }
      else if (dd > R && dd < R2 - w2) { r = 0; v = 0; b = 0; a = -.1; }
      if (!a) continue; a *= pied; const p = (y * W + x) * 4;
      if (a > 0) { d[p] = r; d[p + 1] = v; d[p + 2] = b; d[p + 3] = Math.round(a * 255 / 16) * 16; } else { d[p] = 10; d[p + 1] = 14; d[p + 2] = 34; d[p + 3] = Math.round(-a * 255); }
    }
    q.putImageData(im, 0, 0);
    // la bande d'Alexandre assombrit, le reste s'ajoute comme de la lumière : on sépare les deux
    const sombre = document.createElement('canvas'); sombre.width = W; sombre.height = H; const s = sombre.getContext('2d'), si = s.createImageData(W, H); for (let p = 0; p < d.length; p += 4) if (d[p + 2] === 34 && d[p] === 10) { si.data[p] = 10; si.data[p + 1] = 14; si.data[p + 2] = 34; si.data[p + 3] = d[p + 3]; d[p + 3] = 0; } s.putImageData(si, 0, 0); q.putImageData(im, 0, 0);
    c = { lum: c, sombre }; ARCS.set(cle, c);
  }
  const ga = g.globalAlpha, op = g.globalCompositeOperation; g.globalAlpha = ga * k; g.drawImage(c.sombre, 0, 0); g.globalCompositeOperation = 'lighter'; g.drawImage(c.lum, 0, 0); g.globalCompositeOperation = op; g.globalAlpha = ga;
}

// ---------- une très grande aile (les ailes du soir de Thanatos), dessinée plume par plume à sa vraie taille ----------
const GRANDES = new Map();
export function aileGeante(g, x, y, s, rot, p, L = 230) {
  const r = Math.round(rot * 10) / 10, cle = `${s}|${r}|${L}|${p.map(c => c.join()).join()}`; let c = GRANDES.get(cle);
  if (!c) { if (GRANDES.size > 120) GRANDES.clear(); c = MT.aileTampon(0, 0, s, p, { L, leve: -.62 + r, doigts: .45 }); const cv = document.createElement('canvas'); cv.width = c.W; cv.height = c.H; const q = cv.getContext('2d'), im = q.createImageData(c.W, c.H); im.data.set(c.d); q.putImageData(im, 0, 0); c = { cv, xa: c.xa, ya: c.ya }; GRANDES.set(cle, c); }
  g.drawImage(c.cv, Math.round(x + c.xa - s * L * .45), Math.round(y + c.ya + L * .1));
}

// ---------- les fleurs ----------
// Tige et feuilles communes : tige qui s'incurve, plus claire du côté de la lumière ; feuilles avec nervure centrale et revers plus pâle.
function tige(q, pts, l = 3.2, c = '#3f6b2a') { q.lineCap = 'round'; q.strokeStyle = '#24401a'; q.lineWidth = l + 1.4; q.beginPath(); q.moveTo(...pts[0]); q.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); q.stroke(); q.strokeStyle = c; q.lineWidth = l; q.stroke(); q.strokeStyle = 'rgba(190,230,140,.55)'; q.lineWidth = l * .35; q.beginPath(); q.moveTo(pts[0][0] - l * .25, pts[0][1]); q.bezierCurveTo(pts[1][0] - l * .25, pts[1][1], pts[2][0] - l * .25, pts[2][1], pts[3][0] - l * .25, pts[3][1]); q.stroke(); }
function feuille(q, x, y, a, L, w, c = '#4f7f33', dents = 0) { q.save(); q.translate(x, y); q.rotate(a); const P = new Path2D(); P.moveTo(0, 0); if (dents) { for (let i = 1; i <= 7; i++) { const u = i / 7, h = w * Math.sin(u * Math.PI) * (1 - u * .2); P.lineTo(L * (u - .07), -h * .8); P.lineTo(L * u, -h); } P.lineTo(L, 0); for (let i = 7; i >= 1; i--) { const u = i / 7, h = w * Math.sin(u * Math.PI) * (1 - u * .2); P.lineTo(L * u, h); P.lineTo(L * (u - .07), h * .8); } } else { P.quadraticCurveTo(L * .4, -w * 1.3, L, 0); P.quadraticCurveTo(L * .4, w * 1.3, 0, 0); } P.closePath(); const g = q.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#8fb860'); g.addColorStop(.5, c); g.addColorStop(1, '#2e4f1d'); q.fillStyle = g; q.fill(P); q.strokeStyle = 'rgba(210,240,170,.6)'; q.lineWidth = .8; q.beginPath(); q.moveTo(1, 0); q.quadraticCurveTo(L * .5, -w * .1, L * .92, 0); q.stroke(); q.strokeStyle = 'rgba(25,45,15,.6)'; q.stroke(P); q.restore(); }

// Coquelicot (Papaver rhoeas), d'après photos Unsplash de champs de coquelicots : quatre pétales fins, froissés et translucides en coupe,
// rouge orangé, plus clairs là où la lumière les traverse, une tache noire à la base ; au centre la capsule verte couronnée de stries, entourée d'étamines noires ;
// tige fine et velue qui ploie ; à côté, un bouton penché, vert et poilu.
export function pavotHD(q) {
  tige(q, [[0, 92], [-6, 50], [8, 10], [0, -26]], 3); tige(q, [[0, 70], [20, 44], [36, 18], [34, 30]], 2.4); q.fillStyle = '#5c7f3a'; q.beginPath(); q.ellipse(33, 37, 6, 9, .3, 0, TAU); q.fill(); q.strokeStyle = 'rgba(30,50,20,.6)'; q.lineWidth = .8; q.stroke();
  for (let i = 0; i < 18; i++) { q.strokeStyle = 'rgba(210,230,190,.5)'; q.lineWidth = .5; q.beginPath(); const y = 80 - i * 6, x = Math.sin(i) * 2; q.moveTo(x, y); q.lineTo(x + (i % 2 ? 3 : -3), y - 2); q.stroke(); } // poils
  feuille(q, -2, 66, Math.PI + .5, 30, 7, '#4f7f33', 1);
  // pétales : les deux de derrière, plus sombres, puis les deux de devant, translucides
  const pet = (a, r, fond) => { q.save(); q.translate(0, -30); q.rotate(a); const P = new Path2D(); P.moveTo(0, 4); P.bezierCurveTo(-r * .9, -r * .1, -r * .95, -r * 1.05, -r * .2, -r * 1.12); P.bezierCurveTo(-r * .05, -r * 1.02, r * .05, -r * 1.14, r * .25, -r * 1.08); P.bezierCurveTo(r * 1, -r * .95, r * .9, -r * .1, 0, 4); P.closePath();
    const g = q.createRadialGradient(0, -r * .7, r * .1, 0, -r * .3, r * 1.1); g.addColorStop(0, fond ? '#d8361f' : '#ff7a44'); g.addColorStop(.6, fond ? '#b8261a' : '#ec3d1c'); g.addColorStop(1, fond ? '#7c1610' : '#b52114'); q.fillStyle = g; q.fill(P);
    q.save(); q.clip(P); q.strokeStyle = fond ? 'rgba(90,10,8,.35)' : 'rgba(150,20,10,.3)'; q.lineWidth = .9; for (let k = -4; k <= 4; k++) { q.beginPath(); q.moveTo(0, 2); q.quadraticCurveTo(k * r * .12, -r * .5, k * r * .22 + Math.sin(k) * 3, -r * 1.1); q.stroke(); } // plis froissés
    const t = q.createRadialGradient(0, 0, 0, 0, 0, r * .32); t.addColorStop(0, '#120806'); t.addColorStop(.75, '#1d0a08'); t.addColorStop(1, 'rgba(30,10,8,0)'); q.fillStyle = t; q.beginPath(); q.arc(0, 0, r * .32, 0, TAU); q.fill(); q.restore();
    q.strokeStyle = fond ? 'rgba(70,8,6,.6)' : 'rgba(120,16,10,.55)'; q.lineWidth = .9; q.stroke(P); q.restore(); };
  pet(-.95, 40, 1); pet(.95, 40, 1); pet(-.45, 44, 0); pet(.5, 43, 0);
  // capsule et étamines
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; q.strokeStyle = '#17100c'; q.lineWidth = 1; q.beginPath(); q.moveTo(Math.cos(a) * 5, -34 + Math.sin(a) * 3); q.lineTo(Math.cos(a) * 12, -36 + Math.sin(a) * 6); q.stroke(); q.fillStyle = '#2a1d14'; q.beginPath(); q.arc(Math.cos(a) * 12.5, -36 + Math.sin(a) * 6, 1.2, 0, TAU); q.fill(); }
  const g = q.createRadialGradient(-2, -38, 1, 0, -35, 8); g.addColorStop(0, '#c6d39a'); g.addColorStop(1, '#5e7a3c'); q.fillStyle = g; q.beginPath(); q.ellipse(0, -35, 7, 5.5, 0, 0, TAU); q.fill(); q.strokeStyle = '#2c2a3e'; q.lineWidth = 1.1; for (let k = 0; k < 6; k++) { q.beginPath(); q.moveTo(0, -38); q.lineTo(Math.cos(k / 6 * TAU) * 6, -38 + Math.sin(k / 6 * TAU) * 2.5); q.stroke(); }
}

// Rose rouge épanouie, d'après photos : cœur en spirale serré et sombre, pétales de plus en plus ouverts vers l'extérieur,
// les plus externes recourbés vers l'arrière ; bord des pétales éclairé, creux dans l'ombre ; sépales verts sous la fleur, tige à aiguillons, feuilles dentées par trois.
export function roseHD(q) {
  tige(q, [[0, 92], [-8, 56], [6, 20], [0, -10]], 3.4, '#3d6a2a'); for (const [x, y, s] of [[-4, 70, -1], [2, 38, 1], [-2, 54, 1]]) { q.fillStyle = '#6b3a24'; q.beginPath(); q.moveTo(x, y); q.lineTo(x + s * 5, y - 3); q.lineTo(x, y - 3.5); q.fill(); }
  feuille(q, -4, 60, Math.PI + .6, 26, 8, '#3f6f2b', 1); feuille(q, 2, 30, -.5, 24, 7.5, '#3f6f2b', 1); feuille(q, -2, 44, Math.PI + 1.2, 18, 6, '#3f6f2b', 1);
  for (const a of [-1.2, -.4, .4, 1.2]) { q.save(); q.translate(0, -12); q.rotate(a + Math.PI); q.fillStyle = '#3f6b2a'; q.beginPath(); q.moveTo(-3, 0); q.quadraticCurveTo(0, 18, 1, 22); q.quadraticCurveTo(3, 12, 3, 0); q.fill(); q.restore(); } // sépales
  const petale = (cx, cy, a, rx, ry, clair, sombre, rev = 0) => { q.save(); q.translate(cx, cy); q.rotate(a); const P = new Path2D(); P.moveTo(-rx, 0); P.bezierCurveTo(-rx, -ry * 1.15, rx, -ry * 1.15, rx, 0); P.bezierCurveTo(rx * .6, ry * .35, -rx * .6, ry * .35, -rx, 0); P.closePath();
    const g = q.createLinearGradient(0, -ry, 0, ry * .3); g.addColorStop(0, rev ? sombre : clair); g.addColorStop(.55, '#b01428'); g.addColorStop(1, rev ? clair : sombre); q.fillStyle = g; q.fill(P);
    q.strokeStyle = 'rgba(255,150,160,.55)'; q.lineWidth = 1.1; q.beginPath(); q.moveTo(-rx * .9, -ry * .2); q.bezierCurveTo(-rx * .8, -ry * 1.05, rx * .8, -ry * 1.05, rx * .9, -ry * .2); q.stroke(); q.strokeStyle = 'rgba(60,0,10,.55)'; q.lineWidth = .8; q.stroke(P); q.restore(); };
  // pétales externes, recourbés
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; petale(Math.cos(a) * 26, -36 + Math.sin(a) * 18, a + Math.PI / 2, 22, 16, '#e2405a', '#5a0814', 1); }
  // pétales du milieu, en coupe
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .9; petale(Math.cos(a) * 14, -40 + Math.sin(a) * 10, a + Math.PI / 2, 17, 15, '#ef5a6e', '#6a0a18'); }
  // cœur en spirale
  for (let i = 0; i < 9; i++) { const a = i * 2.2, r = 9 - i * .8; petale(Math.cos(a) * r * .6, -44 + Math.sin(a) * r * .4, a + 1.6, 9 - i * .6, 8 - i * .5, '#f06a7c', '#4a0410'); }
  const g = q.createRadialGradient(0, -46, 0, 0, -46, 6); g.addColorStop(0, '#2a0208'); g.addColorStop(1, 'rgba(42,2,8,0)'); q.fillStyle = g; q.beginPath(); q.arc(0, -46, 6, 0, TAU); q.fill();
}

// Marguerite (Leucanthemum vulgare), la fleur des champs d'Épicure : une vingtaine de rayons blancs étroits, légèrement creusés, ombrés vers le cœur ;
// cœur jaune bombé fait de minuscules fleurons, plus sombre en bas ; vue un peu de trois quarts.
export function fleurHD(q) {
  tige(q, [[0, 92], [6, 50], [-6, 10], [0, -22]], 2.8); feuille(q, 2, 62, -.4, 26, 5, '#4a7a30', 1); feuille(q, -1, 42, Math.PI + .35, 22, 4.5, '#4a7a30', 1);
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, d = .72 + .28 * Math.abs(Math.sin(a)); q.save(); q.translate(0, -34); q.scale(1, .78); q.rotate(a); const P = new Path2D(); P.moveTo(4, -2.5); P.quadraticCurveTo(30 * d, -5.5, 40 * d, 0); P.quadraticCurveTo(30 * d, 5.5, 4, 2.5); P.closePath(); const g = q.createLinearGradient(4, 0, 40, 0); g.addColorStop(0, '#c9c3ad'); g.addColorStop(.35, '#f4f2ea'); g.addColorStop(1, '#ffffff'); q.fillStyle = g; q.fill(P); q.strokeStyle = 'rgba(120,115,100,.5)'; q.lineWidth = .7; q.stroke(P); q.strokeStyle = 'rgba(170,165,150,.45)'; q.beginPath(); q.moveTo(6, 0); q.lineTo(36 * d, 0); q.stroke(); q.restore(); }
  const g = q.createRadialGradient(-3, -37, 1, 0, -33, 11); g.addColorStop(0, '#ffe36a'); g.addColorStop(.6, '#f0b81c'); g.addColorStop(1, '#a8700a'); q.fillStyle = g; q.beginPath(); q.ellipse(0, -34, 11, 9, 0, 0, TAU); q.fill();
  q.fillStyle = 'rgba(150,95,8,.55)'; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = Math.sqrt(i) * 1.6; q.beginPath(); q.arc(Math.cos(a) * r, -34 + Math.sin(a) * r * .8, .7, 0, TAU); q.fill(); }
}
const FLEURS = { pavot: pavotHD, rose: roseHD, fleur: fleurHD };
export function fleurPix(q, n, x = 0, y = 0, z = 1) { const c = MT.pixelise(`fl|${n}|${z}`, -110, -100, 220, 200, h => FLEURS[n](h), { k: 4 }); q.drawImage(c, Math.round(x - 110 * z), Math.round(y - 100 * z), Math.round(220 * z), Math.round(200 * z)); }

// Gerbe de blé, d'après photos d'épis mûrs : épis dorés à deux rangées d'épillets imbriqués, longues barbes fines ; tiges creuses liées par un brin de paille.
export function bleHD(q) {
  for (let k = -5; k <= 5; k++) { const a = k * .09, x0 = k * 2.4, top = [x0 + Math.sin(a) * 100, 64 - Math.cos(a) * 100];
    tige(q, [[x0 * .5, 92], [x0 * .7, 60], [top[0] * .9, top[1] + 50], [top[0], top[1] + 30]], 2.2, '#b8a04e');
    q.save(); q.translate(top[0], top[1] + 30); q.rotate(a + (k % 2 ? .08 : -.05)); const n = 9;
    q.strokeStyle = 'rgba(200,160,70,.85)'; q.lineWidth = .6; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s * 3, -i * 4.6 - 2); q.lineTo(s * 9 + s * i * .3, -i * 4.6 - 22); q.stroke(); }
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const g = q.createRadialGradient(s * 1.5 - 1, -i * 4.6 - 2, .5, s * 2.5, -i * 4.6, 4.5); g.addColorStop(0, '#fbe7a0'); g.addColorStop(.6, '#e0b44c'); g.addColorStop(1, '#9b7424'); q.fillStyle = g; q.beginPath(); q.ellipse(s * 2.6, -i * 4.6, 3, 4.6, s * .35, 0, TAU); q.fill(); q.strokeStyle = 'rgba(110,75,20,.6)'; q.lineWidth = .6; q.stroke(); }
    q.restore(); }
  q.fillStyle = '#c9a85a'; q.strokeStyle = '#7a5f26'; q.lineWidth = 1; q.beginPath(); q.ellipse(0, 62, 12, 4, 0, 0, TAU); q.fill(); q.stroke(); q.strokeStyle = 'rgba(255,240,190,.6)'; q.beginPath(); q.moveTo(-10, 60); q.lineTo(10, 60); q.stroke();
}
// Grappe de raisin noir, d'après photos de vendanges : grains ovales serrés en cône, couverts de pruine bleutée (reflet mat) avec un petit point brillant ;
// rafle brune ligneuse, feuille de vigne à cinq lobes dentés, nervures palmées, une vrille qui s'enroule.
export function grappeHD(q) {
  q.save(); q.translate(-6, -54); q.rotate(-.5); const F = new Path2D(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, l = 1 - .32 * Math.abs(Math.sin(a * 2.5)) ** 1.6, r = 34 * l * (1 + .06 * Math.sin(a * 22)); const X = Math.cos(a - Math.PI / 2) * r, Y = Math.sin(a - Math.PI / 2) * r * .9; i ? F.lineTo(X, Y) : F.moveTo(X, Y); } F.closePath(); const gf = q.createLinearGradient(-30, -30, 30, 30); gf.addColorStop(0, '#93b35c'); gf.addColorStop(1, '#3c5f27'); q.fillStyle = gf; q.fill(F); q.strokeStyle = 'rgba(30,50,15,.7)'; q.lineWidth = .9; q.stroke(F); q.strokeStyle = 'rgba(210,235,160,.55)'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .9; q.beginPath(); q.moveTo(0, 4); q.lineTo(Math.cos(a) * 28, Math.sin(a) * 26); q.stroke(); } q.restore();
  q.strokeStyle = '#6a4a2a'; q.lineWidth = 3.5; q.lineCap = 'round'; q.beginPath(); q.moveTo(8, -76); q.quadraticCurveTo(4, -60, 0, -44); q.stroke(); q.strokeStyle = '#7a9a40'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(6, -66); for (let i = 0; i < 30; i++) { const a = i * .5, r = 7 - i * .2; q.lineTo(16 + Math.cos(a) * r, -64 + Math.sin(a) * r); } q.stroke();
  const grains = []; for (let r = 0; r < 9; r++) { const n = Math.max(1, Math.round(6 - r * .55)); for (let i = 0; i < n; i++) grains.push([(i - (n - 1) / 2) * 11.5 + (r % 2) * 3 - 2, -38 + r * 11]); } grains.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of grains) { const g = q.createRadialGradient(x - 2.5, y - 3, .5, x, y, 7.5); g.addColorStop(0, '#9a8cc4'); g.addColorStop(.35, '#4c3a78'); g.addColorStop(1, '#1a1030'); q.fillStyle = g; q.beginPath(); q.ellipse(x, y, 6.2, 7, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(15,8,25,.7)'; q.lineWidth = .7; q.stroke(); q.fillStyle = 'rgba(190,190,230,.35)'; q.beginPath(); q.ellipse(x - 1, y - 1, 4, 4.5, 0, 0, TAU); q.fill(); q.fillStyle = '#f2efff'; q.beginPath(); q.arc(x - 2.6, y - 3.2, 1, 0, TAU); q.fill(); }
}
// Couronne de laurier, d'après photos de feuilles de laurier-sauce et de couronnes antiques en or : deux rameaux qui se rejoignent,
// feuilles lancéolées par paires alternées, nervure centrale claire, liées en bas par un ruban. Ici dorée, comme la couronne de la Victoire.
export function laurierHD(q, or = true) {
  const C1 = or ? ['#fff0a8', '#e2b03c', '#8a5a12'] : ['#9fc27a', '#3f6e2c', '#1f3a16'];
  for (const s of [-1, 1]) { q.strokeStyle = or ? '#a8761e' : '#4e3a20'; q.lineWidth = 2.6; q.beginPath(); q.arc(0, -4, 58, Math.PI / 2 + s * .25, Math.PI / 2 + s * 2.95, s < 0); q.stroke();
    for (let i = 0; i < 13; i++) { const t = .3 + i / 13 * 2.6, a = Math.PI / 2 + s * t, x = Math.cos(a) * 58, y = -4 + Math.sin(a) * 58; for (const c of [-1, 1]) { q.save(); q.translate(x, y); q.rotate(a + s * Math.PI / 2 + c * .55 * s + s * .3); const L = 22 - i * .55, w = 5.5; const P = new Path2D(); P.moveTo(0, 0); P.quadraticCurveTo(L * .45, -w * 1.25, L, 0); P.quadraticCurveTo(L * .45, w * 1.25, 0, 0); const g = q.createLinearGradient(0, -w, 0, w); g.addColorStop(0, C1[0]); g.addColorStop(.5, C1[1]); g.addColorStop(1, C1[2]); q.fillStyle = g; q.fill(P); q.strokeStyle = 'rgba(255,250,220,.7)'; q.lineWidth = .7; q.beginPath(); q.moveTo(1, 0); q.lineTo(L * .9, 0); q.stroke(); q.strokeStyle = 'rgba(70,40,5,.6)'; q.stroke(P); q.restore(); } } }
  // le ruban noué en bas, qui retombe en deux pans
  q.fillStyle = '#b3243a'; q.strokeStyle = '#5a0e1c'; q.lineWidth = .8; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(0, 54); q.quadraticCurveTo(s * 14, 66, s * 10, 84); q.lineTo(s * 4, 80); q.quadraticCurveTo(s * 6, 66, 0, 58); q.fill(); q.stroke(); } q.beginPath(); q.ellipse(0, 55, 6, 4.5, 0, 0, TAU); q.fill(); q.stroke();
}
// Tige de férule (le « fenouil géant » où Prométhée cacha le feu), d'après photos de Ferula communis : tige épaisse et cannelée, vert glauque,
// nœuds gainés tous les quelques centimètres, feuillage plumeux très découpé ; creuse en haut, d'où sort la braise.
export function fenouilHD(q) {
  const g = q.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#9cc07c'); g.addColorStop(.45, '#6b9454'); g.addColorStop(1, '#2f4d24'); q.fillStyle = g; q.beginPath(); q.moveTo(-5, 88); q.lineTo(-7, -14); q.lineTo(7, -14); q.lineTo(5, 88); q.closePath(); q.fill(); q.strokeStyle = 'rgba(30,55,20,.7)'; q.lineWidth = .8; q.stroke();
  q.strokeStyle = 'rgba(40,70,30,.5)'; for (const x of [-3, 0, 3]) { q.beginPath(); q.moveTo(x, 86); q.lineTo(x * 1.3, -12); q.stroke(); }
  for (let k = 0; k < 4; k++) { const y = 70 - k * 22; q.fillStyle = '#86a868'; q.beginPath(); q.ellipse(0, y, 8.5, 3, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(30,55,20,.7)'; q.stroke(); for (const s of [-1, 1]) { q.strokeStyle = '#5f8a45'; q.lineWidth = 1; for (let i = 0; i < 9; i++) { const a = s * (.6 + i * .12), L = 16 + i * 1.5; q.beginPath(); q.moveTo(s * 6, y); q.quadraticCurveTo(s * L * .6, y - 6, s * 6 + Math.sin(a) * L, y - Math.cos(a) * L * .6 - 2); q.stroke(); } } }
  q.fillStyle = '#2b1a10'; q.beginPath(); q.ellipse(0, -14, 7, 2.6, 0, 0, TAU); q.fill(); q.fillStyle = '#ff8a2a'; q.beginPath(); q.ellipse(0, -14.5, 4.5, 1.5, 0, 0, TAU); q.fill();
}
// Rameau de ronce (Rubus), l'arme de Némésis : tige ligneuse arquée, rouge-brun, couverte d'aiguillons crochus tournés vers la base ; quelques feuilles dentées ; bout pointu.
export function epineHD(q) {
  tige(q, [[-80, 14], [-40, -4], [10, 2], [70, -2]], 4.2, '#7a3a2a'); q.strokeStyle = '#a85a40'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(-78, 12); q.bezierCurveTo(-40, -6, 10, 0, 70, -4); q.stroke();
  for (let i = 0; i < 12; i++) { const t = i / 11, x = -74 + t * 140, y = 14 - Math.sin(t * Math.PI) * 10 - t * 12, s = i % 2 ? -1 : 1; q.fillStyle = '#d8b0a0'; q.strokeStyle = '#4a1c14'; q.lineWidth = .7; q.beginPath(); q.moveTo(x - 3, y); q.quadraticCurveTo(x + 1, y + s * 3, x - 4, y + s * 8); q.lineTo(x + 3, y + s * 1); q.closePath(); q.fill(); q.stroke(); }
  feuille(q, -30, 0, -.9, 22, 6, '#3f6a2c', 1); feuille(q, 20, -6, .9, 18, 5, '#3f6a2c', 1); q.fillStyle = '#5a2418'; q.beginPath(); q.moveTo(68, -7); q.lineTo(86, -3); q.lineTo(68, 1); q.closePath(); q.fill();
}
Object.assign(FLEURS, { ble: bleHD, grappe: grappeHD, laurier: q => laurierHD(q), fenouil: fenouilHD, epine: epineHD });
