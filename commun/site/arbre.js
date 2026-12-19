// L'arbre du tournoi : deux moitiés qui avancent vers la finale, au centre. Chaque duel est une scène, sur son île ; le décor est peint d'après la place réelle des personnages, avec les morceaux d'arène d'ilots.js.
import { D, el, estBot, prenom, lieuDe } from './commun.js?v=160';
import { ilot, montagne, temple, nuee, OR } from './ilots.js?v=160';
import { U } from '../combat/univers.js?v=160';
import { detoure, anime } from '../combat/sprites.js?v=160';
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
// o : { neuf: le tirage vient d'avoir lieu, lance(r, i), revoir(), pose(k) : un son par carte qui arrive }
export function arbre(t, o) {
  const R = t.tours.length, films = [], cartes = new Map(), mer = el('canvas', { class: 'ar-decor', 'aria-hidden': 'true' });
  const qui = (m, k) => {
    const id = m[k], p = D.parId[id]; if (!p) return el('div', { class: 'ar-qui vide' }, el('span', { class: 'ar-inconnu', 'aria-hidden': 'true' }, '?'), el('span', { class: 'ar-nom' }, 'À venir')); const perdu = m[2] && m[2] !== id, bot = estBot(t, id), c = detoure(p); c.setAttribute('aria-hidden', 'true');
    return el('div', { class: `ar-qui${perdu ? ' perdu' : m[2] ? ' gagne' : ''}` }, c, el('span', { class: 'ar-nom' }, el('span', {}, p.nom), bot ? el('small', { class: 'prenom' }, 'Bot') : prenom(p)));
  };
  const carte = (r, i) => {
    const m = t.tours[r][i], pret = m[0] && m[1] && !m[2], n = el('article', { class: `ar-match${pret ? ' pret' : m[2] ? ' joue' : ''}${r === R - 1 ? ' ultime' : ''}` }, el('div', { class: 'ar-deux' }, qui(m, 0), el('span', { class: 'vs', 'aria-hidden': 'true' }, 'VS'), qui(m, 1)));
    if (pret) { const bots = estBot(t, m[0]) && estBot(t, m[1]), b = deuxFois(el('button', { type: 'button', class: 'ar-go', 'aria-label': `${D.parId[m[0]].nom} contre ${D.parId[m[1]].nom}` }, bots ? 'Regarder' : 'Combattre'), 'Confirmer', () => o.lance(r, i), v => { n.classList.toggle('arme', v); }); n.append(el('div', { class: 'ar-actions' }, b)); }
    if (o.neuf && r === 0) { n.classList.add('attend'); setTimeout(() => { n.classList.remove('attend'); n.classList.add('arrive'); o.pose?.(i); }, 700 + i * 240); } cartes.set(`${r}-${i}`, n); return n;
  };
  const cote = (r, d) => { const l = t.tours[r], k = l.length / 2; return el('section', { class: `ar-col ar-r${r}` }, el('h3', {}, R < 3 ? 'Demi-finale' : TITRES[R - 1 - r]), el('div', { class: 'ar-pile' }, Array.from({ length: k }, (_, i) => carte(r, i + d * k)))); };
  const ch = D.parId[t.champion], centre = el('section', { class: `ar-col ar-centre${ch ? ' sacre' : ''}` });
  if (ch) { const c = el('canvas', { class: 'ar-champ', 'aria-hidden': 'true' }); films.push(anime(c, ch, 'victoire')); centre.append(el('div', { class: 'ar-trone' }, couronne(c), el('h2', {}, ch.nom), estBot(t, t.champion) ? '' : prenom(ch), el('p', {}, t.laurier === false ? estBot(t, t.champion) ? "Un bot gagne : aucune fiche n'a changé." : "Tournoi d'essai : les fiches n'ont pas changé." : 'Le laurier du tournoi est sur sa fiche.'), el('button', { type: 'button', class: 'bouton', onclick: o.revoir }, 'Revoir le grand final'))); } else centre.append(couronne(el('h3', {}, 'Finale')));
  centre.append(carte(R - 1, 0)); const G = Array.from({ length: R - 1 }, (_, r) => cote(r, 0)), DR = Array.from({ length: R - 1 }, (_, r) => cote(r, 1)).reverse();
  const n = el('div', { class: `arbre ar-${t.tours[0].length * 2}`, 'aria-label': 'Arbre du tournoi' }, mer, G, centre, DR);
  const DEC = U.DECORS, ciel = DEC.find(d => d.id === D.config.vitrine?.finale) || DEC[0], lieu = (m, n) => { const l = m.slice(0, 2).filter(Boolean).map(id => DEC.find(d => d.id === lieuDe(D.parId[id]))).filter(Boolean); return l.length ? l[n % l.length] : DEC[0]; }; // chaque duel a le décor d'un des deux
  const peint = () => {
    const B = n.getBoundingClientRect(); if (!B.width) return; const bord = Math.round(B.left), bas = Math.max(0, innerHeight - B.bottom), haut = Math.round(B.top - (document.querySelector('.entete')?.getBoundingClientRect().bottom || 0)), dpr = Math.min(2, devicePixelRatio || 1), W = B.width + 2 * bord, H = B.height + bas + haut, X0 = B.left - bord, Y0 = B.top - haut; mer.style.cssText = `left:${-bord}px;top:${-haut}px;width:${W}px;height:${H}px`; mer.width = W * dpr; mer.height = H * dpr; const g = mer.getContext('2d'); g.scale(dpr, dpr);
    const pose = (c, x, y, z) => { g.imageSmoothingEnabled = z < 1; g.imageSmoothingQuality = 'high'; g.drawImage(c, Math.round(x), Math.round(y), c.width * z, c.height * z); }, de = new Map();
    for (const [k, c] of cartes) { const [r, i] = k.split('-').map(Number), a = c.querySelector('.ar-deux').getBoundingClientRect(), N = c.querySelector('.ar-nom').getBoundingClientRect(), s = c.parentNode.children[[...c.parentNode.children].indexOf(c) + 1]; de.set(k, { r, i, m: t.tours[r][i], x: a.left - X0, w: a.width, y: N.top - Y0, h: a.bottom - N.top, ph: N.top - a.top, libre: (s ? s.querySelector('.ar-deux').getBoundingClientRect().top + 6 : B.bottom + bas * .4) - a.bottom }); }
    const f = de.get(`${R - 1}-0`), fx = f.x + f.w / 2, tr = centre.querySelector('.ar-trone'), ca = tr?.querySelector('.ar-champ').getBoundingClientRect(), sol = ca ? ca.bottom - Y0 - 2 : f.y, zf = ca ? ca.height / 92 : f.ph / 72;
    // des rayons derrière le sommet
    g.save(); for (let k = 0; k < 11; k++) { const a = -Math.PI + (k + .3) * Math.PI / 11; g.fillStyle = k % 2 ? 'rgba(255,246,208,.2)' : 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(fx, sol - 60); g.lineTo(fx + Math.cos(a) * W, sol - 60 + Math.sin(a) * W); g.lineTo(fx + Math.cos(a + .16) * W, sol - 60 + Math.sin(a + .16) * W); g.fill(); } g.restore();
    const zn = Math.max(1.6, innerHeight / 330), brume = (y, c, o, s, a) => { const t = document.createElement('canvas'); t.width = W / zn + 40; t.height = 60; const q = t.getContext('2d'); for (let x = -10, k = 0; x < t.width; k++) { const l = 60 + ((k * 37 + s * 13) % 50); nuee(q, x, 26 + ((k * 23 + s * 7) % 9), l, s * 9 + k, c, o); q.fillStyle = c; q.fillRect(x - l / 2, 26, l + 20, 34); x += l * .42; } g.globalAlpha = a; pose(t, -20, y, zn); g.globalAlpha = 1; };
    brume(H - 74 * zn, '#d5e9fb', '#b5d3f0', 3, .75);
    { const zm = Math.max(1.5, zf * .75), y = f.y + f.h * .3, c = montagne(Math.min(W, f.w * 2.6) / zm, (H - y) / zm + 2, f.w * .86 / zm); pose(c, fx - c.width * zm / 2, y, zm); }
    // les chemins : une guirlande de laurier quand quelqu'un est passé, des pierres qui flottent sinon
    for (let r = 0; r < R - 1; r++) t.tours[r].forEach((m, i) => {
      const a = de.get(`${r}-${i}`), b = de.get(`${r + 1}-${i >> 1}`), gch = a.x < b.x, z = Math.max(1.5, zn * .85), P = [gch ? a.x + a.w : a.x, a.y + a.h * .35], Q = [gch ? b.x + 4 : b.x + b.w - 4, b.y + b.h * .3], mi = (P[0] + Q[0]) / 2, creux = Math.min(26, Math.abs(Q[0] - P[0]) * .3), at = u => { const v = 1 - u; return [v * v * v * P[0] + 3 * v * v * u * mi + 3 * v * u * u * mi + u * u * u * Q[0], v * v * v * P[1] + 3 * v * v * u * (P[1] + creux) + 3 * v * u * u * (Q[1] + creux) + u * u * u * Q[1]]; }, p = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x / z) * z, Math.round(y / z) * z, w * z, h * z); }, L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      if (!m[2]) { const N = Math.max(1, Math.round(L / (17 * z))); for (let k = 1; k <= N; k++) { const [x, y] = at(k / (N + 1)), e = k % 2; p(x - 2 * z, y - z, 5 + e, 3, '#6b4526'); p(x - z, y - z, 4 + e, 2, '#c4935a'); p(x - z, y - z, 4 + e, 1, '#fff2d2'); } return; }
      const N = Math.round(L / z * 1.2), F = []; for (let k = 0; k <= N; k++) { const [x, y] = at(k / N); p(x - z, y - z, 3, 3, '#10203c'); if (k % 5 === 2 && k > 2 && k < N - 2) F.push([x, y, k]); } for (const [x, y, k] of F) { const s = k % 10 === 2 ? -1 : 1; p(x - 2 * z, y + s * 3 * z - 2 * z, 5, 5, '#10203c'); } for (let k = 0; k <= N; k++) { const [x, y] = at(k / N); p(x, y, 1, 1, OR[2]); } for (const [x, y, k] of F) { const s = k % 10 === 2 ? -1 : 1; p(x - z, y + s * 3 * z - z, 3, 3, OR[3]); p(x - z, y + s * 3 * z - z, 2, 1, OR[4]); p(x + z, y + s * 3 * z + z, 1, 1, OR[2]); }
    });
    // le temple au sommet, puis le sol de la finale
    { const c = temple(ciel), z = f.w * (ca ? .92 : 1.06) / c.width; pose(c, fx - c.width * z / 2, sol - 112 * z, z); } if (ca) { const i = ilot(ciel, f.w * .8 / zf, { objets: false, grain: 5, pied: 16 }); pose(i.c, fx - i.cx * zf, sol - i.sol * zf, zf); }
    for (const q of [...de.values()].sort((a, b) => a.y - b.y)) { const fin = q === f, z = q.ph / 72, g1 = q.r * 17 + q.i * 5 + 2, L = (q.w + 18) / z, i = ilot(fin ? ciel : lieu(q.m, q.i + q.r), L, { objets: !fin, grain: g1, pied: fin ? 12 : Math.max(8, Math.min(L * .46, (q.libre + q.h * .55) / z)) }), x = q.x + q.w / 2 - i.cx * z, y = q.y - i.sol * z; pose(i.c, x, y, z);
      for (const k of [.25, .75]) if (q.m[k < .5 ? 0 : 1]) { g.fillStyle = 'rgba(14,16,44,.34)'; const X = q.x + q.w * k, w = Math.min(q.w * .2, 17 * z); for (let j = -3; j <= 3; j++) { const l = w * Math.sqrt(1 - (j / 3.6) ** 2); g.fillRect(Math.round(X - l), Math.round(q.y + (j - .5) * z * .8), Math.round(l * 2), Math.ceil(z * .8)); } }
      if (!fin) { const c = document.createElement('canvas'); c.width = 130; c.height = 24; const s = c.getContext('2d'), zc = Math.max(1.4, z * .8); nuee(s, 34, 14, 46, g1); nuee(s, 100, 16, 34, g1 + 20); pose(c, q.x + q.w / 2 - 65 * zc, q.y + q.h + Math.min(q.libre * .55, L * .22 * z), zc); } }
    brume(H - 46 * zn, '#eaf5fe', '#c3ddf5', 8, .85); brume(H - 26 * zn, '#ffffff', '#d3e6f8', 14, .95);
  };
  const ob = new ResizeObserver(peint); ob.observe(n); document.fonts.ready.then(peint); return { n, stop() { ob.disconnect(); films.forEach(f => f.stop()); } };
}
