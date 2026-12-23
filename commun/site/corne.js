// La Corne d'abondance sur le téléphone : l'annonce des lots, un jeu de chance tiré au hasard parmi quatre, puis le résultat (gagné, perdu, ou un gage que la clé de l'arène valide).
// Le résultat ne dépend pas du jeu ni du doigt : tirage() l'a fixé d'après le QR code et le personnage. Le jeu ne fait que le dévoiler.
import { D, el } from './commun.js?v=279';
import { objetDe, tirage, lotNumero, trouves, note, ajoute, equipe, CHANCE, aObjet } from './tresors.js?v=279';
import { dessineObjet } from '../combat/parure.js?v=279';
import { NIVEAUX } from '../combat/artefacts.js?v=279';
import { dessineArtefact } from '../combat/artefacts.js?v=279';
import { objet } from '../combat/dessins/objets.js?v=279';
import { pal, css, corps, disqueP, P } from '../combat/matiere.js?v=279';
import { boucle } from '../combat/boucle.js?v=279';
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
const K = css, MARBRE = pal(['#3a2e22', '#6b5a44', '#9a8466', '#c2ad8c', '#dccab0', '#ece0cc', '#f6eee0', '#fffaf2']), BRONZE = pal(['#20110a', '#3e2212', '#62381c', '#8a5228', '#b06e38', '#cc8c52', '#e4b07c', '#f6dcb8']), BOIS_C = BRONZE;
// contour d'encre autour de tout ce que f() dessine, comme pour les objets du jeu
function encre(w, h, f) { const t = toile(w, h), q = t.getContext('2d'); f(q); const o = toile(w, h), r = o.getContext('2d'); r.drawImage(t, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = ENCRE; r.fillRect(0, 0, w, h); const c = toile(w, h), g = c.getContext('2d'); for (const [u, v] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(o, u, v); g.drawImage(t, 0, 0); return c; }
// un bloc taillé : pierre ou bois, éclairé par le haut et la gauche ; veines : fil du bois
function bloc(q, x, y, w, h, P, veines) { px(q, x, y, w, h, K(P, 4)); px(q, x, y, w, 2, K(P, 6)); px(q, x, y, 2, h, K(P, 5)); px(q, x, y + h - 2, w, 2, K(P, 2)); px(q, x + w - 2, y, 2, h, K(P, 3)); for (let i = 0; i < w * h / 40; i++) px(q, x + 2 + (i * 37 % Math.max(1, w - 4)), y + 2 + (i * 53 % Math.max(1, h - 4)), veines ? 5 : 1, 1, K(P, i % 3 ? 3 : 5)); }
function lierre(q, x, y, n, d = 1) { for (let i = 0; i < n; i++) { const X = x + Math.round(Math.sin(i * 1.3) * 3) * d, Y = y + i * 4; px(q, X, Y, 1, 4, K(LIERRE, 2)); const c = i % 2 ? -d : d; px(q, X + c * 2 - 1, Y + 1, 3, 3, K(LIERRE, 3 + i % 2)); px(q, X + c * 2, Y + 1, 1, 1, K(LIERRE, 5)); } }
// l'objet gagné sort de sa cachette, s'élève, puis vole vers le joueur en grandissant ; u : secondes depuis l'ouverture
const envol = (g, o, x, y, u, t) => { if (!o) return; const H = g.canvas.height, W = g.canvas.width, a = Math.min(1, u / .7), b = Math.max(0, Math.min(1, (u - .9) / .8)), e = b * b * (3 - 2 * b), zf = .62 * H / 16, z = 1.1 + a * 1.1 + e * Math.max(0, zf - 2.2), Y = (y - a * 26) * (1 - e) + H * .5 * e, X = x * (1 - e) + W * .5 * e; const R = 15 * z, G = g.createRadialGradient(X, Y, 1, X, Y, R); G.addColorStop(0, `rgba(255,236,160,${.75 * a})`); G.addColorStop(1, 'rgba(255,236,160,0)'); g.fillStyle = G; g.beginPath(); g.arc(X, Y, Math.min(R, H * .5), 0, TAU); g.fill(); dessineArtefact(g, o, X, Y, z, t, false); }; // grandit jusqu'à occuper le centre du jeu, sans jamais en sortir
const piece = (q, x, y, r = 5) => { disqueP(q, x, y, r, K(ORM, 2), .62); disqueP(q, x, y - 1, r - 1, K(ORM, 5), .62); px(q, x - r + 2, y - 2, 2, 1, K(ORM, 7)); };
// le coffre en vrais pixels, vu de face : planches de bois, coins d'acier, cerclages d'or, serrure dorée ; chaque pixel vaut E points à l'écran
const COF = { k: ENCRE, w: '#5a3518', W: '#7a4a24', l: '#94603a', s: '#6f737b', S: '#a9adb4', T: '#d8dbe0', g: '#a8701a', G: '#dfa53a', Y: '#f6d580', d: '#2a1408', i: '#46230f', j: '#5a2f15' };
function coffrePix(ouvert) {
  const c = toile(34, 32), q = c.getContext('2d'), R = (x, y, w, h, k) => { q.fillStyle = COF[k]; q.fillRect(x + 1, y + 1, w, h); };
  const planches = (y0, y1) => { R(1, y0, 30, y1 - y0, 'W'); for (let y = y0 + 3; y < y1; y += 4) R(1, y, 30, 1, 'w'); for (let k = 0; k < 7; k++) R(3 + (k * 11) % 24, y0 + 1 + (k * 5) % Math.max(1, y1 - y0 - 2), 3 + k % 3, 1, k % 2 ? 'l' : 'w'); };
  const acier = (x, y, h) => { R(x, y, 4, h, 'S'); R(x, y, 1, h, 'T'); R(x + 3, y, 1, h, 's'); };
  const bande = (x, y, w, h) => { R(x, y, w, h, 'G'); R(x, y, w, 1, 'Y'); R(x, y + h - 1, w, 1, 'g'); };
  const corps = y0 => { planches(y0, y0 + 10); acier(1, y0, 9); acier(27, y0, 9); bande(0, y0 + 10, 32, 3); bande(0, y0 + 8, 6, 5); bande(26, y0 + 8, 6, 5); R(1, y0 + 9, 4, 1, 'Y'); R(27, y0 + 9, 4, 1, 'Y'); };
  if (!ouvert) {
    R(2, 0, 28, 1, 'W'); planches(1, 10); acier(1, 1, 9); acier(27, 1, 9); acier(14, 1, 4); bande(0, 10, 32, 3); corps(14);
    R(13, 8, 6, 9, 'G'); R(13, 8, 6, 1, 'Y'); R(13, 16, 6, 1, 'g'); R(15, 11, 2, 2, 'k'); R(15, 13, 2, 2, 'k'); R(14, 9, 1, 7, 'Y');
  } else {
    bande(2, 0, 28, 3); acier(2, 0, 4); acier(26, 0, 4); acier(14, 0, 4);
    R(4, 3, 24, 9, 'i'); for (let y = 4; y < 11; y++) for (let x = 5 + (y % 2); x < 27; x += 2) R(x, y, 1, 1, y < 7 ? 'j' : 'd');
    for (let y = 3; y < 12; y++) { const o = Math.floor((y - 3) / 3); R(1 + o, y, 3, 1, 'G'); R(1 + o, y, 1, 1, 'Y'); R(28 - o, y, 3, 1, 'G'); R(30 - o, y, 1, 1, 'g'); }
    R(13, 1, 6, 6, 'G'); R(13, 1, 6, 1, 'Y'); R(14, 2, 4, 4, 'Y'); R(15, 3, 2, 2, 'k'); R(15, 5, 2, 1, 'g');
    R(4, 12, 24, 3, 'd'); R(2, 12, 2, 3, 'G'); R(28, 12, 2, 3, 'G'); bande(0, 15, 32, 3); corps(18);
  }
  return encre(34, 32, k => k.drawImage(c, 0, 0));
}
const COFFRES = {}; export const coffreDe = o => COFFRES[o] ||= coffrePix(o);
const SECTEURS = [['gagne', 'GAGNÉ'], ['perdu', 'PERDU'], ['gage', 'GAGE'], ['perdu', 'PERDU'], ['gagne', 'GAGNÉ'], ['perdu', 'PERDU'], ['gage', 'GAGE'], ['perdu', 'PERDU']], TEINTE = { gagne: [ORM, ENCRE], perdu: [BOIS, '#f3e0c4'], gage: [OCRE, '#fbe9d8'] };
// les quatre jeux : chacun appelle fini() quand le résultat est dévoilé
const JEUX = {
  urnes(zone, x, fini, son) { // trois amphores sur des fûts de colonne, comme dans l'arène : celle qu'on touche se brise
    const C = toile(240, 130, 'cr-jeu'), g = C.getContext('2d'); let choisie = -1, t0 = 0, bris = false;
    const dessine = t => { g.clearRect(0, 0, 240, 130); for (let i = 0; i < 3; i++) { const cx = 40 + i * 80, haut = 80; objet(g, 'colonne', cx, 104, .3, MARBRE, MARBRE); const u = t0 ? t - t0 : 0;
        if (i === choisie && u > .55) { const v = Math.min(1, (u - .55) * 3);
          if (x.issue === 'gagne') envol(g, x.objet, cx, haut - 10, u - .6, t);
          else if (x.issue === 'gage') { px(g, cx - 9, haut - 14, 18, 12, K(BOIS, 5)); px(g, cx - 9, haut - 14, 18, 2, K(BOIS, 6)); disqueP(g, cx + 4, haut - 6, 4, K(OCRE, 3)); disqueP(g, cx + 3, haut - 7, 2, K(OCRE, 5)); }
          else { g.globalAlpha = 1 - v; for (let k = 0; k < 6; k++) disqueP(g, cx - 12 + k * 5, haut - 6 - v * 10 - (k % 3) * 3, 4 + v * 3, K(PIERRE, 5)); g.globalAlpha = 1; }
          for (let k = 0; k < 10; k++) { const a = -2.7 + k * .6, d = 8 + v * 36; px(g, cx + Math.cos(a) * d - 2, haut - 22 + Math.sin(a) * d + v * v * 34, 4, 3, ['#7d3a1c', '#a9542b', '#c8734a', '#24100a'][k % 4]); } continue; }
        const s = i === choisie ? Math.round(Math.sin(t * 55) * 2) : 0; objet(g, 'amphore', cx + s, haut - 22, .27, OCRE, OCRE); } };
    const st = boucle(t => { if (!C.isConnected) return st?.(); dessine(t / 1000); if (choisie >= 0 && !t0) t0 = t / 1000; if (t0 && !bris && t / 1000 - t0 > .55) { bris = true; son.joue('cr_brise'); } if (t0 && t / 1000 - t0 > (x.issue === 'gagne' ? 2.6 : 1.3) && !C.dataset.fait) { C.dataset.fait = 1; fini(); } });
    C.onclick = e => { if (choisie >= 0) return; const b = C.getBoundingClientRect(); choisie = Math.max(0, Math.min(2, Math.floor((e.clientX - b.left) / b.width * 3))); son.joue('cr_secoue'); navigator.vibrate?.(60); };
    zone.append(C, el('p', {}, 'Touche une amphore.'));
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
  coffre(zone, x, fini, son) { // le coffre d'Hermès flotte, trois grandes clés de métal : on touche celle qu'on choisit
    const C = toile(240, 170, 'cr-jeu cle-jeu'), g = C.getContext('2d'), M = [BRONZE, P.argent, P.or]; let cle = -1, t0 = 0, tour = false;
    const dessine = t => { g.clearRect(0, 0, 240, 170); const u = t0 ? t - t0 : 0, ouvert = u > 1.25 && x.issue !== 'perdu', s = x.issue === 'perdu' && u > 1.05 && u < 1.6 ? Math.round(Math.sin(t * 50) * 1.5) : 0, cy = 62 + Math.round(Math.sin(t * 1.6) * 2), lx = 120, ly = cy - 16 * 3 + 13 * 3;
      { const im = coffreDe(ouvert), E = 3; g.imageSmoothingEnabled = false; g.drawImage(im, Math.round(120 + s - 17 * E), Math.round(cy - 16 * E), 34 * E, 32 * E); }
      if (ouvert) { if (x.issue === 'gagne') envol(g, x.objet, 120, cy - 9, u - 1.25, t); else { px(g, 108, cy - 20, 24, 14, K(BOIS, 6)); disqueP(g, 124, cy - 13, 4, K(OCRE, 3)); } }
      for (let i = 0; i < 3; i++) { let X = 46 + i * 74, Y = 134, a = -.785, z = .4; if (i === cle) { const v = Math.min(1, u / .5), w = v * v * (3 - 2 * v); X += (lx + 9 - X) * w; Y += (ly + 9 - Y) * w; z = .4 - .18 * w; a = -.785 - w * 1.2 - (u > .55 ? Math.min(1, (u - .55) / .3) * 1.57 : 0); if (u > 1.25) continue; } objet(g, 'cle', X, Y, z, M[i], M[i], a, 0); } };
    const st = boucle(t => { if (!C.isConnected) return st?.(); dessine(t / 1000); if (cle >= 0 && !t0) t0 = t / 1000; if (t0 && !tour && t / 1000 - t0 > .55) { tour = true; son.joue('cr_cle'); } if (t0 && t / 1000 - t0 > (x.issue === 'gagne' ? 3.1 : 1.9) && !C.dataset.fait) { C.dataset.fait = 1; fini(); } });
    C.onclick = e => { if (cle >= 0) return; const b = C.getBoundingClientRect(), X = (e.clientX - b.left) / b.width * 240, Y = (e.clientY - b.top) / b.height * 170; if (Y < 92) return; cle = Math.max(0, Math.min(2, Math.round((X - 46) / 74))); son.joue('choix'); navigator.vibrate?.(40); };
    zone.append(C, el('p', {}, 'Touche une clé : bronze, argent ou or.'));
  }
};
// chaque écran de la Corne s'affiche sur une tablette de pierre ouvragée
// la croix de fermeture, la même que celle du menu de la fiche (8 × 8 pixels blancs)
const croix = () => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); n.setAttribute('viewBox', '0 0 8 8'); n.setAttribute('shape-rendering', 'crispEdges'); n.setAttribute('aria-hidden', 'true'); n.innerHTML = `<path fill="#fff" d="${['........', '.#....#.', '..#..#..', '...##...', '...##...', '..#..#..', '.#....#.', '........'].flatMap((l, y) => [...l].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/>`; return n; };
const tab = (o, t, ...c) => { o.feuille(t, ...c); for (const n of document.querySelectorAll('.feuille-t')) { n.classList.add('cr-tablette'); const f = n.querySelector(':scope > .bouton:last-child'); if (!f || f.dataset.range) continue; f.dataset.range = 1; if (!f.classList.contains('cr-ferme')) { f.replaceChildren(croix()); f.classList.add('cr-ferme'); f.setAttribute('aria-label', 'Fermer'); f.title = 'Fermer'; } // la croix blanche sur rouge, à côté du bouton principal
    const pr = n.querySelector(':scope > .bouton:not(.cr-ferme)'), r = el('div', { class: 'cr-actions' }); if (pr) { pr.before(r); r.append(pr, f); } else { n.append(r); r.append(f); } } };
// o : { s: la session, t: la carte, secret, p: le personnage, feuille, son, demandeCle, signeGage, garderobe }
export async function joueCorne(o) {
  const { s, t, secret, p, feuille, son } = o, x = await tirage(secret, s.id, t), lots = t.lots.map(objetDe), deja = trouves(s.id).find(a => a.s === secret);
  if (deja?.r === '?') return gage(o, x); // un gage en attente : on reprend là
  const desc = el('p', { class: 'cr-desc', role: 'status' }); // la description s'affiche à la place de la corne, sans allonger la page
  const C = toile(160, 120, 'cr-corne'); tab(o, "La Corne d'abondance", el('div', { class: 'cr-scene', onclick: () => { desc.replaceChildren(); for (const b of document.querySelectorAll('.cr-lot.choisi')) b.classList.remove('choisi'); } }, C, desc), el('p', { class: 'cr-nom' }, t.corne), el('div', { class: 'cr-lots' }, lots.map(l => el('button', { type: 'button', class: `cr-lot n-${l.niveau}`, 'aria-label': l.nom, onclick(e) { const b0 = e.currentTarget, deja = b0.classList.contains('choisi'); for (const b of b0.parentNode.children) b.classList.toggle('choisi', !deja && b === b0); son.joue('tic'); if (deja) return desc.replaceChildren(); desc.replaceChildren(el('b', { class: `n-${l.niveau}` }, l.nom), el('small', { class: `n-${l.niveau}` }, `${NIVEAUX[l.niveau][0]} · 1 chance sur ${un(CHANCE[l.niveau])}`), el('span', {}, l.texte)); } }, vignette(l, p, 96)))), el('button', { class: 'bouton cr-tenter', onclick: () => { son.joue('cr_lance'); jeu(o, x); } }, 'Tenter ma chance'));
  const st = boucle(q => { if (!C.isConnected) return st?.(); corne(C.getContext('2d'), 160, 120, q / 1000); }); son.joueDes('cr_corne'); navigator.vibrate?.([40, 40, 120]);
}
function jeu(o, x) {
  const { s, t, secret, feuille, son } = o, l = Object.keys(JEUX), nom = l[Math.floor(Math.random() * l.length)], zone = el('div', { class: 'cr-zone' });
  // le tirage est noté avant que le jeu commence : fermer la page ne permet pas de recommencer
  note(s.id, [...trouves(s.id).filter(a => a.s !== secret || a.r?.[0] === 'D'), { s: secret, i: x.issue === 'perdu' ? t.i : lotNumero(t, x.lot), r: x.issue === 'gagne' ? 'W' : x.issue === 'gage' ? '?' : 'X' }]);
  tab(o, { urnes: 'Les trois urnes', roue: 'La roue de la Fortune', grattage: 'La tablette', coffre: "Le coffre d'Hermès" }[nom], zone); zone.parentNode.querySelector('.cr-actions')?.classList.add('cache'); // pas de fermeture pendant le jeu
  x.objet = objetDe(t.lots[x.lot]);
  JEUX[nom](zone, x, () => setTimeout(() => x.issue === 'gagne' ? gagne(o, x) : x.issue === 'gage' ? gage(o, x) : perdu(o), 400), son);
}
function gagne(o, x) { const { s, t, p, feuille, son } = o, l = objetDe(t.lots[x.lot]), deja = aObjet(s.id, l.code); ajoute(s.id, [lotNumero(t, x.lot)]); if (deja) return seum(o, l); equipe(s.id, 'artefact', l.code); o.habille?.(); tab(o, 'Gagné !', el('div', { class: 't-rayons' }, vignette(l, p, 128)), el('h3', {}, l.nom), el('p', { class: `t-genre n-${l.niveau}` }, `Artéfact ${NIVEAUX[l.niveau][0].toLowerCase()}`), el('p', {}, l.texte), el('p', { class: 'note' }, "C'est équipé. Montre ton QR code à l'arène pour t'en servir en combat.")); son.joueDes('cr_gagne'); navigator.vibrate?.([60, 60, 200]); }
// gagné, mais l'objet était déjà dans la garde-robe : le seum
const SEUM = ["Les Moires ont de l'humour : tu l'avais déjà.", "Gagné… ce que tu possédais déjà. Les dieux se moquent bien de toi.", "Un doublon ! Même Tantale a eu plus de chance.", "Les dieux t'ont reconnu… et t'ont offert la même chose."];
function seum(o, l) { const { p, son } = o; tab(o, 'Doublon…', el('div', { class: 't-rayons cr-seum' }, vignette(l, p, 128)), el('h3', {}, l.nom), el('p', {}, SEUM[Math.floor(Math.random() * SEUM.length)]), el('p', { class: 'note' }, "Tu l'as déjà dans ta garde-robe. La carte est utilisée : tente ta chance avec une autre.")); son.joue('cr_perdu'); }
function perdu(o) { tab(o, 'Perdu', el('p', {}, "La Corne d'abondance reste vide pour toi, cette fois."), el('p', { class: 'note' }, "Chaque carte ne se tente qu'une fois. D'autres cartes se cachent dans la soirée.")); o.son.joue('cr_perdu'); }
function gage(o, x) {
  const { s, t, secret, p, feuille, son } = o, l = objetDe(t.lots[x.lot]), dit = el('p', { role: 'status' });
  tab(o, 'Un gage !', el('p', { class: 'cr-gage' }, x.gage), el('div', { class: 'cr-lot-seul' }, vignette(l, p), el('span', {}, 'Fais-le, et tu gagnes ', el('b', {}, l.nom), '.')), dit, el('button', { class: 'bouton', async onclick(e) { e.target.disabled = true; const k = await o.demandeCle({ titre: 'Valider le gage', texte: "Une personne qui a la clé de l'arène confirme que le gage est fait.", action: 'Valider' }); const sig = k && await o.signeGage(k, s.id, secret); if (!sig) { e.target.disabled = false; dit.textContent = k ? 'La validation a échoué. Réessaie.' : 'Pas encore validé. Reviens quand le gage est fait.'; return; } note(s.id, trouves(s.id).map(a => a.s === secret && a.r?.[0] !== 'D' ? { ...a, r: 'G' + sig } : a)); gagne(o, x); } }, 'Gage fait : faire valider'));
  son.joue('cr_gage');
}
export const _jeux = JEUX; // pour les essais
