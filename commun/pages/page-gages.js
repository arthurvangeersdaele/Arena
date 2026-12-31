// Les gages : les écrire ici, un par ligne, puis copier le tout dans gages.txt sur GitHub. Ils servent à la Corne d'abondance, et serviront à d'autres jeux.
import { init, D, $, el, entete, telephone } from '../site/commun.js?v=591';
import { ciel } from '../site/ciel.js?v=591';
import * as G from '../site/gages.js?v=591';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('gages'); ciel();
const zone = el('textarea', { class: 'ga-zone', 'aria-label': 'Gages, un par ligne', placeholder: 'Chante le refrain de ton choix, devant tout le monde.', oninput() { G.garde(zone.value); maj(); } }), etat = el('p', { class: 'ga-etat', role: 'status' });
const copie = el('button', { type: 'button', class: 'bouton', async onclick() { const t = G.fichier(G.propre(zone.value)); try { await navigator.clipboard.writeText(t); } catch { const z = el('textarea', {}, t); document.body.append(z); z.select(); document.execCommand('copy'); z.remove(); } copiee = true; maj(); etat.textContent = 'Copié. Sur GitHub, remplace tout le contenu de gages.txt, puis « Commit changes ». Les gages arrivent partout en une à deux minutes.'; } }, '1. Copier les gages');
const git = el('a', { class: 'bouton discret', target: '_blank', rel: 'noopener', href: `https://github.com/${D.config.jeu.depot}/edit/main/${location.pathname.split('/').at(-2)}/gages.txt` }, '2. Coller sur GitHub');
const annule = el('button', { type: 'button', class: 'bouton discret', onclick() { zone.value = D.gages.join('\n'); G.garde(zone.value); maj(); } }, 'Reprendre ceux en ligne');
let copiee = false;
function maj() {
  const l = G.propre(zone.value), n = l.filter(x => !D.gages.includes(x)).length, r = D.gages.filter(x => !l.includes(x)).length, attend = G.enAttente();
  if (!copiee) etat.textContent = `${l.length} gage${l.length > 1 ? 's' : ''}. ` + (attend ? [n && `${n} nouveau${n > 1 ? 'x' : ''}`, r && `${r} retiré${r > 1 ? 's' : ''}`].filter(Boolean).join(', ') + (n || r ? ' : ' : 'Ordre changé : ') + 'à copier sur GitHub.' : 'Tous sont en ligne.');
  copie.disabled = !attend; git.classList.toggle('discret', !(attend && copiee)); copie.classList.toggle('discret', !!(attend && copiee)); annule.classList.toggle('cache', !attend);
}
zone.value = G.brouillon();
$('#p').append(el('section', { class: 'panneau ga-panneau' }, el('p', { class: 'ga-aide' }, "Une action courte et drôle à faire devant tout le monde, un gage par ligne (160 caractères au plus). La Corne d'abondance en tire un au hasard ; une personne avec la clé de l'arène le valide sur le téléphone. D'autres jeux pourront s'en servir."), zone, etat, el('div', { class: 'rangee' }, copie, git, annule)));
maj(); addEventListener('donnees', () => { if (!G.enAttente()) copiee = false; maj(); });
