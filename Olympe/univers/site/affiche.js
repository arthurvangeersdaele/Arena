// Les quatre dessins du mode d'emploi à afficher : sa carte, un trésor, se présenter, gagner. 124 × 100 pixels, agrandis sans flou.
import { D, el, vitrine } from '../../../commun/site/commun.js?v=597';
import { U } from '../../../commun/combat/univers.js?v=597';
import { planche } from '../../../commun/combat/sprites.js?v=597';
import { FACADE } from '../../../commun/site/facade.js?v=597';
import { lointains, terrasse, podium } from '../../../commun/site/mont.js?v=597';
import { dessin } from '../../../commun/site/carte-tresor.js?v=597';
const E = '#10203c', W = 248, H = 200;
const art = (f, W = 248, H = 200, k = 'em-art') => { const c = el('canvas', { width: W, height: H, class: k }), g = c.getContext('2d'); g.imageSmoothingEnabled = false; f(g, (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }); return c; };
// un QR code pour le décor, sans rien dedans : trois repères et des carrés
function qr(r, x, y, n) { const m = n / 15; r(x - m, y - m, n + 2 * m, n + 2 * m, '#ffffff'); for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) { const coin = [[0, 0], [10, 0], [0, 10]].find(([a, b]) => i >= a - 1 && i < a + 6 && j >= b - 1 && j < b + 6); if (!coin && (i * 7 + j * 13 + (i * j) % 5) % 3 === 0) r(x + i * m, y + j * m, m, m, E); } for (const [a, b] of [[0, 0], [10, 0], [0, 10]]) { r(x + a * m, y + b * m, 5 * m, 5 * m, E); r(x + (a + 1) * m, y + (b + 1) * m, 3 * m, 3 * m, '#ffffff'); r(x + (a + 2) * m, y + (b + 2) * m, m, m, E); } }
function telephone(r, x, y, w, h) { r(x + 4, y, w - 8, h, E); r(x, y + 4, w, h - 8, E); r(x + 2, y + 2, w - 4, h - 4, E); r(x + 6, y + 12, w - 12, h - 26, '#8ec3f4'); r(x + w / 2 - 8, y + 5, 16, 3, '#3a4c6e'); r(x + w / 2 - 5, y + h - 10, 10, 5, '#3a4c6e'); return [x + 6, y + 12, w - 12, h - 26]; }
function perso(g, p, x, y, z, nom = 'repos', sens = 1, i = 0) { const P = planche(p), a = P[nom] || P.repos, m = a.images[i % a.images.length]; g.save(); g.translate(x, y); g.scale(sens * z, z); g.drawImage(m, -P.ox, -P.oy); g.restore(); }
function rayons(g, x, y, n, c) { g.fillStyle = c; for (let k = 0; k < 16; k += 2) { const a = k * Math.PI / 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * n, y + Math.sin(a) * n); g.lineTo(x + Math.cos(a + .39) * n, y + Math.sin(a + .39) * n); g.fill(); } }
export function dessins() {
  const [a, b] = vitrine('commandes', 2), F = U.facade || FACADE, lot = D.garderobe.find(o => o.type === 'familier') || D.garderobe[0];
  return [
    art((g, r) => { r(14, 26, 96, 136, E); r(17, 29, 90, 130, '#b9722f'); r(19, 31, 86, 2, '#f0c08a'); r(24, 36, 80 - 4, 116, '#163f7a'); r(28, 42, 68, 6, '#ffffff'); qr(r, 33, 58, 58); r(40, 130, 44, 6, '#ffffff'); const [x, y, w, h] = telephone(r, 142, 14, 92, 172); r(x, y + h - 40, w, 40, '#8fbf5f'); perso(g, a, x + w / 2 - 4, y + h - 26, 1.5); r(x + 4, y + 4, w - 8, 16, E); r(x + 6, y + 6, w - 12, 12, '#ffffff'); r(x + 10, y + 10, 34, 4, '#f0b93a'); for (let k = 0; k < 4; k++) { r(x + 6 + k * 18, y + h - 16, 14, 14, E); r(x + 7 + k * 18, y + h - 15, 12, 12, k ? '#1f6fc4' : '#d8431f'); } for (let k = 0; k < 3; k++) r(116 + k * 8, 90, 5, 5, '#f0b93a'); }),
    art((g, r) => { rayons(g, 124, 92, 150, '#ffe7a6'); if (!lot) return; const d = dessin(lot), w = 108, h = 158; r(124 - w / 2 - 8, 14, w + 16, h + 14, E); r(124 - w / 2 - 6, 16, w + 12, h + 10, '#f0b93a'); r(124 - w / 2 - 6, 16, w + 12, 2, '#fff0b0'); g.drawImage(d, 124 - w / 2, 21, w, h); qr(r, 124 - 24, 21 + 74, 48); }),
    art((g, r) => { g.save(); g.translate(4, 18); const k = 150 / F.L; g.scale(k, k); const X = F.X0, Y = F.Y0 + F.TOIT; g.fillStyle = '#ffc15a'; g.fillRect(X, Y, F.X1 - F.X0, F.Y1 - F.Y0); g.fillStyle = '#ffe9a8'; g.fillRect(X + 26, Y + 30, F.X1 - F.X0 - 52, F.Y1 - F.Y0 - 30); F.devant(g); g.restore(); perso(g, b, 79, 128, 1); r(60, 8, 38, 22, E); r(62, 10, 34, 18, '#3a4c6e'); r(71, 12, 16, 14, E); r(74, 15, 10, 8, '#6fb0f0'); r(76, 16, 3, 3, '#ffffff'); r(90, 12, 3, 3, '#d8431f'); const [x, y, w, h] = telephone(r, 156, 34, 86, 152); r(x, y, w, h, '#ffffff'); qr(r, x + 9, y + 24, w - 18); r(x + 16, y + 8, w - 32, 6, '#f0b93a'); for (let i = 0; i < 3; i++) r(128 + i * 9, 74 - i * 2, 5, 5, '#f0b93a'); }),
    art((g, r) => { rayons(g, 124, 100, 160, '#dcebfb'); r(10, 172, 228, 6, '#8fbf5f'); r(10, 178, 228, 3, '#5f8f2c'); perso(g, a, 78, 174, 2, 'attaque', 1, 3); perso(g, b, 176, 174, 2, 'touche', -1); const x = 124, y = 22; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = .5 + i * .42, X = x + s * Math.sin(t) * 19, Y = y + 4 - Math.cos(t) * -15; r(X - 4, Y - 3, 8, 6, '#a66d14'); r(X - 3, Y - 2, 6, 4, '#f0bf45'); r(X - 3, Y - 2, 6, 1, '#fff0b0'); } r(x - 5, y + 2, 10, 10, '#a66d14'); r(x - 4, y + 3, 8, 8, '#ffd65a'); })
  ];
}

