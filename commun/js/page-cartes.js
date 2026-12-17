import { init, D, $, el, entete, etat, niveau, cadre, stats, STATS, teinte, qr, lienCode, identifie, empreinte, nettoie, telephone } from './commun.js?v=4';
import { encadre } from './tableau.js?v=4';
import { ciel } from './ciel.js?v=4';
import { portrait } from './sprites.js?v=4';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('cartes'); ciel();
let ch = new Set(), codes = {};
const dessine = () => {
  const L = D.personnages.filter(p => ch.has(p.id)), pl = $('#pl'); pl.replaceChildren(); $('#imp').disabled = !L.length;
  for (let i = 0; i < L.length; i += 9) { const r = el('section', { class: 'feuille' }), v = el('section', { class: 'feuille verso' });
    for (const p of L.slice(i, i + 9)) { const e = etat(p.id), n = niveau(e.xp), st = stats(p, n), k = cadre(n);
      const a = el('article', { class: 'carte' }, portrait(p), el('div', { class: 'bas' }, el('h3', {}, p.nom), el('div', {}, p.titre), el('table', {}, el('tr', {}, Object.values(STATS).map(s => el('td', {}, s))), el('tr', {}, Object.keys(STATS).map(s => el('td', { style: 'font-size:5mm' }, String(st[s]))))), el('div', {}, p.special.nom)));
      const b = el('article', { class: 'carte dos' }, el('h3', {}, D.config.jeu.nom), qr(lienCode(codes[p.id]), `QR code de ${p.nom}`), el('div', { class: 'id' }, codes[p.id]), p.nom_reel ? el('div', {}, p.nom_reel) : null); for (const x of [a, b]) { teinte(x, p); encadre(x, k); } r.append(a); v.append(b); }
    pl.append(r, v); }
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
