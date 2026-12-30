// Le vivant des coups spéciaux, dessiné d'après photos puis pixelisé (voir REFERENCES_ATTAQUES.md) :
// chaque forme suit l'anatomie réelle, la lumière vient d'en haut à gauche, les ombres sont portées. Rien n'est une forme géométrique de base.
import * as MT from '../matiere.js?v=573';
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
function ailesMorio(q, dessous = 0) {
  const AA = new Path2D(); AA.moveTo(3, -22); AA.bezierCurveTo(26, -40, 52, -54, 80, -58); AA.lineTo(76, -46); AA.lineTo(79, -38); AA.bezierCurveTo(72, -22, 70, -10, 62, 4); AA.lineTo(56, 2); AA.bezierCurveTo(38, 2, 18, 0, 3, -2); AA.closePath();
  const AP = new Path2D(); AP.moveTo(3, -4); AP.bezierCurveTo(26, -6, 52, -4, 64, 8); AP.bezierCurveTo(68, 22, 58, 38, 44, 50); AP.lineTo(40, 60); AP.lineTo(34, 52); AP.bezierCurveTo(22, 52, 10, 40, 4, 26); AP.closePath();
  const BA = new Path2D(); BA.moveTo(80, -58); BA.lineTo(76, -46); BA.lineTo(79, -38); BA.bezierCurveTo(72, -22, 70, -10, 62, 4); BA.lineTo(54, 6);
  const BP = new Path2D(); BP.moveTo(62, 4); BP.bezierCurveTo(68, 22, 58, 38, 44, 50); BP.lineTo(40, 60); BP.lineTo(34, 52); BP.bezierCurveTo(22, 52, 12, 44, 6, 32);
  for (const [P, cx, cy, B] of [[AP, 10, 10, BP], [AA, 10, -14, BA]]) {
    const g = q.createRadialGradient(cx, cy, 2, cx, cy, 80); if (dessous) { g.addColorStop(0, '#141012'); g.addColorStop(.5, '#2a2422'); g.addColorStop(1, '#3a3330'); } else { g.addColorStop(0, '#2c1410'); g.addColorStop(.35, '#5a2219'); g.addColorStop(.8, '#6f2b20'); g.addColorStop(1, '#4b1c15'); } q.fillStyle = g; q.fill(P);
    if (dessous) { q.save(); q.clip(P); q.strokeStyle = 'rgba(120,110,100,.35)'; q.lineWidth = .6; for (let k = 0; k < 60; k++) { const x = (k * 37) % 80, y = -60 + (k * 53) % 120; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 6, y + 1.5); q.stroke(); } q.restore(); }
    q.save(); q.clip(P);
    q.strokeStyle = 'rgba(30,10,8,.55)'; q.lineWidth = .9; for (let k = 0; k < 8; k++) { const a = -1.05 + k * (P === AA ? .12 : .2) + (P === AA ? 0 : .9); q.beginPath(); q.moveTo(cx - 6, cy); q.quadraticCurveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40 - 4, cx + Math.cos(a) * 90, cy + Math.sin(a) * 90); q.stroke(); }
    q.lineJoin = 'round'; q.lineCap = 'round'; q.strokeStyle = '#151010'; q.lineWidth = 19; q.stroke(B); q.strokeStyle = dessous ? '#b8ad8c' : '#e9dba4'; q.lineWidth = 9; q.stroke(B); q.strokeStyle = 'rgba(255,250,225,.6)'; q.lineWidth = 2; q.stroke(B); q.strokeStyle = 'rgba(20,8,6,.5)'; q.lineWidth = 1.2; q.stroke(P);
    q.restore();
  }
  if (dessous) return;
  // la rangée de points bleus, dans la bande noire, parallèle au bord
  q.fillStyle = '#5a7fe0'; for (const [x, y] of [[66, -46], [66, -36], [63, -26], [60, -16], [57, -6], [57, 12], [58, 22], [53, 32], [46, 41], [38, 47]]) { q.beginPath(); q.ellipse(x, y, 2.2, 1.6, 0, 0, TAU); q.fill(); }
  q.fillStyle = '#e9dba4'; q.beginPath(); q.ellipse(50, -50, 2.4, 1.4, -.5, 0, TAU); q.ellipse(56, -48, 2, 1.2, -.5, 0, TAU); q.fill(); // les deux taches claires de la côte
}
// Le battement, en vrai 3D : chaque aile tourne autour de l'axe du corps (angle phi, 0 = à plat, 90° = dressée). Vu un peu de dessus et de trois quarts,
// l'aile qui se lève monte à l'écran et se rapproche (plus grande), l'aile antérieure mène le mouvement, la postérieure suit avec un léger retard ;
// au-delà de la verticale, on voit le dessous, sombre comme une écorce. Le corps monte quand les ailes s'abattent (portance).
const TILT = .42;
export function papillonHD(q, ph = 0) {
  const phi = a => .2 + 1.75 * (.5 - .5 * Math.cos(a * TAU)), corpsY = -Math.sin(ph * TAU) * 5;
  ombre(q, 0, 70, 36 + 10 * Math.cos(phi(ph)), 6, .2);
  q.save(); q.translate(0, corpsY); q.scale(1, .82);
  for (const s of [-1, 1]) for (const [part, ret] of [['post', .06], ['ant', 0]]) {
    const f = phi(ph - ret), c = Math.cos(f), sn = Math.sin(f), dessous = c < 0;
    q.save(); q.transform(s * c, -sn * .78, 0, .82, 0, 0);
    q.beginPath(); if (part === 'ant') q.rect(0, -90, 120, 90); else q.rect(0, -4, 120, 90); q.clip(); ailesMorio(q, dessous ? 1 : 0); q.restore();
  }
  // corps velu : thorax, abdomen annelé, tête, antennes en massue
  const g = q.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, '#5c4636'); g.addColorStop(.5, '#2a1d15'); g.addColorStop(1, '#140d09'); q.fillStyle = g;
  q.beginPath(); q.ellipse(0, -10, 5.5, 13, 0, 0, TAU); q.fill(); q.beginPath(); q.ellipse(0, 18, 4, 18, 0, 0, TAU); q.fill(); q.beginPath(); q.arc(0, -26, 4.6, 0, TAU); q.fill();
  q.strokeStyle = 'rgba(120,95,70,.6)'; q.lineWidth = .8; for (let y = 4; y < 34; y += 4) { q.beginPath(); q.moveTo(-3.5, y); q.lineTo(3.5, y); q.stroke(); }
  q.strokeStyle = '#1a120d'; q.lineWidth = 1.1; q.lineCap = 'round'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s * 2, -29); q.quadraticCurveTo(s * 8, -48, s * 15, -60 + Math.sin(ph * TAU) * 2); q.stroke(); q.fillStyle = '#d8c48a'; q.beginPath(); q.ellipse(s * 15.5, -61 + Math.sin(ph * TAU) * 2, 2, 3, s * .4, 0, TAU); q.fill(); }
  q.restore();
}
export function papillon(q, i, x = 0, y = 0, z = 1) { const n = i % 8, c = MT.pixelise(`morio|${n}|${z}`, -90, -95, 180, 170, h => papillonHD(h, n / 8), { k: 4 }); q.drawImage(c, Math.round(x - 90 * z), Math.round(y - 95 * z), Math.round(180 * z), Math.round(170 * z)); }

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
// Croissance d'une plante, c de 0 à 1 : la tige s'allonge depuis le sol (ses points d'ancrage montent, rien n'est écrasé), chaque feuille se déplie
// quand la tige l'a dépassée, puis le bouton gonfle et la fleur s'ouvre. Rien n'est une simple compression de l'image.
const pousse = c => { const t = Math.min(1, c / .6), o = Math.max(0, Math.min(1, (c - .45) / .55)); return { t: t * t * (3 - 2 * t), o: o * o * (3 - 2 * o), Y: y => 92 - (92 - y) * (t * t * (3 - 2 * t)), F: y => Math.max(0, Math.min(1, ((t * t * (3 - 2 * t)) * 120 - (92 - y)) / 30)) }; };
function bouton(q, x, y, r, c1 = '#5c7f3a', pointe = '#c2301c') { const g = q.createRadialGradient(x - r * .3, y - r * .4, 1, x, y, r * 1.3); g.addColorStop(0, '#9cbc6a'); g.addColorStop(1, c1); q.fillStyle = g; q.beginPath(); q.ellipse(x, y, r * .75, r, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(30,50,20,.6)'; q.lineWidth = .8; q.stroke(); if (pointe) { q.fillStyle = pointe; q.beginPath(); q.ellipse(x, y - r * .7, r * .3, r * .4, 0, 0, TAU); q.fill(); } }
// Tige et feuilles communes : tige qui s'incurve, plus claire du côté de la lumière ; feuilles avec nervure centrale et revers plus pâle.
function tige(q, pts, l = 3.2, c = '#3f6b2a') { q.lineCap = 'round'; q.strokeStyle = '#24401a'; q.lineWidth = l + 1.4; q.beginPath(); q.moveTo(...pts[0]); q.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); q.stroke(); q.strokeStyle = c; q.lineWidth = l; q.stroke(); q.strokeStyle = 'rgba(190,230,140,.55)'; q.lineWidth = l * .35; q.beginPath(); q.moveTo(pts[0][0] - l * .25, pts[0][1]); q.bezierCurveTo(pts[1][0] - l * .25, pts[1][1], pts[2][0] - l * .25, pts[2][1], pts[3][0] - l * .25, pts[3][1]); q.stroke(); }
function feuille(q, x, y, a, L, w, c = '#4f7f33', dents = 0) { q.save(); q.translate(x, y); q.rotate(a); const P = new Path2D(); P.moveTo(0, 0); if (dents) { for (let i = 1; i <= 7; i++) { const u = i / 7, h = w * Math.sin(u * Math.PI) * (1 - u * .2); P.lineTo(L * (u - .07), -h * .8); P.lineTo(L * u, -h); } P.lineTo(L, 0); for (let i = 7; i >= 1; i--) { const u = i / 7, h = w * Math.sin(u * Math.PI) * (1 - u * .2); P.lineTo(L * u, h); P.lineTo(L * (u - .07), h * .8); } } else { P.quadraticCurveTo(L * .4, -w * 1.3, L, 0); P.quadraticCurveTo(L * .4, w * 1.3, 0, 0); } P.closePath(); const g = q.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#8fb860'); g.addColorStop(.5, c); g.addColorStop(1, '#2e4f1d'); q.fillStyle = g; q.fill(P); q.strokeStyle = 'rgba(210,240,170,.6)'; q.lineWidth = .8; q.beginPath(); q.moveTo(1, 0); q.quadraticCurveTo(L * .5, -w * .1, L * .92, 0); q.stroke(); q.strokeStyle = 'rgba(25,45,15,.6)'; q.stroke(P); q.restore(); }

// Coquelicot (Papaver rhoeas), d'après photos Unsplash de champs de coquelicots : quatre pétales fins, froissés et translucides en coupe,
// rouge orangé, plus clairs là où la lumière les traverse, une tache noire à la base ; au centre la capsule verte couronnée de stries, entourée d'étamines noires ;
// tige fine et velue qui ploie ; à côté, un bouton penché, vert et poilu.
export function pavotHD(q, c = 1) {
  const G = pousse(c), Y = G.Y, top = Y(-26); tige(q, [[0, 92], [-6, Y(50)], [8, Y(10)], [0, top]], 3); if (G.F(40)) { const f = G.F(40); tige(q, [[0, Y(70)], [20 * f, Y(44)], [36 * f, Y(18)], [34 * f, Y(30)]], 2.4); bouton(q, 33 * f, Y(37), 9 * f, '#5c7f3a', null); }
  for (let i = 0; i < 18; i++) { q.strokeStyle = 'rgba(210,230,190,.5)'; q.lineWidth = .5; q.beginPath(); const y = Y(80 - i * 6), x = Math.sin(i) * 2; q.moveTo(x, y); q.lineTo(x + (i % 2 ? 3 : -3), y - 2); q.stroke(); } // poils
  if (G.F(66)) feuille(q, -2, Y(66), Math.PI + .5, 30 * G.F(66), 7 * G.F(66), '#4f7f33', 1);
  q.save(); q.translate(0, top + 26); const o = G.o; if (o < .15) { bouton(q, 0, -32, 7 + o * 30, '#5c7f3a', '#d8361f'); q.restore(); return; }
  // pétales : les deux de derrière, plus sombres, puis les deux de devant, translucides
  const pet = (a, r, fond) => { q.save(); q.translate(0, -30); q.rotate(a); const P = new Path2D(); P.moveTo(0, 4); P.bezierCurveTo(-r * .9, -r * .1, -r * .95, -r * 1.05, -r * .2, -r * 1.12); P.bezierCurveTo(-r * .05, -r * 1.02, r * .05, -r * 1.14, r * .25, -r * 1.08); P.bezierCurveTo(r * 1, -r * .95, r * .9, -r * .1, 0, 4); P.closePath();
    const g = q.createRadialGradient(0, -r * .7, r * .1, 0, -r * .3, r * 1.1); g.addColorStop(0, fond ? '#d8361f' : '#ff7a44'); g.addColorStop(.6, fond ? '#b8261a' : '#ec3d1c'); g.addColorStop(1, fond ? '#7c1610' : '#b52114'); q.fillStyle = g; q.fill(P);
    q.save(); q.clip(P); q.strokeStyle = fond ? 'rgba(90,10,8,.35)' : 'rgba(150,20,10,.3)'; q.lineWidth = .9; for (let k = -4; k <= 4; k++) { q.beginPath(); q.moveTo(0, 2); q.quadraticCurveTo(k * r * .12, -r * .5, k * r * .22 + Math.sin(k) * 3, -r * 1.1); q.stroke(); } // plis froissés
    const t = q.createRadialGradient(0, 0, 0, 0, 0, r * .32); t.addColorStop(0, '#120806'); t.addColorStop(.75, '#1d0a08'); t.addColorStop(1, 'rgba(30,10,8,0)'); q.fillStyle = t; q.beginPath(); q.arc(0, 0, r * .32, 0, TAU); q.fill(); q.restore();
    q.strokeStyle = fond ? 'rgba(70,8,6,.6)' : 'rgba(120,16,10,.55)'; q.lineWidth = .9; q.stroke(P); q.restore(); };
  const u = .35 + .65 * o; pet(-.95 * o, 40 * u, 1); pet(.95 * o, 40 * u, 1); pet(-.45 * o, 44 * u, 0); pet(.5 * o, 43 * u, 0);
  // capsule et étamines
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; q.strokeStyle = '#17100c'; q.lineWidth = 1; q.beginPath(); q.moveTo(Math.cos(a) * 5, -34 + Math.sin(a) * 3); q.lineTo(Math.cos(a) * 12, -36 + Math.sin(a) * 6); q.stroke(); q.fillStyle = '#2a1d14'; q.beginPath(); q.arc(Math.cos(a) * 12.5, -36 + Math.sin(a) * 6, 1.2, 0, TAU); q.fill(); }
  const g = q.createRadialGradient(-2, -38, 1, 0, -35, 8); g.addColorStop(0, '#c6d39a'); g.addColorStop(1, '#5e7a3c'); q.fillStyle = g; q.beginPath(); q.ellipse(0, -35, 7, 5.5, 0, 0, TAU); q.fill(); q.strokeStyle = '#2c2a3e'; q.lineWidth = 1.1; for (let k = 0; k < 6; k++) { q.beginPath(); q.moveTo(0, -38); q.lineTo(Math.cos(k / 6 * TAU) * 6, -38 + Math.sin(k / 6 * TAU) * 2.5); q.stroke(); } q.restore();
}

// Rose rouge épanouie, d'après photos : cœur en spirale serré et sombre, pétales de plus en plus ouverts vers l'extérieur,
// les plus externes recourbés vers l'arrière ; bord des pétales éclairé, creux dans l'ombre ; sépales verts sous la fleur, tige à aiguillons, feuilles dentées par trois.
export function roseHD(q, c = 1) {
  const G = pousse(c), Y = G.Y, top = Y(-10); tige(q, [[0, 92], [-8, Y(56)], [6, Y(20)], [0, top]], 3.4, '#3d6a2a'); for (const [x, y0, s] of [[-4, 70, -1], [2, 38, 1], [-2, 54, 1]]) { if (!G.F(y0)) continue; const y = Y(y0); q.fillStyle = '#6b3a24'; q.beginPath(); q.moveTo(x, y); q.lineTo(x + s * 5, y - 3); q.lineTo(x, y - 3.5); q.fill(); }
  for (const [x, y, a, L, w] of [[-4, 60, Math.PI + .6, 26, 8], [2, 30, -.5, 24, 7.5], [-2, 44, Math.PI + 1.2, 18, 6]]) { const f = G.F(y); if (f) feuille(q, x, Y(y), a, L * f, w * f, '#3f6f2b', 1); }
  q.save(); q.translate(0, top + 10); const o = G.o;
  if (o < .12) { bouton(q, 0, -22, 6 + o * 40, '#3f6b2a', '#9a1022'); q.restore(); return; }
  for (const a of [-1.2, -.4, .4, 1.2]) { q.save(); q.translate(0, -12); q.rotate(a + Math.PI); q.fillStyle = '#3f6b2a'; q.beginPath(); q.moveTo(-3, 0); q.quadraticCurveTo(0, 18, 1, 22); q.quadraticCurveTo(3, 12, 3, 0); q.fill(); q.restore(); } // sépales
  const petale = (cx, cy, a, rx, ry, clair, sombre, rev = 0) => { q.save(); q.translate(cx, cy); q.rotate(a); const P = new Path2D(); P.moveTo(-rx, 0); P.bezierCurveTo(-rx, -ry * 1.15, rx, -ry * 1.15, rx, 0); P.bezierCurveTo(rx * .6, ry * .35, -rx * .6, ry * .35, -rx, 0); P.closePath();
    const g = q.createLinearGradient(0, -ry, 0, ry * .3); g.addColorStop(0, rev ? sombre : clair); g.addColorStop(.55, '#b01428'); g.addColorStop(1, rev ? clair : sombre); q.fillStyle = g; q.fill(P);
    q.strokeStyle = 'rgba(255,150,160,.55)'; q.lineWidth = 1.1; q.beginPath(); q.moveTo(-rx * .9, -ry * .2); q.bezierCurveTo(-rx * .8, -ry * 1.05, rx * .8, -ry * 1.05, rx * .9, -ry * .2); q.stroke(); q.strokeStyle = 'rgba(60,0,10,.55)'; q.lineWidth = .8; q.stroke(P); q.restore(); };
  // pétales externes, recourbés : ils s'écartent les derniers
  if (o > .55) { const u = (o - .55) / .45; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; petale(Math.cos(a) * 26 * u, -36 + Math.sin(a) * 18 * u, a + Math.PI / 2, 22 * (.6 + .4 * u), 16 * (.6 + .4 * u), '#e2405a', '#5a0814', 1); } }
  // pétales du milieu, en coupe
  if (o > .25) { const u = (o - .25) / .75; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .9; petale(Math.cos(a) * 14 * u, -40 + Math.sin(a) * 10 * u, a + Math.PI / 2, 17 * (.55 + .45 * u), 15 * (.55 + .45 * u), '#ef5a6e', '#6a0a18'); } }
  // cœur en spirale
  for (let i = 0; i < 9; i++) { const a = i * 2.2, r = 9 - i * .8; petale(Math.cos(a) * r * .6, -44 + Math.sin(a) * r * .4, a + 1.6, 9 - i * .6, 8 - i * .5, '#f06a7c', '#4a0410'); }
  const g = q.createRadialGradient(0, -46, 0, 0, -46, 6); g.addColorStop(0, '#2a0208'); g.addColorStop(1, 'rgba(42,2,8,0)'); q.fillStyle = g; q.beginPath(); q.arc(0, -46, 6, 0, TAU); q.fill(); q.restore();
}

