// Les messages de l'écran d'attente : lesquels passent, combien de temps chacun, et des messages écrits pour la soirée.
// Réglés dans Ressources, gardés sur cet ordinateur (localStorage), relus par l'écran d'attente à chaque tour.
import { D, el, croixFermer } from './commun.js?v=477';
export const FIXES = [
  ['prochain', 'Prochain combat du tournoi', 'Quand un tournoi est en cours'],
  ['classement', 'Classement', "Les cinq meilleurs, sur l'arène officielle"],
  ['champion', 'Victoire au tournoi', 'Le dernier vainqueur'],
  ['rivalite', 'Rivalités', 'Deux ennemis jurés, au hasard'],
  ['fiche', 'Ta fiche sur ton téléphone', 'Le QR code du site'],
  ['paiement', 'QR codes de paiement', "S'il en existe"]
];
export const DUREE = 11;
const CLE = () => `${D.config.jeu.id}.attente`;
export function reglages() { let r; try { r = JSON.parse(localStorage.getItem(CLE())); } catch { } r ||= {}; r.fixes ||= {}; r.perso ||= []; for (const [id] of FIXES) r.fixes[id] = { actif: true, duree: DUREE, ...r.fixes[id] }; return r; }
export function range(r) { try { localStorage.setItem(CLE(), JSON.stringify(r)); } catch { } dispatchEvent(new Event('attente')); }
const borne = v => Math.max(3, Math.min(300, Math.round(+v) || DUREE));

export function ouvreMessages() {
  const r = reglages(), ferme = () => { d.close(); d.remove(); }, corps = el('div', { class: 'ma-corps' });
  const duree = (o) => el('label', { class: 'ma-duree' }, el('input', { type: 'number', min: 3, max: 300, step: 1, value: o.duree, 'aria-label': 'Durée en secondes', onchange(e) { o.duree = borne(e.target.value); e.target.value = o.duree; range(r); } }), el('span', {}, 's'));
  const coche = (o) => el('input', { type: 'checkbox', checked: o.actif ? '' : null, 'aria-label': 'Afficher ce message', onchange(e) { o.actif = e.target.checked; range(r); } });
  function montre() {
    corps.replaceChildren(el('ul', { class: 'ma-liste' },
      FIXES.map(([id, t, s]) => el('li', {}, coche(r.fixes[id]), el('span', { class: 'ma-texte' }, el('b', {}, t), el('small', {}, s)), duree(r.fixes[id]))),
      r.perso.map((m, i) => el('li', { class: 'ma-perso' }, coche(m), el('span', { class: 'ma-texte' },
        el('input', { type: 'text', value: m.titre, maxlength: 60, placeholder: 'Titre', 'aria-label': 'Titre du message', onchange(e) { m.titre = e.target.value.trim(); range(r); } }),
        el('textarea', { rows: 2, maxlength: 280, placeholder: 'Texte affiché', 'aria-label': 'Texte du message', onchange(e) { m.texte = e.target.value.trim(); range(r); } }, m.texte || '')),
        duree(m), el('button', { type: 'button', class: 'bouton discret', onclick() { if (confirm(`Supprimer le message « ${m.titre || 'sans titre'} » ?`)) { r.perso.splice(i, 1); range(r); montre(); } } }, 'Supprimer'))))
    );
  }
  const d = el('dialog', { class: 'panneau re-affiches ma-fenetre', oncancel: e => { e.preventDefault(); ferme(); } }, el('h2', {}, "Messages de l'écran d'attente"),
    el('p', { class: 're-note' }, 'Coche ceux qui passent, choisis la durée de chacun, ajoute les tiens. Réglé pour cet ordinateur.'), corps,
    el('div', { class: 'rangee' }, el('button', { type: 'button', class: 'bouton', onclick() { r.perso.push({ titre: '', texte: '', actif: true, duree: DUREE }); range(r); montre(); corps.querySelector('.ma-perso:last-child input[type=text]')?.focus(); } }, 'Ajouter un message'), croixFermer(ferme)));
  montre(); document.body.append(d); d.showModal();
}
