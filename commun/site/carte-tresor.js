// Carte d'un trésor, recto seul : la récompense est posée sur le cadre du QR code.
import { D, el, qr, racine } from './commun.js?v=110';
import { icone } from './icones.js?v=110';
import { encadre } from './tableau.js?v=110';
import { TYPES, objetDe, avec } from './tresors.js?v=110';
import { planche, imageArme } from '../combat/sprites.js?v=110';
import { dessineFamilier } from '../combat/familiers.js?v=110';
import { parure, fiole, bulle } from '../combat/parure.js?v=110';
const L = 108, H = 158, S = 8, SOL = 57, OR = ['#4a2c06', '#8a5a14', '#c98f26', '#f0bf45', '#fdeeb4'], BLEU = ['#1b4a94', '#2460b4', '#2f78cf', '#4d97e2', '#7fbcf2', '#b4dcfb']; // un pixel du dessin = un demi-millimètre
const T4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], POSE = { labrys: 180, braise: 0, sarisse: 104, baguette: 90, amphore: 180 }; // façon de poser chaque arme : 180 debout, 90 couchée, 0 plantée
let fond; const decor = () => { if (fond) return fond; fond = el('canvas', { width: L, height: H }); const g = fond.getContext('2d'), px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const X = x - L / 2 + .5, Y = y - 34, r = Math.floor(Math.atan2(Y, X) / Math.PI * 12 + 24) % 2, v = (r ? 2.1 : 1.1) + Math.max(0, 1 - Math.hypot(X, Y) / 46) * 2.9 - Math.max(0, y - 80) * .012 + T4[(x & 3) + (y & 3) * 4] / 16 - .5; px(x, y, 1, 1, BLEU[Math.max(0, Math.min(5, Math.round(v)))]); }
  for (let i = 1; i < 23; i++) { const x = i * 47 % L, y = i * 31 % 52; px(x, y, 1, 1, '#ffffff'); if (i % 4 === 0) { px(x - 1, y, 3, 1, '#ffffff'); px(x, y - 1, 1, 3, '#ffffff'); } }
  // cadre d'or, avec une tablette en haut pour poser la récompense
  const boite = (x, y, w, h) => [0, 4, 3, 2, 1, 0].forEach((c, i) => px(x + i, y + i, w - 2 * i, h - 2 * i, OR[c])); boite(15, SOL + 2, 78, 78); px(21, SOL + 8, 66, 66, '#ffffff');
  for (const [x, y] of [[13, SOL + 73], [86, SOL + 73]]) { px(x, y, 9, 9, OR[0]); px(x + 1, y + 1, 7, 7, OR[3]); px(x + 1, y + 1, 7, 1, OR[4]); px(x + 1, y + 7, 7, 1, OR[1]); px(x + 3, y + 3, 3, 3, '#c22f3a'); px(x + 3, y + 3, 1, 1, '#ffc2b8'); }
  px(8, SOL - 2, 92, 10, OR[0]); px(9, SOL - 1, 90, 3, OR[4]); px(9, SOL + 2, 90, 5, OR[2]); px(9, SOL + 6, 90, 1, OR[1]); for (let x = 12; x < 96; x += 4) px(x, SOL + 3, 2, 2, OR[0]); return fond; };
function pose(g, o) { // y : le dessus de la tablette
  const x = L / 2 * S, y = SOL * S, ombre = w => { g.fillStyle = 'rgba(74,44,6,.45)'; g.fillRect(x - w * S / 2, y - S, w * S, 2 * S); }, modele = D.parId.athena || D.modeles.find(p => !p.legende);
  if (o.type === 'familier') { ombre(44); return dessineFamilier(g, o, 'repos', 0, x - 3 * S, y, 1, S * 1.625); }
  if (o.type === 'potion') { ombre(34); return fiole(g, x, y, o.couleurs, .4, S * 2); } if (o.type === 'dialogue') return bulle(g, x + 2 * S, y, S * 2, o.signe);
  if (o.type === 'arme') { const a = POSE[o.arme] ?? 140, im = imageArme(o.arme, o.aura, a), b = bords(im), k = Math.min(86 / b.w, 52 / b.h, 2) * S, plante = a === 0 ? 5 * S : 0; if (!plante) ombre(Math.min(70, b.w * k / S * .8)); if (plante) { g.save(); g.beginPath(); g.rect(0, 0, L * S, y); g.clip(); } g.drawImage(im, b.x, b.y, b.w, b.h, Math.round(x - b.w * k / 2), Math.round(y - b.h * k + plante), Math.round(b.w * k), Math.round(b.h * k)); if (plante) g.restore(); return; }
  const z = S * .75, q = avec({ ...modele, apparence: modele.nu || modele.apparence }, [o]), P = planche(q), c = P.repos.images[0]; ombre(26);
  const effet = k => { if (o.type === 'effet') for (const t of { arcenciel: [2.3], constellation: [2.3] }[o.effet] || [2.3, 2.68, 3.15, 3.57]) parure(g, o.effet, x, y, t, { z, couche: k }); }; effet(0); // plusieurs instants à la fois : sur le papier rien ne bouge
  g.drawImage(c, Math.round(x - P.ox * z), Math.round(y - P.oy * z), c.width * z, c.height * z); effet(1);
}
const bords = im => { const { width: w, height: h } = im, d = im.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, c = 0, e = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); } return { x: a, y: b, w: c - a + 1, h: e - b + 1 }; };
const dessins = {}; export function dessin(o) { const c = el('canvas', { width: L * S, height: H * S }), g = c.getContext('2d'); if (dessins[o.code]) { g.drawImage(dessins[o.code], 0, 0); return c; } g.imageSmoothingEnabled = false; g.drawImage(decor(), 0, 0, L * S, H * S); pose(g, o); dessins[o.code] = c; return c; }
export function carteTresor(t) { const o = objetDe(t.objet), u = new URL('./', racine); u.searchParams.set('x', t.secret || '');
  const a = el('article', { class: 'tr-carte' }, dessin(o), t.secret ? qr(u.href, `QR code de ${o.nom}`) : el('span', { class: 'qr tr-clos' }, icone('cadenas')), el('div', {}, el('h3', {}, o.nom), el('p', {}, `${TYPES[o.type][0]}. Scanne-moi avec ta fiche !`))); encadre(a, 'or'); return el('div', { class: 'tr-place' }, a, el('small', {}, t.lieu || ' ')); }