// Marguerite (Leucanthemum vulgare), la fleur des champs d'Épicure : une vingtaine de rayons blancs étroits, légèrement creusés, ombrés vers le cœur ;
// cœur jaune bombé fait de minuscules fleurons, plus sombre en bas ; vue un peu de trois quarts.
export function fleurHD(q, c = 1) {
  const G = pousse(c), Y = G.Y, top = Y(-22);
  tige(q, [[0, 92], [6, Y(50)], [-6, Y(10)], [0, top]], 2.8); if (G.F(62)) feuille(q, 2, Y(62), -.4, 26 * G.F(62), 5 * G.F(62), '#4a7a30', 1); if (G.F(42)) feuille(q, -1, Y(42), Math.PI + .35, 22 * G.F(42), 4.5 * G.F(42), '#4a7a30', 1);
  q.save(); q.translate(0, top + 22); const o = G.o;
  if (o < .15) { bouton(q, 0, -30, 6 + 30 * o, '#5c7f3a', null); q.restore(); return; }
  // les rayons se déplient : d'abord dressés vers le haut, puis s'ouvrent à plat
  for (let i = 0; i < 22; i++) { const a0 = i / 22 * TAU, a = -Math.PI / 2 + (a0 + Math.PI / 2 - Math.PI) * o + Math.PI * o, d = (.72 + .28 * Math.abs(Math.sin(a0))) * (.35 + .65 * o); q.save(); q.translate(0, -34); q.scale(1, .78); q.rotate(-Math.PI / 2 + (a0 + Math.PI / 2) * o); const P = new Path2D(); P.moveTo(4, -2.5); P.quadraticCurveTo(30 * d, -5.5, 40 * d, 0); P.quadraticCurveTo(30 * d, 5.5, 4, 2.5); P.closePath(); const g = q.createLinearGradient(4, 0, 40, 0); g.addColorStop(0, '#c9c3ad'); g.addColorStop(.35, '#f4f2ea'); g.addColorStop(1, '#ffffff'); q.fillStyle = g; q.fill(P); q.strokeStyle = 'rgba(120,115,100,.5)'; q.lineWidth = .7; q.stroke(P); q.restore(); }
  const R = 6 + 5 * o, g = q.createRadialGradient(-3, -37, 1, 0, -33, R); g.addColorStop(0, '#ffe36a'); g.addColorStop(.6, '#f0b81c'); g.addColorStop(1, '#a8700a'); q.fillStyle = g; q.beginPath(); q.ellipse(0, -34, R, R * .82, 0, 0, TAU); q.fill();
  q.fillStyle = 'rgba(150,95,8,.55)'; for (let i = 0; i < 40 * o; i++) { const a = i * 2.4, r = Math.sqrt(i) * 1.6; q.beginPath(); q.arc(Math.cos(a) * r, -34 + Math.sin(a) * r * .8, .7, 0, TAU); q.fill(); }
  q.restore();
}
const FLEURS = { pavot: pavotHD, rose: roseHD, fleur: fleurHD };
export const PLANTES = new Set(['pavot', 'rose', 'fleur', 'ble']);
export function fleurPix(q, n, x = 0, y = 0, z = 1, c0 = 1, i = 0) { const cr = Math.round(Math.max(0, Math.min(1, c0)) * 12) / 12, c = MT.pixelise(`fl|${n}|${z}|${cr}|${i}`, -110, -120, 220, 220, h => FLEURS[n](h, cr, i), { k: 4 }); q.drawImage(c, Math.round(x - 110 * z), Math.round(y - 120 * z), Math.round(220 * z), Math.round(220 * z)); }

