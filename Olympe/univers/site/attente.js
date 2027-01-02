// Écran d'attente de l'ordinateur central : les personnages défilent, avec le classement, le prochain combat et le planning.
// Il s'ouvre seul quand personne ne touche à rien, ou avec « Écran d'attente » en haut. N'importe quelle touche le ferme.
import { D, el, etat, niveau, tournoi, qr, prenom } from '../../../commun/site/commun.js?v=597';
import * as MA from '../../../commun/site/messages-attente.js?v=597';
import { centrale } from '../../../commun/site/sceau.js?v=597';
import { liste as paiements, qrPaiement, iban } from '../../../commun/site/paiements.js?v=597';
import { U } from '../../../commun/combat/univers.js?v=597';
import { boucle } from '../../../commun/combat/boucle.js?v=597';
import { planche } from '../../../commun/combat/sprites.js?v=597';
import { suis, etatPlanning, dans, heure, maintenant } from '../../../commun/site/planning.js?v=597';
let ouvert = null; export const enVeille = () => !!ouvert;
const hasard = (a, b) => a + Math.random() * (b - a), tete = p => { const P = planche(p), c = el('canvas', { width: 24, height: 24, 'aria-hidden': 'true' }); c.getContext('2d').drawImage(P.repos.images[0], -(P.ox - 10), -(P.oy - 58)); return c; };
const qui = p => el('span', { class: 'a-qui' }, tete(p), el('span', {}, el('b', {}, p.nom), prenom(p)));

// ---------- panneaux qui se suivent ----------
const NOMS = ['Finale', 'Demi-finale', 'Quart de finale', 'Huitième de finale'];
function prochain() { const t = tournoi.lit(); if (!t || t.champion) return null; for (let r = 0; r < t.tours.length; r++) for (const m of t.tours[r]) if (m[0] && m[1] && !m[2]) return { a: D.parId[m[0]], b: D.parId[m[1]], nom: NOMS[t.tours.length - 1 - r] }; return null; }
const grand = p => { const c = el('canvas', { width: 112, height: 100 }); c.getContext('2d').drawImage(planche(p).repos.images[0], 0, 0); return c; };
const face = (a, b, titre, pied) => el('section', { class: 'a-face' }, el('h2', {}, titre), el('div', {}, el('figure', {}, grand(a), el('figcaption', {}, a.nom, prenom(a))), el('span', { class: 'vs' }, 'VS'), el('figure', {}, grand(b), el('figcaption', {}, b.nom, prenom(b)))), pied ? el('p', {}, pied) : null);
const PANNEAUX = {
  prochain: () => { const m = prochain(); return m && face(m.a, m.b, m.nom, MA.mot('prochain', 'texte')); },
  classement: () => { if (!centrale()) return null; const L = D.personnages.map(p => ({ p, e: etat(p.id) })).filter(x => x.e.combats && !x.p.legende).sort((a, b) => b.e.xp - a.e.xp).slice(0, 5); return L.length > 1 && el('section', {}, el('h2', {}, MA.mot('classement', 'titre')), el('ol', { class: 'a-rang' }, L.map(({ p, e }, i) => el('li', {}, el('b', {}, String(i + 1)), qui(p), el('span', {}, `Niveau ${niveau(e.xp)}`), el('span', {}, `${e.victoires} victoire${e.victoires > 1 ? 's' : ''}`))))); },
  champion: () => { const t = tournoi.lit(), p = t?.champion && D.parId[t.champion]; return p && el('section', { class: 'a-face' }, el('h2', {}, MA.mot('champion', 'titre')), el('div', {}, el('figure', {}, grand(p), el('figcaption', {}, p.nom, prenom(p))))); },
  rivalite: () => { const r = D.rivalites.filter(r => r.entre.every(i => D.modeles.includes(D.parId[i]))), x = r[Math.random() * r.length | 0]; return x && face(...x.entre.map(i => D.parId[i]), x.annonce, `${D.parId[x.entre[0]].nom} : « ${x.repliques[x.entre[0]]} »`); },
  fiche: () => el('section', { class: 'a-scan' }, qr(new URL('./', location.href).href, 'QR code du site'), el('div', {}, el('h2', {}, MA.mot('fiche', 'titre')), el('p', {}, MA.mot('fiche', 'texte')))),
  paiement: () => { const l = paiements(); if (!l.length) return null; const p = l[tourPaie++ % l.length]; return el('section', { class: 'a-scan a-paie' }, qrPaiement(p), el('div', {}, el('h2', {}, p.titre), p.description ? el('p', {}, p.description) : '', el('p', { class: 'a-iban' }, 'Par virement : ', iban(p.iban)))); },
};
// un message écrit dans Ressources
const perso = m => el('section', { class: 'a-perso' }, m.titre ? el('h2', {}, m.titre) : '', m.texte ? el('p', {}, m.texte) : '');
// la liste du moment : les panneaux cochés, puis les messages écrits, chacun avec sa durée
const programme = () => { const r = MA.reglages(); return [...MA.FIXES.filter(([id]) => r.fixes[id].actif).map(([id]) => ({ f: PANNEAUX[id], duree: r.fixes[id].duree })), ...r.perso.filter(m => m.actif && (m.titre || m.texte)).map(m => ({ f: () => perso(m), duree: m.duree }))]; };
let tourPaie = 0;

