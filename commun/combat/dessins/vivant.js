// Le vivant des coups spéciaux, dessiné d'après photos puis pixelisé (voir REFERENCES_ATTAQUES.md) :
// chaque forme suit l'anatomie réelle, la lumière vient d'en haut à gauche, les ombres sont portées. Rien n'est une forme géométrique de base.
import * as MT from '../matiere.js?v=459';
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
