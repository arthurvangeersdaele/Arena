// Les feuilles A4 à imprimer qui ne sont pas des planches de cartes : commandes, mode d'emploi, programme, et la clé de l'arène. Chacune rend son contenu ; imprimer.js les présente.
import { mot, vitrine, D, el, qr } from './commun.js?v=597';
import { dessins, artFile, artTournoi, artSoin, artPrive, artAcces, artToilettes, artBar, artReserve, dosCle } from './affiche.js?v=597';
import { encadre } from './tableau.js?v=597';
import { planche } from '../combat/sprites.js?v=597';
import { icone } from './icones.js?v=597';
import { heure, plage } from './planning.js?v=597';
const perso = (p, n = 'repos', z = 1) => { const im = planche(p)[n].images[2 % planche(p)[n].images.length], c = el('canvas', { width: im.width, height: im.height, class: 'do-perso', style: `--z:${z}` }); c.getContext('2d').drawImage(im, 0, 0); return c; };
const touches = t => t.split(' ou ').flatMap((x, i) => [...(i ? [el('span', { class: 'ou' }, 'ou')] : []), ...x.split(' ').map(k => el('kbd', {}, k))]);
export function commandes() { const T = D.config.touches, L = [['bouger', 'Bouger', 'Stick'], ['attaque', 'Attaquer', 'A'], ['special', 'Mouvement spécial', 'Y'], ['esquive', 'Esquiver', 'B']]; return [el('h1', {}, 'Comment se battre'), el('div', { class: 'do-duel' }, vitrine('commandes', 2).map((p, i) => perso(p, i ? 'special' : 'attaque', 5))), el('table', { class: 'do-cmd' }, el('thead', {}, el('tr', {}, ['', 'À gauche', 'À droite', 'Manette'].map(t => el('th', {}, t)))), el('tbody', {}, L.map(([i, t, m], k) => el('tr', {}, el('th', {}, icone(i), t), el('td', {}, touches(T.gauche.libelle[k])), el('td', {}, touches(T.droite.libelle[k])), el('td', {}, el('kbd', {}, m)))))), el('ul', {}, ['Trois attaques de suite : la troisième fait très mal.', `Remplis la ${mot('jauge')}, puis lance ton mouvement spécial.`, "Attaquer ou esquiver sans arrêt fatigue. Souffle un peu.", `Deux manches gagnées, et la victoire est à toi.`].map(t => el('li', {}, t)))]; }
export function emploi() {
    const A = dessins(), t = (i, c) => el('span', { class: `em-bt ${c || ''}` }, icone(i)), E = [
      ['Invoque ta fiche', "Scanne le QR code au dos de ta carte. L'appareil photo de ton téléphone suffit : ta fiche s'ouvre."],
      ['Trouve des trésors', 'Des cartes dorées se cachent dans la soirée. Scanne-les avec ', t('scan'), ", réponds à la question, et l'objet est à toi."],
      ["Présente-toi à l'arène", 'Ouvre ton QR code avec ', t('identite'), ' et montre ton téléphone à la caméra : il porte ton expérience et tes trésors.'],
      ['Gagne en puissance', "Après le combat, scanne avec ", t('scan'), " le QR code affiché à l'écran : ta fiche reçoit ton expérience."]];
    return [el('h1', {}, "Mode d'emploi"), el('ol', { class: 'em' }, E.map(([h, ...d], k) => el('li', {}, A[k], el('div', {}, el('h2', {}, h), el('p', {}, ...d))))), el('p', { class: 'em-pied' }, 'Garde ta carte sur toi : elle porte ton code secret. Carte perdue ? Viens nous voir.')];
  }
const etapes = l => el('ol', { class: 'af' }, l.map(([h, ...d], k) => el('li', {}, el('b', { 'aria-hidden': 'true' }, `${k + 1}`), el('div', {}, el('h2', {}, h), el('p', {}, ...d))))), bouton = i => el('span', { class: 'em-bt' }, icone(i));
export function file() { return [el('h1', {}, "File d'attente"), artFile(), etapes([
  ['Montre ton QR code', 'Ouvre-le sur ta fiche avec ', bouton('identite'), ' et garde-le devant la caméra : la jauge se remplit, et tu es dans la file.'],
  ['Profite de la soirée', "L'écran affiche ta place et ton temps d'attente. Pas besoin de rester ici."],
  ["Rejoins l'arène", "Reviens un peu avant ton tour. Quand ton personnage apparaît à l'écran, c'est à toi !"]]), el('p', { class: 'em-pied' }, 'Tu changes d’avis ? Montre de nouveau ton QR code et choisis « Quitter la file ».'.replace('’', "'"))]; }
