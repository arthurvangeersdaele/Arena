import { mot, init, D, $, el, entete, etat, niveau, cadre, teinte, qr, lienCode, identifie, empreinte, nettoie, telephone, prenom } from '../site/commun.js?v=127';
import { encadre } from '../site/tableau.js?v=127';
import { U } from '../combat/univers.js?v=127';
import { serrure, codesPublies, aCoffre } from '../site/coffre.js?v=127';
import { boutonPdf } from '../site/pdf.js?v=127';
import { ciel } from '../site/ciel.js?v=127';
import { planche } from '../combat/sprites.js?v=127';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('cartes'); ciel();
const { DECORS, toujoursJour } = U; toujoursJour();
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
let ch = new Set(), codes = {}, vue = 0;
// un bouton par personnage (ses trois codes ensemble), et un bouton par série de codes ; 0 = légendes
const groupe = m => D.personnages.filter(p => codes[p.id] && (p.id === m || p.modele === m)).map(p => p.id), serie = n => D.personnages.filter(p => codes[p.id] && (n ? !p.legende && (p.numero || 1) === n : p.legende)).map(p => p.id);
// aperçu sans défilement : une feuille recto verso à la fois, à la taille de la fenêtre
function montre(n = vue) {
  const F = [...$('#pl').children], nb = F.length / 2; vue = Math.max(0, Math.min(nb - 1, n)); F.forEach((f, i) => f.classList.toggle('vue', i >> 1 === vue)); const z = $('.cadre-pl'); $('#pl').style.setProperty('--zoom', Math.min(1, z.clientHeight / 1126, z.clientWidth / 1620));
  $('#tourne').replaceChildren(...(nb > 1 ? [el('button', { class: 'bouton discret', 'aria-label': 'Feuille précédente', disabled: vue ? null : '', onclick: () => montre(vue - 1) }, '◀'), el('span', {}, `Feuille ${vue + 1} sur ${nb}, recto et verso`), el('button', { class: 'bouton discret', 'aria-label': 'Feuille suivante', disabled: vue < nb - 1 ? null : '', onclick: () => montre(vue + 1) }, '▶')] : []));
} addEventListener('resize', () => montre());
const dessine = () => {
  const L = D.personnages.filter(p => ch.has(p.id)), pl = $('#pl'); pl.replaceChildren(); $('#imp').disabled = !L.length; if ($('#suite .bouton')) $('#suite .bouton').disabled = !L.length;
  for (let i = 0; i < L.length; i += 9) { const r = el('section', { class: 'feuille' }), v = el('section', { class: 'feuille verso' });
    for (const p of L.slice(i, i + 9)) { const k = cadre(niveau(etat(p.id).xp));
      const a = el('article', { class: 'carte' + (p.legende ? ' or' : '') }, image(p), el('div', { class: 'bas' }, p.legende ? el('small', { class: 'rang' }, mot('rare')) : '', el('h3', {}, p.legende ? D.parId[p.base].nom : p.nom), prenom(p)));
      const b = el('article', { class: 'carte dos' + (p.legende ? ' or' : '') }, el('h3', {}, p.legende ? D.parId[p.base].nom : p.nom), qr(lienCode(codes[p.id]), `QR code de ${p.nom}`), el('div', { class: 'id' }, codes[p.id]), prenom(p)); for (const x of [a, b]) { teinte(x, p); encadre(x, k); } r.append(a); v.append(b); }
    pl.append(r, v); }
  montre();
  for (const b of $('#l').children) { const l = groupe(b.dataset.c), n = l.filter(i => ch.has(i)).length; b.setAttribute('aria-pressed', n > 0); b.lastChild.textContent = l.length > 1 ? ` ${n}/${l.length}` : ''; }
  for (const b of document.querySelectorAll('[data-s]')) { const l = serie(+b.dataset.s); b.classList.toggle('cache', !l.length); b.setAttribute('aria-pressed', l.length > 0 && l.every(i => ch.has(i))); }
};
// le fichier des codes est lu dans la page et n'est envoyé nulle part
$('#fic').onchange = async e => {
  const m = $('#msg'), mots = [...new Set((await e.target.files[0].text()).match(/\b[A-Z0-9]{6}\b/g) || [])]; e.target.value = ''; m.textContent = 'Vérification des codes…'; codes = {};
  let fait = 0; await Promise.all(Array.from({ length: 4 }, async (_, k) => { for (let i = k; i < mots.length; i += 4) { const r = await identifie(mots[i]); if (r) codes[r.p.id] = mots[i]; m.textContent = `Vérification des codes… ${++fait} sur ${mots.length}`; } }));
  affiche();
};
function affiche() {
  const n = Object.keys(codes).length, m = $('#msg'); m.textContent = n ? `${n} code${n > 1 ? 's' : ''} reconnu${n > 1 ? 's' : ''}.` : "Aucun code de ce fichier ne correspond à un personnage."; $('#suite').classList.toggle('cache', !n); ch = new Set(Object.keys(codes)); $('#l').replaceChildren();
  for (const p of D.modeles.filter(p => groupe(p.id).length)) { const b = el('button', { type: 'button', 'data-c': p.id, onclick() { const l = groupe(p.id), t = l.some(i => ch.has(i)); for (const i of l) t ? ch.delete(i) : ch.add(i); dessine(); } }, p.nom, el('small', {})); teinte(b, p); $('#l').append(b); } dessine();
}
if (aCoffre()) $('#cle').append(serrure("Les cartes portent les codes secrets : il faut la clé de l'arène pour les voir et les imprimer.", async () => { const o = await codesPublies(); codes = Object.fromEntries(D.personnages.filter(p => o[p.empreinte]).map(p => [p.id, o[p.empreinte]])); $('#fichier label').classList.add('cache'); affiche(); }));
$('#l').before(el('div', { class: 'rangee series' }, [[0, mot('rares')], [1, '1ers codes'], [2, '2es codes'], [3, '3es codes']].map(([n, t]) => el('button', { type: 'button', class: 'bouton discret', 'data-s': n, onclick() { const l = serie(n), t = l.every(i => ch.has(i)); for (const i of l) t ? ch.delete(i) : ch.add(i); dessine(); } }, t))));
$('#tous').onclick = () => { ch = new Set(Object.keys(codes)); dessine(); }; $('#aucun').onclick = () => { ch.clear(); dessine(); }; $('#imp').onclick = () => print();
// copie en grandeur réelle, hors de l'écran ; une feuille verso suit chaque recto
const fpdf = boutonPdf('cartes_personnages', h => { const p = $('#pl'), k = p.cloneNode(true), src = p.querySelectorAll('canvas'); k.removeAttribute('id'); k.style.setProperty('--zoom', 1); k.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d').drawImage(src[i], 0, 0)); for (const f of k.children) f.classList.add('vue'); h.append(k); return [...k.children]; }); $('#imp').before(fpdf); $('#imp').classList.add('discret');
$('#nv').oninput = async e => { e.target.value = nettoie(e.target.value); const c = e.target.value; $('#emp').textContent = c.length === 6 ? `"empreinte": "${(await empreinte(c)).public}"` : ''; };
