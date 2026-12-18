import { init, D, $, el, entete, teinte, tournoi, creeTournoi, champCode, telephone, prenom } from './commun.js?v=55';
import { ciel } from './ciel.js?v=55';
import { portrait, anime, planche, PX, PY } from './sprites.js?v=55';
import { joue, joueDes, demarre } from './son.js?v=55';
import { surveille } from './attente.js?v=55';
import { finale } from './finale.js?v=55';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('tournoi'); ciel();
const R = $('#p'); R.classList.add('tournoi'); let taille = 4, fete = false;
const vide = () => { while (R.children.length > 1) R.lastChild.remove(); };
const tete = p => { const c = el('canvas', { class: 'tete-p', width: 24, height: 24, 'aria-hidden': 'true' }); c.getContext('2d').drawImage(planche(p).repos.images[0], -(PX - 10), -(PY - 58)); return c; };

function selection() {
  vide(); R.classList.remove('fini'); let inscrits = []; const grille = el('ol', { class: 'places' }), err = el('p', { class: 'erreur', role: 'alert' }), cpt = el('p', { role: 'status' });
  const go = el('button', { class: 'bouton', onclick() { const t = creeTournoi(inscrits); joue('tirage'); arbre(t, true); } }, 'Tirer au sort');
  const inp = el('input', { class: 'code', id: 'code', maxlength: 6, placeholder: '••••••', spellcheck: 'false', autocomplete: 'off' });
  const maj = () => {
    const plein = inscrits.length >= taille; cpt.textContent = plein ? 'Tout le monde est là.' : `${inscrits.length} place${inscrits.length > 1 ? 's' : ''} prise${inscrits.length > 1 ? 's' : ''} sur ${taille}`; go.disabled = !plein; inp.disabled = plein;
    grille.className = `places p${taille}`; grille.replaceChildren(...Array.from({ length: taille }, (_, i) => { const j = inscrits[i]; if (!j) return el('li', { class: 'libre' }, 'Place libre'); const p = D.parId[j.id], li = el('li', {}, portrait(p), el('span', {}, p.nom, prenom(p)), el('button', { type: 'button', 'aria-label': `Retirer ${p.nom}`, onclick() { inscrits = inscrits.filter(x => x !== j); joue('retrait'); maj(); inp.focus(); } }, 'Retirer')); teinte(li, p); return li; }));
  };
  champCode(inp, r => {
    err.textContent = !r ? 'Aucun personnage ne répond à ce code.' : inscrits.some(x => x.id === r.p.id) ? `${r.p.nom} a déjà sa place.` : ''; if (err.textContent) { inp.select(); return; }
    inscrits.push({ id: r.p.id, cle: r.cle }); joue('perso', r.p.son); inp.value = ''; maj(); (inscrits.length < taille ? inp : go).focus();
  });
  R.append(el('section', { class: 'panneau' }, el('div', { class: 'rangee inscription' },
    el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Nombre de places' }, [4, 8, 16].map(n => el('label', {}, el('input', { type: 'radio', name: 'n', value: n, checked: n === taille ? '' : null, onchange() { taille = n; inscrits = inscrits.slice(0, n); joue('tic'); maj(); } }), el('span', {}, `${n} places`)))),
    el('label', { for: 'code' }, 'Entrez vos codes à tour de rôle'), inp, err), grille, el('div', { class: 'rangee', style: 'margin-top:1rem' }, go, cpt))); maj(); inp.focus();
}
function arbre(t, neuf) {
  vide(); R.classList.toggle('fini', !!t.champion); const NOMS = ['Finale', 'Demi-finales', 'Quarts de finale', 'Huitièmes de finale'];
  if (t.champion) { const p = D.parId[t.champion], c = el('canvas'), s = el('section', { class: 'panneau champion' }, c, el('h2', {}, `${p.nom} gagne le tournoi`, prenom(p)), el('p', {}, 'Le laurier du tournoi est sur sa fiche.'), el('button', { class: 'bouton', async onclick() { demarre(); fete = true; await finale(t, matchMedia('(prefers-reduced-motion: reduce)').matches).finally(() => fete = false); } }, 'Revoir le grand final')); teinte(s, p); R.append(s); anime(c, p, 'victoire'); }
  const a = el('div', { class: 'arbre', tabindex: 0, 'aria-label': 'Arbre du tournoi' }); let d = 0;
  t.tours.forEach((ms, r) => a.append(el('section', { class: 'tour' }, el('h3', {}, NOMS[t.tours.length - 1 - r]), el('ol', {}, ms.map((m, i) => {
    const li = el('div', { class: 'match' + (m[0] && m[1] && !m[2] ? ' pret' : '') }, [0, 1].map(k => m[k] ? el('span', { class: m[2] ? (m[2] === m[k] ? 'gagne' : 'perdu') : '' }, tete(D.parId[m[k]]), el('span', { class: 'noms' }, D.parId[m[k]].nom, prenom(D.parId[m[k]]))) : el('span', { class: 'note' }, 'À déterminer')), m[0] && m[1] && !m[2] ? el('a', { class: 'bouton', href: `arene.html?tournoi=${r}-${i}` }, 'Lancer ce combat') : null);
    if (neuf && r === 0) { li.classList.add('attend'); setTimeout(() => { li.classList.remove('attend'); li.classList.add('arrive'); joue('affiche', i); }, 900 + i * 260); } return el('li', {}, li); })))));
  R.append(el('section', { class: 'panneau arbre-cadre' + (t.tours.length > 3 ? ' seize' : '') }, a, el('div', { class: 'rangee' }, el('button', { class: 'bouton discret', onclick() { if (t.champion || confirm('Abandonner ce tournoi ? Les lauriers déjà gagnés restent sur les fiches.')) { tournoi.ecrit(null); selection(); } } }, t.champion ? 'Nouveau tournoi' : 'Abandonner ce tournoi'))));
}
surveille({ occupe: () => fete }); const t = tournoi.lit();
if (t) { arbre(t); const r = new URLSearchParams(location.search).has('retour'); if (r) joueDes(t.champion ? 'champion' : 'tour'); } else selection();
