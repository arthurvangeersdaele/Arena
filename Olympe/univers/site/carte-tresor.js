// Carte d'un trésor, recto verso : au recto la récompense posée sur le cadre du QR code ; au verso, sans rien dévoiler, le coffre (ou la corne) de l'Olympe.
import { corne, coffreDe } from '../../../commun/site/corne.js?v=597';
import { D, el, qr, racine } from '../../../commun/site/commun.js?v=597';
import { icone } from '../../../commun/site/icones.js?v=597';
import { encadre } from '../../../commun/site/tableau.js?v=597';
import { qrPaiement, groupes, euros, POLICE_IBAN } from '../../../commun/site/paiements.js?v=597';
import { TYPES, objetDe, avec } from '../../../commun/site/tresors.js?v=597';
import { planche, imageArme } from '../../../commun/combat/sprites.js?v=597';
import { dessineFamilier } from '../../../commun/combat/familiers.js?v=597';
import { parure, fiole, bulle } from '../../../commun/combat/parure.js?v=597';
const L = 108, H = 158, S = 8, SOL = 57, OR = ['#4a2c06', '#8a5a14', '#c98f26', '#f0bf45', '#fdeeb4'], BLEU = ['#1b4a94', '#2460b4', '#2f78cf', '#4d97e2', '#7fbcf2', '#b4dcfb']; // un pixel du dessin = un demi-millimètre
const T4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const fonds = {}; const decor = (sol = SOL, tablette = true) => { const cle = `${sol}${tablette}`; if (fonds[cle]) return fonds[cle]; const fond = fonds[cle] = el('canvas', { width: L, height: H }); const g = fond.getContext('2d'), px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const X = x - L / 2 + .5, Y = y - 34, r = Math.floor(Math.atan2(Y, X) / Math.PI * 12 + 24) % 2, v = (r ? 2.1 : 1.1) + Math.max(0, 1 - Math.hypot(X, Y) / 46) * 2.9 - Math.max(0, y - 80) * .012 + T4[(x & 3) + (y & 3) * 4] / 16 - .5; px(x, y, 1, 1, BLEU[Math.max(0, Math.min(5, Math.round(v)))]); }
  for (let i = 1; i < 23; i++) { const x = i * 47 % L, y = i * 31 % 52; px(x, y, 1, 1, '#ffffff'); if (i % 4 === 0) { px(x - 1, y, 3, 1, '#ffffff'); px(x, y - 1, 1, 3, '#ffffff'); } }
  // cadre d'or, avec une tablette en haut pour poser la récompense
  const boite = (x, y, w, h) => [0, 4, 3, 2, 1, 0].forEach((c, i) => px(x + i, y + i, w - 2 * i, h - 2 * i, OR[c])); boite(15, sol + 2, 78, 78); px(21, sol + 8, 66, 66, '#ffffff');
  for (const [x, y] of [[13, sol + 73], [86, sol + 73]]) { px(x, y, 9, 9, OR[0]); px(x + 1, y + 1, 7, 7, OR[3]); px(x + 1, y + 1, 7, 1, OR[4]); px(x + 1, y + 7, 7, 1, OR[1]); px(x + 3, y + 3, 3, 3, '#c22f3a'); px(x + 3, y + 3, 1, 1, '#ffc2b8'); }
  if (tablette) { px(8, sol - 2, 92, 10, OR[0]); px(9, sol - 1, 90, 3, OR[4]); px(9, sol + 2, 90, 5, OR[2]); px(9, sol + 6, 90, 1, OR[1]); for (let x = 12; x < 96; x += 4) px(x, sol + 3, 2, 2, OR[0]); } return fond; };
