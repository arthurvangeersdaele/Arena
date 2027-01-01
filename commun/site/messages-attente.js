// Les messages de l'écran d'attente : lesquels passent, combien de temps chacun, et des messages écrits pour la soirée.
// Réglés dans Ressources, gardés sur cet ordinateur (localStorage), relus par l'écran d'attente à chaque tour.
import { D, el, croixFermer } from './commun.js?v=594';
export const FIXES = [
  ['prochain', 'Prochain combat du tournoi', 'Quand un tournoi est en cours'],
  ['classement', 'Classement', "Les cinq meilleurs, sur l'arène officielle"],
  ['champion', 'Victoire au tournoi', 'Le dernier vainqueur'],
  ['rivalite', 'Rivalités', 'Deux ennemis jurés, au hasard, avec leurs répliques'],
  ['fiche', 'Ta fiche sur ton téléphone', 'Le QR code du site'],
  ['paiement', 'QR codes de paiement', 'Leur titre et leur texte se changent dans QR codes de paiement']
];
export const DUREE = 11;
// les textes des panneaux fixes que l'on peut réécrire (vide : le texte d'origine revient)
export const TEXTES = {
  prochain: { texte: ['Sous les visages', 'Prochain combat du tournoi'] },
  classement: { titre: ['Titre', 'Classement'] },
  champion: { titre: ['Titre', 'Victoire au tournoi'] },
  fiche: { titre: ['Titre', 'Ta fiche sur ton téléphone'], texte: ['Texte', 'Scanne ce QR code, ou directement celui de ta carte.'] }
};
export const mot = (id, champ) => reglages().fixes[id]?.[champ] || TEXTES[id][champ][1];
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
      FIXES.map(([id, t, s]) => { const o = r.fixes[id], champs = Object.entries(TEXTES[id] || {}); return el('li', { class: champs.length ? 'ma-modif' : '' }, coche(o), el('span', { class: 'ma-texte' }, el('b', {}, t), champs.length ? champs.map(([c, [nom, defaut]]) => el('input', { type: 'text', maxlength: 200, placeholder: defaut, 'aria-label': `${nom} du panneau ${t}`, value: o[c] || defaut, onchange(e) { const v = e.target.value.trim(); if (!v || v === defaut) { delete o[c]; e.target.value = defaut; } else o[c] = v; range(r); } })) : el('small', {}, s)), duree(o)); }),
      r.perso.map((m, i) => el('li', { class: 'ma-perso' }, coche(m), el('span', { class: 'ma-texte' },
        el('input', { type: 'text', value: m.titre, maxlength: 60, placeholder: 'Titre', 'aria-label': 'Titre du message', onchange(e) { m.titre = e.target.value.trim(); range(r); } }),
        el('textarea', { rows: 2, maxlength: 280, placeholder: 'Texte affiché', 'aria-label': 'Texte du message', onchange(e) { m.texte = e.target.value.trim(); range(r); } }, m.texte || '')),
        duree(m), el('button', { type: 'button', class: 'bouton discret', onclick() { if (confirm(`Supprimer le message « ${m.titre || 'sans titre'} » ?`)) { r.perso.splice(i, 1); range(r); montre(); } } }, 'Supprimer'))))
    );
  }
  const d = el('dialog', { class: 'panneau re-affiches ma-fenetre', oncancel: e => { e.preventDefault(); ferme(); } }, el('h2', {}, "Messages de l'écran d'attente"),
    el('p', { class: 're-note' }, 'Coche ceux qui passent, change leurs textes et leur durée, ajoute les tiens. Un champ vidé reprend le texte d\'origine. Réglé pour cet ordinateur.'), corps,
    el('div', { class: 'rangee' }, el('button', { type: 'button', class: 'bouton', onclick() { r.perso.push({ titre: '', texte: '', actif: true, duree: DUREE }); range(r); montre(); corps.querySelector('.ma-perso:last-child input[type=text]')?.focus(); } }, 'Ajouter un message'), croixFermer(ferme)));
  montre(); document.body.append(d); d.showModal();
}
