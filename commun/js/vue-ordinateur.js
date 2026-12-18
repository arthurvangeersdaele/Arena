// Accueil sur ordinateur : choix du mode de jeu.
import { D, $, el, entete, etat } from './commun.js?v=57';
import { surveille } from './attente.js?v=57';
import { ciel } from './ciel.js?v=57';
import { planche, PX, PY } from './sprites.js?v=57';
import { joue } from './son.js?v=57';
export async function ouvre() {
  await entete('accueil'); ciel(); surveille(); document.body.classList.add('ordi'); const P = D.modeles, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = new URLSearchParams(location.search), venuDuQR = q.has('g') || q.has('c');
  const cl = P.filter(p => !p.legende).sort((a, b) => etat(b.id).xp - etat(a.id).xp), [A, B] = D.rivalites[0].entre.map(i => D.parId[i]);
  const pose = (g, p, x, y, t, sens = 1, n = 'repos') => { const a = planche(p)[n], i = calme ? 0 : (t * a.fps + x | 0) % a.images.length; g.save(); g.translate(x, y); g.scale(sens, 1); g.drawImage(a.images[i], -planche(p).ox, -planche(p).oy); g.restore(); };
  const marche = (g, x, y, w, h) => { g.fillStyle = D.theme.couleurs.encre; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = D.theme.couleurs.marbre; g.fillRect(x, y, w, h); g.fillStyle = D.theme.couleurs.argent; g.fillRect(x, y + 4, w, h); };
  const SCENES = {
    '1v1'(g, t) { pose(g, A, 48, 98, t); pose(g, B, 112, 98, t, -1); },
    tournoi(g, t) { [2, 9, 5, 7].forEach((k, i) => pose(g, P[k % P.length], 24 + i * 37, 98, t, i < 2 ? 1 : -1)); },
    scoreboard(g, t) { marche(g, 6, 92, 44, 30); marche(g, 110, 98, 44, 24); marche(g, 55, 82, 50, 40); pose(g, cl[1], 27, 91, t); pose(g, cl[2], 133, 97, t, -1); pose(g, cl[0], 79, 81, t, 1, 'victoire'); }
  };
  const MODES = [['1v1', 'arene.html', '1v1', "À deux, au clavier ou à la manette. Ou en solo contre les monstres."], ['tournoi', 'tournoi.html', 'Tournoi', 'À quatre, huit ou seize, pour une seule couronne.'], ['scoreboard', 'scoreboard.html', 'Scoreboard', 'Niveaux, victoires et lauriers de tout le monde.']];
  const cvs = {}, frise = el('canvas', { 'aria-label': 'Tous les personnages réunis' }), qui = el('p', {}, "Clique sur un personnage pour l'entendre.");
  $('#app').className = 'accueil'; $('#app').append(el('h1', {}, D.config.jeu.nom), venuDuQR ? el('p', { class: 'panneau' }, 'Ce QR code est prévu pour un téléphone. Scanne-le avec le téléphone de la personne concernée.') : '',
    el('nav', { class: 'modes', 'aria-label': 'Modes de jeu' }, MODES.map(([k, h, n, t]) => el('a', { href: h, class: `mode ${'m-' + k}`, onpointerenter: () => joue('tic') }, cvs[k] = el('canvas', { width: 160, height: 106, 'aria-hidden': 'true' }), el('h2', {}, n), el('p', {}, t)))), el('div', { class: 'frise' }, frise, qui));
  const PAR = 16, nb = Math.ceil(P.length / PAR); let page = 0, chg = performance.now(); const vus = () => P.slice(page * PAR, (page + 1) * PAR), va = d => { page = (page + d + nb) % nb; chg = performance.now(); };
  for (const [d, t, s] of [[-1, 'Personnages précédents', '◀'], [1, 'Personnages suivants', '▶']]) frise[d < 0 ? 'before' : 'after'](el('button', { type: 'button', class: 'tourne', 'aria-label': t, onclick: () => va(d) }, s));
  const g = frise.getContext('2d'), act = {}, N = PAR; frise.width = N * 42; frise.height = 84;
  const sous = e => vus()[Math.floor(e.offsetX / frise.clientWidth * N - (PAR - vus().length) / 2)];
  frise.onmousemove = e => { const p = sous(e); if (p) qui.textContent = `${p.nom}${p.nom_reel ? ` (${p.nom_reel})` : ''}, ${p.titre}`; }; frise.onclick = e => { const p = sous(e); if (p) { act[p.id] = performance.now(); joue('perso', p.son); qui.textContent = `${p.nom} : ${p.special.nom}`; } };
  const tour = t => {
    if (!calme && t - chg > 9000) va(1); g.clearRect(0, 0, frise.width, 84); const L = vus(), dx = (PAR - L.length) * 21; L.forEach((p, i) => { const s = planche(p), u = Math.max(0, (t - act[p.id]) / 1000), sp = u * s.special.fps < 6, a = sp ? s.special : s.repos; g.drawImage(a.images[sp ? u * a.fps | 0 : calme ? 0 : (t / 1000 * a.fps + i * 1.7 | 0) % a.images.length], i * 42 + 18 + dx - s.ox, 78 - s.oy); });
    for (const k in cvs) { const c = cvs[k].getContext('2d'); c.clearRect(0, 0, 160, 106); SCENES[k](c, t / 1000); } requestAnimationFrame(tour);
  }; requestAnimationFrame(tour);
}