function pose(g, o) { // y : le dessus de la tablette
  const x = L / 2 * S, y = SOL * S, ombre = w => { g.fillStyle = 'rgba(74,44,6,.45)'; g.fillRect(x - w * S / 2, y - S, w * S, 2 * S); }, modele = D.parId.athena || D.modeles.find(p => !p.legende);
  if (o.type === 'familier') { ombre(44); return dessineFamilier(g, o, 'repos', 0, x - 3 * S, y, 1, S * 1.625); }
  if (o.type === 'potion') { ombre(34); return fiole(g, x, y, o.couleurs, .4, S * 2); } if (o.type === 'dialogue') return bulle(g, x + 2 * S, y, S * 2, o.signe);
  if (o.type === 'arme') { // sur un râtelier d'or, couchée et en grand ; l'amphore, elle, tient debout
    const debout = o.arme === 'amphore', appuis = o.arme === 'labrys' ? [-36, -8] : [-27, 22], im = imageArme(o.arme, o.aura, debout ? 180 : 90), b = bords(im), k = (debout ? Math.min(52 / b.h, 60 / b.w) : Math.min(86 / b.w, 44 / b.h)) * S, w = Math.round(b.w * k), h = Math.round(b.h * k), r = (a, c, d, e, q) => { g.fillStyle = q; g.fillRect(x + a * S, y + c * S, d * S, e * S); }; ombre(debout ? 34 : 70); const haut = debout ? y - h : Math.round(y - Math.max(22 * S, h / 2 + 5 * S) - h / 2), axe = (haut + h / 2 - y) / S;
    if (!debout) for (const a of appuis) { r(a, axe, 5, -axe, OR[0]); r(a + 1, axe, 3, -axe, OR[2]); r(a + 1, axe, 1, -axe, OR[4]); r(a - 2, -3, 9, 3, OR[0]); r(a - 1, -2, 7, 2, OR[3]); }
    g.drawImage(im, b.x, b.y, b.w, b.h, Math.round(x - w / 2), haut, w, h); if (!debout) for (const a of appuis) { const bas = Math.min(axe + 5, axe + b.h * k / S / 2); r(a - 2, bas - 4, 2, 5, OR[0]); r(a + 5, bas - 4, 2, 5, OR[0]); r(a - 2, bas, 9, 3, OR[0]); r(a - 1, bas + 1, 7, 1, OR[3]); } return; }
  const z = S * .75, q = avec({ ...modele, apparence: modele.nu || modele.apparence }, [o]), P = planche(q), c = P.repos.images[0]; ombre(26);
  const effet = k => { if (o.type === 'effet') for (const t of { arcenciel: [2.3], constellation: [2.3] }[o.effet] || [2.3, 2.68, 3.15, 3.57]) parure(g, o.effet, x, y, t, { z, couche: k }); }; effet(0); // plusieurs instants à la fois : sur le papier rien ne bouge
  g.drawImage(c, Math.round(x - P.ox * z), Math.round(y - P.oy * z), c.width * z, c.height * z); effet(1);
}
const bords = im => { const { width: w, height: h } = im, d = im.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, c = 0, e = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); } return { x: a, y: b, w: c - a + 1, h: e - b + 1 }; };
const dessins = {}; export function dessin(o) { const c = el('canvas', { width: L * S, height: H * S }), g = c.getContext('2d'); if (dessins[o.code]) { g.drawImage(dessins[o.code], 0, 0); return c; } g.imageSmoothingEnabled = false; g.drawImage(decor(), 0, 0, L * S, H * S); pose(g, o); dessins[o.code] = c; return c; }
// le nom et la consigne font partie du dessin, à la bonne largeur : certains navigateurs grossissent les petits textes de l'aperçu
function ecrit(c, o) {
  const g = c.getContext('2d'), P = D.theme.polices, police = k => `"${P[k].nom}", ${P[k].repli}`, [titre, texte] = [police('titre'), police(Object.keys(P).find(k => k !== 'titre') || 'titre')], mil = L * S / 2; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const ligne = (t, y, n, f, coul) => { g.font = `${n}px ${f}`; const w = g.measureText(t).width, max = (L - 8) * S; if (w > max) g.font = `${Math.floor(n * max / w)}px ${f}`; g.lineJoin = 'round'; g.lineWidth = n * .22; g.strokeStyle = '#10203c'; g.strokeText(t, mil, y * S); g.fillStyle = coul; g.fillText(t, mil, y * S); };
  ligne(o.nom, 147, 12 * S, titre, '#ffd65a'); ligne(`${o.type === 'magasin' ? 'Magasin' : o.type === 'corne' ? 'Loterie' : TYPES[o.type][0]} : scanne-moi`, 155.5, 7 * S, texte, '#ffffff'); return c;
}
// la carte d'une Corne d'abondance : la corne qui déverse, les artéfacts qu'elle promet en petit
const cornes = {}; function dessinCorne(t) { const k = t.lots.join(), c = el('canvas', { width: L * S, height: H * S }), g = c.getContext('2d'); g.imageSmoothingEnabled = false; if (!cornes[k]) { const q = el('canvas', { width: L * S, height: H * S }), h = q.getContext('2d'); h.imageSmoothingEnabled = false; h.drawImage(decor(), 0, 0, L * S, H * S); const v = el('canvas', { width: 160, height: 120 }); corne(v.getContext('2d'), 160, 120, 1.3); h.drawImage(v, 8 * S, 1 * S, 92 * S, 69 * S); cornes[k] = q; } g.drawImage(cornes[k], 0, 0); return c; }
// la clé du magasin, en vrais pixels : un anneau d'or serti d'un rubis, une tige, un panneton à trois dents ; chaque pixel vaut k points
const CLE = (() => { const W = 46, H = 21, m = (x, y) => { const d = Math.hypot(x - 10, y - 10); if (d <= 9.6) return d <= 3.2 ? 'r' : d <= 5.2 && d >= 4.2 ? 'c' : 'o'; if (y >= 8 && y <= 12 && x >= 18 && x <= 44) return 'o'; if (x >= 21 && x <= 24 && (y === 6 || y === 14)) return 'o'; if (x >= 41 && x <= 44 && y >= 12 && y <= 19) return 'o'; if (x >= 34 && x <= 38 && y >= 12 && y <= 17) return 'o'; if (x >= 28 && x <= 31 && y >= 12 && y <= 15) return 'o'; return ''; };
  const g = Array.from({ length: H + 2 }, (_, y) => Array.from({ length: W + 2 }, (_, x) => m(x - 1, y - 1))); return { W: W + 2, H: H + 2, g }; })();
