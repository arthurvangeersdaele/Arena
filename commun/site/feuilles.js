// Les feuilles A4 à imprimer qui ne sont pas des planches de cartes : commandes, mode d'emploi, programme, et la clé de l'arène. Chacune rend son contenu ; imprimer.js les présente.
import { vitrine, D, el, qr } from './commun.js?v=571';
import { dessins, artFile, artTournoi, artSoin, artPrive, artPanneau } from './affiche.js?v=571';
import { encadre } from './tableau.js?v=571';
import { planche } from '../combat/sprites.js?v=571';
import { icone } from './icones.js?v=571';
import { heure, plage } from './planning.js?v=571';
const perso = (p, n = 'repos', z = 1) => { const im = planche(p)[n].images[2 % planche(p)[n].images.length], c = el('canvas', { width: im.width, height: im.height, class: 'do-perso', style: `--z:${z}` }); c.getContext('2d').drawImage(im, 0, 0); return c; };
const touches = t => t.split(' ou ').flatMap((x, i) => [...(i ? [el('span', { class: 'ou' }, 'ou')] : []), ...x.split(' ').map(k => el('kbd', {}, k))]);
export function commandes() { const T = D.config.touches, L = [['bouger', 'Bouger', 'Stick'], ['attaque', 'Attaquer', 'A'], ['special', 'Mouvement spécial', 'Y'], ['esquive', 'Esquiver', 'B']]; return [el('h1', {}, 'Comment se battre'), el('div', { class: 'do-duel' }, vitrine('commandes', 2).map((p, i) => perso(p, i ? 'special' : 'attaque', 5))), el('table', { class: 'do-cmd' }, el('thead', {}, el('tr', {}, ['', 'À gauche', 'À droite', 'Manette'].map(t => el('th', {}, t)))), el('tbody', {}, L.map(([i, t, m], k) => el('tr', {}, el('th', {}, icone(i), t), el('td', {}, touches(T.gauche.libelle[k])), el('td', {}, touches(T.droite.libelle[k])), el('td', {}, el('kbd', {}, m)))))), el('ul', {}, ['Trois attaques de suite : la troisième fait très mal.', 'Remplis la jauge divine, puis lance ton mouvement spécial.', "Attaquer ou esquiver sans arrêt fatigue. Souffle un peu.", `Deux manches gagnées, et la victoire est à toi.`].map(t => el('li', {}, t)))]; }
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
  c('pause', 'Laisse tout en place', "Après ton combat, la manette et le clavier restent là pour le duo suivant.")), el('p', { class: 'em-pied' }, "Ce matériel nous est prêté : merci d'en prendre soin comme d'un trésor de l'Olympe.")]; }
// l'événement privé : on n'entre que sur invitation ; des consignes, donc des icônes comme pour le soin du matériel
export function prive() { const c = (h, ...d) => el('li', {}, el('div', {}, el('h2', {}, h), d.length ? el('p', {}, ...d) : '')); return [el('h1', {}, 'Événement privé'), artPrive(), el('ul', { class: 'af af-soin af-prive' },
  c('Sur invitation uniquement', "Ce soir, l'Olympe reçoit ses invités. L'entrée est réservée aux personnes invitées."),
  c('Présente-toi aux organisateurs pour recevoir ta carte')), el('p', { class: 'em-pied' }, 'Une question ? Demande aux organisateurs.')]; }
// l'heure du tournoi vient de planning.txt ; tant que la ligne est celle d'exemple (22:30), ou qu'elle manque, il reste une place pour l'écrire à la main
export const debutTournoi = plan => { const l = plan.filter(e => /tournoi/i.test(e.nom) && !(/exemple/i.test(e.nom) && heure(e.t) === '22:30')); return l.find(e => !/inscri|final|fin du|remise|r[ée]sultat/i.test(e.nom)); };
export function inscriptions(plan) { const e = debutTournoi(plan); return [el('h1', {}, 'Inscriptions au tournoi'), artTournoi(), el('p', { class: 'af-heure' }, 'Début du tournoi : ', e ? el('b', {}, heure(e.t)) : el('i', {})), etapes([
  ['Ouvre ton QR code', 'Sur ta fiche, touche ', bouton('identite'), '. Ton niveau et tes trésors viennent avec toi.'],
  ['Réserve ta place', 'Montre ton téléphone à la caméra. Dès que ton personnage apparaît, ta place est prise.'],
  ['Gravis le mont Olympe', "Deux manches gagnées, et tu montes d'une terrasse. Le podium t'attend au sommet !"]]), el('p', { class: 'em-pied' }, "Les places sont limitées. Un empêchement ? Préviens l'équipe : un bot prendra ta place.")]; }
