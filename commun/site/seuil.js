// Un premier clic, exigé par le navigateur pour le son et le plein écran.
import { D, el } from './commun.js?v=217';
import * as son from '../combat/son.js?v=217';
export function seuil(titre, texte) {
  try { if (parent !== window && parent.document.fullscreenElement) return; } catch { } const b = el('button', { class: 'ec-seuil', onclick() { son.demarre(); document.documentElement.requestFullscreen?.().then(() => navigator.keyboard?.lock?.(['Escape'])).catch(() => { }); b.remove(); } }, el('b', {}, titre || D.config.jeu.nom), el('span', {}, texte), el('small', {}, 'pour activer le son et le plein écran')); document.body.append(b);
}
