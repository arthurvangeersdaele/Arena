// Les portes : une fenêtre sur le deuxième écran, où l'on se présente pendant que deux autres se battent. Elle parle à l'arène par un canal du navigateur.
import { D, deuxEcrans } from './commun.js?v=323';
export const canal = () => new BroadcastChannel(`${D.config.jeu.id}.soiree`);
let vu = 0, ecoute; export const guette = () => { if (!ecoute) { ecoute = canal(); ecoute.addEventListener('message', e => { if (e.data?.de === 'portes') vu = e.data.t === 'parti' ? 0 : Date.now(); }); } return ecoute; };
export const portesOuvertes = () => Date.now() - vu < 5000;
// à appeler depuis un clic : le navigateur n'ouvre une fenêtre que dans ce cas
export async function ouvrePortes(mode) {
  let x = screenX + 60, y = screenY + 60, w = Math.min(1280, screen.availWidth - 80), h = Math.min(760, screen.availHeight - 80);
  if (deuxEcrans() && window.getScreenDetails) try { const s = await getScreenDetails(), a = s.screens.find(q => q !== s.currentScreen); if (a) { x = a.availLeft; y = a.availTop; w = a.availWidth; h = a.availHeight; } } catch { }
  if (navigator.userActivation && !navigator.userActivation.isActive) return false;
  open(`portes.html?mode=${mode}`, `${D.config.jeu.id}-portes`, `popup,noopener,left=${x},top=${y},width=${w},height=${h}`); return true;
}