export function programme(plan) { return [el('h1', {}, 'Au programme'), plan.length ? el('ol', { class: 'do-prog' }, plan.map(e => el('li', {}, el('b', {}, plage(e)), el('span', {}, e.nom)))) : el('p', {}, 'Le programme arrive…'), el('div', { class: 'do-rang' }, vitrine('programme', 3).map(p => perso(p, 'repos', 4)))]; }
// ---------- la clé de l'arène : le QR code au recto, une grande clé d'or au verso ----------
const L = 108, H = 158, OR = ['#4a2c06', '#8a5a14', '#c98f26', '#f0bf45', '#fdeeb4', '#fffbe6'], NUIT = ['#0a1030', '#131f4e', '#1d2f6e', '#2a4794', '#3d63b8'], T4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function dosCle() { // un pixel du dessin = un demi-millimètre
  const c = el('canvas', { width: L, height: H }), g = c.getContext('2d'), M = L / 2, px = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), w, h); };
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const X = x - M + .5, Y = y - 44, r = Math.floor(Math.atan2(Y, X) / Math.PI * 14 + 28) % 2, v = (r ? 1.7 : .7) + Math.max(0, 1 - Math.hypot(X, Y) / 62) * 2.6 - Math.max(0, y - 100) * .012 + T4[(x & 3) + (y & 3) * 4] / 16 - .5; px(x, y, 1, 1, NUIT[Math.max(0, Math.min(4, Math.round(v)))]); }
  for (let i = 1; i < 40; i++) { const x = i * 47 % L, y = i * 61 % H; px(x, y, 1, 1, i % 3 ? '#9db7ee' : '#ffffff'); if (i % 6 === 0) { px(x - 1, y, 3, 1, '#ffffff'); px(x, y - 1, 1, 3, '#ffffff'); } }
  // laurier autour de l'anneau
  for (const k of [-1, 1]) for (let i = 0; i < 12; i++) { const a = Math.PI / 2 + k * (.32 + i * .205), x = M + Math.cos(a) * 41, y = 44 + Math.sin(a) * 37; for (const u of [-.7, .7]) { const b = a + k * 1.57 + u * k; for (let m = 0; m < 8; m++) { const w = Math.round(Math.sin(m / 7 * 3.14) * 1.5); for (let n = -w - 1; n <= w + 1; n++) px(x + Math.cos(b) * m - Math.sin(b) * n, y + Math.sin(b) * m + Math.cos(b) * n, 1, 1, Math.abs(n) > w ? OR[0] : n < 0 ? OR[4] : OR[2]); } } }
  // la clé, d'un seul masque, puis ombrée : lumière en haut à gauche, bord d'encre
  const P = new Set(), dans = (x, y) => P.has(y * 1000 + x), boite = (x, y, w, h) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) P.add((y + b) * 1000 + x + a); }, anneau = (cx, cy, r, t) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x + .5, y + .5); if (d <= r && d > r - t) P.add((cy + y) * 1000 + cx + x); } };
  anneau(M, 44, 26, 7); for (const [x, y] of [[0, -27], [-27, 0], [27, 0]]) anneau(M + x, 44 + y, 6, 6); // l'anneau et ses trois perles
  boite(M - 3, 31, 6, 20); boite(M - 12, 29, 24, 4); boite(M - 14, 26, 28, 3); boite(M - 14, 51, 28, 4); for (const x of [-10, 7]) boite(M + x, 33, 3, 18); for (let i = 0; i < 7; i++) boite(M - 13 + i * 2, 25 - i, 26 - i * 4, 1); // un petit temple dans l'anneau
  boite(M - 7, 69, 14, 5); boite(M - 9, 74, 18, 4); boite(M - 4, 78, 8, 62); boite(M - 7, 84, 14, 3); boite(M - 7, 106, 14, 3); // le canon et ses bagues
  boite(M + 4, 114, 17, 6); boite(M + 15, 120, 6, 5); boite(M + 4, 127, 21, 6); boite(M + 12, 133, 5, 4); boite(M + 20, 122, 5, 5); boite(M - 6, 139, 12, 4); boite(M - 4, 143, 8, 3); // le panneton
  for (const q of P) { const x = q % 1000, y = (q - x) / 1000; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 1], [1, 2]]) if (!dans(x + a, y + b)) px(x + a, y + b, 1, 1, '#0a1030'); }
  for (const q of P) { const x = q % 1000, y = (q - x) / 1000, h = !dans(x - 1, y) || !dans(x, y - 1), b = !dans(x + 1, y) || !dans(x, y + 1), h2 = !dans(x - 2, y) || !dans(x, y - 2); px(x, y, 1, 1, h && !b ? OR[5] : b ? OR[1] : h2 ? OR[4] : (x + y) % 2 && !dans(x + 2, y) ? OR[2] : OR[3]); }
  for (const [x, y, k] of [[M, 17, '#c22f3a'], [M - 27, 44, '#2f78cf'], [M + 27, 44, '#2f78cf']]) { px(x - 2, y - 2, 4, 4, '#0a1030'); px(x - 1, y - 1, 3, 3, k); px(x - 1, y - 1, 1, 1, '#ffffff'); }
  for (const [x, y] of [[M - 17, 26], [M + 14, 112], [M - 12, 76]]) { px(x - 3, y, 7, 1, '#ffffff'); px(x, y - 3, 1, 7, '#ffffff'); }
  return c;
}
// cle : la clé de l'arène en clair, ou rien tant que le portail est fermé. Deux pages : recto et verso, la carte au même endroit.
export function cle(k) {
  const u = new URL('./', location.href); u.search = u.hash = ''; if (k) u.searchParams.set('o', k); const place = (...l) => { const c = el('article', { class: 'tr-carte cl-carte' }, ...l); encadre(c, 'or'); return el('div', { class: 'cl-place' }, c); };
  return [[place(el('h3', {}, "Clé de l'arène"), k ? qr(u.href, "QR code de la clé de l'arène") : el('span', { class: 'qr tr-clos' }, icone('cadenas')), el('b', {}, k || '••••-••••-••••-••••'), el('p', {}, 'Montre-moi à la caméra')), el('p', { class: 'cl-note' }, `${D.config.jeu.nom}. Elle désigne l'ordinateur central et ouvre les codes. À garder par l'équipe qui organise.`)], [place(dosCle())]];
}

