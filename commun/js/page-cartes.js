import { init, D, $, el, entete, etat, niveau, cadre, stats, STATS, titre, encadre, teinte, qr, lienFiche } from './commun.js';
import { ciel } from './ciel.js';
import { portrait } from './sprites.js';
await init(); await entete('cartes'); ciel();
let ch = new Set(D.personnages.map(p => p.code));
const dessine = () => {
  const L = D.personnages.filter(p => ch.has(p.code)), pl = $('#pl'); pl.replaceChildren(); $('#imp').disabled = !L.length;
  for (let i = 0; i < L.length; i += 9) { const r = el('section', { class: 'feuille' }), v = el('section', { class: 'feuille verso' });
    for (const p of L.slice(i, i + 9)) { const e = etat(p.code), n = niveau(e.xp), st = stats(p, n), k = cadre(n);
      const a = el('article', { class: 'carte' }, portrait(p), el('div', { class: 'bas' }, el('h3', {}, p.nom), el('div', {}, p.titre), el('table', {}, el('tr', {}, Object.values(STATS).map(s => el('td', {}, s))), el('tr', {}, Object.keys(STATS).map(s => el('td', { style: 'font-size:5mm' }, String(st[s]))))), el('div', {}, p.special.nom)));
      const b = el('article', { class: 'carte dos' }, el('h3', {}, D.config.jeu.nom), qr(lienFiche(p.code, false)), el('div', { class: 'id' }, p.code), p.nom_reel ? el('div', {}, p.nom_reel) : null); for (const x of [a, b]) { teinte(x, p); encadre(x, k); } r.append(a); v.append(b); }
    pl.append(r, v); }
  for (const b of $('#l').children) b.setAttribute('aria-pressed', ch.has(b.dataset.c));
};
for (const p of D.personnages) { const b = el('button', { type: 'button', 'data-c': p.code, onclick() { ch.has(p.code) ? ch.delete(p.code) : ch.add(p.code); dessine(); } }, p.nom); teinte(b, p); $('#l').append(b); }
$('#tous').onclick = () => { ch = new Set(D.personnages.map(p => p.code)); dessine(); }; $('#aucun').onclick = () => { ch.clear(); dessine(); }; $('#imp').onclick = () => print(); dessine();
