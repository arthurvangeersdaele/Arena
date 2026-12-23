// Les réglages, en icônes : son, musique, manettes, effets, écran d'attente, verrouillage. Les mêmes en haut des pages et dans la pause du combat.
import { mot, D, el } from './commun.js?v=282';
import { centrale } from './sceau.js?v=282';
import { statut } from './officielle.js?v=282';
import { icone } from './icones.js?v=282';
import { estMuet, coupe, demarre, volume, regleVolume } from '../combat/son.js?v=282';
import { verrouille, demande } from './verrou.js?v=282';
import { saisieCode, regleSaisie, cameras, cameraChoisie, regleCamera } from './identite.js?v=282';
import { ouvrePortes, portesOuvertes, guette } from './portes.js?v=282';
import { deuxEcrans, surEcrans } from './commun.js?v=282';
export const effetsDoux = () => { try { return (localStorage.getItem('arena.effets') ?? (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'doux' : 'complets')) === 'doux'; } catch { return false; } };
const touches = t => t.split(' ou ').flatMap((x, i) => [...(i ? [el('span', { class: 'ou' }, 'ou')] : []), ...x.split(' ').map(k => el('kbd', {}, k))]);
// rappel compact des commandes, pour les panneaux des joueurs
export const commandes = l => el('span', { class: 'cmd', role: 'img', 'aria-label': `Bouger : ${l[0]}. Attaque : ${l[1]}. Spécial : ${l[2]}. Esquive : ${l[3]}.` }, ['bouger', 'attaque', 'special', 'esquive'].map((n, i) => el('span', { title: ['Bouger', 'Attaque', 'Spécial', 'Esquive'][i] }, icone(n), touches(l[i]))));
let ouvert = null; const garde = { musique: .5, effets: .75 }, ferme = rend => { if (!ouvert) return; const { b, p } = ouvert; ouvert = null; p.remove(); b.setAttribute('aria-expanded', 'false'); if (rend) b.focus(); };
addEventListener('pointerdown', e => { if (ouvert && !ouvert.p.contains(e.target) && !ouvert.b.contains(e.target)) ferme(); }, true);
addEventListener('keydown', e => { if (ouvert && e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); ferme(true); } }, true);
const change = () => dispatchEvent(new Event('reglages'));

