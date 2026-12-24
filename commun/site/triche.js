// L'écran de la honte : quand l'arène centrale découvre qu'un même don a servi à deux fiches, elle montre à tous qui a triché.
// Les joueur·euses n'en sont pas prévenu·es sur leur téléphone : la sentence tombe ici, sur le grand écran.
import { D, el, prenoms } from './commun.js?v=365';
import { condamnes } from './tresors.js?v=365';
import { portrait } from '../combat/sprites.js?v=365';
import { dessineArtefact } from '../combat/artefacts.js?v=365';
import * as son from '../combat/son.js?v=365';

let ouvert = null;
function montre() {
  const T = condamnes(), ids = Object.keys(T).filter(id => D.parId[id]); if (!ids.length) return;
  ouvert?.remove(); clearTimeout(montre.t);
  const bonnet = D.garderobe.find(o => o.niveau === 'honte');
  const carte = (id, k) => {
    const p = D.parId[id], x = T[id], c = portrait(p, 'fatigue'), w = el('div', { class: 'ho-perso', style: `--k:${k}` }, c);
    if (x.ane && bonnet) { const b = el('canvas', { class: 'ho-bonnet', width: 64, height: 64 }); dessineArtefact(b.getContext('2d'), bonnet, 32, 32, 3.6, 0, false); w.append(b); }
    return el('li', { class: x.ane ? 'donneur' : '' }, w, el('b', {}, prenoms.de(id) || p.nom), el('span', {}, prenoms.de(id) ? p.nom : ''), el('small', {}, x.ane ? 'a donné deux fois' : 'a profité du don'));
  };
  const n = el('div', { class: 'honte', role: 'alert', popover: 'manual', onclick: ferme },
    el('h2', {}, 'Tricherie !'),
    el('p', {}, "Un même don a servi deux fois. L'Olympe reprend l'objet, et qui l'a donné porte le bonnet d'âne."),
    el('ul', {}, ...ids.map(carte)));
  document.body.append(n); n.showPopover?.(); ouvert = n;
  son.joue('defaite'); setTimeout(() => son.joue('cr_perdu'), 1400);
  montre.t = setTimeout(ferme, 12000);
}
function ferme() { clearTimeout(montre.t); ouvert?.remove(); ouvert = null; }

// apres(ids) : ce que la page doit refaire (un personnage déjà sur le terrain perd l'objet tout de suite)
export function ecouteHonte(apres) {
  const vu = () => { montre(); apres?.(Object.keys(condamnes())); };
  addEventListener('olympe:honte', vu);
  addEventListener('storage', e => { if (e.key === `${D.config.jeu.id}.honte`) vu(); });
}