// L'aléa biologique (méthode Codixel) : rien de vivant n'est régulier. Chaque élément qui se répète reçoit sa propre taille, son angle,
// son espacement ; les silhouettes penchent d'un côté. Le tirage est fixe (graine), pour que le dessin ne tremble pas d'une image à l'autre.
export function alea(graine) { let a = graine >>> 0; const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.e = (a, b) => a + (b - a) * f(); f.n = (m, sd) => m + sd * (f() + f() + f() - 1.5) * 1.15; return f; }

// Gerbe de blé, d'après photos de gerbes liées à la main : une quinzaine de tiges de longueurs inégales, serrées au lien et qui s'écartent au-dessus
// de façon irrégulière ; les épis mûrs sont lourds et s'inclinent, chacun à sa manière ; épillets en deux rangées alternées, tailles qui varient,
// barbes fines et un peu tordues ; quelques brins dépassent sous le lien, coupés de travers.
export function bleHD(q, c = 1) {
  const G = pousse(c), r = alea(7), m = (a, b) => '#' + [0, 2, 4].map(i => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - G.o) + parseInt(b.slice(1 + i, 3 + i), 16) * G.o).toString(16).padStart(2, '0')).join('');
  const T = []; for (let k = 0; k < 15; k++) { const a = r.n(0, .4) + (r() < .5 ? -.06 : .06), H = (82 + r.e(-14, 18)) * (.2 + .8 * G.t); T.push({ a, H, x0: r.e(-3.5, 3.5), courbe: r.e(-.25, .25), pench: r.e(.15, .7) * G.o, n: 7 + (r() * 5 | 0), taille: r.e(.85, 1.12), z: r() }); }
  T.sort((a, b) => a.z - b.z);
  // brins coupés sous le lien
  for (let k = 0; k < 14; k++) { const x = r.e(-7, 7), L = r.e(12, 24); q.strokeStyle = m('#5f8a3a', '#a88f42'); q.lineWidth = r.e(1.6, 2.4); q.beginPath(); q.moveTo(x * .6, 62); q.lineTo(x + r.e(-2, 2), 62 + L); q.stroke(); }
  for (const t of T) {
    const top = [t.x0 + Math.sin(t.a) * t.H, 62 - Math.cos(t.a) * t.H], mid = [t.x0 * .8 + Math.sin(t.a + t.courbe) * t.H * .5, 62 - Math.cos(t.a) * t.H * .5];
    tige(q, [[t.x0 * .4, 64], [t.x0 * .6, 52], mid, top], r.e(1.7, 2.4), m('#5f8a3a', '#b8a04e'));
    // l'épi s'incline vers le côté où penche la tige, plus ou moins
    q.save(); q.translate(...top); q.rotate(t.a + Math.sign(t.a || .01) * t.pench); q.scale(t.taille, t.taille);
    for (let i = 0; i < t.n; i++) for (const s of [-1, 1]) { const y = -i * 4.3 - (s > 0 ? 2.1 : 0), L = r.e(14, 24) * (1 - i / t.n * .25), a = s * r.e(.28, .5); q.strokeStyle = `rgba(${m('#b0c070', '#d8b060').slice(1).match(/../g).map(h => parseInt(h, 16)).join(',')},.8)`; q.lineWidth = .55; q.beginPath(); q.moveTo(s * 2.8, y - 2); q.quadraticCurveTo(s * 3 + Math.sin(a) * L * .5, y - 2 - L * .5, s * 2.8 + Math.sin(a) * L + r.e(-1.5, 1.5), y - 2 - Math.cos(a) * L); q.stroke(); }
    for (let i = 0; i < t.n; i++) for (const s of [-1, 1]) { const y = -i * 4.3 - (s > 0 ? 2.1 : 0), w = r.e(2.5, 3.3) * (i === t.n - 1 ? .7 : 1), hh = r.e(4, 5); const gr = q.createRadialGradient(s * 1.5 - 1, y - 2, .5, s * 2.4, y, hh); gr.addColorStop(0, m('#d8efa8', '#fbe7a0')); gr.addColorStop(.6, m('#8db84c', '#dcae48')); gr.addColorStop(1, m('#4c7424', '#94701f')); q.fillStyle = gr; q.beginPath(); q.ellipse(s * 2.5 + r.e(-.4, .4), y, w, hh, s * r.e(.2, .5), 0, TAU); q.fill(); q.strokeStyle = 'rgba(110,75,20,.55)'; q.lineWidth = .5; q.stroke(); }
    q.restore();
  }
  // le lien : une poignée de paille tordue, un peu de travers
  q.save(); q.translate(0, 62); q.rotate(-.12); for (let k = 0; k < 5; k++) { q.strokeStyle = k % 2 ? '#d8bd70' : '#9a7a36'; q.lineWidth = 2.2; q.beginPath(); q.moveTo(-11, -2 + k * 1.1); q.quadraticCurveTo(0, 1 + k * 1.1 + r.e(-1, 1), 11, -1.5 + k * 1.1); q.stroke(); } q.restore();
}
// Grappe de raisin noir, d'après photos de vendanges : la grappe pend et penche, avec une « aile » (une petite grappe secondaire) d'un côté ;
// grains serrés au hasard, tailles inégales, certains plus mûrs, d'autres cachés ; pruine bleutée mate et un point de lumière ;
// rafle ligneuse tordue, feuille de vigne à lobes inégaux et dentés, une vrille.
export function grappeHD(q) {
  const r = alea(23);
  q.save(); q.translate(-8, -56); q.rotate(-.55); const F = new Path2D(), lob = [r.e(.9, 1.05), r.e(.72, .9), r.e(.55, .7), r.e(.75, .92), r.e(.6, .74)]; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, kk = Math.floor(((a + Math.PI / 5) % TAU) / (TAU / 5)) % 5, l = (1 - .34 * Math.abs(Math.sin(a * 2.5)) ** 1.5) * lob[kk], rr = 33 * l * (1 + .07 * Math.sin(a * 23 + r() * 2)); const X = Math.cos(a - Math.PI / 2) * rr, Y = Math.sin(a - Math.PI / 2) * rr * .88; i ? F.lineTo(X, Y) : F.moveTo(X, Y); } F.closePath();
  const gf = q.createLinearGradient(-30, -30, 30, 30); gf.addColorStop(0, '#8fae5a'); gf.addColorStop(1, '#3c5f27'); q.fillStyle = gf; q.fill(F); q.strokeStyle = 'rgba(30,50,15,.7)'; q.lineWidth = .9; q.stroke(F); q.strokeStyle = 'rgba(200,225,150,.5)'; q.lineWidth = .8; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * r.e(.8, .98); q.beginPath(); q.moveTo(0, 4); q.quadraticCurveTo(Math.cos(a) * 14 + r.e(-2, 2), Math.sin(a) * 13, Math.cos(a) * 26 * lob[k], Math.sin(a) * 24 * lob[k]); q.stroke(); } q.restore();
  q.strokeStyle = '#6a4a2a'; q.lineWidth = 3.4; q.lineCap = 'round'; q.beginPath(); q.moveTo(9, -78); q.bezierCurveTo(2, -66, 8, -54, 1, -42); q.stroke();
  q.strokeStyle = '#7a9a40'; q.lineWidth = 1.1; q.beginPath(); q.moveTo(6, -66); for (let i = 0; i < 26; i++) { const a = i * .55, rr = 7.5 - i * .25; q.lineTo(15 + i * .2 + Math.cos(a) * rr, -63 + Math.sin(a) * rr); } q.stroke();
  // grains : semés au hasard dans une silhouette qui s'effile et penche, plus une aile à gauche ; on rejette ceux qui chevauchent trop
  const dans = (x, y) => { const u = (y + 42) / 100; if (u < 0 || u > 1) return false; const cx = 2 + u * u * 9, w = 30 * (1 - u) ** .8 + 5; const aile = (x + 30) ** 2 / 180 + (y + 26) ** 2 / 110 < 1; return Math.abs(x - cx) < w || aile; };
  const G0 = []; for (let n = 0; n < 1600 && G0.length < 58; n++) { const x = r.e(-46, 40), y = r.e(-44, 60); if (!dans(x, y)) continue; const R = r.e(5, 7.2); if (G0.every(g => Math.hypot(g.x - x, g.y - y) > (g.R + R) * .7)) G0.push({ x, y, R, z: y + r.e(-6, 6), m: r() }); }
  G0.sort((a, b) => a.z - b.z);
  for (const { x, y, R, m } of G0) { const c0 = m < .15 ? ['#8a7aa0', '#4a3a62', '#1c1428'] : ['#9a8cc4', '#4c3a78', '#1a1030'], g = q.createRadialGradient(x - R * .4, y - R * .45, .5, x, y, R * 1.15); g.addColorStop(0, c0[0]); g.addColorStop(.35, c0[1]); g.addColorStop(1, c0[2]); q.fillStyle = g; q.beginPath(); q.ellipse(x, y, R * .9, R, r.e(-.3, .3), 0, TAU); q.fill(); q.strokeStyle = 'rgba(15,8,25,.7)'; q.lineWidth = .7; q.stroke(); q.fillStyle = `rgba(190,190,230,${r.e(.2, .4)})`; q.beginPath(); q.ellipse(x - 1, y - 1, R * .6, R * .65, 0, 0, TAU); q.fill(); if (r() < .7) { q.fillStyle = '#f2efff'; q.beginPath(); q.arc(x - R * .38, y - R * .45, r.e(.7, 1.1), 0, TAU); q.fill(); } }
}
// Couronne de laurier, d'après photos de couronnes antiques en or et de rameaux de laurier-sauce : deux rameaux qui ne sont jamais tout à fait
// symétriques ni parfaitement circulaires ; feuilles lancéolées alternées, de tailles et d'angles inégaux, quelques-unes retournées (revers plus clair) ;
// le ruban est noué de travers et ses pans ne tombent pas pareil.
export function laurierHD(q, or = true) {
  const r = alea(41), C1 = or ? ['#fff0a8', '#e2b03c', '#8a5a12'] : ['#9fc27a', '#3f6e2c', '#1f3a16'], C2 = or ? ['#fff6c8', '#f0c860', '#a87a24'] : ['#c4d8a4', '#7a9a5c', '#4a6a34'];
  for (const s of [-1, 1]) {
    const R0 = 57 + r.e(-2, 2), fin = 2.75 + r.e(-.15, .1), pt = t => { const a = Math.PI / 2 + s * t, rr = R0 * (1 + .035 * Math.sin(t * 2.3 + s)); return [Math.cos(a) * rr, -4 + Math.sin(a) * rr]; };
    q.strokeStyle = or ? '#a8761e' : '#4e3a20'; q.lineWidth = 2.4; q.lineCap = 'round'; q.beginPath(); for (let t = .24; t <= fin; t += .05) { const [x, y] = pt(t); t === .24 ? q.moveTo(x, y) : q.lineTo(x, y); } q.stroke();
    const N = 12 + (s > 0 ? 1 : 0); for (let i = 0; i < N; i++) for (const c of [-1, 1]) {
      const t = .3 + (i + (c > 0 ? .45 : 0) + r.e(-.15, .15)) / N * (fin - .35), [x, y] = pt(t), a = Math.PI / 2 + s * t, L = (22 - i * .5) * r.e(.8, 1.12), w = r.e(4.6, 6.2), dos = r() < .14, C = dos ? C2 : C1;
      q.save(); q.translate(x, y); q.rotate(a + s * Math.PI / 2 + c * r.e(.4, .7) * s + s * .3 + r.e(-.12, .12)); const P = new Path2D(); P.moveTo(0, 0); P.bezierCurveTo(L * .3, -w * 1.25, L * .7, -w * r.e(.8, 1.1), L, r.e(-1, 1)); P.bezierCurveTo(L * .7, w * r.e(.8, 1.1), L * .3, w * 1.2, 0, 0);
      const g = q.createLinearGradient(0, -w, 0, w); g.addColorStop(0, C[0]); g.addColorStop(.5, C[1]); g.addColorStop(1, C[2]); q.fillStyle = g; q.fill(P); q.strokeStyle = 'rgba(255,250,220,.65)'; q.lineWidth = .7; q.beginPath(); q.moveTo(1, 0); q.quadraticCurveTo(L * .5, r.e(-.8, .8), L * .88, 0); q.stroke(); q.strokeStyle = 'rgba(70,40,5,.6)'; q.stroke(P); q.restore(); }
  }
  q.fillStyle = '#b3243a'; q.strokeStyle = '#5a0e1c'; q.lineWidth = .8; q.save(); q.translate(1, 55); q.rotate(.1);
  q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(-12, 10, -6, 20, -13, 31); q.lineTo(-7, 28); q.bezierCurveTo(-3, 18, -6, 9, 1, 3); q.fill(); q.stroke();
  q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(11, 8, 13, 15, 9, 24); q.lineTo(14, 22); q.bezierCurveTo(16, 12, 10, 5, 2, 2); q.fill(); q.stroke();
  q.beginPath(); q.ellipse(0, 0, 6.2, 4.3, -.2, 0, TAU); q.fill(); q.stroke(); q.strokeStyle = 'rgba(255,160,170,.5)'; q.beginPath(); q.moveTo(-3, -2); q.lineTo(2, -2.6); q.stroke(); q.restore();
}
// Tige de férule (le « fenouil géant » où Prométhée cacha le feu), d'après photos de Ferula communis : tige épaisse et cannelée, vert glauque,
// nœuds gainés tous les quelques centimètres, feuillage plumeux très découpé ; creuse en haut, d'où sort la braise.
export function fenouilHD(q) {
  const g = q.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#9cc07c'); g.addColorStop(.45, '#6b9454'); g.addColorStop(1, '#2f4d24'); q.fillStyle = g; q.beginPath(); q.moveTo(-5, 88); q.lineTo(-7, -14); q.lineTo(7, -14); q.lineTo(5, 88); q.closePath(); q.fill(); q.strokeStyle = 'rgba(30,55,20,.7)'; q.lineWidth = .8; q.stroke();
  q.strokeStyle = 'rgba(40,70,30,.5)'; for (const x of [-3, 0, 3]) { q.beginPath(); q.moveTo(x, 86); q.lineTo(x * 1.3, -12); q.stroke(); }
  for (let k = 0; k < 4; k++) { const y = 70 - k * 22; q.fillStyle = '#86a868'; q.beginPath(); q.ellipse(0, y, 8.5, 3, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(30,55,20,.7)'; q.stroke(); for (const s of [-1, 1]) { q.strokeStyle = '#5f8a45'; q.lineWidth = 1; for (let i = 0; i < 9; i++) { const a = s * (.6 + i * .12), L = 16 + i * 1.5; q.beginPath(); q.moveTo(s * 6, y); q.quadraticCurveTo(s * L * .6, y - 6, s * 6 + Math.sin(a) * L, y - Math.cos(a) * L * .6 - 2); q.stroke(); } } }
  // le haut de la tige est carbonisé sur quelques centimètres : noir, fendillé, avec une lisière de braise
  const gc = q.createLinearGradient(0, -14, 0, 4); gc.addColorStop(0, '#120a06'); gc.addColorStop(.6, '#3a2414'); gc.addColorStop(1, 'rgba(58,36,20,0)'); q.fillStyle = gc; q.fillRect(-7.5, -14, 15, 18);
  q.strokeStyle = 'rgba(255,120,30,.8)'; q.lineWidth = .8; for (const x of [-4, 1, 4]) { q.beginPath(); q.moveTo(x, -13); q.lineTo(x + .5, -8 + Math.abs(x)); q.stroke(); }
  q.fillStyle = '#1a0d06'; q.beginPath(); q.ellipse(0, -14, 7, 2.6, 0, 0, TAU); q.fill(); const gb = q.createRadialGradient(0, -14.5, 0, 0, -14.5, 6); gb.addColorStop(0, '#fff2b0'); gb.addColorStop(.5, '#ff9a2a'); gb.addColorStop(1, '#a3300c'); q.fillStyle = gb; q.beginPath(); q.ellipse(0, -14.5, 5.2, 1.8, 0, 0, TAU); q.fill();
}
// une flamme qui sort d'une ouverture étroite (la moelle de la férule qui couve) : base de la largeur de l'ouverture, cœur blanc-jaune et pied bleuté,
// corps orange qui s'élargit un peu puis s'effile en langues qui ondulent ; elle ne mange jamais son support. i : image du vacillement.
export function flammeEtroite(q, x, y, l, h, i) {
  const f = (u, s) => Math.sin(u * 7 + i * 1.7 + s) * .5 + Math.sin(u * 13 - i * 2.3 + s * 2) * .25;
  for (const [k, c0, c1, a] of [[1, '#ff6a12', '#b8260a', .95], [.72, '#ffb030', '#ff6a12', 1], [.42, '#fff4c2', '#ffd060', 1]]) {
    const P = new Path2D(), N = 24, w = u => l * k * (u < .18 ? .55 + u * 2.5 : Math.max(0, 1 - (u - .18) / .82) ** 1.25) * (1 + .12 * f(u, 1));
    P.moveTo(x - l * .5 * k, y); for (let n = 0; n <= N; n++) { const u = n / N, X = x - w(u) + f(u, 0) * l * .35 * u; P.lineTo(X, y - u * h * k); } for (let n = N; n >= 0; n--) { const u = n / N, X = x + w(u) + f(u, 3) * l * .35 * u; P.lineTo(X, y - u * h * k); } P.closePath();
    const g = q.createLinearGradient(0, y, 0, y - h * k); g.addColorStop(0, c0); g.addColorStop(1, c1); q.globalAlpha = a; q.fillStyle = g; q.fill(P); }
  q.globalAlpha = .8; const gb = q.createRadialGradient(x, y - 1, 0, x, y - 1, l * .45); gb.addColorStop(0, 'rgba(120,170,255,.8)'); gb.addColorStop(1, 'rgba(120,170,255,0)'); q.fillStyle = gb; q.beginPath(); q.ellipse(x, y - 1, l * .4, l * .25, 0, 0, TAU); q.fill(); q.globalAlpha = 1;
  // deux langues détachées au-dessus, qui s'éteignent
  for (const [dx, dy, r] of [[-l * .2, h * 1.06, .22], [l * .25, h * .98, .16]]) { const X = x + dx + Math.sin(i * 2 + dx) * 2, Y = y - dy - (i % 3) * 2; const g = q.createRadialGradient(X, Y, 0, X, Y, l * r * 2); g.addColorStop(0, 'rgba(255,190,70,.9)'); g.addColorStop(1, 'rgba(255,90,20,0)'); q.fillStyle = g; q.beginPath(); q.ellipse(X, Y, l * r, l * r * 2, 0, 0, TAU); q.fill(); }
}
// Rameau de ronce (Rubus), l'arme de Némésis : tige ligneuse arquée, rouge-brun, couverte d'aiguillons crochus tournés vers la base ; quelques feuilles dentées ; bout pointu.
export function epineHD(q) {
  tige(q, [[-80, 14], [-40, -4], [10, 2], [70, -2]], 4.2, '#7a3a2a'); q.strokeStyle = '#a85a40'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(-78, 12); q.bezierCurveTo(-40, -6, 10, 0, 70, -4); q.stroke();
  for (let i = 0; i < 12; i++) { const t = i / 11, x = -74 + t * 140, y = 14 - Math.sin(t * Math.PI) * 10 - t * 12, s = i % 2 ? -1 : 1; q.fillStyle = '#d8b0a0'; q.strokeStyle = '#4a1c14'; q.lineWidth = .7; q.beginPath(); q.moveTo(x - 3, y); q.quadraticCurveTo(x + 1, y + s * 3, x - 4, y + s * 8); q.lineTo(x + 3, y + s * 1); q.closePath(); q.fill(); q.stroke(); }
  feuille(q, -30, 0, -.9, 22, 6, '#3f6a2c', 1); feuille(q, 20, -6, .9, 18, 5, '#3f6a2c', 1); q.fillStyle = '#5a2418'; q.beginPath(); q.moveTo(68, -7); q.lineTo(86, -3); q.lineTo(68, 1); q.closePath(); q.fill();
}
Object.assign(FLEURS, { ble: bleHD, grappe: grappeHD, laurier: q => laurierHD(q), fenouil: (q, c, i) => { fenouilHD(q); flammeEtroite(q, 0, -15, 13, 62, i); }, epine: epineHD });

// ---------- le serpent d'Esculape (Zamenis longissimus), le serpent d'Asclépios ----------
// Modèle : photos Unsplash et naturalistes de couleuvres d'Esculape. Corps long et mince, brun olive lustré semé de fines mouchetures blanches,
// ventre jaune pâle, tête étroite à peine distincte du cou, œil rond à pupille ronde, écailles lisses qui accrochent la lumière ; langue fourchue noire.
// Mouvement : ondulation latérale — la vague reste accrochée au sol et le corps avance dedans (chaque point suit le chemin de la tête) ;
// pour mordre, le cou se replie en S puis se détend d'un coup.
export function serpentHD(q, w, u) {
  // au sol : une vague douce qui court le long du corps ; le cou se lève en courbe régulière et la tête arrive à l'horizontale
  const sol = s => [-38 + s * 58 + Math.cos(s * 17 - w) * 1.6, -2.5 + Math.sin(s * 17 - w) * 2.6 * (.4 + s)], A = sol(.6), B = [A[0] + 4, A[1] - 12 - 6 * (1 - u)], D = [A[0] + 22 + u * 22, -26 + u * 12 + Math.sin(w) * 1.2], C = [D[0] - 13 + u * 4, D[1] + 1];
  const f = s => { if (s < .6) return sol(s); const t = (s - .6) / .4, m = 1 - t; return [m * m * m * A[0] + 3 * m * m * t * B[0] + 3 * m * t * t * C[0] + t * t * t * D[0], m * m * m * A[1] + 3 * m * m * t * B[1] + 3 * m * t * t * C[1] + t * t * t * D[1]]; };
  const N = 70, P = Array.from({ length: N + 1 }, (_, i) => f(i / N)), r = s => .9 + s * 2.6 - (s > .93 ? (s - .93) * 18 : 0);
  ombre(q, -6, 1, 26, 3, .3);
  // le corps : un tube, éclairé d'en haut à gauche, ventre clair dessous
  for (let i = 0; i <= N; i++) { const s = i / N, [x, y] = P[i], R = r(s) + .4; q.fillStyle = '#1c1a0e'; q.beginPath(); q.arc(x, y, R + .7, 0, TAU); q.fill(); }
  for (let i = 0; i <= N; i++) { const s = i / N, [x, y] = P[i], R = r(s); const g = q.createRadialGradient(x - R * .35, y - R * .45, R * .1, x, y, R * 1.05); g.addColorStop(0, '#a89a62'); g.addColorStop(.45, '#6b6333'); g.addColorStop(1, '#2e2b16'); q.fillStyle = g; q.beginPath(); q.arc(x, y, R, 0, TAU); q.fill(); q.fillStyle = 'rgba(236,220,140,.7)'; q.beginPath(); q.arc(x + .2, y + R * .55, R * .42, 0, Math.PI); q.fill(); }
  for (let i = 3; i < N; i += 3) { const [x, y] = P[i], R = r(i / N); q.fillStyle = 'rgba(245,240,220,.75)'; q.fillRect(x - R * .3 + (i % 2), y - R * .25, .6, .6); } // mouchetures
  for (let i = 2; i < N; i += 5) { const [x, y] = P[i], R = r(i / N); q.fillStyle = 'rgba(255,250,215,.55)'; q.beginPath(); q.arc(x - R * .3, y - R * .55, R * .28, 0, TAU); q.fill(); } // reflets des écailles
  // la tête, au bout du cou ; tache jaune derrière la mâchoire ; œil ; langue
  const [X, Y] = P[N], [X0, Y0] = P[N - 4], a = Math.atan2(Y - Y0, X - X0); q.save(); q.translate(X, Y); q.rotate(a);
  const H = new Path2D(); H.moveTo(-3, -3.6); H.quadraticCurveTo(5, -4.4, 9, -1.4); H.quadraticCurveTo(10.5, 0, 9, 1.2); H.quadraticCurveTo(5, 3.6, -3, 3.4); H.closePath(); const gh = q.createLinearGradient(0, -4, 0, 4); gh.addColorStop(0, '#9a8c56'); gh.addColorStop(.5, '#615a2e'); gh.addColorStop(1, '#e8d890'); q.fillStyle = gh; q.fill(H); q.strokeStyle = '#1c1a0e'; q.lineWidth = .7; q.stroke(H);
  q.fillStyle = 'rgba(240,210,90,.8)'; q.beginPath(); q.ellipse(-1.5, 2, 2.2, 1.2, 0, 0, TAU); q.fill(); q.fillStyle = '#e6c25a'; q.beginPath(); q.arc(4.2, -1.3, 1.6, 0, TAU); q.fill(); q.fillStyle = '#0c0b06'; q.beginPath(); q.arc(4.4, -1.3, .9, 0, TAU); q.fill(); q.fillStyle = '#fff'; q.fillRect(3.8, -2.2, .5, .5);
  if (u > .2 || (Math.sin(w * 3) > .6)) { q.strokeStyle = '#1a0a0c'; q.lineWidth = .6; q.beginPath(); q.moveTo(10, .2); q.lineTo(14 + u * 3, .2); q.lineTo(16 + u * 3, -1.3); q.moveTo(14 + u * 3, .2); q.lineTo(16 + u * 3, 1.6); q.stroke(); }
  q.restore();
}
export function serpent(g, x, y, dir, i, att) { const u = att ? Math.sin(i / 5 * 3.1) : 0, w = i / 8 * TAU, c = MT.pixelise(`serp|${i}|${att ? 1 : 0}`, -44, -64, 108, 70, q => serpentHD(q, w, u), { k: 4 }); g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(dir, 1); g.drawImage(c, -44, -64); g.restore(); }