function volumes(n, titre, muet) { // un volume : moins, curseur, plus, et couper
  const v = () => Math.round(volume(n) * 100), i = el('input', { type: 'range', min: 0, max: 100, step: 5, value: v(), 'aria-label': titre, oninput() { demarre(); if (estMuet()) coupe(false); regleVolume(n, i.value / 100); maj(); }, onchange: () => i.blur() }), pc = el('output', {});
  const pas = d => el('button', { type: 'button', class: 'pas', 'aria-label': d < 0 ? 'Baisser' : 'Monter', onclick() { i.value = v() + d; i.oninput?.(); i.dispatchEvent(new Event('input')); } }, d < 0 ? '−' : '+'), b = el('button', { type: 'button', class: 'bascule', onclick() { demarre(); muet.bascule(); i.value = v(); maj(); } }), maj = () => { pc.textContent = estMuet() ? 'coupé' : `${v()} %`; b.replaceChildren(icone(n === 'musique' ? 'musique' : 'son', muet.lit()), muet.lit() ? muet.remet : muet.coupe); b.setAttribute('aria-pressed', String(muet.lit())); change(); }; maj();
  return [el('div', { class: 'vol' }, pas(-10), i, pas(10), pc), b];
}
const PANNEAUX = {
  son: ['Sons de combat', () => volumes('effets', 'Volume des sons de combat', { lit: estMuet, bascule: () => coupe(!estMuet()), coupe: 'Couper tout le son', remet: 'Remettre le son' })],
  musique: ['Musique', () => volumes('musique', 'Volume de la musique', { lit: () => estMuet() || volume('musique') === 0, bascule() { if (estMuet()) { coupe(false); if (!volume('musique')) regleVolume('musique', garde.musique); } else if (volume('musique')) { garde.musique = volume('musique'); regleVolume('musique', 0); } else regleVolume('musique', garde.musique); }, coupe: 'Couper la musique', remet: 'Remettre la musique' })],
  manette: ['Commandes', () => {
    const T = D.config.touches, L = [['bouger', 'Bouger', 'Stick'], ['attaque', 'Attaque', 'A'], ['special', 'Spécial', 'Y'], ['esquive', 'Esquive', 'B'], ['pause', 'Pause', 'Start']], pads = [...(navigator.getGamepads?.() || [])].filter(Boolean);
    return [el('table', { class: 'cmds' }, el('thead', {}, el('tr', {}, ['', 'Clavier, gauche', 'Clavier, droite', 'Manette'].map(t => el('th', { scope: 'col' }, t)))), el('tbody', {}, L.map(([ic, t, m], i) => el('tr', {}, el('th', { scope: 'row' }, icone(ic), t), ['gauche', 'droite'].map(c => el('td', {}, i < 4 ? touches(T[c].libelle[i]) : [el('kbd', {}, 'Échap')])), el('td', {}, el('kbd', {}, m)))))), el('p', { class: 'pads' }, icone('manette', !pads.length), pads.length ? `${pads.length} manette${pads.length > 1 ? 's' : ''} branchée${pads.length > 1 ? 's' : ''}` : 'Aucune manette. Branche-la, puis appuie sur un bouton.')];
  }],
  effets: ['Effets', () => { const l = [['complets', 'Complets', 'Secousses et éclairs'], ['doux', 'Doux', 'Sans secousse ni flash']], bs = l.map(([v, t, d]) => el('button', { type: 'button', class: 'reg-choix', onclick() { try { localStorage.setItem('arena.effets', v); } catch { } maj(); change(); } }, el('b', {}, t), el('span', {}, d))), maj = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', String((l[i][0] === 'doux') === effetsDoux()))); maj(); return bs; }]
};
PANNEAUX.identite = ['Se présenter', () => {
  const l = [[false, 'QR code', 'Celui de la fiche, sur le téléphone'], [true, 'QR code ou code à taper', 'En secours, sans les gains ni les trésors']], bs = l.map(([v, t, d]) => el('button', { type: 'button', class: 'reg-choix', onclick() { regleSaisie(v); maj(); } }, el('b', {}, t), el('span', {}, d))), maj = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', String(l[i][0] === saisieCode()))); maj();
  const sel = el('select', { 'aria-label': 'Caméra', onchange() { sel.blur(); regleCamera(sel.value); } }), bloc = el('label', { class: 'reg-cam cache' }, 'Caméra', sel), remplit = async () => { const c = await cameras(); bloc.classList.toggle('cache', c.length < 2); sel.replaceChildren(...c.map(x => el('option', { value: x.id }, x.nom))); if (cameraChoisie()) sel.value = cameraChoisie(); }; remplit(); addEventListener('camera', remplit, { once: true }); return [...bs, bloc, statut()];
}];
const NOMS = { son: 'Son', musique: 'Musique', manette: 'Commandes et manettes', effets: 'Effets', veille: "Écran d'attente", identite: 'Se présenter', portes: 'Ouvrir les portes' }; // « portes » suit le mot de l'univers
export function reglages(quoi, page) {
  const g = el('div', { class: 'reg', role: 'group', 'aria-label': 'Réglages' });
  for (const q of quoi) {
    const P = PANNEAUX[q], b = el('button', { type: 'button', class: `ico ico-${q}`, ...(P ? { 'aria-expanded': 'false', 'aria-haspopup': 'true' } : {}) }), place = el('span', { class: 'reg-place' }, b); g.append(place);
    b.onclick = async () => {
      if (q === 'cadenas') { b.blur(); ferme(); demande(); return; } if (q === 'portes') { b.blur(); ferme(); if (await ouvrePortes(page === 'arene' ? '1v1' : 'tournoi') && page === 'arene' && !document.body.classList.contains('ecran') && !/tournoi=/.test(location.search)) location.assign('arene.html?portes=1'); return; } if (q === 'veille') { b.blur(); ferme(); demarre(); (await import('./attente.js?v=282')).attente(); return; }
      const deja = ouvert?.b === b; ferme(); if (deja) return; const p = el('section', { class: 'reg-panneau', 'aria-label': P[0] }, el('h3', {}, P[0]), P[1]()); place.append(p); ouvert = { b, p }; b.setAttribute('aria-expanded', 'true');
    };
    const maj = () => { if (!b.isConnected && b.childNodes.length) { removeEventListener('reglages', maj); removeEventListener('verrou', maj); return; } const v = verrouille(), nom = q === 'cadenas' ? v ? 'Déverrouiller' : "Verrouiller l'écran" : q === 'portes' ? mot('portes_ouvrir') : NOMS[q], non = q === 'son' ? estMuet() || !volume('effets') : q === 'musique' ? estMuet() || !volume('musique') : q === 'effets' && effetsDoux(); b.replaceChildren(icone(q, non)); b.setAttribute('aria-label', nom + (non ? q === 'effets' ? ', doux' : ', coupé' : '')); b.dataset.t = nom; };
    maj(); addEventListener('reglages', maj); addEventListener('verrou', maj);
    if (q === 'portes') { guette(); const la = () => place.classList.toggle('cache', !centrale() || !deuxEcrans() || portesOuvertes()); la(); surEcrans(la); setInterval(la, 1500); } // sans deuxième écran, les portes n'existent pas
  } return g;
}