// les panneaux de la salle : même mise en page que l'événement privé (un pictogramme, puis des consignes courtes)
const panneau = (titre, nom, consignes, pied) => [el('h1', {}, titre), artPanneau(nom), el('ul', { class: 'af af-soin af-prive' }, consignes.map(([h, d]) => el('li', {}, el('div', {}, el('h2', {}, h), d ? el('p', {}, d) : '')))), el('p', { class: 'em-pied' }, pied)];
export function acces() { return panneau('Accès PMR', 'acces', [['Réservé aux personnes à mobilité réduite', 'Merci de laisser cet accès libre, à tout moment.']], 'Une rampe, une porte : gardons-les dégagées pour tout le monde.'); }
export function toilettes() { return panneau('Toilettes', 'toilettes', [['Gardons-les propres', 'Pour le prochain qui passe la porte.'], ['Lave-toi les mains', 'Avant de toucher les manettes et les claviers.']], 'Un souci ? Demande aux organisateurs.'); }
export function bar() { return panneau('Bar', 'bar', [['Les verres restent ici', 'Loin des manettes et des claviers.'], ['Avec modération', 'Une coupe ne fait pas le champion.']], 'Une question ? Demande aux organisateurs.'); }
export function reserve() { return panneau('Accès réservé', 'reserve', [['Réservé à l\'équipe de l\'arène', 'Merci de ne pas franchir cette porte sans autorisation.']], 'Une question ? Demande aux organisateurs.'); }
