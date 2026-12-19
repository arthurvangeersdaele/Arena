// L'arbre du tournoi : deux moitiés qui avancent vers la finale, au centre. Chaque duel est une scène, sur son île ; le décor est peint par archipel.js, d'après la place réelle des personnages.
import { D, el, estBot, prenom } from './commun.js?v=150';
import { archipel } from './archipel.js?v=150';
import { detoure, anime } from '../combat/sprites.js?v=150';
const TITRES = ['Finale', 'Demies', 'Quarts', 'Huitièmes'];
// une branche de laurier, courbée vers la droite ; l'autre est son reflet
const branche = () => { const c = el('canvas', { width: 22, height: 40, class: 'ar-branche', 'aria-hidden': 'true' }), g = c.getContext('2d'), P = new Map(), pt = (x, y, k) => P.set(`${Math.round(x)},${Math.round(y)}`, k), tige = u => [17 - Math.sin(u * 2.75 + .25) * 10.5, 36 - u * 32];
  for (let u = 0; u <= 1; u += .02) pt(...tige(u), '#9a5a10'); for (let i = 0; i < 7; i++) { const u = .06 + i * .145, [x, y] = tige(u), [a, b] = tige(u + .05), t = Math.atan2(b - y, a - x); for (const k of [-1, 1]) for (let m = 1; m < 7.5; m += .5) { const w = Math.sin(m / 7.5 * Math.PI) * 1.6, d = t + k * .75; for (let n = -w; n <= w; n += .5) pt(x + Math.cos(d) * m - Math.sin(d) * n, y + Math.sin(d) * m + Math.cos(d) * n, n * k < -.2 ? '#ffe07a' : n * k > .9 ? '#b97a18' : '#f0b93a'); } }
  for (const k of P.keys()) { const [x, y] = k.split(',').map(Number); g.fillStyle = '#10203c'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } for (const [k, v] of P) { const [x, y] = k.split(',').map(Number); g.fillStyle = v; g.fillRect(x, y, 1, 1); } return c; };
