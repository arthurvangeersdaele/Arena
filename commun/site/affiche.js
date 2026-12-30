// Les quatre dessins du mode d'emploi à afficher : sa carte, un trésor, se présenter, gagner. 124 × 100 pixels, agrandis sans flou.
import { D, el, vitrine } from './commun.js?v=573';
import { U } from '../combat/univers.js?v=573';
import { planche } from '../combat/sprites.js?v=573';
import { FACADE } from './facade.js?v=573';
import { lointains, terrasse, podium } from './mont.js?v=573';
import { dessin } from './carte-tresor.js?v=573';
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

export const artAcces = () => art((g, r) => {
  ciel(r, 150); g.drawImage(lointains(L0, 214, 110, 4, false), 0, 0);
  r(0, 190, L0, 24, '#c9b58a'); r(0, 190, L0, 3, MARBRE[3]);
  const sol = x => 196 - (x - 40) * 0.18; // la rampe monte jusqu'à l'entrée du temple
  for (let x = 40; x < 262; x++) { const y = Math.round(sol(x)); r(x, y, 1, 214 - y, MARBRE[1]); r(x, y, 1, 2, MARBRE[3]); r(x, y - 14, 1, 2, E); if (x % 12 === 0) r(x, y - 12, 2, 12, E); }
  r(262, 96, 96, 94, MARBRE[2]); r(262, 96, 96, 5, OR); r(262, 101, 96, 2, E); r(262, 190, 96, 4, MARBRE[1]);
  arche(r, 292, 124, 36, 66, '#2a2040', '#c98f26');
  colonne(r, 266, 112, 78); colonne(r, 336, 112, 78);
  pers(g, 'hermes', 66, Math.round(sol(66)), 1, 'repos', 0);
  pers(g, 'athena', 236, Math.round(sol(236)), -1, 'repos', 1);
  cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');

export const artToilettes = () => art((g, r) => {
  r(0, 0, L0, 186, MARBRE[2]); for (let x = 0; x < L0; x += 30) r(x, 0, 2, 186, MARBRE[1]);
  r(0, 186, L0, 28, MARBRE[1]); r(0, 186, L0, 3, MARBRE[3]);
  for (const [x, c] of [[40, '#1f2f55'], [234, '#6e2236']]) { arche(r, x, 60, 90, 126, c, '#c98f26'); r(x + 42, 50, 6, 6, OR); }
  pers(g, 'hermes', 85, 190, 1, 'repos', 2);
  pers(g, 'aphrodite', 279, 190, -1, 'repos', 3);
  cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');

export const artBar = () => art((g, r) => {
  r(0, 0, L0, 214, '#5a3a1e'); for (let x = 0; x < L0; x += 24) r(x, 0, 2, 150, '#462c14');
  r(0, 150, L0, 64, '#2f1d10');
  pers(g, 'dionysos', 300, 150, -1, 'repos', 4);
  r(20, 150, L0 - 40, 12, '#8a5a2b'); r(20, 150, L0 - 40, 2, OR); r(20, 162, L0 - 40, 52, '#4a2e15'); for (let x = 20; x < L0 - 20; x += 20) r(x, 162, 1, 52, '#3b2411');
  amphore(r, 64, 150); amphore(r, 124, 150);
  r(176, 128, 9, 22, OR); r(177, 132, 7, 14, '#6b1f3a');
  pers(g, 'hermes', 96, 200, 1, 'repos', 5);
  cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');

export const artReserve = () => art((g, r) => {
  r(0, 0, L0, 190, '#6b7388'); for (let y = 0; y < 190; y += 18) { r(0, y, L0, 2, '#5b6378'); for (let x = (y / 18) % 2 ? 0 : 24; x < L0; x += 48) r(x, y, 2, 18, '#5b6378'); }
  r(0, 190, L0, 24, '#4a4f5e'); r(0, 190, L0, 3, '#6b7388');
  arche(r, 112, 50, 140, 140, '#2a2f3c', '#3a3f4d');
  for (let x = 122; x < 244; x += 12) r(x, 80, 3, 110, '#8a92a6');
  for (const y of [100, 140, 170]) r(118, y, 128, 3, '#8a92a6');
  for (const x of [96, 258]) { r(x - 2, 96, 4, 40, '#3a2e1c'); r(x - 4, 84, 8, 12, OR); r(x - 2, 80, 4, 6, '#e86a6a'); }
  pers(g, 'achille', 74, 192, 1, 'repos', 6);
  pers(g, 'ares', 290, 192, -1, 'repos', 7);
  cadre(r); r(0, 211, L0, 3, E);
}, L0, 214, 'af-art');