export function dessineCle(c, cx, cy, k) {
  const { W, H, g } = CLE, x0 = Math.round(cx - W * k / 2), y0 = Math.round(cy - H * k / 2), px = (x, y, coul) => { c.fillStyle = coul; c.fillRect(x0 + x * k, y0 + y * k, k, k); }, en = (x, y) => !!g[y]?.[x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = g[y][x]; if (!v) { if (en(x - 1, y) || en(x + 1, y) || en(x, y - 1) || en(x, y + 1)) px(x, y, OR[0]); continue; }
    if (v === 'r') px(x, y, Math.hypot(x - 10.4, y - 10.4) < 1.4 ? '#ffc2b8' : Math.hypot(x - 11, y - 11) > 2.2 && x + y > 22 ? '#7a1420' : '#c22f3a');
    else if (v === 'c') px(x, y, OR[1]); else px(x, y, !en(x, y - 1) ? OR[4] : !en(x, y + 1) ? OR[1] : y < 10 ? OR[3] : OR[2]); }
}
const etincelles = (c, k, l) => { for (const [x, y, n] of l) { c.fillStyle = '#ffffff'; c.fillRect(x * k, y * k, k, k); if (n) { c.fillRect((x - 1) * k, y * k, 3 * k, k); c.fillRect(x * k, (y - 1) * k, k, 3 * k); } } };
let magasin; function dessinMagasin() { const c = el('canvas', { width: L * S, height: H * S }), g = c.getContext('2d'); g.imageSmoothingEnabled = false; if (!magasin) { const q = el('canvas', { width: L * S, height: H * S }), h = q.getContext('2d'); h.imageSmoothingEnabled = false; h.drawImage(decor(), 0, 0, L * S, H * S); h.fillStyle = 'rgba(74,44,6,.45)'; h.fillRect(L / 2 * S - 36 * S, (SOL - 1) * S, 72 * S, 2 * S); dessineCle(h, L / 2 * S, (SOL - 25) * S, 2 * S); etincelles(h, S, [[20, 26, 1], [88, 22, 1], [79, 47, 0], [27, 48, 0], [54, 18, 1]]); magasin = q; } g.drawImage(magasin, 0, 0); return c; }
export function carteTresor(t) { if (t.magasin) { const u = new URL('./', racine); u.searchParams.set('x', t.secret || ''); const a = el('article', { class: 'tr-carte', 'aria-label': t.magasin }, ecrit(dessinMagasin(), { nom: t.magasin, type: 'magasin' }), t.secret ? qr(u.href, `QR code de ${t.magasin}`) : el('span', { class: 'qr tr-clos' }, icone('cadenas'))); encadre(a, 'or'); return el('div', { class: 'tr-place' }, a, el('small', {}, t.lieu || ' ')); }
  if (t.corne) { const u = new URL('./', racine); u.searchParams.set('x', t.secret || ''); const a = el('article', { class: 'tr-carte', 'aria-label': `Corne d'abondance, ${t.corne}` }, ecrit(dessinCorne(t), { nom: t.corne, type: 'corne' }), t.secret ? qr(u.href, `QR code de ${t.corne}`) : el('span', { class: 'qr tr-clos' }, icone('cadenas'))); encadre(a, 'or'); return el('div', { class: 'tr-place' }, a, el('small', {}, t.lieu || ' ')); }
  const o = objetDe(t.objet), u = new URL('./', racine); u.searchParams.set('x', t.secret || '');
  const a = el('article', { class: 'tr-carte', 'aria-label': `${o.nom}, ${TYPES[o.type][0].toLowerCase()}` }, ecrit(dessin(o), o), t.secret ? qr(u.href, `QR code de ${o.nom}`) : el('span', { class: 'qr tr-clos' }, icone('cadenas'))); encadre(a, 'or'); return el('div', { class: 'tr-place' }, a, el('small', {}, t.lieu || ' ')); }

