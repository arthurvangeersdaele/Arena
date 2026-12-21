// La Corne d'abondance sur le téléphone : l'annonce des lots, un jeu de chance tiré au hasard parmi quatre, puis le résultat (gagné, perdu, ou un gage que la clé de l'arène valide).
// Le résultat ne dépend pas du jeu ni du doigt : tirage() l'a fixé d'après le QR code et le personnage. Le jeu ne fait que le dévoiler.
import { D, el } from './commun.js?v=217';
import { objetDe, tirage, lotNumero, trouves, note, ajoute, equipe, CHANCE } from './tresors.js?v=217';
import { dessineObjet } from '../combat/parure.js?v=217';
import { NIVEAUX } from '../combat/artefacts.js?v=217';
import { objet } from '../combat/dessins/objets.js?v=217';
import { pal, css, corps, disqueP } from '../combat/matiere.js?v=217';
import { boucle } from '../combat/boucle.js?v=217';
const TAU = 6.2832, un = n => Math.round(1 / n), toile = (w, h, c) => el('canvas', { width: w, height: h, class: c }), vignette = (o, p, n = 64) => { const c = toile(n, n, 'cr-objet'); let fin = false; const st = boucle(t => { if (!c.isConnected) { if (fin) st?.(); fin = true; } dessineObjet(c.getContext('2d'), o, p, n, t / 1000); }); return c; };
const px = (g, x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
// la Corne d'abondance, dessinée comme les autres objets du jeu (matière, volume, contour d'encre) ; quelques éclats d'or scintillent autour ; t en secondes
const ORM = pal(['#2a1606', '#5a3208', '#8a5410', '#b97c1c', '#dca232', '#f0c24e', '#fbe08a', '#fff6d0']), BRUN = pal(['#22140a', '#43290f', '#6b4518', '#93652a', '#b98a45', '#d8b273', '#eed6a6', '#fbf1da']);
export function corne(g, W, H, t) {
  g.clearRect(0, 0, W, H); const k = W / 230, lisse = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; objet(g, 'corne', W * .46, H * .5 + Math.round(Math.sin(t * 1.6) * 1.5) * k, k, BRUN, ORM); g.imageSmoothingEnabled = lisse;
  const z = W / 160; for (let i = 0; i < 6; i++) { const a = t * 1.1 + i * 1.05, v = (Math.sin(t * 3.2 + i * 2.1) + 1) / 2; if (v < .45) continue; g.globalAlpha = v; const x = Math.round((80 + Math.cos(a) * 62) * z), y = Math.round((58 + Math.sin(a * 1.3) * 42) * z), u = Math.max(1, Math.round(z)); g.fillStyle = i % 2 ? '#fff2b0' : '#f0b93a'; g.fillRect(x, y - 2 * u, u, 5 * u); g.fillRect(x - 2 * u, y, 5 * u, u); } g.globalAlpha = 1;
}
// les matières des jeux : bois, métal, pierre, et un peu de lierre — les mêmes rampes que les objets du jeu
const BOIS = pal(['#1d120a', '#352112', '#53361e', '#75502e', '#976c42', '#b98f62', '#d9b78e', '#f3e0c4']), PIERRE = pal(['#3a2e22', '#5e4d3a', '#86705a', '#a8927a', '#c4b096', '#dccab0', '#eee2cc', '#faf4e8']), LIERRE = pal(['#16210f', '#26381a', '#3b5526', '#567536', '#78964c', '#a0b673', '#cbd8a4', '#f0f4da']), ARGENT = pal(['#1e2430', '#3a4458', '#5e6a80', '#8693a8', '#aab6c8', '#cdd6e2', '#e8eef5', '#ffffff']), OCRE = pal(['#200808', '#45100e', '#701c16', '#9c2c1e', '#b8462a', '#d06a42', '#e89b74', '#f8d6c2']), ENCRE = '#24140a';
const K = css;
// contour d'encre autour de tout ce que f() dessine, comme pour les objets du jeu
function encre(w, h, f) { const t = toile(w, h), q = t.getContext('2d'); f(q); const o = toile(w, h), r = o.getContext('2d'); r.drawImage(t, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = ENCRE; r.fillRect(0, 0, w, h); const c = toile(w, h), g = c.getContext('2d'); for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(o, u, v); g.drawImage(t, 0, 0); return c; }
// un bloc taillé : pierre ou bois, éclairé par le haut et la gauche ; veines : fil du bois
function bloc(q, x, y, w, h, P, veines) { px(q, x, y, w, h, K(P, 4)); px(q, x, y, w, 2, K(P, 6)); px(q, x, y, 2, h, K(P, 5)); px(q, x, y + h - 2, w, 2, K(P, 2)); px(q, x + w - 2, y, 2, h, K(P, 3)); for (let i = 0; i < w * h / 40; i++) px(q, x + 2 + (i * 37 % Math.max(1, w - 4)), y + 2 + (i * 53 % Math.max(1, h - 4)), veines ? 5 : 1, 1, K(P, i % 3 ? 3 : 5)); }
function lierre(q, x, y, n, d = 1) { for (let i = 0; i < n; i++) { const X = x + Math.round(Math.sin(i * 1.3) * 3) * d, Y = y + i * 4; px(q, X, Y, 1, 4, K(LIERRE, 2)); const c = i % 2 ? -d : d; px(q, X + c * 2 - 1, Y + 1, 3, 3, K(LIERRE, 3 + i % 2)); px(q, X + c * 2, Y + 1, 1, 1, K(LIERRE, 5)); } }
const piece = (q, x, y, r = 5) => { disqueP(q, x, y, r, K(ORM, 2), .62); disqueP(q, x, y - 1, r - 1, K(ORM, 5), .62); px(q, x - r + 2, y - 2, 2, 1, K(ORM, 7)); };
const SECTEURS = [['gagne', 'GAGNÉ'], ['perdu', 'PERDU'], ['gage', 'GAGE'], ['perdu', 'PERDU'], ['gagne', 'GAGNÉ'], ['perdu', 'PERDU'], ['gage', 'GAGE'], ['perdu', 'PERDU']], TEINTE = { gagne: [ORM, ENCRE], perdu: [BOIS, '#f3e0c4'], gage: [OCRE, '#fbe9d8'] };
// les quatre jeux : chacun appelle fini() quand le résultat est dévoilé
const JEUX = {
  urnes(zone, x, fini, son) { // trois urnes de bronze sur des socles de pierre : celle qu'on touche se brise
    const C = toile(240, 120, 'cr-jeu'), g = C.getContext('2d'); let choisie = -1, t0 = 0, bris = false;
    const socles = encre(240, 120, q => { for (let i = 0; i < 3; i++) { const cx = 40 + i * 80; bloc(q, cx - 24, 86, 48, 6, PIERRE); bloc(q, cx - 19, 92, 38, 20, PIERRE); bloc(q, cx - 24, 111, 48, 6, PIERRE); px(q, cx - 13, 97, 26, 1, K(PIERRE, 2)); px(q, cx - 13, 105, 26, 1, K(PIERRE, 6)); } lierre(q, 18, 88, 6, 1); lierre(q, 221, 90, 5, -1); lierre(q, 100, 108, 2, 1); });
    const urne = encre(60, 70, q => { corps(q, 30, 66, 1, [[0, -4, 7, 0, -1, 9], [0, -26, 14, 0, -16, 16], [0, -36, 8, 0, -40, 6], [0, -44, 5, 0, -50, 5], [-7, -53, 2, 7, -53, 2], [-13, -38, 2, -18, -28, 2.4], [13, -38, 2, 18, -28, 2.4]], ORM); for (let k = -10; k <= 10; k += 4) { px(q, 30 + k, 44, 2, 2, K(ORM, 1)); px(q, 32 + k, 42, 2, 2, K(ORM, 1)); } px(q, 16, 47, 28, 1, K(ORM, 2)); });
    const dessine = t => { g.clearRect(0, 0, 240, 120); g.drawImage(socles, 0, 0); for (let i = 0; i < 3; i++) { const cx = 40 + i * 80, cy = 86, u = t0 ? t - t0 : 0; if (i === choisie && u > .55) { const v = Math.min(1, (u - .55) * 3);
          if (x.issue === 'gagne') { for (let k = 0; k < 5; k++) piece(g, cx - 12 + k * 6, cy - 3 - (k % 2) * 3); g.globalAlpha = .5 * (1 - v * .5); disqueP(g, cx, cy - 10, 18, '#ffe9a0'); g.globalAlpha = 1; }
          else if (x.issue === 'gage') { px(g, cx - 9, cy - 13, 18, 12, K(BOIS, 5)); px(g, cx - 9, cy - 13, 18, 2, K(BOIS, 6)); disqueP(g, cx + 4, cy - 5, 4, K(OCRE, 3)); disqueP(g, cx + 3, cy - 6, 2, K(OCRE, 5)); }
          else { g.globalAlpha = 1 - v; for (let k = 0; k < 6; k++) disqueP(g, cx - 12 + k * 5, cy - 6 - v * 10 - (k % 3) * 3, 4 + v * 3, K(PIERRE, 5)); g.globalAlpha = 1; }
          for (let k = 0; k < 9; k++) { const a = -2.6 + k * .65, d = 8 + v * 34; px(g, cx + Math.cos(a) * d - 2, cy - 22 + Math.sin(a) * d + v * v * 30, 4, 3, K(ORM, k % 2 ? 3 : 5)); } continue; }
        const s = i === choisie ? Math.round(Math.sin(t * 55) * 2) : 0; g.drawImage(urne, cx - 30 + s, cy - 66); } };
    const st = boucle(t => { if (!C.isConnected) return st?.(); dessine(t / 1000); if (choisie >= 0 && !t0) t0 = t / 1000; if (t0 && !bris && t / 1000 - t0 > .55) { bris = true; son.joue('cr_brise'); } if (t0 && t / 1000 - t0 > 1.3 && !C.dataset.fait) { C.dataset.fait = 1; fini(); } });
    C.onclick = e => { if (choisie >= 0) return; const b = C.getBoundingClientRect(); choisie = Math.max(0, Math.min(2, Math.floor((e.clientX - b.left) / b.width * 3))); son.joue('cr_secoue'); navigator.vibrate?.(60); };
    zone.append(C, el('p', {}, 'Touche une urne.'));
  },
  roue(zone, x, fini, son) { // la roue de la Fortune : bois peint et doré, jante de bronze cloutée
    const C = toile(200, 200, 'cr-jeu'), g = C.getContext('2d'), n = SECTEURS.length, cibles = SECTEURS.flatMap((s, i) => s[0] === x.issue ? [i] : []), fin = cibles[Math.floor(Math.random() * cibles.length)]; let a = 0, t0 = 0, A = 0, cran = 0;
    const roue = toile(200, 200), q = roue.getContext('2d'); q.translate(100, 100); for (let i = 0; i < n; i++) { const [P, ec] = TEINTE[SECTEURS[i][0]]; for (const [r, k] of [[84, 3], [70, 4], [44, 5]]) { q.fillStyle = K(P, k); q.beginPath(); q.moveTo(0, 0); q.arc(0, 0, r, i * TAU / n, (i + 1) * TAU / n); q.fill(); } q.strokeStyle = K(P, 2); q.lineWidth = 1; for (let k = 0; k < 4; k++) { const b = (i + .2 + k * .2) * TAU / n; q.beginPath(); q.moveTo(Math.cos(b) * 20, Math.sin(b) * 20); q.lineTo(Math.cos(b) * 80, Math.sin(b) * 80); q.stroke(); } q.save(); q.rotate((i + .5) * TAU / n); q.fillStyle = ec; q.font = '13px "Jersey 20", sans-serif'; q.textAlign = 'right'; q.fillText(SECTEURS[i][1], 76, 5); q.restore(); }
    q.strokeStyle = ENCRE; q.lineWidth = 2; for (let i = 0; i < n; i++) { const b = i * TAU / n; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(b) * 86, Math.sin(b) * 86); q.stroke(); }
    for (const [r, w, c] of [[90, 9, K(ORM, 3)], [89, 3, K(ORM, 6)], [94.5, 2, ENCRE], [85, 2, ENCRE]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.stroke(); }
    for (let i = 0; i < 16; i++) { const b = i * TAU / 16; disqueP(q, Math.cos(b) * 90, Math.sin(b) * 90, 2.6, ENCRE); disqueP(q, Math.cos(b) * 90 - .5, Math.sin(b) * 90 - .5, 1.6, K(ORM, 6)); }
    disqueP(q, 0, 0, 15, ENCRE); disqueP(q, 0, 0, 13, K(ORM, 3)); disqueP(q, -2, -2, 9, K(ORM, 5)); disqueP(q, -4, -4, 3, K(ORM, 7));
    const fleche = encre(40, 40, q => { q.translate(20, 4); bloc(q, -9, -2, 18, 8, PIERRE); q.fillStyle = K(ORM, 3); q.beginPath(); q.moveTo(-8, 6); q.lineTo(8, 6); q.lineTo(0, 26); q.fill(); q.fillStyle = K(ORM, 6); q.beginPath(); q.moveTo(-5, 7); q.lineTo(-1, 7); q.lineTo(0, 20); q.fill(); lierre(q, 9, -2, 2, 1); });
    const dessine = () => { g.clearRect(0, 0, 200, 200); g.save(); g.translate(100, 104); g.rotate(a); g.drawImage(roue, -100, -100); g.restore(); g.drawImage(fleche, 80, -2); };
    const lance = () => { if (t0) return; t0 = performance.now(); A = TAU * 5 + (-Math.PI / 2 - (fin + .5) * TAU / n) % TAU + TAU; son.joue('cr_lance'); };
    const st = boucle(t => { if (!C.isConnected) return st?.(); if (t0) { const u = Math.min(1, (t - t0) / 4200); a = A * (1 - (1 - u) ** 3); const k = Math.floor(a / (TAU / n)); if (k !== cran) { cran = k; son.joue('cr_cran', k); } if (u >= 1 && !C.dataset.fait) { C.dataset.fait = 1; fini(); } } dessine(); });
    C.onclick = lance; zone.append(C, el('button', { type: 'button', class: 'bouton', onclick(e) { e.target.disabled = true; lance(); } }, 'Lancer la roue'));
  },
  grattage(zone, x, fini, son) { // une tablette de pierre dans un cadre de bois : on gratte la poussière de marbre
    const C = toile(240, 120, 'cr-jeu'), g = C.getContext('2d'), mot = { gagne: 'GAGNÉ !', perdu: 'PERDU…', gage: 'UN GAGE !' }[x.issue]; let fait = false;
    const dessous = toile(240, 120), u = dessous.getContext('2d'); bloc(u, 0, 0, 240, 120, PIERRE); px(u, 12, 12, 216, 96, K(PIERRE, 2)); u.font = '40px "Caesar Dressing", serif'; u.textAlign = 'center'; u.fillStyle = ENCRE; u.fillText(mot, 121, 78); u.fillStyle = x.issue === 'perdu' ? K(PIERRE, 6) : x.issue === 'gage' ? K(OCRE, 6) : K(ORM, 5); u.fillText(mot, 120, 76);
    const voile = toile(240, 120), q = voile.getContext('2d'); for (let y = 12; y < 108; y += 3) for (let i = 12; i < 228; i += 3) { q.fillStyle = K(PIERRE, [5, 6, 5, 4, 6, 5][(i * 7 + y * 3 + (i * y) % 7) % 6]); q.fillRect(i, y, 3, 3); } q.fillStyle = K(PIERRE, 3); q.font = '18px "Jersey 20", sans-serif'; q.textAlign = 'center'; q.fillText('Gratte ici', 120, 66);
    const cadre = encre(240, 120, k => { for (const [X, Y, W, H] of [[0, 0, 240, 12], [0, 108, 240, 12], [0, 12, 12, 96], [228, 12, 12, 96]]) bloc(k, X, Y, W, H, BOIS, true); for (const [X, Y] of [[2, 2], [230, 2], [2, 110], [230, 110]]) { disqueP(k, X + 4, Y + 4, 3, K(ORM, 3)); px(k, X + 3, Y + 3, 1, 1, K(ORM, 7)); } lierre(k, 6, 12, 7, 1); lierre(k, 232, 70, 6, -1); });
    const peint = () => { g.drawImage(dessous, 0, 0); g.drawImage(voile, 0, 0); g.drawImage(cadre, 0, 0); }; peint();
    const gratte = e => { if (fait || !(e.buttons || e.pointerType === 'touch')) return; const b = C.getBoundingClientRect(), X = (e.clientX - b.left) / b.width * 240, Y = (e.clientY - b.top) / b.height * 120; q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(X, Y, 15, 0, TAU); q.fill(); peint(); const d = q.getImageData(12, 12, 216, 96).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (!d[i]) n++; if (n / (d.length / 64) > .5) { fait = true; q.clearRect(0, 0, 240, 120); peint(); setTimeout(fini, 500); } else if (Math.random() < .35) son.joue('cr_gratte'); };
    C.addEventListener('pointerdown', e => { C.setPointerCapture(e.pointerId); gratte({ ...e, buttons: 1, clientX: e.clientX, clientY: e.clientY }); }); C.addEventListener('pointermove', gratte); C.style.touchAction = 'none'; zone.append(C, el('p', {}, 'Gratte la tablette avec ton doigt.'));
  },
  coffre(zone, x, fini, son) { // un coffre de bois cerclé de bronze, sur des dalles de pierre : trois clés de métal
    const C = toile(240, 120, 'cr-jeu'), g = C.getContext('2d'); let cle = -1, t0 = 0, ouvre = false;
    const sol = encre(240, 120, q => { for (let i = 0; i < 6; i++) bloc(q, i * 40, 92, 40, 8, PIERRE); lierre(q, 64, 62, 7, 1); lierre(q, 176, 66, 6, -1); });
    const caisse = encre(100, 60, q => { bloc(q, 8, 22, 84, 34, BOIS, true); for (const X of [16, 46, 76]) { px(q, X, 22, 8, 34, K(ORM, 3)); px(q, X, 22, 2, 34, K(ORM, 5)); for (const Y of [26, 50]) { px(q, X + 3, Y, 2, 2, K(ORM, 6)); } } bloc(q, 42, 30, 16, 16, ORM); px(q, 48, 35, 4, 7, ENCRE); });
    const couvercle = encre(100, 30, q => { bloc(q, 8, 8, 84, 16, BOIS, true); px(q, 10, 6, 80, 3, K(BOIS, 5)); for (const X of [16, 46, 76]) { px(q, X, 6, 8, 18, K(ORM, 3)); px(q, X, 6, 2, 18, K(ORM, 5)); } });
    const ouvert = encre(100, 40, q => { bloc(q, 8, 4, 84, 18, BOIS, true); px(q, 12, 20, 76, 14, K(BOIS, 1)); for (const X of [16, 46, 76]) { px(q, X, 4, 8, 18, K(ORM, 3)); } });
    const cles = [ORM, ARGENT, ORM].map((P, i) => encre(32, 16, q => { const M = i === 0 ? pal(['#20110a', '#3e2212', '#62381c', '#8a5228', '#b06e38', '#cc8c52', '#e4b07c', '#f6dcb8']) : P; disqueP(q, 7, 8, 5, K(M, 3)); disqueP(q, 7, 8, 2, K(M, 0)); px(q, 11, 7, 16, 3, K(M, 4)); px(q, 11, 7, 16, 1, K(M, 6)); px(q, 22, 10, 2, 4, K(M, 3)); px(q, 26, 10, 2, 3, K(M, 3)); }));
    const dessine = t => { g.clearRect(0, 0, 240, 120); g.drawImage(sol, 0, 0); const u = t0 ? Math.min(1, (t - t0) / 1.1) : 0, s = u > .35 && u < 1 ? Math.round(Math.sin(t * 50) * 1.5) : 0, X = 70 + s;
      if (u >= 1 && x.issue !== 'perdu') { g.drawImage(ouvert, X, 12); if (x.issue === 'gagne') { g.globalAlpha = .55; disqueP(g, X + 50, 34, 26, '#ffe9a0'); g.globalAlpha = 1; for (let k = 0; k < 6; k++) piece(g, X + 30 + k * 8, 36 - (k % 2) * 3); for (let k = 0; k < 8; k++) { const b = t * 2 + k; px(g, X + 50 + Math.cos(b) * 34, 22 + Math.sin(b * 1.3) * 12, 2, 2, '#fff2b0'); } } else { px(g, X + 38, 26, 24, 12, K(BOIS, 6)); disqueP(g, X + 54, 33, 4, K(OCRE, 3)); } g.drawImage(caisse, X, 38); }
      else { g.drawImage(caisse, X, 38); g.drawImage(couvercle, X, 34); }
      for (let i = 0; i < 3; i++) { if (i === cle && u > 0) { if (u < .35) g.drawImage(cles[i], X + 36 + (1 - u / .35) * 40, 70); continue; } g.drawImage(cles[i], 26 + i * 80 + (i === 1 ? 0 : 0), 102); } };
    const st = boucle(t => { if (!C.isConnected) return st?.(); dessine(t / 1000); if (cle >= 0 && !t0) t0 = t / 1000; if (t0 && t / 1000 - t0 > 1.5 && !C.dataset.fait) { C.dataset.fait = 1; fini(); } });
    zone.append(C, el('div', { class: 'cr-cles' }, ['Bronze', 'Argent', 'Or'].map((n, i) => el('button', { type: 'button', class: 'bouton', onclick(e) { if (cle >= 0) return; cle = i; for (const b of e.target.parentNode.children) b.disabled = true; son.joue('cr_cle'); } }, `Clé ${n.toLowerCase()}`))));
  }
};
// chaque écran de la Corne s'affiche sur une tablette de pierre ouvragée
const tab = (o, t, ...c) => { o.feuille(t, ...c); document.querySelectorAll('.feuille-t').forEach(n => n.classList.add('cr-tablette')); };
// o : { s: la session, t: la carte, secret, p: le personnage, feuille, son, demandeCle, signeGage, garderobe }
export async function joueCorne(o) {
  const { s, t, secret, p, feuille, son } = o, x = await tirage(secret, s.id, t), lots = t.lots.map(objetDe), deja = trouves(s.id).find(a => a.s === secret);
  if (deja?.r === '?') return gage(o, x); // un gage en attente : on reprend là
  const C = toile(160, 120, 'cr-corne'); tab(o, "La Corne d'abondance", C, el('p', { class: 'cr-nom' }, t.corne), el('div', { class: 'cr-lots' }, lots.map(l => el('div', { class: `cr-lot n-${l.niveau}` }, vignette(l, p), el('b', {}, l.nom), el('small', {}, `${NIVEAUX[l.niveau][0]} · 1 chance sur ${un(CHANCE[l.niveau])}`)))), el('button', { class: 'bouton', onclick: () => { son.joue('cr_lance'); jeu(o, x); } }, 'Tenter ma chance'));
  const st = boucle(q => { if (!C.isConnected) return st?.(); corne(C.getContext('2d'), 160, 120, q / 1000); }); son.joueDes('cr_corne'); navigator.vibrate?.([40, 40, 120]);
}
function jeu(o, x) {
  const { s, t, secret, feuille, son } = o, l = Object.keys(JEUX), nom = l[Math.floor(Math.random() * l.length)], zone = el('div', { class: 'cr-zone' });
  // le tirage est noté avant que le jeu commence : fermer la page ne permet pas de recommencer
  note(s.id, [...trouves(s.id).filter(a => a.s !== secret), { s: secret, i: x.issue === 'perdu' ? t.i : lotNumero(t, x.lot), r: x.issue === 'gagne' ? 'W' : x.issue === 'gage' ? '?' : 'X' }]);
  tab(o, { urnes: 'Les trois urnes', roue: 'La roue de la Fortune', grattage: 'La tablette', coffre: "Le coffre d'Hermès" }[nom], zone); zone.parentNode.querySelector(':scope > .bouton:last-child').classList.add('cache');
  JEUX[nom](zone, x, () => setTimeout(() => x.issue === 'gagne' ? gagne(o, x) : x.issue === 'gage' ? gage(o, x) : perdu(o), 400), son);
}
function gagne(o, x) { const { s, t, p, feuille, son } = o, l = objetDe(t.lots[x.lot]); ajoute(s.id, [lotNumero(t, x.lot)]); equipe(s.id, 'artefact', l.code); o.habille?.(); tab(o, 'Gagné !', el('div', { class: 't-rayons' }, vignette(l, p, 128)), el('h3', {}, l.nom), el('p', { class: `t-genre n-${l.niveau}` }, `Artéfact ${NIVEAUX[l.niveau][0].toLowerCase()}`), el('p', {}, l.texte), el('p', { class: 'note' }, "C'est équipé. Montre ton QR code à l'arène pour t'en servir en combat.")); son.joueDes('cr_gagne'); navigator.vibrate?.([60, 60, 200]); }
function perdu(o) { tab(o, 'Perdu', el('p', {}, "La Corne d'abondance reste vide pour toi, cette fois."), el('p', { class: 'note' }, "Chaque carte ne se tente qu'une fois. D'autres cartes se cachent dans la soirée.")); o.son.joue('cr_perdu'); }
function gage(o, x) {
  const { s, t, secret, p, feuille, son } = o, l = objetDe(t.lots[x.lot]), dit = el('p', { role: 'status' });
  tab(o, 'Un gage !', el('p', { class: 'cr-gage' }, x.gage), el('div', { class: 'cr-lot-seul' }, vignette(l, p), el('span', {}, 'Fais-le, et tu gagnes ', el('b', {}, l.nom), '.')), dit, el('button', { class: 'bouton', async onclick(e) { e.target.disabled = true; const k = await o.demandeCle({ titre: 'Valider le gage', texte: "Une personne qui a la clé de l'arène confirme que le gage est fait.", action: 'Valider' }); const sig = k && await o.signeGage(k, s.id, secret); if (!sig) { e.target.disabled = false; dit.textContent = k ? 'La validation a échoué. Réessaie.' : 'Pas encore validé. Reviens quand le gage est fait.'; return; } note(s.id, trouves(s.id).map(a => a.s === secret ? { ...a, r: 'G' + sig } : a)); gagne(o, x); } }, 'Gage fait : faire valider'));
  son.joue('cr_gage');
}
