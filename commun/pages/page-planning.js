// Le programme de la soirée, seul, en plein écran : pour les ordinateurs qui ne servent pas à l'arène.
import { init, D, $, el, telephone } from '../site/commun.js?v=576';
import { demande, installe, verrouille } from '../site/verrou.js?v=576';
import { icone } from '../site/icones.js?v=576';
import { ciel } from '../site/ciel.js?v=576';
import { suis, etatPlanning, dans, heure, plage, maintenant, phrase } from '../site/planning.js?v=576';
await init({ leger: true }); if (telephone) { location.replace('./'); await new Promise(() => { }); } ciel(); document.body.classList.add('plein');
const R = $('#p'), h = el('time', {}), grand = el('section', { class: 'panneau pg-grand' }), liste = el('ol', { class: 'pg-liste' }), avis = el('div', { class: 'pg-avis cache', role: 'status' }), pied = el('p', { class: 'pg-pied' });
R.append(el('header', {}, el('h1', {}, 'Au programme'), h), grand, el('section', { class: 'panneau pg-tout' }, liste), pied, avis);
let plan = [], page = 0, chg = Date.now(), perdu = false, par = 7, t0;
function maj() {
  const n = maintenant(), { suivant, enCours, indice } = etatPlanning(plan, n); h.textContent = heure(n | 0);
  const debut = enCours?.t, av = suivant && enCours ? Math.max(0, Math.min(1, (n - debut) / (suivant.t - debut))) : 0;
  grand.replaceChildren(...(plan.length ? [enCours ? el('div', { class: 'pg-la' }, el('small', {}, suivant ? 'En ce moment' : 'Pour finir'), el('b', {}, enCours.nom)) : '', suivant ? el('div', { class: 'pg-suite' }, el('small', {}, `À suivre, ${dans(suivant, n)}`), el('b', {}, suivant.nom), el('span', {}, heure(suivant.t))) : '', enCours && suivant ? el('div', { class: 'pg-jauge' }, el('i', { style: `width:${av * 100}%` })) : ''] : [el('div', { class: 'pg-la' }, el('b', {}, perdu ? 'Planning injoignable pour le moment' : 'Le planning arrive'))]));
  // aucune barre de défilement : la liste se feuillette seule
  const box = liste.parentNode, cs = getComputedStyle(box), haut = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const rendu = () => liste.replaceChildren(...plan.slice(page * par, page * par + par).map((e, k) => { const i = k + page * par; return el('li', { class: e === enCours ? 'encours' : i === indice ? 'suivant' : i < indice ? 'passe' : '' }, el('b', {}, plage(e)), el('span', {}, e.nom)); }));
  // autant de lignes que la place le permet : on part de l'estimation, puis on réduit tant que la liste déborde
  const rang = liste.firstElementChild?.offsetHeight || parseFloat(getComputedStyle(liste).fontSize) * 1.75; let nb; par = Math.max(1, Math.min(plan.length, Math.floor(haut / rang)));
  for (;;) { nb = Math.max(1, Math.ceil(plan.length / par)); if (nb > 1 && Date.now() - chg > 10000) { page++; chg = Date.now(); } page %= nb; rendu(); if (par <= 1 || liste.offsetHeight <= haut) break; par--; }
  pied.textContent = perdu ? 'Hors ligne : ce programme peut être ancien.' : nb > 1 ? `Page ${page + 1} sur ${nb}` : '';
}
const dit = (t, l) => { avis.replaceChildren(el('b', {}, t), ...l.slice(0, 3).map(x => el('span', {}, x))); avis.classList.remove('cache'); clearTimeout(t0); t0 = setTimeout(() => avis.classList.add('cache'), 25000); };
suis({ maj(l, lu, p) { plan = l; perdu = !!p; maj(); }, change: c => performance.now() > 8000 && dit('Le programme change', c.map(phrase)), bientot: e => dit('Dans cinq minutes', [e.nom]) });
maj(); setInterval(maj, 1000); addEventListener('resize', maj);
// commandes discrètes, visibles seulement quand la souris bouge
let cache; const petit = (n, t, f) => { const b = el('button', { type: 'button', class: 'ico', 'aria-label': t, 'data-t': t, onclick: () => { b.blur(); f(); } }, icone(n)); return b; }, cad = petit('cadenas', "Verrouiller l'écran", demande), outils = el('div', { class: 'pg-outils reg' }, cad, petit('quitter', 'Quitter', () => location.assign('./'))); document.body.append(outils); const majCad = () => { const t = verrouille() ? 'Déverrouiller' : "Verrouiller l'écran"; cad.setAttribute('aria-label', t); cad.dataset.t = t; }; majCad(); addEventListener('verrou', majCad); // le code est choisi après l'ouverture de la page
installe(); const montre = () => { document.body.classList.add('souris'); clearTimeout(cache); cache = setTimeout(() => document.body.classList.remove('souris'), 2500); }; for (const t of ['pointermove', 'keydown']) addEventListener(t, montre); montre();
const veille = () => document.hidden || navigator.wakeLock?.request('screen').catch(() => { }); veille(); document.addEventListener('visibilitychange', veille);
