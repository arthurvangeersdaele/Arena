import { init, D, $, el, entete, etat, niveau, cadre, teinte, qr, lienCode, identifie, empreinte, nettoie, telephone, prenom } from './commun.js?v=16';
import { encadre } from './tableau.js?v=16';
import { ciel } from './ciel.js?v=16';
import { planche } from './sprites.js?v=16';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('cartes'); ciel();
const { DECORS, toujoursJour } = await import(new URL('decors.js?v=16', location.href)); toujoursJour();
// le personnage en grand devant son décor
const fonds = {}, image = p => {
  const d = DECORS.find(d => d.id === p.decor) || DECORS[0], L = 108, H = 124, c = el('canvas', { width: L * 4, height: H * 4 }), g = c.getContext('2d'), P = planche(p), im = P.repos.images[0];
  const f = fonds[d.id] ||= (() => { const c = el('canvas', { width: 640, height: 360 }), q = c.getContext('2d'); d.lointain(q, 7.3, 0, 0, { x: 320, y: 200, z: 1 }); q.drawImage(d.fond(), 0, 0); d.anime(q, 7.3, 0); return c; })();
  g.imageSmoothingEnabled = false; g.drawImage(f, Math.max(0, Math.min(640 - L, (p.cadrage ?? 320) - L / 2)), 46, L, H, 0, 0, L * 4, H * 4); g.fillStyle = 'rgba(255,250,235,.2)'; g.fillRect(0, 0, L * 4, H * 4);
  const y = H * 4 - 26; g.fillStyle = 'rgba(8,10,28,.38)'; for (const [w, h] of [[250, 14], [200, 24], [130, 32]]) g.fillRect(L * 2 - w / 2, y - h / 2, w, h); g.drawImage(im, L * 2 - P.ox * 6, y - P.oy * 6, im.width * 6, im.height * 6); return c;
};
let ch = new Set(), codes = {}, vue = 0;
// aperçu sans défilement : une feuille recto verso à la fois, à la taille de la fenêtre
function montre(n = vue) {
  const F = [...$('#pl').children], nb = F.length / 2; vue = Math.max(0, Math.min(nb - 1, n)); F.forEach((f, i) => f.classList.toggle('vue', i >> 1 === vue)); const z = $('.cadre-pl'); $('#pl').style.setProperty('--zoom', Math.min(1, z.clientHeight / 1126, z.clientWidth / 1620));
  $('#tourne').replaceChildren(...(nb > 1 ? [el('button', { class: 'bouton discret', 'aria-label': 'Feuille précédente', disabled: vue ? null : '', onclick: () => montre(vue - 1) }, '◀'), el('span', {}, `Feuille ${vue + 1} sur ${nb}, recto et verso`), el('button', { class: 'bouton discret', 'aria-label': 'Feuille suivante', disabled: vue < nb - 1 ? null : '', onclick: () => montre(vue + 1) }, '▶')] : []));
} addEventListener('resize', () => montre());
const dessine = () => {
  const L = D.personnages.filter(p => ch.has(p.id)), pl = $('#pl'); pl.replaceChildren(); $('#imp').disabled = !L.length;
  for (let i = 0; i < L.length; i += 9) { const r = el('section', { class: 'feuille' }), v = el('section', { class: 'feuille verso' });
    for (const p of L.slice(i, i + 9)) { const k = cadre(niveau(etat(p.id).xp));
      const a = el('article', { class: 'carte' }, image(p), el('div', { class: 'bas' }, el('h3', {}, p.nom), prenom(p)));
      const b = el('article', { class: 'carte dos' }, el('h3', {}, p.nom), qr(lienCode(codes[p.id]), `QR code de ${p.nom}`), el('div', { class: 'id' }, codes[p.id]), prenom(p)); for (const x of [a, b]) { teinte(x, p); encadre(x, k); } r.append(a); v.append(b); }
    pl.append(r, v); }
  montre();
  for (const b of $('#l').children) b.setAttribute('aria-pressed', ch.has(b.dataset.c));
};
// le fichier des codes est lu dans la page et n'est envoyé nulle part
$('#fic').onchange = async e => {
  const m = $('#msg'), mots = [...new Set((await e.target.files[0].text()).match(/\b[A-Z0-9]{6}\b/g) || [])]; e.target.value = ''; m.textContent = 'Vérification des codes…'; codes = {};
  for (const c of mots) { const r = await identifie(c); if (r) codes[r.p.id] = c; }
  const n = Object.keys(codes).length; m.textContent = n ? `${n} code${n > 1 ? 's' : ''} reconnu${n > 1 ? 's' : ''}.` : "Aucun code de ce fichier ne correspond à un personnage."; $('#suite').classList.toggle('cache', !n); ch = new Set(Object.keys(codes)); $('#l').replaceChildren();
  for (const p of D.personnages.filter(p => codes[p.id])) { const b = el('button', { type: 'button', 'data-c': p.id, onclick() { ch.has(p.id) ? ch.delete(p.id) : ch.add(p.id); dessine(); } }, p.nom); teinte(b, p); $('#l').append(b); } dessine();
};
$('#tous').onclick = () => { ch = new Set(Object.keys(codes)); dessine(); }; $('#aucun').onclick = () => { ch.clear(); dessine(); }; $('#imp').onclick = () => print();
$('#nv').oninput = async e => { e.target.value = nettoie(e.target.value); const c = e.target.value; $('#emp').textContent = c.length === 6 ? `"empreinte": "${(await empreinte(c)).public}"` : ''; };