// le soin du matériel : des consignes, pas des étapes, donc des icônes et pas de numéros
export function soin() { const c = (i, h, ...d) => el('li', {}, el('b', { 'aria-hidden': 'true' }, icone(i)), el('div', {}, el('h2', {}, h), el('p', {}, ...d))); return [el('h1', {}, 'Prendre soin des manettes', el('br'), 'et des claviers'), artSoin(), el('ul', { class: 'af af-soin' },
  c('manette', 'À deux mains, en douceur', "Une manette se tient, elle ne se jette pas. Quand ton combat est fini, pose-la à plat sur la table."),
  c('attaque', 'Tape, ne frappe pas', "Les touches encaissent la vitesse, pas les coups de poing. Même pour un K.O."),
  c('effets', 'Loin des verres', "Ni boisson ni nourriture à côté du matériel. Des mains sèches, des boutons qui ne collent pas."),
  c('orga', 'Un souci ? Appelle-nous', "Une manette qui ne répond plus ou un câble qui tire : on s'en occupe, ne débranche rien."),
  c('pause', 'Laisse tout en place', "Après ton combat, la manette et le clavier restent là pour le duo suivant.")), el('p', { class: 'em-pied' }, mot('soin_pied'))]; }
// l'événement privé : on n'entre que sur invitation ; des consignes, donc des icônes comme pour le soin du matériel
export function prive() { const c = (h, ...d) => el('li', {}, el('div', {}, el('h2', {}, h), d.length ? el('p', {}, ...d) : '')); return [el('h1', {}, 'Événement privé'), artPrive(), el('ul', { class: 'af af-soin af-prive' },
  c('Sur invitation uniquement', mot('prive_texte')),
  c('Présente-toi aux organisateurs pour recevoir ta carte')), el('p', { class: 'em-pied' }, 'Une question ? Demande aux organisateurs.')]; }
// l'heure du tournoi vient de planning.txt ; tant que la ligne est celle d'exemple (22:30), ou qu'elle manque, il reste une place pour l'écrire à la main
export const debutTournoi = plan => { const l = plan.filter(e => /tournoi/i.test(e.nom) && !(/exemple/i.test(e.nom) && heure(e.t) === '22:30')); return l.find(e => !/inscri|final|fin du|remise|r[ée]sultat/i.test(e.nom)); };
export function inscriptions(plan) { const e = debutTournoi(plan); return [el('h1', {}, 'Inscriptions au tournoi'), artTournoi(), el('p', { class: 'af-heure' }, 'Début du tournoi : ', e ? el('b', {}, heure(e.t)) : el('i', {})), etapes([
  ['Ouvre ton QR code', 'Sur ta fiche, touche ', bouton('identite'), '. Ton niveau et tes trésors viennent avec toi.'],
  ['Réserve ta place', 'Montre ton téléphone à la caméra. Dès que ton personnage apparaît, ta place est prise.'],
  [mot('tournoi_etape'), mot('tournoi_etape_texte')]]), el('p', { class: 'em-pied' }, "Les places sont limitées. Un empêchement ? Préviens l'équipe : un bot prendra ta place.")]; }
export function programme(plan) { return [el('h1', {}, 'Au programme'), plan.length ? el('ol', { class: 'do-prog' }, plan.map(e => el('li', {}, el('b', {}, plage(e)), el('span', {}, e.nom)))) : el('p', {}, 'Le programme arrive…'), el('div', { class: 'do-rang' }, vitrine('programme', 3).map(p => perso(p, 'repos', 4)))]; }
// ---------- la clé de l'arène : le QR code au recto, une grande clé d'or au verso ----------
// cle : la clé de l'arène en clair, ou rien tant que le portail est fermé. Deux pages : recto et verso, la carte au même endroit.
export function cle(k) {
  const u = new URL('./', location.href); u.search = u.hash = ''; if (k) u.searchParams.set('o', k); const place = (...l) => { const c = el('article', { class: 'tr-carte cl-carte' }, ...l); encadre(c, 'or'); return el('div', { class: 'cl-place' }, c); };
  return [[place(el('h3', {}, "Clé de l'arène"), k ? qr(u.href, "QR code de la clé de l'arène") : el('span', { class: 'qr tr-clos' }, icone('cadenas')), el('b', {}, k || '••••-••••-••••-••••'), el('p', {}, 'Montre-moi à la caméra')), el('p', { class: 'cl-note' }, `${D.config.jeu.nom}. Elle désigne l'ordinateur central et ouvre les codes. À garder par l'équipe qui organise.`)], [place(dosCle())]];
}

// les lieux de la salle : le titre du lieu, puis la scène
const lieu = (titre, art) => [el('h1', {}, titre), art()];
export function acces() { return lieu('Accès PMR', artAcces); }
export function toilettes() { return lieu('Toilettes', artToilettes); }
export function bar() { return lieu('Bar', artBar); }
export function reserve() { return lieu('Accès réservé', artReserve); }
