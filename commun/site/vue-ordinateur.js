// Accueil sur ordinateur, en deux étapes : que veut-on afficher, puis comment veut-on jouer.
import { mot, vitrine, D, $, el, entete, fil, deuxEcrans, surEcrans } from './commun.js?v=293';
import { centrale } from './sceau.js?v=293';
import { statut } from './officielle.js?v=293';
import { surveille } from './attente.js?v=293';
import { ciel } from './ciel.js?v=293';
import { boucle } from '../combat/boucle.js?v=293';
import { planche } from '../combat/sprites.js?v=293';
import { ouvrePortes } from './portes.js?v=293';
import { joue, joueDes } from '../combat/son.js?v=293';
export async function ouvre() {
  await entete('accueil'); ciel(); surveille(); document.body.classList.add('ordi'); const P = D.modeles, calme = matchMedia('(prefers-reduced-motion: reduce)').matches, C = D.theme.couleurs;
  const q = new URLSearchParams(location.search), venuDuQR = ['g', 'c', 'x'].some(k => q.has(k));
  const pose = (g, p, x, y, t, sens = 1, n = 'repos') => { const a = planche(p)[n], i = calme ? 0 : (t * a.fps + x | 0) % a.images.length; g.save(); g.translate(x, y); g.scale(sens, 1); g.drawImage(a.images[i], -planche(p).ox, -planche(p).oy); g.restore(); };
  const bloc = (g, x, y, w, h, c) => { g.fillStyle = C.encre; g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = c; g.fillRect(x, y, w, h); }, trait = (g, x, y, w, c = C.encre, h = 3) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const DESSINS = {
    jouer(g, t) { const [a, b] = vitrine('jouer', 2); pose(g, a, 48, 98, t); pose(g, b, 112, 98, t, -1); },
    planning(g, t) { bloc(g, 60, 16, 88, 72, C.marbre); trait(g, 60, 16, 88, C.or, 12); for (let i = 0; i < 4; i++) { const ici = (calme ? 1 : (t / 2 | 0) % 4) === i; if (ici) trait(g, 64, 33 + i * 13, 80, '#ffe08a', 11); trait(g, 68, 37 + i * 13, 13); trait(g, 87, 37 + i * 13, [48, 36, 52, 30][i], ici ? C.encre : '#8796b0'); } pose(g, vitrine('planning', 1)[0], 34, 98, t); },
    musique(g, t) { const b = calme ? 0 : Math.max(0, Math.sin(t * 6)); bloc(g, 70, 62, 84, 26, C.marbre); trait(g, 70, 62, 84, '#ffffff', 3); for (const x of [88, 136]) { g.fillStyle = C.encre; g.beginPath(); g.ellipse(x, 60, 15, 5, 0, 0, 7); g.fill(); g.fillStyle = '#a8701a'; g.beginPath(); g.ellipse(x, 59, 13, 4, 0, 0, 7); g.fill(); g.fillStyle = '#f0bf45'; g.fillRect(x - 4, 58, 7, 2); } for (let i = 0; i < 3; i++) { const y = 26 - i * 7 - b * 4; trait(g, 104 + i * 12, y, 3, C.or, 12); trait(g, 104 + i * 12, y, 8, C.or, 3); } pose(g, vitrine('musique', 1)[0], 38, 98, t); },
    ressources(g, t) { for (const [x, y, c, a] of [[92, 30, '#d4567c', -.16], [108, 25, '#3f7f6d', 0], [124, 30, '#c98a1e', .16]]) { g.save(); g.translate(x, y + 60); g.rotate(a); bloc(g, -19, -56, 38, 54, C.marbre); trait(g, -16, -53, 32, c, 34); trait(g, -11, -14, 22); trait(g, -7, -8, 14, '#8796b0'); g.restore(); } pose(g, vitrine('ressources', 1)[0], 38, 98, t); },
    arene(g, t) { const [a, b] = vitrine('arene', 2); pose(g, a, 48, 98, t); pose(g, b, 112, 98, t, -1); },
    tournoi(g, t) { const l = (x, y, w, h) => { g.fillStyle = '#fff3c9'; g.fillRect(x, y, w, h); }; l(24, 22, 3, 12); l(61, 22, 3, 12); l(24, 22, 40, 3); l(98, 22, 3, 12); l(135, 22, 3, 12); l(98, 22, 40, 3); l(43, 10, 3, 12); l(117, 10, 3, 12); l(43, 10, 77, 3); vitrine('tournoi', 4).forEach((p, i) => pose(g, p, 25 + i * 37, 98, t, i < 2 ? 1 : -1)); }
  };
  const ETAPES = {
    '': { titre: D.config.jeu.nom, choix: [['jouer', '#jouer', 'Jouer', "Ouvrir l'arène sur cet écran."], ['planning', 'planning.html', 'Planning', 'Afficher le programme de la soirée en grand.'], ['ressources', 'ressources.html', 'Ressources', 'Cartes à imprimer, listes, classement, sauvegarde.'], ['musique', 'musique.html', 'Écran musical', 'Le temple danse sur la musique du micro.']] },
    jouer: { titre: 'Jouer', choix: [['arene', 'arene.html', '1v1', 'Ouvert à tout le monde. On se présente, on se bat, on laisse la place.'], ['tournoi', 'tournoi.html', 'Tournoi', 'À quatre, huit ou seize, pour une seule couronne.']] }
  };
  const H = $('#app'), h1 = el('h1', {}), modes = el('nav', { class: 'modes', 'aria-label': 'Choix' }), portes = el('div', { class: 'ac-portes' }), place = statut(), frise = el('canvas', { 'aria-label': 'Tous les personnages réunis' }), qui = el('p', {}, "Clique sur un personnage pour l'entendre."); let cvs = {}, etape, avecPortes = true;
  H.className = 'accueil'; H.append(h1, venuDuQR ? el('p', { class: 'panneau' }, 'Ce QR code est prévu pour un téléphone. Scanne-le avec le téléphone de la personne concernée.') : '', modes, el('div', { class: 'ac-bas' }, portes, place), el('div', { class: 'frise' }, frise, qui));
  // au clic, les portes s'ouvrent sur le deuxième écran, puis le jeu s'affiche ici
  const lance = (k, h) => async e => { joueDes('choix'); if (!centrale() || !deuxEcrans() || !avecPortes || !['arene', 'tournoi'].includes(k)) return; e.preventDefault(); const ok = await ouvrePortes(k === 'arene' ? '1v1' : 'tournoi'); (window.pars || (u => location.assign(u)))(k === 'arene' && ok ? 'arene.html?portes=1' : h); };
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
