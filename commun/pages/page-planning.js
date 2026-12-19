// Le programme de la soirée, seul, en plein écran : pour les ordinateurs qui ne servent pas à l'arène.
import { init, D, $, el, telephone } from '../site/commun.js?v=124';
import { demande, installe, verrouille } from '../site/verrou.js?v=124';
import { icone } from '../site/icones.js?v=124';
import { ciel } from '../site/ciel.js?v=124';
import { suis, etatPlanning, dans, heure, maintenant, phrase } from '../site/planning.js?v=124';
await init({ leger: true }); if (telephone) { location.replace('./'); await new Promise(() => { }); } ciel(); document.body.classList.add('plein');
const R = $('#p'), h = el('time', {}), grand = el('section', { class: 'panneau pg-grand' }), liste = el('ol', { class: 'pg-liste' }), avis = el('div', { class: 'pg-avis cache', role: 'status' }), pied = el('p', { class: 'pg-pied' });
R.append(el('header', {}, el('h1', {}, 'Au programme'), h), grand, el('section', { class: 'panneau pg-tout' }, liste), pied, avis);
let plan = [], page = 0, chg = Date.now(), perdu = false, par = 7, t0;
function maj() {
  const n = maintenant(), { suivant, enCours, indice } = etatPlanning(plan, n); h.textContent = heure(n | 0);
  const debut = enCours?.t, av = suivant && enCours ? Math.max(0, Math.min(1, (n - debut) / (suivant.t - debut))) : 0;
  grand.replaceChildren(...(plan.length ? [enCours ? el('div', { class: 'pg-la' }, el('small', {}, suivant ? 'En ce moment' : 'Pour finir'), el('b', {}, enCours.nom)) : '', suivant ? el('div', { class: 'pg-suite' }, el('small', {}, `À suivre, ${dans(suivant, n)}`), el('b', {}, suivant.nom), el('span', {}, heure(suivant.t))) : '', enCours && suivant ? el('div', { class: 'pg-jauge' }, el('i', { style: `width:${av * 100}%` })) : ''] : [el('div', { class: 'pg-la' }, el('b', {}, perdu ? 'Planning injoignable pour le moment' : 'Le planning arrive'))]));
  // aucune barre de défilement : la liste se feuillette seule
  par = Math.max(3, Math.floor(liste.parentNode.clientHeight / (parseFloat(getComputedStyle(liste).fontSize) * 1.75))); const nb = Math.max(1, Math.ceil(plan.length / par)); if (nb > 1 && Date.now() - chg > 10000) { page++; chg = Date.now(); } page %= nb;
  liste.replaceChildren(...plan.slice(page * par, page * par + par).map((e, k) => { const i = k + page * par; return el('li', { class: i < indice - 1 ? 'passe' : i === indice - 1 ? 'encours' : i === indice ? 'suivant' : '' }, el('b', {}, heure(e.t)), el('span', {}, e.nom)); }));
  pied.textContent = perdu ? 'Hors ligne : ce programme peut être ancien.' : nb > 1 ? `Page ${page + 1} sur ${nb}` : '';
}
const dit = (t, l) => { avis.replaceChildren(el('b', {}, t), ...l.slice(0, 3).map(x => el('span', {}, x))); avis.classList.remove('cache'); clearTimeout(t0); t0 = setTimeout(() => avis.classList.add('cache'), 25000); };
suis({ maj(l, lu, p) { plan = l; perdu = !!p; maj(); }, change: c => performance.now() > 8000 && dit('Le programme change', c.map(phrase)), bientot: e => dit('Dans cinq minutes', [e.nom]) });
maj(); setInterval(maj, 1000); addEventListener('resize', maj);
// commandes discrètes, visibles seulement quand la souris bouge
let cache; const petit = (n, t, f) => { const b = el('button', { type: 'button', class: 'ico', 'aria-label': t, 'data-t': t, onclick: f }, icone(n)); return b; }, cad = petit('cadenas', "Verrouiller l'écran", demande), outils = el('div', { class: 'pg-outils reg' }, petit('plein', 'Plein écran', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => { })), cad, petit('quitter', 'Quitter', () => location.assign('./'))); document.body.append(outils); if (verrouille()) { cad.setAttribute('aria-label', 'Déverrouiller'); cad.dataset.t = 'Déverrouiller'; }
installe(); const montre = () => { document.body.classList.add('souris'); clearTimeout(cache); cache = setTimeout(() => document.body.classList.remove('souris'), 2500); }; for (const t of ['pointermove', 'keydown']) addEventListener(t, montre); montre();
const veille = () => document.hidden || navigator.wakeLock?.request('screen').catch(() => { }); veille(); document.addEventListener('visibilitychange', veille);