// ---------- les grandes affiches : une scène en largeur, un pixel = un demi-millimètre ----------
const L0 = 364, ciel = (r, h) => ['#4f9ce4', '#69aeeb', '#86c0f0', '#a5d3f5', '#c6e5f8', '#e2f2f6'].forEach((k, i) => r(0, i * h / 6, L0, h / 6 + 1, k)), cadre = r => { for (const [x, y, w, h] of [[0, 0, L0, 3], [0, 0, 3, 400], [L0 - 3, 0, 3, 400]]) r(x, y, w, h, E); }, gens = () => D.modeles.filter(p => !p.legende);
export const artFile = () => art((g, r) => { // la file, des portes du temple jusqu'au bord
  ciel(r, 150); g.drawImage(lointains(L0, 210, 92, 3, false), 0, 0); g.drawImage(lointains(L0, 210, 118, 8, true), 0, 0);
  const pl = []; for (let i = 0; i < 9; i++) pl.push([i % 3 ? 'cypres' : 'olivier', 178 + i * 23, 140 + i * 5 % 7, 50 + i * 17 % 24]); for (let i = 0; i < 16; i++) pl.push(['fleurs', i * 47 % L0, 196 + i * 5 % 14, 5]);
  g.drawImage(terrasse({ W: L0, H: 214, b: 44, l: L0, y: () => 172, arenes: [{ x: 86, y: 178, a: 84, b: 15 }], plantes: pl, s: 9 }).c, 0, 0);
  const F = U.facade || FACADE; g.save(); g.translate(2, 24); const k = 168 / F.L; g.scale(k, k); g.fillStyle = '#ffc15a'; g.fillRect(F.X0, F.Y0 + F.TOIT, F.X1 - F.X0, F.Y1 - F.Y0); g.fillStyle = '#ffe9a8'; g.fillRect(F.X0 + 26, F.Y0 + F.TOIT + 30, F.X1 - F.X0 - 52, F.Y1 - F.Y0 - 30); F.devant(g); g.restore();
  r(66, 5, 40, 24, E); r(68, 7, 36, 20, '#3a4c6e'); r(78, 9, 16, 16, E); r(81, 12, 10, 10, '#6fb0f0'); r(83, 13, 3, 3, '#ffffff'); r(98, 9, 3, 3, '#d8431f'); // la caméra
  const l = gens(); [0, 1, 2, 3, 4].forEach(i => { const x = i ? 168 + (i - 1) * 49 : 88, y = i ? 192 + i % 2 * 5 : 160; g.fillStyle = 'rgba(40,24,30,.3)'; g.fillRect(x - 15, y - 2, 30, 4); perso(g, l[(i * 5 + 1) % l.length], x, y, 1, i ? 'repos' : 'victoire', i ? -1 : 1, i); });
  r(131, 118, 22, 32, E); r(133, 120, 18, 28, '#ffffff'); qr(r, 135, 123, 14); for (let i = 0; i < 3; i++) r(112 + i * 6, 100 + i * 5, 4, 4, '#f0b93a'); cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');
export const artTournoi = () => art((g, r) => { // la montée vers le podium
  ciel(r, 190); g.fillStyle = 'rgba(255,246,208,.35)'; for (let k = 0; k < 11; k++) { const a = -Math.PI + (k + .3) * Math.PI / 11; g.beginPath(); g.moveTo(182, 84); g.lineTo(182 + Math.cos(a) * 400, 84 + Math.sin(a) * 400); g.lineTo(182 + Math.cos(a + .14) * 400, 84 + Math.sin(a + .14) * 400); g.fill(); }
  g.drawImage(lointains(L0, 262, 128, 3, false), 0, 0); g.drawImage(lointains(L0, 262, 160, 8, true), 0, 0); const l = gens(), P = podium([['2', 52, 54], ['1', 58, 70], ['3', 50, 44]]), pose = (i, x, y, s, n = 'repos') => { g.fillStyle = 'rgba(40,24,30,.3)'; g.fillRect(x - 15, y - 2, 30, 4); perso(g, l[i % l.length], x, y, 1, n, s, 1); };
  g.drawImage(terrasse({ W: L0, H: 262, b: 18, l: 104, y: () => 146, arenes: [{ x: 182, y: 148, a: 98, b: 15 }], marches: [{ de: [150, 160], vers: [84, 222], l: 8, allume: true }, { de: [214, 160], vers: [280, 222], l: 8, allume: true }], plantes: [['cypres', 88, 132, 62], ['cypres', 102, 130, 46], ['olivier', 276, 134, 50], ['colonne', 96, 142, 52], ['colonne', 268, 142, 52], ['cypres', 40, 186, 54], ['olivier', 326, 190, 50], ['buisson', 182, 190, 9], ['olivier', 160, 206, 34], ['cypres', 206, 208, 36]], s: 5 }).c, 0, 0);
  g.drawImage(P.c, 182 - P.L / 2, 150 - P.base); const b = P.P.find(b => b.rang === '1'); perso(g, l[0], Math.round(182 - P.L / 2 + b.x), 150 - b.h + 1, 1, 'victoire', 1, 1);
  g.drawImage(terrasse({ W: L0, H: 262, b: 22, l: L0, y: x => 240 - ((x - 182) / 182) ** 2 * 5, arenes: [{ x: 84, y: 240, a: 74, b: 17 }, { x: 280, y: 240, a: 74, b: 17 }], plantes: [['colonne', 12, 226, 62], ['colonne', 352, 226, 62], ['colonne', 170, 226, 24], ['buisson', 192, 228, 9], ['fleurs', 182, 252, 8], ['fleurs', 30, 256, 6], ['fleurs', 330, 256, 6]], s: 12 }).c, 0, 0);
  pose(3, 52, 240, 1); pose(7, 116, 240, -1); pose(5, 248, 240, 1); pose(9, 312, 240, -1); cadre(r); r(0, 259, L0, 3, E);
}, L0, 262, 'af-art');
// le soin du matériel : la manette et le clavier posés sur un autel de marbre, sur un coussin, gardés par deux héros
export const artSoin = () => art((g, r) => {
  ciel(r, 150); g.drawImage(lointains(L0, 214, 100, 3, false), 0, 0); g.drawImage(lointains(L0, 214, 126, 8, true), 0, 0);
  const pl = []; for (let i = 0; i < 14; i++) pl.push(['fleurs', i * 53 % L0, 192 + i * 7 % 16, 5]); pl.push(['cypres', 22, 176, 58], ['olivier', 340, 178, 48], ['cypres', 44, 182, 40]);
  g.drawImage(terrasse({ W: L0, H: 214, b: 40, l: L0, y: () => 170, arenes: [], plantes: pl, s: 4 }).c, 0, 0);
  g.fillStyle = '#ffe7a6'; g.globalAlpha = .5; for (let k = 0; k < 9; k++) { const a = -Math.PI + (k + .5) * Math.PI / 9; g.beginPath(); g.moveTo(182, 98); g.lineTo(182 + Math.cos(a) * 260, 98 + Math.sin(a) * 260); g.lineTo(182 + Math.cos(a + .16) * 260, 98 + Math.sin(a + .16) * 260); g.fill(); } g.globalAlpha = 1;
  // l'autel : marbre, frise, socle
  const M = ['#7d8798', '#b9c0cc', '#e3e7ee', '#ffffff']; r(108, 186, 148, 8, E); r(110, 187, 144, 6, M[1]); r(110, 187, 144, 2, M[2]);
  r(118, 120, 128, 68, E); r(120, 122, 124, 64, M[2]); r(120, 122, 4, 64, M[3]); r(236, 122, 8, 64, M[1]); for (let x = 128; x < 236; x += 18) { r(x, 130, 3, 50, M[1]); r(x + 3, 130, 1, 50, M[3]); }
  r(112, 112, 140, 10, E); r(114, 113, 136, 8, M[2]); r(114, 113, 136, 2, M[3]); r(114, 119, 136, 2, M[1]); for (let x = 118; x < 248; x += 8) { r(x, 116, 5, 1, '#c98f26'); r(x + 4, 117, 1, 2, '#c98f26'); }
  // le coussin pourpre à glands d'or
  r(126, 100, 112, 13, E); r(128, 101, 108, 11, '#8a2a3c'); r(128, 101, 108, 3, '#b8455a'); r(128, 110, 108, 2, '#621a2a'); for (const x of [124, 236]) { r(x, 104, 4, 8, E); r(x + 1, 105, 2, 9, '#f0bf45'); }
  // la manette, posée à plat
  const mx = 140, my = 82; r(mx + 4, my, 38, 3, E); r(mx, my + 3, 46, 14, E); r(mx - 2, my + 8, 12, 14, E); r(mx + 36, my + 8, 12, 14, E);
  r(mx + 5, my + 1, 36, 2, '#e6e9f0'); r(mx + 1, my + 4, 44, 12, '#e6e9f0'); r(mx - 1, my + 9, 10, 12, '#e6e9f0'); r(mx + 37, my + 9, 10, 12, '#e6e9f0'); r(mx + 14, my + 3, 18, 9, '#2a3550'); r(mx + 16, my + 5, 14, 5, '#3c4b6e');
  r(mx + 4, my + 7, 2, 6, '#2a3550'); r(mx + 2, my + 9, 6, 2, '#2a3550'); for (const [a, b, c] of [[38, 6, '#3aa86a'], [41, 9, '#d8431f'], [35, 9, '#4a8be0'], [38, 12, '#c070d0']]) r(mx + a, my + b, 3, 3, c);
  r(mx + 13, my + 14, 6, 5, E); r(mx + 14, my + 15, 4, 3, '#56607a'); r(mx + 27, my + 14, 6, 5, E); r(mx + 28, my + 15, 4, 3, '#56607a'); r(mx + 8, my + 18, 30, 1, '#aeb4c2');
  // le clavier, à côté
  const kx = 196, ky = 90; r(kx, ky, 40, 12, E); r(kx + 1, ky + 1, 38, 10, '#3a4258'); for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) r(kx + 2 + i * 4, ky + 2 + j * 3, 3, 2, j === 2 && i > 2 && i < 7 ? '#3a4258' : '#d9dde6'); r(kx + 13, ky + 8, 15, 2, '#d9dde6');
  // deux héros veillent dessus
  const l = gens(); [[72, 196, 1, 2], [292, 196, -1, 7]].forEach(([x, y, s, i]) => { g.fillStyle = 'rgba(40,24,30,.3)'; g.fillRect(x - 15, y - 2, 30, 4); perso(g, l[i % l.length], x, y, 1, 'repos', s, i); });
  // petits éclats dorés : c'est précieux
  for (const [x, y] of [[132, 74], [232, 80], [186, 66], [252, 94]]) { r(x, y - 3, 1, 7, '#fff3b0'); r(x - 3, y, 7, 1, '#fff3b0'); r(x, y, 1, 1, '#ffffff'); }
  cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');
// l'entrée réservée : la porte du temple, un cordon pourpre entre deux poteaux d'or, deux gardiens, et l'invitation scellée qui flotte au-dessus
export const artPrive = () => art((g, r) => {
  ciel(r, 150); g.drawImage(lointains(L0, 214, 100, 3, false), 0, 0); g.drawImage(lointains(L0, 214, 126, 8, true), 0, 0);
  const pl = []; for (let i = 0; i < 12; i++) pl.push(['fleurs', i * 59 % L0, 192 + i * 7 % 16, 5]); pl.push(['cypres', 20, 176, 56], ['cypres', 342, 176, 56]);
  g.drawImage(terrasse({ W: L0, H: 214, b: 40, l: L0, y: () => 170, arenes: [], plantes: pl, s: 4 }).c, 0, 0);
  // le temple : fronton, colonnes de marbre, porte sombre
  const M = ['#7d8798', '#b9c0cc', '#e3e7ee', '#ffffff'], x0 = 102, x1 = 262;
  for (let i = 0; i <= 26; i++) { const w = Math.round((x1 - x0 + 24) * (1 - i / 27)), y = 46 - i; r(182 - w / 2 - 1, y, w + 2, 1, E); if (w > 4) { r(182 - w / 2 + 1, y, w - 2, 1, i < 3 ? M[1] : M[2]); r(182 - w / 2 + 1, y, 2, 1, M[3]); } }
  r(x0 - 10, 46, x1 - x0 + 20, 8, E); r(x0 - 8, 47, x1 - x0 + 16, 5, M[2]); r(x0 - 8, 47, x1 - x0 + 16, 1, M[3]); r(176, 30, 12, 10, E); r(177, 31, 10, 8, '#f0bf45'); r(178, 32, 3, 2, '#fff0b0');
  r(x0 - 12, 54, x1 - x0 + 24, 6, E); r(x0 - 10, 55, x1 - x0 + 20, 4, M[1]); for (let x = x0 - 6; x < x1 + 8; x += 8) r(x, 56, 4, 1, '#c98f26');
  r(150, 74, 64, 112, E); r(152, 76, 60, 110, '#2a2040'); r(152, 76, 60, 4, '#3a2e58'); r(181, 80, 2, 106, '#1c1430'); r(172, 128, 3, 6, '#f0bf45'); r(189, 128, 3, 6, '#f0bf45');
  for (const x of [x0, x0 + 24, x1 - 40, x1 - 16]) { r(x - 2, 60, 20, 6, E); r(x - 1, 61, 18, 4, M[2]); r(x, 66, 16, 118, E); r(x + 1, 66, 14, 118, M[2]); r(x + 1, 66, 3, 118, M[3]); r(x + 11, 66, 4, 118, M[1]); for (let k = 6; k < 12; k += 3) r(x + k, 66, 1, 118, M[1]); r(x - 2, 182, 20, 6, E); r(x - 1, 183, 18, 4, M[1]); }
  r(x0 - 12, 186, x1 - x0 + 24, 8, E); r(x0 - 10, 187, x1 - x0 + 20, 6, M[1]); r(x0 - 10, 187, x1 - x0 + 20, 2, M[2]);
  // le cordon pourpre entre deux poteaux d'or, devant la porte
  for (const x of [138, 222]) { r(x - 4, 150, 8, 44, E); r(x - 3, 151, 6, 42, '#c98f26'); r(x - 3, 151, 2, 42, '#f0bf45'); r(x - 6, 146, 12, 7, E); r(x - 5, 147, 10, 5, '#f0bf45'); r(x - 6, 190, 12, 6, E); r(x - 5, 191, 10, 4, '#a66d14'); }
  for (let x = 142; x < 219; x++) { const y = 152 + Math.round(Math.sin((x - 142) / 76 * Math.PI) * 10); r(x, y - 1, 1, 6, E); r(x, y, 1, 4, '#9a2236'); r(x, y, 1, 1, '#c84a5e'); }
  // deux gardiens, de part et d'autre, tournés vers la porte
  const l = gens(); [[78, 196, 1, 3], [286, 196, -1, 8]].forEach(([x, y, s, i]) => { g.fillStyle = 'rgba(40,24,30,.3)'; g.fillRect(x - 15, y - 2, 30, 4); perso(g, l[i % l.length], x, y, 1, 'repos', s, i); });
  // l'invitation, en plaque crème scellée de cire rouge, pendue au milieu du cordon
  const ix = 168, iy = 160; r(181, 158, 2, 4, E); r(ix - 2, iy, 32, 22, E); r(ix, iy + 2, 28, 18, '#fff6dc'); r(ix + 2, iy + 4, 24, 1, '#c98f26'); r(ix + 2, iy + 17, 24, 1, '#c98f26');
  for (let k = 0; k < 3; k++) r(ix + 4, iy + 7 + k * 3, 12 - (k % 2) * 4, 1, '#9aa2b4'); r(ix + 18, iy + 7, 8, 8, E); r(ix + 19, iy + 8, 6, 6, '#c22f3a'); r(ix + 20, iy + 9, 2, 2, '#e86a6a');
  for (const [x, y] of [[160, 154], [206, 152], [154, 182], [212, 180]]) { r(x, y - 3, 1, 7, '#fff3b0'); r(x - 3, y, 7, 1, '#fff3b0'); r(x, y, 1, 1, '#ffffff'); }
  cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');



// les lieux de la salle : une scène colorée avec des personnages de l'univers, sans règle écrite
const MARBRE = ['#7d8798', '#b9c0cc', '#e3e7ee', '#ffffff'], OR = '#f0bf45';
const pers = (g, id, x, y, sens = 1, nom = 'repos', i = 0) => { g.fillStyle = 'rgba(40,24,30,.3)'; g.fillRect(x - 15, y - 2, 30, 4); perso(g, D.modeles.find(p => p.id === id) || gens()[i], x, y, 1, nom, sens, i); };
const colonne = (r, x, y, h) => { r(x - 2, y, 16, 6, E); r(x - 1, y + 1, 14, 4, MARBRE[2]); r(x, y + 6, 12, h - 6, E); r(x + 1, y + 6, 10, h - 6, MARBRE[2]); r(x + 1, y + 6, 2, h - 6, MARBRE[3]); r(x + 8, y + 6, 3, h - 6, MARBRE[1]); };
const arche = (r, x, y, w, h, c, bord) => {
  const R = w / 2, cx = x + R, cy = y + R;
  for (let t = y - 3; t <= cy; t++) { const dy = t - cy, k = Math.sqrt(Math.max(0, (R + 3) ** 2 - dy * dy)); r(cx - k, t, 2 * k, 1, bord); }
  r(x - 3, cy, w + 6, y + h - cy, bord);
  for (let t = y; t <= cy; t++) { const dy = t - cy, k = Math.sqrt(Math.max(0, R * R - dy * dy)); r(cx - k, t, 2 * k, 1, c); }
  r(x, cy, w, y + h - cy, c);
};
const amphore = (r, x, y) => { for (let dy = 0; dy < 24; dy++) { const w = Math.round(6 + 9 * Math.sin(dy / 23 * Math.PI)); r(Math.round(x - w / 2), y - 24 + dy, w, 1, '#b8642e'); } r(x - 4, y - 30, 8, 7, '#b8642e'); r(x - 5, y - 32, 10, 2, E); };

// le décor naturel commun aux affiches de lieux (comme « Respect du matériel ») : ciel, deux rangées de montagnes, une prairie et ses plantes
const prairie = (g, r, plantes, s = 3, y = 170) => { ciel(r, 150); g.drawImage(lointains(L0, 214, 100, s, false), 0, 0); g.drawImage(lointains(L0, 214, 126, s + 5, true), 0, 0); const pl = []; for (let i = 0; i < 12; i++) pl.push(['fleurs', (i * 59 + s * 13) % L0, 192 + i * 7 % 16, 5]); g.drawImage(terrasse({ W: L0, H: 214, b: 40, l: L0, y: () => y, arenes: [], plantes: [...pl, ...plantes], s }).c, 0, 0); };
const eclats = (r, L) => { for (const [x, y] of L) { r(x, y - 3, 1, 7, '#fff3b0'); r(x - 3, y, 7, 1, '#fff3b0'); r(x, y, 1, 1, '#ffffff'); } };
const bois = ['#5a3518', '#8a5a2b', '#b07a3e'];

// accès PMR : un chemin en pente douce, dallé, avec sa main courante, qui monte à travers la prairie jusqu'à l'entrée large du temple
export const artAcces = () => art((g, r) => {
  prairie(g, r, [['cypres', 18, 178, 52], ['olivier', 196, 176, 40], ['buisson', 120, 200, 9], ['cypres', 40, 184, 36]], 4);
  const sol = x => 200 - (x - 30) * .16;
  for (let x = 30; x < 262; x++) { const y = Math.round(sol(x)); r(x, y - 1, 1, 2, E); r(x, y + 1, 1, 13, MARBRE[1]); r(x, y + 1, 1, 2, MARBRE[3]); r(x, y + 14, 1, 1, E); if ((x - 30) % 16 === 0) r(x, y + 3, 1, 11, MARBRE[0]); }
  // la main courante, en bois, sur des poteaux
  for (let x = 32; x < 262; x++) { const y = Math.round(sol(x)) - 16; r(x, y, 1, 3, E); r(x, y + 1, 1, 1, bois[2]); if ((x - 32) % 28 === 0) { r(x - 1, y, 3, 16, E); r(x, y + 1, 1, 14, bois[1]); } }
  // le temple, sur sa terrasse, à la porte large et sans marche
  r(256, 92, 104, 6, E); r(258, 93, 100, 4, MARBRE[2]); for (let i = 0; i <= 14; i++) { const w = 104 - i * 7; r(308 - w / 2, 92 - i, w, 1, E); if (w > 4) r(308 - w / 2 + 1, 92 - i, w - 2, 1, MARBRE[i < 2 ? 1 : 2]); }
  r(260, 98, 96, 70, MARBRE[2]); r(260, 98, 96, 2, MARBRE[3]); arche(r, 284, 118, 48, 50, '#2a2040', '#c98f26'); colonne(r, 262, 104, 64); colonne(r, 342, 104, 64);
  r(256, 166, 106, 6, E); r(258, 167, 102, 4, MARBRE[1]);
  pers(g, 'hermes', 92, Math.round(sol(92)), 1, 'marche', 0); pers(g, 'athena', 300, 166, -1, 'repos', 1);
  cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');

// toilettes : un petit pavillon de marbre dans un bosquet, une seule porte pour tout le monde, la goutte d'eau au fronton, une fontaine à côté
export const artToilettes = () => art((g, r) => {
  prairie(g, r, [['cypres', 30, 178, 56], ['cypres', 336, 178, 56], ['olivier', 76, 176, 44], ['buisson', 300, 196, 10], ['buisson', 64, 198, 9]], 5);
  const x0 = 126, x1 = 238;
  for (let i = 0; i <= 18; i++) { const w = Math.round((x1 - x0 + 16) * (1 - i / 19)); r(182 - w / 2 - 1, 76 - i, w + 2, 1, E); if (w > 4) r(182 - w / 2 + 1, 76 - i, w - 2, 1, MARBRE[i < 2 ? 1 : 2]); }
  r(x0 - 8, 76, x1 - x0 + 16, 7, E); r(x0 - 6, 77, x1 - x0 + 12, 4, MARBRE[2]); r(x0 - 6, 77, x1 - x0 + 12, 1, MARBRE[3]);
  // la goutte d'eau, signe commun, au milieu du fronton
  for (let dy = 0; dy < 11; dy++) { const w = dy < 4 ? dy * 2 + 1 : Math.round(9 * Math.sin((dy - 2) / 9 * Math.PI)) + 1; r(182 - w / 2 - 1, 62 + dy, w + 2, 1, E); r(182 - w / 2, 62 + dy, w, 1, dy > 7 ? '#2d7fd0' : '#56a8ee'); } r(179, 68, 2, 2, '#e8f6ff');
  r(x0, 83, x1 - x0, 102, MARBRE[2]); r(x0, 83, 3, 102, MARBRE[3]); r(x1 - 6, 83, 6, 102, MARBRE[1]);
  arche(r, 158, 108, 48, 78, '#2b6f77', '#c98f26'); r(196, 148, 3, 6, OR);
  colonne(r, x0 + 4, 86, 98); colonne(r, x1 - 16, 86, 98);
  r(x0 - 8, 184, x1 - x0 + 16, 7, E); r(x0 - 6, 185, x1 - x0 + 12, 5, MARBRE[1]);
  // la fontaine : bassin de pierre, bec de bronze, filet d'eau
  const fx = 268; r(fx, 166, 44, 20, E); r(fx + 2, 168, 40, 16, MARBRE[1]); r(fx + 2, 168, 40, 2, MARBRE[3]); r(fx + 4, 170, 36, 5, '#56a8ee'); r(fx + 4, 170, 36, 1, '#e8f6ff');
  r(fx + 18, 136, 8, 32, E); r(fx + 19, 137, 6, 30, MARBRE[2]); r(fx + 14, 140, 6, 4, E); r(fx + 15, 141, 4, 2, '#c98f26'); for (let y = 144; y < 170; y += 2) r(fx + 14 + ((y >> 1) % 2), y, 2, 2, y % 4 ? '#56a8ee' : '#e8f6ff');
  pers(g, 'hermes', 92, 196, 1, 'marche', 2);
  cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');

// bar : une tonnelle de vigne en pleine nature, grappes pendantes, comptoir de bois, amphores et cratère ; Dionysos sert, on trinque
export const artBar = () => art((g, r) => {
  prairie(g, r, [['olivier', 22, 178, 46], ['cypres', 346, 180, 50], ['buisson', 40, 200, 9]], 6);
  pers(g, 'dionysos', 196, 168, -1, 'repos', 4);
  // le comptoir
  r(118, 150, 176, 8, E); r(120, 151, 172, 6, bois[1]); r(120, 151, 172, 2, bois[2]); r(124, 158, 164, 40, E); r(126, 158, 160, 38, bois[0]); for (let x = 132; x < 286; x += 16) r(x, 160, 2, 36, '#4a2a10');
  amphore(r, 140, 150); amphore(r, 270, 150); r(212, 140, 22, 10, E); r(214, 141, 18, 8, '#c4642c'); r(212, 136, 22, 4, E); r(214, 137, 18, 2, '#e0884a'); r(219, 150, 8, 2, E);
  for (const x of [168, 244]) { r(x, 142, 8, 8, E); r(x + 1, 143, 6, 6, OR); r(x + 2, 144, 4, 2, '#6b1f3a'); r(x + 3, 150, 2, 2, E); }
  // la tonnelle : deux poteaux, une poutre, la vigne et ses grappes
  for (const x of [108, 300]) { r(x, 46, 8, 152, E); r(x + 1, 47, 6, 150, bois[1]); r(x + 1, 47, 2, 150, bois[2]); }
  r(96, 40, 222, 8, E); r(98, 41, 218, 6, bois[1]); r(98, 41, 218, 2, bois[2]);
  const V = ['#2f6a24', '#4f8f2e', '#7cb64a'], h = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < 150; i++) { const x = Math.round(98 + h(i) * 220), y = Math.round(34 + h(i + 50) * 18 + Math.sin(x / 9) * 3), k = 2 + Math.round(h(i + 9) * 2); r(x - k, y - k + 1, 2 * k, 2 * k - 1, V[0]); r(x - k + 1, y - k + 1, 2 * k - 2, 2 * k - 3, V[1]); r(x - k + 1, y - k + 1, 1, 1, V[2]); if (i % 7 === 0) r(x, y + k, 1, 3 + i % 4, V[0]); }
  for (let i = 0; i < 9; i++) { const x = 112 + i * 23 + Math.round(h(i + 3) * 8), y = 52 + Math.round(h(i + 7) * 8); for (let j = 0; j < 4; j++) for (let k = 0; k <= 3 - j; k++) { r(x + k * 3 - (3 - j) * 1.5, y + j * 3, 3, 3, '#3a1440'); r(x + k * 3 - (3 - j) * 1.5, y + j * 3, 2, 2, j ? '#7a3a8a' : '#a05ab0'); } r(x + 1, y - 3, 1, 3, '#5a3518'); }
  pers(g, 'hermes', 78, 198, 1, 'repos', 5);
  eclats(r, [[178, 134], [254, 134]]);
  cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');

// accès réservé : l'entrée d'un bois sacré, entre deux rochers et des lauriers, fermée par une grille de bronze scellée ; deux flambeaux, un gardien
export const artReserve = () => art((g, r) => {
  prairie(g, r, [['cypres', 160, 150, 60], ['cypres', 206, 150, 62], ['pin', 184, 146, 54], ['cypres', 24, 178, 50], ['olivier', 340, 178, 44]], 7, 172);
  // le mur de pierres sèches, couvert d'une haie de laurier, qui ferme le bois sacré de part et d'autre de la grille
  const hh = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); }, P = ['#6f685c', '#8d8577', '#a9a192', '#c4bcad'], LA = ['#24501c', '#3f7a2a', '#68a442'];
  for (const [a, b] of [[0, 152], [212, L0]]) { r(a, 156, b - a, 40, E); for (let y = 157, n = 0; y < 196; n++) { const hl = 6 + Math.round(hh(n + a) * 3); for (let x = a - Math.round(hh(n * 5 + a) * 10), m = 0; x < b; m++) { const w = 7 + Math.round(hh(n * 31 + m + a) * 10), X = Math.max(a, x), W2 = Math.min(b, x + w) - X - 1, hk = hl - (hh(m * 7 + n) > .7 ? 1 : 0); if (W2 > 0) { r(X, y, W2, hk, P[1 + (n * 3 + m) % 3 % 2 + (hh(m + n * 9) > .8 ? 1 : 0)]); r(X, y, W2, 1, P[3]); r(X + W2 - 1, y + 1, 1, hk - 1, P[0]); } x += w; } y += hl + 1; } for (let i = 0; i < (b - a) / 2.5; i++) { const x = Math.round(a + hh(i + a) * (b - a)), y = Math.round(142 + hh(i * 3 + a) * 14), k = 2 + Math.round(hh(i + 7) * 2); r(x - k, y - k, 2 * k, 2 * k, LA[0]); r(x - k + 1, y - k, 2 * k - 2, 2 * k - 2, LA[1]); r(x - k + 1, y - k, 1, 1, LA[2]); } }
  // la grille de bronze entre les rochers
  r(150, 88, 64, 6, E); r(152, 89, 60, 4, '#a66d14'); for (let x = 154; x < 212; x += 8) { r(x, 94, 3, 102, E); r(x + 1, 94, 1, 102, '#c98f26'); r(x, 86, 3, 4, E); }
  for (const y of [120, 170]) { r(150, y, 64, 4, E); r(152, y + 1, 60, 2, '#c98f26'); }
  // le sceau de cire au milieu
  r(174, 136, 16, 16, E); r(176, 138, 12, 12, '#c22f3a'); r(178, 140, 4, 4, '#e86a6a'); r(181, 152, 2, 6, '#9a2236');
  // deux flambeaux plantés dans la terre
  for (const x of [132, 232]) { r(x - 2, 132, 4, 62, E); r(x - 1, 133, 2, 60, bois[1]); r(x - 5, 124, 10, 9, E); r(x - 4, 125, 8, 7, OR); r(x - 3, 114, 6, 10, '#ff8a3a'); r(x - 2, 110, 4, 6, '#ffd24a'); r(x - 1, 108, 2, 3, '#fff3b0'); }
  pers(g, 'achille', 104, 198, 1, 'repos', 6);
  cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');
// ---------- la clé de l'arène, au verso de sa carte : une grande clé d'or dans un anneau de laurier, un petit temple dedans ----------
export function dosCle() { // un pixel du dessin = un demi-millimètre
  const L = 108, H = 158, ORC = ['#4a2c06', '#8a5a14', '#c98f26', '#f0bf45', '#fdeeb4', '#fffbe6'], NUIT = ['#0a1030', '#131f4e', '#1d2f6e', '#2a4794', '#3d63b8'], T4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const c = el('canvas', { width: L, height: H }), g = c.getContext('2d'), M = L / 2, px = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), w, h); };
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const X = x - M + .5, Y = y - 44, r = Math.floor(Math.atan2(Y, X) / Math.PI * 14 + 28) % 2, v = (r ? 1.7 : .7) + Math.max(0, 1 - Math.hypot(X, Y) / 62) * 2.6 - Math.max(0, y - 100) * .012 + T4[(x & 3) + (y & 3) * 4] / 16 - .5; px(x, y, 1, 1, NUIT[Math.max(0, Math.min(4, Math.round(v)))]); }
  for (let i = 1; i < 40; i++) { const x = i * 47 % L, y = i * 61 % H; px(x, y, 1, 1, i % 3 ? '#9db7ee' : '#ffffff'); if (i % 6 === 0) { px(x - 1, y, 3, 1, '#ffffff'); px(x, y - 1, 1, 3, '#ffffff'); } }
  // laurier autour de l'anneau
  for (const k of [-1, 1]) for (let i = 0; i < 12; i++) { const a = Math.PI / 2 + k * (.32 + i * .205), x = M + Math.cos(a) * 41, y = 44 + Math.sin(a) * 37; for (const u of [-.7, .7]) { const b = a + k * 1.57 + u * k; for (let m = 0; m < 8; m++) { const w = Math.round(Math.sin(m / 7 * 3.14) * 1.5); for (let n = -w - 1; n <= w + 1; n++) px(x + Math.cos(b) * m - Math.sin(b) * n, y + Math.sin(b) * m + Math.cos(b) * n, 1, 1, Math.abs(n) > w ? ORC[0] : n < 0 ? ORC[4] : ORC[2]); } } }
  // la clé, d'un seul masque, puis ombrée : lumière en haut à gauche, bord d'encre
  const P = new Set(), dans = (x, y) => P.has(y * 1000 + x), boite = (x, y, w, h) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) P.add((y + b) * 1000 + x + a); }, anneau = (cx, cy, r, t) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x + .5, y + .5); if (d <= r && d > r - t) P.add((cy + y) * 1000 + cx + x); } };
  anneau(M, 44, 26, 7); for (const [x, y] of [[0, -27], [-27, 0], [27, 0]]) anneau(M + x, 44 + y, 6, 6); // l'anneau et ses trois perles
  boite(M - 3, 31, 6, 20); boite(M - 12, 29, 24, 4); boite(M - 14, 26, 28, 3); boite(M - 14, 51, 28, 4); for (const x of [-10, 7]) boite(M + x, 33, 3, 18); for (let i = 0; i < 7; i++) boite(M - 13 + i * 2, 25 - i, 26 - i * 4, 1); // un petit temple dans l'anneau
  boite(M - 7, 69, 14, 5); boite(M - 9, 74, 18, 4); boite(M - 4, 78, 8, 62); boite(M - 7, 84, 14, 3); boite(M - 7, 106, 14, 3); // le canon et ses bagues
  boite(M + 4, 114, 17, 6); boite(M + 15, 120, 6, 5); boite(M + 4, 127, 21, 6); boite(M + 12, 133, 5, 4); boite(M + 20, 122, 5, 5); boite(M - 6, 139, 12, 4); boite(M - 4, 143, 8, 3); // le panneton
  for (const q of P) { const x = q % 1000, y = (q - x) / 1000; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 1], [1, 2]]) if (!dans(x + a, y + b)) px(x + a, y + b, 1, 1, '#0a1030'); }
  for (const q of P) { const x = q % 1000, y = (q - x) / 1000, h = !dans(x - 1, y) || !dans(x, y - 1), b = !dans(x + 1, y) || !dans(x, y + 1), h2 = !dans(x - 2, y) || !dans(x, y - 2); px(x, y, 1, 1, h && !b ? ORC[5] : b ? ORC[1] : h2 ? ORC[4] : (x + y) % 2 && !dans(x + 2, y) ? ORC[2] : ORC[3]); }
  for (const [x, y, k] of [[M, 17, '#c22f3a'], [M - 27, 44, '#2f78cf'], [M + 27, 44, '#2f78cf']]) { px(x - 2, y - 2, 4, 4, '#0a1030'); px(x - 1, y - 1, 3, 3, k); px(x - 1, y - 1, 1, 1, '#ffffff'); }
  for (const [x, y] of [[M - 17, 26], [M + 14, 112], [M - 12, 76]]) { px(x - 3, y, 7, 1, '#ffffff'); px(x, y - 3, 1, 7, '#ffffff'); }
  return c;
}