// ---------- le verso : le ciel de la carte, un grand coffre fermé (ou la corne), et ce que c'est ----------
let ciel; const fondDos = () => { if (ciel) return ciel; ciel = el('canvas', { width: L, height: H }); const g = ciel.getContext('2d'), px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const X = x - L / 2 + .5, Y = y - 70, r = Math.floor(Math.atan2(Y, X) / Math.PI * 12 + 24) % 2, v = (r ? 2.1 : 1.1) + Math.max(0, 1 - Math.hypot(X, Y) / 52) * 3.1 - Math.max(0, Math.abs(y - 70) - 50) * .02 + T4[(x & 3) + (y & 3) * 4] / 16 - .5; px(x, y, 1, 1, BLEU[Math.max(0, Math.min(5, Math.round(v)))]); }
  for (let i = 1; i < 31; i++) { const x = i * 47 % L, y = (i * 53 % 150) + 4; if (Math.hypot(x - L / 2, y - 70) < 40) continue; px(x, y, 1, 1, '#ffffff'); if (i % 4 === 0) { px(x - 1, y, 3, 1, '#ffffff'); px(x, y - 1, 1, 3, '#ffffff'); } }
  // une frise d'or en haut et en bas, comme les tablettes des cornes
  for (const y0 of [16, 116]) { px(6, y0, 96, 2, OR[0]); px(6, y0 + 2, 96, 1, OR[3]); for (let x = 8; x < 100; x += 6) { px(x, y0 + 3, 4, 1, OR[2]); px(x + 3, y0 + 4, 1, 2, OR[2]); px(x, y0 + 5, 4, 1, OR[2]); } px(6, y0 + 7, 96, 1, OR[3]); px(6, y0 + 8, 96, 2, OR[0]); }
  return ciel; };