export async function attente() {
  if (ouvert) return; const { DECORS } = U;
  const c = el('canvas', { 'aria-hidden': 'true' }), carte = el('div', { class: 'a-carte', 'aria-live': 'off' }), h = el('time', {}), ev = el('div', { class: 'a-ev' }), O = el('div', { class: 'attente', role: 'dialog', 'aria-label': "Écran d'attente" }, c, el('h1', {}, D.config.jeu.nom), carte, el('div', { class: 'a-bas' }, h, ev, el('span', {}, 'Appuie sur une touche pour jouer')));
  document.body.append(O); document.body.classList.add('veille'); const g = c.getContext('2d'), fond = el('canvas', { width: 640, height: 360 }), f = fond.getContext('2d'); let dec, sol, num = Math.random() * DECORS.length | 0, vif = true, av = 0, tp = 0, plan = [], verrou;
  const change = () => { dec = DECORS[num++ % DECORS.length]; sol = el('canvas', { width: 640, height: 360 }); const q = sol.getContext('2d'), z = []; q.drawImage(dec.fond(), 0, 0); dec.COLONNES.forEach(([x, y], i) => { if (y < 230) z.push([y, dec.colonne(i), x - 23, y - 86]); }); dec.ARBRES.forEach(([r, s, x, y]) => { const a = dec.arbre(r, s); if (y < 230) z.push([y, a, x - (a.width >> 1), y - a.height + 3]); }); z.sort((a, b) => a[0] - b[0]).forEach(([, i, x, y]) => q.drawImage(i, x, y)); };
  // défilé : quatre ou cinq personnages traversent, certains s'arrêtent pour montrer un coup
  let file = [...D.modeles].sort(() => Math.random() - .5); const gens = [], entre = x => { const p = file.shift(), s = Math.random() < .5 ? 1 : -1; file.push(p); gens.push({ p, s, x: x ?? (s > 0 ? -70 : 710), y: hasard(285, 303), v: hasard(19, 30), nom: 'marche', t: 0, geste: hasard(3, 12) }); }; for (let i = 0; i < 4; i++) entre(90 + i * 150);
  const dessine = t => {
    if (!vif) return arrete(); if (t - av < 32) return; const dt = Math.min(.1, (t - av) / 1000), T = t / 1000; av = t;
    const W = innerWidth, H = innerHeight, k = Math.max(W / 640, H / 360), X = (W - 640 * k) / 2, Y = H - 360 * k; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    if (T - tp > .07) { tp = T; f.clearRect(0, 0, 640, 360); dec.lointain(f, T, 0, 0, { x: 320 + Math.sin(T * .2) * 40, y: 200, z: 1 }); f.drawImage(sol, 0, 0); if (dec.nuit()) { f.fillStyle = 'rgba(12,14,44,.4)'; f.fillRect(0, 108, 640, 252); } dec.anime(f, T, 0); }
    g.imageSmoothingEnabled = false; g.drawImage(fond, X, Y, 640 * k, 360 * k); const corps = Math.max(14, H * .024), petit = Math.max(12, H * .019);
    for (const q of gens) {
      const P = planche(q.p); q.t += dt; if (q.nom === 'marche') { q.x += q.s * q.v * dt; q.geste -= dt; if (q.geste < 0 && q.x > 90 && q.x < 550) { q.nom = Math.random() < .35 ? 'victoire' : Math.random() < .5 ? 'attaque' : 'special'; q.t = 0; q.geste = hasard(7, 16); } } else if (q.t > (q.nom === 'victoire' ? 1.8 : P[q.nom].images.length / P[q.nom].fps)) { q.nom = 'marche'; q.t = 0; }
    }
    for (let i = gens.length; i--;) if (gens[i].x < -80 || gens[i].x > 720) gens.splice(i, 1); if (gens.length < 5 && Math.random() < dt * .5) entre();
    for (const q of [...gens].sort((a, b) => a.y - b.y)) {
      const P = planche(q.p), a = P[q.nom], i = a.images[Math.floor(q.t * a.fps) % a.images.length], x = X + q.x * k, y = Y + q.y * k, s = 1.5 * k; g.fillStyle = 'rgba(8,10,28,.34)'; g.fillRect(x - 24 * s, y - 2 * s, 48 * s, 4 * s); g.fillRect(x - 18 * s, y - 3 * s, 36 * s, 6 * s);
      g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(q.s, 1); g.drawImage(i, -P.ox * s, -P.oy * s, i.width * s, i.height * s); g.restore();
      g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#10203c'; const e = (tx, yy, n, coul) => { g.font = `${n}px ${getComputedStyle(document.body).fontFamily}`; g.lineWidth = n * .34; g.strokeText(tx, x, yy); g.fillStyle = coul; g.fillText(tx, x, yy); }; e(q.p.nom, y + corps * 1.2, corps, '#ffd24a'); if (q.p.nom_reel) e(q.p.nom_reel, y + corps * 1.2 + petit * 1.15, petit, '#ffffff');
    }
  };
  let n = 0, a1 = 0; const tourne = () => { const L = programme(); let s, du = MA.DUREE; for (let i = 0; i < L.length && !s; i++) { const x = L[n++ % L.length]; s = x.f(); du = x.duree; } if (s) { s.classList.add('panneau'); carte.replaceChildren(s); carte.classList.remove('cache'); } else carte.classList.add('cache'); if (n % 3 === 0 || !dec) change(); clearTimeout(a1); a1 = setTimeout(tourne, du * 1000); };
  change(); tourne(); const arrete = boucle(dessine);
  const maj = () => { h.textContent = heure(maintenant() | 0); const { suivant, enCours } = etatPlanning(plan); ev.replaceChildren(...(suivant ? [el('small', {}, `À suivre, ${dans(suivant)}`), el('b', {}, `${heure(suivant.t)}  ${suivant.nom}`)] : enCours ? [el('small', {}, 'En ce moment'), el('b', {}, enCours.nom)] : [])); };
  maj(); const a2 = setInterval(maj, 5000), fin = suis({ maj(l) { plan = l; maj(); }, change() { }, bientot() { } }); navigator.wakeLock?.request('screen').then(v => vif ? verrou = v : v.release()).catch(() => { });
  const ferme = e => { e?.preventDefault(); e?.stopImmediatePropagation(); vif = false; clearTimeout(a1); clearInterval(a2); fin(); verrou?.release(); O.remove(); document.body.classList.remove('veille'); for (const t of ['keydown', 'pointerdown']) removeEventListener(t, ferme, true); ouvert = null; touche(); };
  ouvert = ferme; for (const t of ['keydown', 'pointerdown']) addEventListener(t, ferme, true);
}

// ---------- ouverture automatique ----------
let dernier = Date.now(); const touche = () => { dernier = Date.now(); };
// occupe() : vrai tant qu'il ne faut pas interrompre ; delai() : secondes sans activité
export function surveille({ occupe = () => false, delai = () => D.config.attente_apres } = {}) {
  for (const t of ['keydown', 'pointerdown', 'pointermove', 'wheel']) addEventListener(t, touche, { capture: true, passive: true });
  setInterval(() => { const pad = [...(navigator.getGamepads?.() || [])].some(p => p && (p.buttons.some(b => b.pressed) || p.axes.some(v => Math.abs(v) > .5))); if (pad) { touche(); ouvert?.(); } if (occupe()) touche(); else if (!ouvert && !document.hidden && Date.now() - dernier > delai() * 1000) attente(); }, 250);
}
