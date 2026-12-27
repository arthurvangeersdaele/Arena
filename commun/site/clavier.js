// Le clavier du DJ : la disposition de ce clavier-ci (lue par le navigateur quand il le permet), avec les touches des platines en couleur.
import { el, croixFermer } from './commun.js?v=496';
import { EFFETS, AMBIANCES } from './musique-decor.js?v=496';

// codes physiques des touches, rangée par rangée ; le nombre après « : » est la largeur de la touche
const RANGEES = [
  'Escape',
  'Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace:2',
  'Tab:1.5 KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Enter:1.5',
  'CapsLock:1.75 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Backslash:1.25',
  'ShiftLeft:1.25 IntlBackslash KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight:2.75',
  'ControlLeft:1.5 MetaLeft:1.25 AltLeft:1.25 Space:6.25 AltRight:1.25 ControlRight:1.5'
].map(r => r.split(' ').map(k => { const [c, l] = k.split(':'); return [c, +l || 1]; }));
const NOMS = { ArrowUp: '↑', ArrowDown: '↓', Escape: 'Échap', Backspace: 'Retour', Tab: 'Tab', Enter: 'Entrée', CapsLock: 'Verr. maj', ShiftLeft: 'Maj', ShiftRight: 'Maj', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', MetaLeft: '', AltLeft: 'Alt', AltRight: 'Alt Gr', Space: 'Espace' };
// sans lecture possible, un AZERTY belge
const AZERTY = { Backquote: '²', Digit1: '&', Digit2: 'é', Digit3: '"', Digit4: "'", Digit5: '(', Digit6: '§', Digit7: 'è', Digit8: '!', Digit9: 'ç', Digit0: 'à', Minus: ')', Equal: '-', KeyQ: 'a', KeyW: 'z', BracketLeft: '^', BracketRight: '$', KeyA: 'q', Semicolon: 'm', Quote: 'ù', Backslash: 'µ', IntlBackslash: '<', KeyZ: 'w', KeyM: ',', Comma: ';', Period: ':', Slash: '=' };

const effet = n => EFFETS.find(e => e.touche === n);
const amb = Object.values(AMBIANCES);
// ce que fait chaque touche, et sa famille (sa couleur)
const ROLES = {
  Digit1: ['ambiance', amb[0].titre, 'Passe en fondu à cette ambiance'], Digit2: ['ambiance', amb[1].titre, 'Passe en fondu à cette ambiance'], Digit3: ['ambiance', amb[2].titre, 'Passe en fondu à cette ambiance'],
  Digit4: ['show', 'Refrains et drops automatiques', 'Appui : les couper ou les rallumer. Appui long : les couper'],
  KeyR: ['show', 'Refrain', 'Le forcer, ou le couper. Encore : retour à l’automatique'], KeyD: ['show', 'Drop', 'En lance un tout de suite'],
  ...Object.fromEntries([5, 6, 7, 8, 9].map(n => [`Digit${n}`, ['effet', effet(n).long, 'Appui : un cran de plus (faible, moyen, fort, éteint). Appui long : éteint']])),
  Digit0: ['effet', 'Barre de son', 'L’allume ou l’éteint, en fondu'],
  Enter: ['sortie', 'Tout éteindre', 'Éteint tous les effets d’un coup'],
  Space: ['noir', 'Fondu au noir', 'Seul reste le 2027. Le spectacle commence ainsi : le DJ le lance avec Espace'],
  ArrowUp: ['show', 'Scène : un cran de plus', 'Le parvis émerge du liquide, puis les danseurs apparaissent, puis ils dansent'], ArrowDown: ['show', 'Scène : un cran de moins', 'L’inverse, un pas à la fois'],
  Escape: ['sortie', 'Quitter le spectacle', 'Retour à l’aperçu (double-clic sur l’aperçu pour y revenir)']
};
const ORDRE = ['Digit1', 'Digit2', 'Digit3', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Digit4', 'KeyR', 'KeyD', 'ArrowUp', 'ArrowDown', 'Space', 'Escape'];

async function disposition() {
  try { const m = await navigator.keyboard?.getLayoutMap?.(); if (m && m.size) return { lu: true, de: c => m.get(c) }; } catch { }
  return { lu: false, de: c => AZERTY[c] ?? (/^Key/.test(c) ? c.slice(3).toLowerCase() : /^Digit/.test(c) ? c.slice(5) : '') };
}

// la face d'une touche
function face(c, L) {
  if (c in NOMS) return [el('b', {}, NOMS[c])];
  const v = L.de(c) || '', chiffre = /^Digit(\d)$/.exec(c)?.[1];
  // première rangée : seulement les chiffres, plus lisibles que & é " ' (
  if (chiffre) return [el('b', {}, chiffre)];
  if (['Backquote', 'Minus', 'Equal'].includes(c)) return [];
  return [el('b', {}, v.toUpperCase())];
}

const L = await disposition();
// le clavier et sa légende, pour la fenêtre comme pour la feuille à imprimer
export function dessin() {
  const cle = c => { const r = ROLES[c]; return el('span', { class: `kb-t${r ? ' kb-' + r[0] : ''}`, title: r ? `${r[1]} : ${r[2]}` : '' }, ...face(c, L)); };
  const clavier = el('div', { class: 'kb-clavier', role: 'img', 'aria-label': 'Clavier, touches des platines en couleur' }, ...RANGEES.map((r, i) => el('div', { class: 'kb-rangee' }, ...r.map(([c, l]) => { const t = cle(c); t.style.flexGrow = l; return t; }), i ? '' : el('span', { class: 'kb-vide', style: 'flex-grow:14' }))));
  const puce = c => el('span', { class: `kb-t kb-${ROLES[c][0]}` }, ...face(c, L));
  const ligne = (c, t) => el('li', {}, puce(c), el('span', {}, t ?? ROLES[c][1]));
  const bloc = (t, d, ...l) => el('section', { class: 'kb-bloc' }, el('h3', {}, t), el('ul', { class: l.length > 5 ? 'deux' : '' }, ...l), d ? el('p', {}, d) : '');
  const legende = el('div', { class: 'kb-legende' },
    bloc('Ambiances', 'Passe en fondu à l’ambiance.', ...['Digit1', 'Digit2', 'Digit3'].map(c => ligne(c))),
    bloc('Effets visuels', 'Appui : un cran de plus (faible, moyen, fort, puis éteint). Appui long : éteint.', ...[5, 6, 7, 8, 9].map(n => ligne(`Digit${n}`, effet(n).titre)), ligne('Digit0', 'Barre de son'), ligne('Enter', 'Tout éteindre')),
    bloc('Spectacle', '', ligne('Digit4', 'Refrains et drops auto : appui pour basculer, appui long pour couper'), ligne('KeyR', 'Forcer ou couper le refrain ; encore : automatique'), ligne('KeyD', 'Lancer un drop'), ligne('ArrowUp', 'Scène : parvis, puis danseurs, puis danse (automatique quand la musique commence)'), ligne('ArrowDown', 'Scène : un cran de moins (automatique quand la musique s’arrête)'), ligne('Space', 'Fondu au noir, le 2027 seul ; le spectacle s’ouvre ainsi'), ligne('Escape', 'Quitter le spectacle (double-clic sur l’aperçu pour l’ouvrir)')));
  return [clavier, legende];
}
export const dispositionLue = L.lu;

export function ouvreClavier(imprime) {
  const ferme = () => { d.close(); d.remove(); };
  const d = el('dialog', { class: 'panneau kb', oncancel: e => { e.preventDefault(); ferme(); } },
    el('h2', {}, 'Touches des platines'),
    el('p', { class: 'kb-note' }, L.lu ? 'Disposition lue sur le clavier de cet ordinateur.' : 'Ce navigateur ne dit pas la disposition du clavier : elle est montrée en AZERTY. Les touches restent au même endroit sur tout clavier.', ' Le pavé numérique marche aussi pour les chiffres.'),
    ...dessin(), el('div', { class: 'rangee' }, imprime ? el('button', { type: 'button', class: 'bouton', onclick: () => { ferme(); imprime('platines'); } }, 'Imprimer ou télécharger') : '', croixFermer(ferme)));
  document.body.append(d); d.showModal(); d.querySelector('.cr-ferme').focus();
}
