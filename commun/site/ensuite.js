// « Ensuite : Nyx (Léa) contre Pan (Tom) » : le prochain duel, affiché en bas de l'écran pendant qu'on se bat.
import { el, prenoms } from './commun.js?v=283';
const nom = p => { const n = p.bot ? 'bot' : prenoms.de(p.id); return el('span', { class: 'en-nom' }, el('b', {}, p.nom), n ? ` (${n})` : ''); };
// a et b : les personnages suivants, ou rien ; place : ce qu'on dit quand il manque quelqu'un
export const dEnsuite = (a, b, place) => !a ? [el('i', {}, 'Ensuite'), el('span', {}, place)] : [el('i', {}, 'Ensuite'), nom(a), el('span', {}, 'contre'), b ? nom(b) : el('span', {}, `toi ? ${place}`)];
export function bandeau() {
  const n = el('div', { class: 'ensuite cache' }); document.body.append(n); let vu = '';
  return { montre(a, b, place) { const c = [a?.id, b?.id, prenoms.de(a?.id), prenoms.de(b?.id), place].join('|'); if (c !== vu) { vu = c; n.replaceChildren(...dEnsuite(a, b, place)); } n.classList.remove('cache'); }, cache() { n.classList.add('cache'); } };
}
