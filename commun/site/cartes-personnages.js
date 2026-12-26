// Les cartes des personnages, recto verso, 63 × 88 mm : leur dessin, et les planches de neuf.
import { mot, D, el, etat, niveau, cadre, teinte, qr, lienCode } from './commun.js?v=392';
import { encadre } from './tableau.js?v=392';
import { icone } from './icones.js?v=392';
import { U } from '../combat/univers.js?v=392';
import { planche } from '../combat/sprites.js?v=392';
const { DECORS } = U;
// le personnage en grand devant son décor
// carte légendaire : rayons d'or, couronne de laurier et poussière d'or derrière le personnage
const OR = ['#7a4e12', '#b07a1e', '#d9a12e', '#f0bf45', '#f9d976', '#fdeeb4', '#fffbe6'], orfevre = p => {
  const L = 108, H = 124, c = el('canvas', { width: L * 6, height: H * 6 }), s = el('canvas', { width: L, height: H }), q = s.getContext('2d'), P = planche(p), im = P.repos.images[0], T = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const X = x - L / 2 + .5, Y = y - 58, a = Math.atan2(Y, X), d = Math.hypot(X, Y), r = Math.floor((a / Math.PI * 14 + 28)) % 2, v = (r ? 4.1 : 2.7) + Math.max(0, 1 - d / 46) * 2.6 - Math.max(0, d - 50) * .03 + (T[(x & 3) + (y & 3) * 4] / 16 - .5); q.fillStyle = OR[Math.max(0, Math.min(6, Math.round(v)))]; q.fillRect(x, y, 1, 1); }
  for (const k of [-1, 1]) for (let i = 0; i < 13; i++) { const a = 1.5708 + k * (.2 + i * .2), x = L / 2 + Math.cos(a) * 45, y = 60 + Math.sin(a) * 45; for (const u of [-.75, .75]) { const b = a + k * 1.57 + u * k; for (let m = 0; m < 10; m++) { const w = Math.round(Math.sin(m / 9 * 3.14) * 1.7); for (let n = -w - 1; n <= w + 1; n++) { q.fillStyle = Math.abs(n) > w ? OR[0] : n < 0 ? OR[5] : OR[2]; q.fillRect(Math.round(x + Math.cos(b) * m - Math.sin(b) * n), Math.round(y + Math.sin(b) * m + Math.cos(b) * n), 1, 1); } } } }
  for (let i = 0; i < 46; i++) { const x = i * 47 % L, y = i * 71 % H; q.fillStyle = OR[6]; q.fillRect(x, y, 1, 1); if (i % 5 === 0) { q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3); } }
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, L * 6, H * 6); const z = 8, y = H * 6 - 34; g.fillStyle = 'rgba(94,58,10,.5)'; for (const [w, h] of [[330, 18], [270, 30], [180, 42]]) g.fillRect(L * 3 - w / 2, y - h / 2, w, h);
  const o = el('canvas', { width: im.width, height: im.height }), G = o.getContext('2d'); G.drawImage(im, 0, 0); G.globalCompositeOperation = 'source-in'; G.fillStyle = '#fffbe6'; G.fillRect(0, 0, im.width, im.height); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]]) g.drawImage(o, L * 3 - P.ox * z + a * z, y - P.oy * z + b * z, im.width * z, im.height * z); g.drawImage(im, L * 3 - P.ox * z, y - P.oy * z, im.width * z, im.height * z); return c;
};
const fonds = {}, image = p => { if (p.legende) return orfevre(p);
  const d = DECORS.find(d => d.id === p.decor) || DECORS[0], L = 108, H = 124, c = el('canvas', { width: L * 4, height: H * 4 }), g = c.getContext('2d'), P = planche(p), im = P.repos.images[0];
  const f = fonds[d.id] ||= (() => { const c = el('canvas', { width: 640, height: 360 }), q = c.getContext('2d'); d.lointain(q, 7.3, 0, 0, { x: 320, y: 200, z: 1 }); q.drawImage(d.fond(), 0, 0); d.anime(q, 7.3, 0); return c; })();
  g.imageSmoothingEnabled = false; g.drawImage(f, Math.max(0, Math.min(640 - L, (p.cadrage ?? 320) - L / 2)), 46, L, H, 0, 0, L * 4, H * 4); g.fillStyle = 'rgba(255,250,235,.2)'; g.fillRect(0, 0, L * 4, H * 4);
  const y = H * 4 - 26; g.fillStyle = 'rgba(8,10,28,.38)'; for (const [w, h] of [[250, 14], [200, 24], [130, 32]]) g.fillRect(L * 2 - w / 2, y - h / 2, w, h); g.drawImage(im, L * 2 - P.ox * 6, y - P.oy * 6, im.width * 6, im.height * 6); return c;
};

// une planche : neuf personnages au plus, la page recto et la page verso. Sans code, le QR code reste fermé.
export function planche9(L, codes) {
  U.toujoursJour(); const r = el('section', { class: 'feuille' }), v = el('section', { class: 'feuille verso' });
  for (const p of L) { const k = cadre(niveau(etat(p.id).xp)), c = codes[p.id], nom = p.legende ? D.parId[p.base].nom : p.nom;
    const a = el('article', { class: 'carte' + (p.legende ? ' or' : '') }, image(p), el('div', { class: 'bas' }, p.legende ? el('small', { class: 'rang' }, mot('rare')) : '', el('h3', {}, nom)));
    const b = el('article', { class: 'carte dos' + (p.legende ? ' or' : '') }, el('h3', {}, nom), p.type === 'monstre' ? el('span', { class: 'qr tr-clos' }, icone('attaque')) : c ? qr(lienCode(c), `QR code de ${p.nom}`) : el('span', { class: 'qr tr-clos' }, icone('cadenas')), el('div', { class: 'id' }, p.type === 'monstre' ? 'Créature de l’arène' : c || '••••••')); for (const x of [a, b]) { teinte(x, p); encadre(x, k); } r.append(a); v.append(b); }
  return [r, v];
}
