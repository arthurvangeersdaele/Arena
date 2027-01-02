// Le grand écran des platines : une fenêtre sur le deuxième écran.
// En attendant le spectacle, l'écran de chargement de l'Olympe, sans les nuages, dont les étoiles s'allument en boucle.
// Pendant le spectacle, l'image des platines, recopiée à chaque trame depuis la fenêtre des réglages (même site, même navigateur) : rien n'est calculé deux fois.
import { D, el } from './commun.js?v=597';
export function grandEcran() {
  document.title = `Grand écran, ${D.config.jeu.nom}`; document.body.className = 'grand-ecran';
  const c = el('canvas', { class: 'ge-image', 'aria-label': 'Le grand écran des platines' }), g = c.getContext('2d'), astuce = el('p', { class: 'ge-astuce' }, 'Un clic sur cet écran : plein écran');
  const fond = document.createElement('canvas'), fg = fond.getContext('2d');
  (document.querySelector('main') || document.body).replaceChildren(c, astuce);
  // la fenêtre des réglages : celle qui nous a ouverts, ou celle que nous avons ouverte (elle se signale en se posant dans window.__source)
  const source = () => { for (const w of [window.__source, window.opener]) { try { if (w && !w.closed && w.__platines) return w.__platines; } catch { } } return null; };
  // un battement : les réglages savent qu'un grand écran est là
  const ch = new BroadcastChannel(`${D.config.jeu.id}.platines`); setInterval(() => ch.postMessage({ de: 'grand', t: 'la' }), 1000); addEventListener('pagehide', () => ch.postMessage({ de: 'grand', t: 'parti' }));
  const taille = () => { c.width = innerWidth; c.height = innerHeight; }; addEventListener('resize', taille); taille();
  addEventListener('click', () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => { }); });
  let repos = 0; addEventListener('pointermove', () => { repos = performance.now(); document.body.classList.remove('ge-calme'); });
  const boucle = t => {
    requestAnimationFrame(boucle); const P = source(), W = c.width, H = c.height; g.imageSmoothingEnabled = false;
    astuce.classList.toggle('cache', !!document.fullscreenElement); if (t - repos > 2500) document.body.classList.add('ge-calme');
    if (P?.scene) { const im = P.image, k = Math.min(W / im.width, H / im.height), w = Math.round(im.width * k), h = Math.round(im.height * k); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.drawImage(im, (W - w) >> 1, (H - h) >> 1, w, h); return; }
    // l'attente : le ciel du chargement à sa résolution de pixels, agrandi sans flou ; les étoiles s'allument une à une, puis tout recommence
    const e = Math.max(1, Math.round(Math.min(W, H) / 300)), fw = Math.ceil(W / e), fh = Math.ceil(H / e); if (fond.width !== fw || fond.height !== fh) { fond.width = fw; fond.height = fh; }
    if (window.cielChargement) { window.cielChargement(fg, fw, fh, (t / 4200) % 1.18, t); g.drawImage(fond, 0, 0, fw * e, fh * e); } else { g.fillStyle = '#58a9ea'; g.fillRect(0, 0, W, H); }
  };
  requestAnimationFrame(boucle);
}
