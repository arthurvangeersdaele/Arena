// Les portes : une fenêtre sur le deuxième écran, où l'on se présente pendant que deux autres se battent. Elle parle à l'arène par un canal du navigateur.
import { D, deuxEcrans } from './commun.js?v=556';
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
// les deux écrans : le grand (de préférence l'écran externe d'un portable, sinon le plus grand) et le petit ; null sans deuxième écran ou sans la permission de gérer les fenêtres
export async function ecrans() {
  if (!deuxEcrans() || !window.getScreenDetails) return null;
  try { const s = await getScreenDetails(), l = s.screens; if (l.length < 2) return null; const aire = q => q.width * q.height, grand = (l.some(q => q.isInternal) && l.find(q => !q.isInternal)) || [...l].sort((a, b) => aire(b) - aire(a))[0]; return { grand, petit: l.find(q => q !== grand), ici: s.currentScreen }; } catch { return null; }
}
export const sur = q => q ? `left=${q.availLeft},top=${q.availTop},width=${q.availWidth},height=${q.availHeight}` : `left=${screenX + 60},top=${screenY + 60},width=${Math.min(1280, screen.availWidth - 80)},height=${Math.min(760, screen.availHeight - 80)}`;
// à appeler depuis un clic. Tournoi : tout sur le grand écran, la file d'attente sur le petit ; si on a cliqué depuis le petit écran, le tournoi s'ouvre en fenêtre sur le grand et cette fenêtre-ci devient les portes
export async function lanceTournoi(va = u => va(u)) {
  const E = await ecrans(); if (navigator.userActivation && !navigator.userActivation.isActive) return false;
  if (!E) return ouvrePortes('tournoi').then(ok => (ok && va('tournoi.html'), ok));
  if (E.ici === E.grand) { open('portes.html?mode=tournoi', `${D.config.jeu.id}-portes`, `popup,noopener,${sur(E.petit)}`); va('tournoi.html'); }
  else { open('tournoi.html', `${D.config.jeu.id}-tournoi`, `popup,noopener,${sur(E.grand)}`); va('portes.html?mode=tournoi'); }
  return true;
}
// à appeler depuis un clic. Platines : le grand écran attend sur l'écran de chargement, les réglages restent sur le petit ; si on a cliqué depuis le grand écran, les réglages s'ouvrent en fenêtre sur le petit et cette fenêtre-ci devient le grand écran
// (pas de « noopener » : les deux fenêtres doivent se voir pour que le grand écran recopie l'image des platines)
export async function lancePlatines(va = u => va(u)) {
  const E = await ecrans(); if (navigator.userActivation && !navigator.userActivation.isActive) return false;
  if (E && E.ici === E.grand) { open('musique.html', `${D.config.jeu.id}-platines`, `popup,${sur(E.petit)}`); va('musique.html?grand=1'); }
  else { open('musique.html?grand=1', `${D.config.jeu.id}-grand`, `popup,${sur(E?.grand)}`); va('musique.html'); }
  return true;
}
