import { init, D, $, el, entete, teinte, tournoi, creeTournoi } from './commun.js';
import { ciel } from './ciel.js';
import { portrait, anime, planche, PX, PY } from './sprites.js';
import { joue, joueDes } from './son.js';
await init(); await entete('tournoi'); ciel();
const R = $('#p'); let taille = 4, choisis = [];
const vide = () => { while (R.children.length > 1) R.lastChild.remove(); };
const tete = p => { const c = el('canvas', { class: 'tete-p', width: 24, height: 24, 'aria-hidden': 'true' }); c.getContext('2d').drawImage(planche(p).repos.images[0], -(PX - 10), -(PY - 58)); return c; };
const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function selection() {
  vide(); choisis = [];
  const liste = el('div', { class: 'liste' }), cpt = el('p', { role: 'status' }), go = el('button', { class: 'bouton', disabled: '', onclick() { const t = creeTournoi(choisis); joue('tirage'); arbre(t, true); } }, 'Tirer au sort');
  const maj = () => { cpt.textContent = `${choisis.length} sur ${taille} choisis`; go.disabled = choisis.length !== taille; for (const b of liste.children) { const o = choisis.includes(b.dataset.c); b.setAttribute('aria-pressed', o); b.disabled = !o && choisis.length >= taille; } };
  for (const p of D.personnages) { const b = el('button', { type: 'button', 'data-c': p.code, onclick() { const o = choisis.includes(p.code); choisis = o ? choisis.filter(c => c !== p.code) : [...choisis, p.code]; joue(o ? 'retrait' : 'choix'); maj(); } }, portrait(p), p.nom, p.nom_reel ? el('small', { class: 'note' }, el('br'), p.nom_reel) : null); b.dataset.t = sansAccent([p.nom, p.nom_reel, p.titre, p.type, p.domaine].join(' ')); teinte(b, p); liste.append(b); }
  const rien = el('p', { class: 'note cache' }, 'Aucun personnage ne correspond à cette recherche.');
  const rech = el('input', { type: 'search', id: 'rech', placeholder: 'Nom, titre ou domaine', oninput() { const q = sansAccent(rech.value.trim()); let n = 0; for (const b of liste.children) { const o = b.dataset.t.includes(q); b.classList.toggle('cache', !o); n += o; } rien.classList.toggle('cache', n > 0); } });
  R.append(el('section', { class: 'panneau' }, el('div', { class: 'rangee', style: 'justify-content:space-between' },
    el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Nombre de joueurs' }, [4, 8, 16].map(n => el('label', {}, el('input', { type: 'radio', name: 'n', value: n, checked: n === taille ? '' : null, onchange() { taille = n; choisis = choisis.slice(0, n); joue('tic'); maj(); } }), el('span', {}, `${n} joueurs`)))),
    el('label', { class: 'rangee' }, 'Rechercher', rech)), liste, rien, el('div', { class: 'rangee', style: 'margin-top:1rem' }, go, el('button', { class: 'bouton discret', type: 'button', onclick() { const r = D.personnages.map(p => p.code).filter(c => !choisis.includes(c)).sort(() => Math.random() - .5); choisis = [...choisis, ...r].slice(0, taille); joue('choix'); maj(); } }, 'Compléter au hasard'), cpt))); maj();
}
function arbre(t, neuf) {
  vide(); const NOMS = ['Finale', 'Demi-finales', 'Quarts de finale', 'Huitièmes de finale'];
  if (t.champion) { const p = D.parCode[t.champion], c = el('canvas'), s = el('section', { class: 'panneau champion' }, c, el('h2', {}, `${p.nom} gagne le tournoi`), el('p', {}, 'Le laurier de champion est sur sa fiche.')); teinte(s, p); R.append(s); anime(c, p, 'victoire'); }
  const a = el('div', { class: 'arbre', tabindex: 0, 'aria-label': 'Arbre du tournoi' }); let d = 0;
  t.tours.forEach((ms, r) => a.append(el('section', { class: 'tour' }, el('h3', {}, NOMS[t.tours.length - 1 - r]), el('ol', {}, ms.map((m, i) => {
    const li = el('div', { class: 'match' + (m[0] && m[1] && !m[2] ? ' pret' : '') }, [0, 1].map(k => m[k] ? el('span', { class: m[2] ? (m[2] === m[k] ? 'gagne' : 'perdu') : '' }, tete(D.parCode[m[k]]), D.parCode[m[k]].nom) : el('span', { class: 'note' }, 'À déterminer')), m[0] && m[1] && !m[2] ? el('a', { class: 'bouton', href: `arene.html?j1=${m[0]}&j2=${m[1]}&tournoi=${r}-${i}` }, 'Lancer ce combat') : null);
    if (neuf && r === 0) { li.classList.add('attend'); setTimeout(() => { li.classList.remove('attend'); li.classList.add('arrive'); joue('affiche', i); }, 900 + i * 260); } return el('li', {}, li); })))));
  R.append(el('section', { class: 'panneau' }, a, el('div', { class: 'rangee' }, el('button', { class: 'bouton discret', onclick() { if (t.champion || confirm('Abandonner ce tournoi ? Les lauriers déjà gagnés restent sur les fiches.')) { tournoi.ecrit(null); selection(); } } }, t.champion ? 'Nouveau tournoi' : 'Abandonner ce tournoi'))));
}
const t = tournoi.lit();
if (t) { arbre(t); const r = new URLSearchParams(location.search).has('retour'); if (r) joueDes(t.champion ? 'champion' : 'tour'); } else selection();