const dos = {}; function dessinDos(corneOui) { const cle = corneOui === 'magasin', k = cle ? 'm' : corneOui ? 'c' : 't'; if (cle) corneOui = false; if (dos[k]) return dos[k]; const c = el('canvas', { width: L * S, height: H * S }), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(fondDos(), 0, 0, L * S, H * S);
  if (corneOui) { const v = el('canvas', { width: 160, height: 120 }); corne(v.getContext('2d'), 160, 120, 1.3); g.drawImage(v, 4 * S, 30 * S, 100 * S, 75 * S); }
  else if (cle) { dessineCle(g, L * S / 2, 72 * S, 2 * S); etincelles(g, S, [[22, 50, 1], [86, 46, 1], [80, 96, 0], [30, 94, 0]]); }
  else { const b = coffreDe(false), z = Math.floor(76 * S / b.width); g.fillStyle = 'rgba(16,32,60,.35)'; g.fillRect(L * S / 2 - b.width * z * .42, 103 * S, b.width * z * .84, 3 * S); g.drawImage(b, Math.round(L * S / 2 - b.width * z / 2), Math.round(104 * S - b.height * z), b.width * z, b.height * z); }
  const P = D.theme.polices, police = q => `"${P[q].nom}", ${P[q].repli}`, mil = L * S / 2, ligne = (t, y, n, f, coul) => { g.font = `${n}px ${f}`; const w = g.measureText(t).width, max = (L - 10) * S; if (w > max) g.font = `${Math.floor(n * max / w)}px ${f}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = n * .22; g.strokeStyle = '#10203c'; g.strokeText(t, mil, y * S); g.fillStyle = coul; g.fillText(t, mil, y * S); };
  const texte = police(Object.keys(P).find(q => q !== 'titre') || 'titre');
  ligne(D.config.jeu.nom || 'Olympe', 12.5, 10 * S, police('titre'), '#ffd65a'); ligne(cle ? 'Clé du magasin' : corneOui ? "Corne d'abondance" : 'Trésor caché', 141, 11 * S, police('titre'), '#ffd65a'); ligne(cle ? 'Ouvre le magasin : scanne' : corneOui ? 'Tente ta chance : scanne' : 'Retourne-moi, puis scanne', 149.5, 7 * S, texte, '#ffffff'); ligne('le recto avec ta fiche', 156.5, 7 * S, texte, '#ffffff');
  return dos[k] = c; }
export function dosTresor(t) { const c = dessinDos(t.magasin ? 'magasin' : !!t.corne), k = el('canvas', { width: c.width, height: c.height }); k.getContext('2d').drawImage(c, 0, 0); const a = el('article', { class: 'tr-carte tr-dos', 'aria-label': t.magasin ? 'Dos de la clé du magasin' : t.corne ? "Dos d'une Corne d'abondance" : "Dos d'une carte trésor" }, k); encadre(a, 'or'); return el('div', { class: 'tr-place' }, a, el('small', {}, ' ')); }

// ---------- la carte de don : dorée, avec le QR code de virement (lu par l'appli bancaire, pas par la fiche) ----------
// une carte bancaire en pixels d'or, comme l'icône des paiements ; chaque pixel de la grille vaut k points
const CB = ['.bbbbbbbbbbbbbbbb.', 'bbbbbbbbbbbbbbbbbb', 'ssssssssssssssssss', 'ssssssssssssssssss', 'bbbbbbbbbbbbbbbbbb', 'bbbbbbbbbbbbbbbbbb', 'bbrrbyybbbbbbbbbbb', 'brrrryyybbbbbbbbbb', 'brrrryyybbbbbbbbbb', 'bbrrbyybbbbbbbbbbb', '.bbbbbbbbbbbbbbbb.'].map(l => l.replace(/^(.{4})b/, (m, a) => l[3] === 'r' && l[5] === 'y' ? a + 'o' : m));
function dessineCB(g, cx, cy, k) {
  const W = CB[0].length, H = CB.length, x0 = Math.round(cx - W * k / 2), y0 = Math.round(cy - H * k / 2), v = (x, y) => { const c = CB[y]?.[x]; return c && c !== '.' ? c : ''; }, px = (x, y, c) => { g.fillStyle = c; g.fillRect(x0 + x * k, y0 + y * k, k, k); };
  for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) { const c = v(x, y);
    if (!c) { if (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1)) px(x, y, OR[0]); continue; }
    px(x, y, c === 's' ? (y === 2 ? '#2b1a04' : '#3a2406') : c === 'r' ? '#c22f3a' : c === 'y' ? '#ffd65a' : c === 'o' ? '#e8742c' : y === 0 || !v(x, y - 1) ? OR[4] : y === H - 1 ? OR[1] : x === 0 || x === W - 1 ? OR[2] : OR[3]); }
  px(14, 7, OR[4]); px(15, 7, OR[4]); px(14, 8, OR[2]); px(15, 8, OR[2]);
}
const textes = (g, l) => { const P = D.theme.polices, police = q => `"${P[q].nom}", ${P[q].repli}`, corps = police(Object.keys(P).find(q => q !== 'titre') || 'titre'), mil = L * S / 2; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (const [t, y, n, titre, coul] of l) { const f = titre === 2 ? POLICE_IBAN : titre ? police('titre') : corps, gras = titre === 2 ? '700 ' : ''; g.font = `${gras}${n * S}px ${f}`; const w = g.measureText(t).width, max = (L - 9) * S; if (w > max) g.font = `${gras}${Math.floor(n * S * max / w)}px ${f}`; g.lineJoin = 'round'; g.lineWidth = n * S * .22; g.strokeStyle = '#10203c'; g.strokeText(t, mil, y * S); g.fillStyle = coul; g.fillText(t, mil, y * S); } };
export function carteDon(p) {
  // sans dessin : le QR code monte, et la consigne s'écrit en grand dessous
  const H0 = 31, c = el('canvas', { width: L * S, height: H * S }), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(decor(H0, false), 0, 0, L * S, H * S); etincelles(g, S, [[16, 14, 1], [92, 12, 1], [54, 7, 0]]);
  textes(g, [[p.titre, 21, 12, 1, '#ffd65a'], [p.montant ? euros(p.montant) : 'Don libre', 128, 8.6, 0, '#ffd65a'], ['À scanner avec ton', 140, 7.4, 0, '#ffffff'], ['appli bancaire préférée', 150, 7.4, 0, '#ffffff']]);
  const q = qrPaiement(p); q.style.top = `${(H0 + 8) / 2}mm`; const a = el('article', { class: 'tr-carte', 'aria-label': `Carte de don, ${p.titre}` }, c, q); encadre(a, 'or'); return el('div', { class: 'tr-place' }, a, el('small', {}, ' '));
}
export function dosDon(p) {
  const c = el('canvas', { width: L * S, height: H * S }), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(fondDos(), 0, 0, L * S, H * S); dessineCB(g, L * S / 2, 72 * S, 4 * S); etincelles(g, S, [[22, 46, 1], [86, 42, 1], [80, 98, 0], [30, 96, 0]]);
  textes(g, [[D.config.jeu.nom || 'Olympe', 12.5, 10, 1, '#ffd65a'], ['Merci !', 138, 11, 1, '#ffd65a'], ['Ou par virement :', 146.5, 7, 0, '#ffffff'], [groupes(p.iban), 155.5, 8, 2, '#ffffff']]);
  const a = el('article', { class: 'tr-carte tr-dos', 'aria-label': 'Dos de la carte de don' }, c); encadre(a, 'or'); return el('div', { class: 'tr-place' }, a, el('small', {}, ' '));
}
