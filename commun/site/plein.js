// Le plein écran sur ordinateur, comme F11. Le navigateur n'accepte le plein écran qu'après un geste (clic ou touche) et le quitte à chaque
// changement de page : chaque page d'un univers le reprend donc au premier geste. Si la personne le quitte elle-même (Échap), on ne le redemande
// plus jusqu'au prochain clic sur un univers dans Arena.
const CLE = 'arena.plein', H = document.documentElement;
export const veut = () => { try { return localStorage.getItem(CLE) !== '0'; } catch { return true; } };
const note = v => { try { localStorage.setItem(CLE, v); } catch { } };
// clic sur un univers dans Arena : on (re)demande le plein écran tout de suite, dans le geste
export function demandePlein() { note('1'); if (!document.fullscreenElement) H.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => { }); }
export function pleinAuto() {
  if (!document.fullscreenEnabled || !H.requestFullscreen) return; try { if (parent !== window) return; } catch { return; }
  if (document.body.classList.contains('grand-ecran') || matchMedia('(display-mode: fullscreen)').matches) return;
  let partant = false; for (const e of ['olympe:depart', 'pagehide', 'beforeunload']) addEventListener(e, () => { partant = true; });
  document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) note('1'); else if (!partant) setTimeout(() => { if (!partant && !document.fullscreenElement) note('0'); }, 300); });
  const geste = e => { if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'F11')) return; if (!veut() || document.fullscreenElement) return; H.requestFullscreen({ navigationUI: 'hide' }).catch(() => { }); };
  addEventListener('pointerdown', geste, true); addEventListener('keydown', geste, true);
}