const couronne = (...c) => el('div', { class: 'ar-couronne' }, branche(), ...c, branche());
// un bouton qu'il faut toucher deux fois : le premier coup l'arme, pour quatre secondes
export function deuxFois(b, texte, f, arme) {
  const t0 = b.textContent; let t; const repos = () => { clearTimeout(t); b.textContent = t0; b.classList.remove('arme'); arme?.(false); };
  b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (b.classList.contains('arme')) { repos(); return f(); } b.textContent = texte; b.classList.add('arme'); arme?.(true); clearTimeout(t); t = setTimeout(repos, 4000); }); return b;
}
// o : { neuf: le tirage vient d'avoir lieu, lance(r, i), forfait(r, i), revoir(), pose(k) : un son par carte qui arrive }
export function arbre(t, o) {
  const R = t.tours.length, films = [], cartes = new Map(), mer = el('canvas', { class: 'ar-decor', 'aria-hidden': 'true' });
  const qui = (m, k) => {
    const id = m[k], p = D.parId[id]; if (!p) return el('div', { class: 'ar-qui vide' }, el('span', { class: 'ar-inconnu', 'aria-hidden': 'true' }, '?'), el('span', { class: 'ar-nom' }, 'À venir')); const perdu = m[2] && m[2] !== id, bot = estBot(t, id), c = detoure(p); c.setAttribute('aria-hidden', 'true');
    return el('div', { class: `ar-qui${perdu ? ' perdu' : m[2] ? ' gagne' : ''}` }, c, el('span', { class: 'ar-nom' }, el('span', {}, p.nom), bot ? el('small', { class: 'prenom' }, 'Bot') : prenom(p)), perdu && m[3] ? el('small', { class: 'ar-forfait' }, 'Forfait') : '');
  };
  const carte = (r, i) => {
    const m = t.tours[r][i], pret = m[0] && m[1] && !m[2], n = el('article', { class: `ar-match${pret ? ' pret' : m[2] ? ' joue' : ''}${r === R - 1 ? ' ultime' : ''}` }, el('div', { class: 'ar-deux' }, qui(m, 0), el('span', { class: 'vs', 'aria-hidden': 'true' }, 'VS'), qui(m, 1)));
    if (pret) { const bots = estBot(t, m[0]) && estBot(t, m[1]), ff = el('button', { type: 'button', class: 'ar-ff cache', onclick: () => o.forfait(r, i) }, 'Forfait'), b = deuxFois(el('button', { type: 'button', class: 'ar-go', 'aria-label': `${D.parId[m[0]].nom} contre ${D.parId[m[1]].nom}` }, bots ? 'Regarder' : 'Combattre'), 'Confirmer', () => o.lance(r, i), v => { n.classList.toggle('arme', v); ff.classList.toggle('cache', !v); }); n.append(el('div', { class: 'ar-actions' }, b, ff)); }
    if (o.neuf && r === 0) { n.classList.add('attend'); setTimeout(() => { n.classList.remove('attend'); n.classList.add('arrive'); o.pose?.(i); }, 700 + i * 240); } cartes.set(`${r}-${i}`, n); return n;
  };
  const cote = (r, d) => { const l = t.tours[r], k = l.length / 2; return el('section', { class: `ar-col ar-r${r}` }, el('h3', {}, R < 3 ? 'Demi-finale' : TITRES[R - 1 - r]), el('div', { class: 'ar-pile' }, Array.from({ length: k }, (_, i) => carte(r, i + d * k)))); };
  const ch = D.parId[t.champion], centre = el('section', { class: `ar-col ar-centre${ch ? ' sacre' : ''}` });
  if (ch) { const c = el('canvas', { class: 'ar-champ', 'aria-hidden': 'true' }); films.push(anime(c, ch, 'victoire')); centre.append(el('div', { class: 'ar-trone' }, couronne(c), el('h2', {}, ch.nom), estBot(t, t.champion) ? '' : prenom(ch), el('p', {}, t.laurier === false ? estBot(t, t.champion) ? "Un bot gagne : aucune fiche n'a changé." : "Tournoi d'essai : les fiches n'ont pas changé." : 'Le laurier du tournoi est sur sa fiche.'), el('button', { type: 'button', class: 'bouton', onclick: o.revoir }, 'Revoir le grand final'))); } else centre.append(couronne(el('h3', {}, 'Finale')));
  centre.append(carte(R - 1, 0)); const G = Array.from({ length: R - 1 }, (_, r) => cote(r, 0)), DR = Array.from({ length: R - 1 }, (_, r) => cote(r, 1)).reverse();
  const n = el('div', { class: `arbre ar-${t.tours[0].length * 2}`, 'aria-label': 'Arbre du tournoi' }, mer, G, centre, DR);
  const peint = () => {
    const B = n.getBoundingClientRect(); if (!B.width) return; const bord = 24, bas = Math.max(0, innerHeight - B.bottom), O = { x: B.left - bord, y: B.top }, pl = innerHeight < 620 ? 2 : Math.max(2, Math.round(innerHeight / 330)); mer.style.width = `${B.width + 2 * bord}px`; mer.style.height = `${B.height + bas}px`;
    const iles = [], de = new Map(); for (const [k, c] of cartes) { const [r, i] = k.split('-').map(Number), m = t.tours[r][i], a = c.querySelector('.ar-deux').getBoundingClientRect(), N = c.querySelector('.ar-nom').getBoundingClientRect(), suite = c.parentNode.children[[...c.parentNode.children].indexOf(c) + 1], place = r === R - 1 ? 0 : Math.min(a.width * .42, (suite ? suite.getBoundingClientRect().top : B.bottom) - a.bottom - 4);
      const q = { x: a.left - O.x, y: N.top - O.y, w: a.width, h: a.bottom - N.top, roche: place, etat: m[0] && m[1] ? m[2] ? 'joue' : 'pret' : 'vide', or: m[2] ? m[0] === m[2] ? 0 : 1 : null }; iles.push(q); de.set(k, q); }
    const liens = []; for (let r = 0; r < R - 1; r++) t.tours[r].forEach((m, i) => { const a = de.get(`${r}-${i}`), b = de.get(`${r + 1}-${i >> 1}`), g = a.x < b.x; liens.push({ a: [g ? a.x + a.w + 6 : a.x - 6, a.y + a.h / 2], b: [g ? b.x - 6 : b.x + b.w + 6, b.y + b.h / 2], fait: !!m[2] }); });
    const f = de.get(`${R - 1}-0`), tr = centre.querySelector('.ar-trone'), ca = tr?.querySelector('.ar-champ').getBoundingClientRect(), haut = ca ? ca.height : cartes.get(`${R - 1}-0`).querySelector('.ar-qui').getBoundingClientRect().height - f.h, sol = ca ? ca.bottom - O.y : f.y; if (ca) iles.push({ x: f.x + f.w * .12, y: sol, w: f.w * .76, h: 7 * pl, roche: 0, etat: 'pret', seul: true });
    archipel(mer, pl, { W: B.width + 2 * bord, H: B.height + bas, iles, liens, mont: { x: f.x + f.w / 2, y: f.y + f.h, w: f.w }, temple: { x: f.x + f.w * (ca ? .1 : .02), y: sol, w: f.w * (ca ? .8 : .96), h: haut * 1.06, toit: Math.min(f.w * .13, innerHeight * .07) } });
  };
  const ob = new ResizeObserver(peint); ob.observe(n); document.fonts.ready.then(peint); return { n, stop() { ob.disconnect(); films.forEach(f => f.stop()); } };
}
