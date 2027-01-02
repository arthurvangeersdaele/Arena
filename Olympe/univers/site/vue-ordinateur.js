// Accueil sur ordinateur, en deux étapes : que veut-on afficher, puis comment veut-on jouer.
import { mot, vitrine, D, $, el, entete, fil, deuxEcrans, surEcrans } from '../../../commun/site/commun.js?v=597';
import { centrale } from '../../../commun/site/sceau.js?v=597';
import { statut } from '../../../commun/site/officielle.js?v=597';
import { surveille } from '../../../commun/site/attente.js?v=597';
import { ciel } from '../../../commun/site/ciel.js?v=597';
import { boucle } from '../../../commun/combat/boucle.js?v=597';
import { planche } from '../../../commun/combat/sprites.js?v=597';
import { lancePlatines, lanceTournoi, ouvrePortes } from '../../../commun/site/portes.js?v=597';
import { joue, joueDes } from '../../../commun/combat/son.js?v=597';
export async function ouvre() {
  await entete('accueil'); ciel(); surveille(); document.body.classList.add('ordi'); const P = D.modeles, calme = matchMedia('(prefers-reduced-motion: reduce)').matches, C = D.theme.couleurs;
  const q = new URLSearchParams(location.search), venuDuQR = ['g', 'c', 'x'].some(k => q.has(k));
  const pose = (g, p, x, y, t, sens = 1, n = 'repos') => { const a = planche(p)[n], i = calme ? 0 : (t * a.fps + x | 0) % a.images.length; g.save(); g.translate(x, y); g.scale(sens, 1); g.drawImage(a.images[i], -planche(p).ox, -planche(p).oy); g.restore(); };
  const bloc = (g, x, y, w, h, c) => { g.fillStyle = C.encre; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }, trait = (g, x, y, w, c = C.encre, h = 3) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const DESSINS = {
    jouer(g, t) { const [a, b] = vitrine('jouer', 2); pose(g, a, 48, 98, t); pose(g, b, 112, 98, t, -1); },
    planning(g, t) { bloc(g, 60, 16, 88, 72, C.marbre); trait(g, 60, 16, 88, C.or, 12); for (let i = 0; i < 4; i++) { const ici = (calme ? 1 : (t / 2 | 0) % 4) === i; if (ici) trait(g, 64, 33 + i * 13, 80, '#ffe08a', 11); trait(g, 68, 37 + i * 13, 13); trait(g, 87, 37 + i * 13, [48, 36, 52, 30][i], ici ? C.encre : '#8796b0'); } pose(g, vitrine('planning', 1)[0], 34, 98, t); },
    musique(g, t) { // les platines : un dégradé de nuit de fête, une table de mixage aux deux disques qui tournent, un égaliseur qui saute, et le DJ
      for (let i = 0; i < 7; i++) { const v = calme ? .6 : .35 + .65 * Math.abs(Math.sin(t * (2.2 + i * .7) + i)), h = Math.round(6 + v * 26); trait(g, 72 + i * 11, 54 - h, 7, ['#ffd24a', '#ff8ac8', '#7fe0ff'][i % 3], h); }
      bloc(g, 64, 58, 88, 28, '#2a2350'); trait(g, 64, 58, 88, '#5b4fa0', 3);
      for (const [x, s] of [[86, 1], [130, -1]]) { for (const [R, c] of [[13, '#a79be8'], [11, '#15112e']]) { g.fillStyle = c; for (let j = -R; j <= R; j++) { const w = Math.round(Math.sqrt(R * R - j * j) * 1.4); g.fillRect(x - w, 72 + Math.round(j * .45), w * 2, 1); } } g.fillStyle = '#d8d4f0'; for (let j = -2; j <= 2; j++) g.fillRect(x - 3, 72 + j, 6, 1); const a = calme ? .6 : t * 3 * s; trait(g, x + Math.round(Math.cos(a) * 9), 72 + Math.round(Math.sin(a) * 4), 4, '#ff8ac8', 2); }
      trait(g, 104, 64, 8, '#ffd24a', 3); trait(g, 104, 76, 8, '#7fe0ff', 3);
      pose(g, vitrine('musique', 1)[0], 38, 98, t); },
    ressources(g, t) { for (const [x, y, c, a] of [[92, 30, '#d4567c', -.16], [108, 25, '#3f7f6d', 0], [124, 30, '#c98a1e', .16]]) { g.save(); g.translate(x, y + 60); g.rotate(a); bloc(g, -19, -56, 38, 54, C.marbre); trait(g, -16, -53, 32, c, 34); trait(g, -11, -14, 22); trait(g, -7, -8, 14, '#8796b0'); g.restore(); } pose(g, vitrine('ressources', 1)[0], 38, 98, t); },
    arene(g, t) { const [a, b] = vitrine('arene', 2); pose(g, a, 48, 98, t); pose(g, b, 112, 98, t, -1); },
    tournoi(g, t) { const l = (x, y, w, h) => { g.fillStyle = '#fff3c9'; g.fillRect(x, y, w, h); }; l(24, 22, 3, 12); l(61, 22, 3, 12); l(24, 22, 40, 3); l(98, 22, 3, 12); l(135, 22, 3, 12); l(98, 22, 40, 3); l(43, 10, 3, 12); l(117, 10, 3, 12); l(43, 10, 77, 3); vitrine('tournoi', 4).forEach((p, i) => pose(g, p, 25 + i * 37, 98, t, i < 2 ? 1 : -1)); }
  };
  const ETAPES = {
    '': { titre: D.config.jeu.nom, choix: [['jouer', '#jouer', 'Jouer', "Ouvrir l'arène sur cet écran."], ['planning', 'planning.html', 'Planning', 'Afficher le programme de la soirée en grand.'], ['ressources', 'ressources.html', 'Ressources', 'Cartes à imprimer, listes, classement, sauvegarde.'], ['musique', 'musique.html', 'Platines', mot('platines_texte')]] },
    jouer: { titre: 'Jouer', choix: [['arene', 'arene.html', '1v1', 'Ouvert à tout le monde. On se présente, on se bat, on laisse la place.'], ['tournoi', 'tournoi.html', 'Tournoi', 'À quatre, huit ou seize, pour une seule couronne.']] }
  };
  const H = $('#app'), h1 = el('h1', {}), modes = el('nav', { class: 'modes', 'aria-label': 'Choix' }), portes = el('div', { class: 'ac-portes' }), place = statut(), frise = el('canvas', { 'aria-label': 'Tous les personnages réunis' }), qui = el('p', {}, "Clique sur un personnage pour l'entendre."); let cvs = {}, etape, avecPortes = true;
  H.className = 'accueil'; H.append(h1, venuDuQR ? el('p', { class: 'panneau' }, 'Ce QR code est prévu pour un téléphone. Scanne-le avec le téléphone de la personne concernée.') : '', modes, el('div', { class: 'ac-bas' }, portes, place), el('div', { class: 'frise' }, frise, qui));
  // au clic, les portes s'ouvrent sur le deuxième écran, puis le jeu s'affiche ici
  // platines (n'importe quel ordinateur) : le grand écran attend, les réglages restent sur le petit ; tournoi : le tournoi sur le grand écran, la file d'attente sur le petit
  const lance = (k, h) => async e => { joueDes('choix'); const va = window.pars || (u => location.assign(u));
    if (k === 'musique' && deuxEcrans()) { e.preventDefault(); if (!await lancePlatines(va)) va(h); return; }
    if (!centrale() || !deuxEcrans() || !avecPortes || !['arene', 'tournoi'].includes(k)) return; e.preventDefault();
    if (k === 'tournoi') { if (!await lanceTournoi(va)) va(h); return; }
    const ok = await ouvrePortes('1v1'); va(ok ? 'arene.html?portes=1' : h); };
  function affiche() {
    etape = location.hash === '#jouer' ? 'jouer' : ''; const E = ETAPES[etape]; cvs = {}; h1.textContent = E.titre; document.title = etape ? `Jouer, ${D.config.jeu.nom}` : D.config.jeu.nom; $('.fil').replaceChildren(...fil(etape || 'accueil'));
    modes.className = `modes n${E.choix.length}`; modes.replaceChildren(...E.choix.map(([k, h, n, t]) => el('a', { href: h, class: `mode m-${k}`, onpointerenter: () => joue('tic'), onclick: lance(k, h) }, cvs[k] = el('canvas', { width: 160, height: 106, 'aria-hidden': 'true' }), el('h2', {}, n), el('p', {}, t)))); majPortes();
  }
  function majPortes() { // le deuxième écran change ce qui est proposé, pas les étapes
    portes.parentNode.classList.toggle('cache', etape !== 'jouer'); if (etape !== 'jouer') return; portes.classList.toggle('cache', !centrale());
    portes.replaceChildren(...(deuxEcrans() ? [el('label', { class: 'rg-opt' }, el('input', { type: 'checkbox', checked: avecPortes ? '' : null, onchange: e => avecPortes = e.target.checked }), mot('portes_option'))] : [el('span', {}, "Branche un deuxième écran, en « étendre ces affichages », pour y ouvrir les portes et leur file d'attente.")]));
  }
  addEventListener('hashchange', () => { affiche(); modes.querySelector('a')?.focus({ preventScroll: true }); }); surEcrans(majPortes); addEventListener('officielle', majPortes); affiche();

  const PAR = 16, nb = () => Math.ceil(P.length / PAR); let page = 0, chg = performance.now(); const vus = () => P.slice(page * PAR, (page + 1) * PAR), va = d => { page = (page + d + nb()) % nb(); chg = performance.now(); };
  for (const [d, t, s] of [[-1, 'Personnages précédents', el('span', { class: 'jalon g' })], [1, 'Personnages suivants', el('span', { class: 'jalon d' })]]) frise[d < 0 ? 'before' : 'after'](el('button', { type: 'button', class: 'tourne', 'aria-label': t, onclick: () => va(d) }, s));
  const g = frise.getContext('2d'), act = {}; frise.width = PAR * 42; frise.height = 84;
  const sous = e => vus()[Math.floor(e.offsetX / frise.clientWidth * PAR - (PAR - vus().length) / 2)];
  frise.onmousemove = e => { const p = sous(e); if (p) qui.textContent = `${p.nom}${p.nom_reel ? ` (${p.nom_reel})` : ''}, ${p.titre}`; }; frise.onclick = e => { const p = sous(e); if (p) { act[p.id] = performance.now(); joue('perso', p.son); qui.textContent = `${p.nom} : ${p.special.nom}`; } };
  const tour = t => {
    if (!calme && t - chg > 9000) va(1); g.clearRect(0, 0, frise.width, 84); const L = vus(), dx = (PAR - L.length) * 21; L.forEach((p, i) => { const s = planche(p), u = Math.max(0, (t - act[p.id]) / 1000), sp = u * s.special.fps < 6, a = sp ? s.special : s.repos; g.drawImage(a.images[sp ? u * a.fps | 0 : calme ? 0 : (t / 1000 * a.fps + i * 1.7 | 0) % a.images.length], i * 42 + 18 + dx - s.ox, 78 - s.oy); });
    for (const k in cvs) { const c = cvs[k].getContext('2d'); c.clearRect(0, 0, 160, 106); DESSINS[k](c, t / 1000); }
  }; boucle(tour);
}
