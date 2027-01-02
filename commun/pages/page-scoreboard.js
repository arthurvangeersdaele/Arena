import { mot, init, D, $, el, entete, etat, niveau, cadre, titre, aSucces, teinte, surChangement, telephone, prenom } from '../site/commun.js?v=597';
import { icone } from '../site/icones.js?v=597';
import { surveille } from '../site/attente.js?v=597';
import { ciel } from '../site/ciel.js?v=597';
import { anime, planche, PX, PY } from '../combat/sprites.js?v=597';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('scoreboard'); ciel();
const R = $('#p'); R.classList.add('scoreboard'); const zone = el('div', { class: 'classement' }); let an = [], page = 0; const PAR = 18;
const tete = p => { const c = el('canvas', { class: 'tete-p', width: 24, height: 24, 'aria-hidden': 'true' }); c.getContext('2d').drawImage(planche(p).repos.images[0], -(planche(p).ox - 10), -Math.round(planche(p).oy - 58 * planche(p).k)); return c; };
function dessine() {
  an.forEach(a => a.stop()); an = []; const L = D.personnages.map(p => ({ p, e: etat(p.id) })).filter(x => x.e.combats || x.e.tournois).sort((a, b) => !!a.p.legende - !!b.p.legende || b.e.xp - a.e.xp || b.e.victoires - a.e.victoires);
  if (!L.length) { zone.replaceChildren(el('section', { class: 'panneau' }, el('h2', {}, 'Aucun combat pour le moment'), el('p', { style: 'margin:.6rem 0 1rem' }, "Le classement se remplit sur l'ordinateur de l'arène officielle, après le premier duel."), el('a', { class: 'bouton', href: 'arene.html' }, 'Lancer un 1v1'))); return; }
  const podium = el('div', { class: 'podium' }, [1, 0, 2].filter(i => L[i] && !L[i].p.legende).map(i => { const { p, e } = L[i], c = el('canvas'), d = el('div', { class: `marche m${i + 1}` }, c, el('div', {}, el('b', {}, String(i + 1)), el('h2', {}, p.nom), prenom(p), el('span', {}, `Niveau ${niveau(e.xp)}`))); teinte(d, p); an.push(anime(c, p, i ? 'repos' : 'victoire')); return d; }));
  const nb = Math.ceil(L.length / PAR); page = Math.min(page, nb - 1); const va = d => () => { page = (page + d + nb) % nb; dessine(); };
  zone.replaceChildren(podium, el('section', { class: 'panneau' }, nb > 1 ? el('div', { class: 'feuillets' }, el('button', { type: 'button', 'aria-label': 'Page précédente', onclick: va(-1) }, el('span', { class: 'jalon g' })), el('span', { role: 'status' }, `Page ${page + 1} sur ${nb}`), el('button', { type: 'button', 'aria-label': 'Page suivante', onclick: va(1) }, el('span', { class: 'jalon d' }))) : '', el('div', { class: 'defile' }, el('table', { class: 'scores' }, el('thead', {}, el('tr', {}, ['Rang', 'Personnage', 'Titre', 'Niveau', 'Expérience', 'Victoires', 'Série', 'Tournois', mot('recompenses_titre')].map(t => el('th', { scope: 'col' }, t)))),
    el('tbody', {}, L.slice(page * PAR, (page + 1) * PAR).map(({ p, e }, i) => el('tr', { class: p.legende ? 'legende' : null }, [p.legende ? icone('etoile') : String(page * PAR + i + 1), el('span', { class: 'qui' }, tete(p), el('span', {}, p.nom, prenom(p))), titre(p, e), el('span', { class: `pastille ${cadre(niveau(e.xp))}` }, String(niveau(e.xp))), String(e.xp), `${e.victoires} sur ${e.combats}`, String(e.record), String(e.tournois), `${D.succes.filter(s => aSucces(e, s.id)).length} sur ${D.succes.length}`].map(c => el('td', {}, c)))))))));
}
R.append(zone);
dessine(); surChangement(dessine); addEventListener('donnees', dessine); surveille();
