// Cadre grec en pixels, pour les cartes à imprimer.
import { D } from '../../../commun/site/commun.js?v=594';
// clé grecque : chaque motif se raccorde au suivant par la ligne du bas
const CLE = ['#######.', '#.....#.', '#.###.#.', '#.#...#.', '#.#####.', '#.......', '########'];
export const EP = 15; // épaisseur du cadre, en pixels du dessin
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// cadre complet de w × h pixels. bijou = couleurs du personnage pour les pierres des médaillons
export function dessineCadre(g, w, h, nom, bijou) {
  const [cl, mo, so, en] = D.theme.cadres[nom], px = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(x, y, a, b); };
  // moulures, de l'extérieur vers l'intérieur
  const anneau = (i, haut, bas) => { px(i, i, w - 2 * i, 1, haut); px(i, i, 1, h - 2 * i, haut); px(i, h - 1 - i, w - 2 * i, 1, bas); px(w - 1 - i, i, 1, h - 2 * i, bas); };
  [[en, en], [cl, so], [mo, mo], [so, cl], [en, en], [en, en], [en, en], [en, en], [en, en], [en, en], [en, en], [en, en], [cl, so], [mo, mo], [en, en]].forEach(([a, b], i) => anneau(i, a, b));
  // perles sur la moulure extérieure
  for (let x = EP + 1; x < w - EP - 1; x += 4) { px(x, 2, 2, 1, cl); px(x, h - 3, 2, 1, cl); } for (let y = EP + 1; y < h - EP - 1; y += 4) { px(2, y, 1, 2, cl); px(w - 3, y, 1, 2, cl); }
  // frise : le motif part de chaque angle et se rejoint sous le médaillon
  const cote = (long, trace) => { const n = Math.ceil((long / 2 - EP) / 8); for (let k = 0; k < n; k++) for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) if (CLE[y][x] === '#') { const u = EP + k * 8 + x; if (u < long / 2) { trace(u, y); trace(long - 1 - u, y); } } };
  const ton = y => y < 3 ? cl : mo;
  cote(w, (u, y) => { px(u, 5 + y - (y > 6), 1, 1, ton(y)); px(u, h - 6 - y, 1, 1, ton(y)); }); cote(h, (u, y) => { px(5 + y, u, 1, 1, ton(y)); px(w - 6 - y, u, 1, 1, ton(y)); });
  // angles : rosace à huit pétales dans un carré
  const R = ['...##.##...', '..#oo#oo#..', '.#ooo#ooo#.', '#oooo#oooo#', '#ooo###ooo#', '.###@@@###.', '#ooo###ooo#', '#oooo#oooo#', '.#ooo#ooo#.', '..#oo#oo#..', '...##.##...'];
  for (const [x, y] of [[0, 0], [w - EP, 0], [0, h - EP], [w - EP, h - EP]]) { px(x, y, EP, EP, en); px(x + 1, y + 1, EP - 2, EP - 2, so); px(x + 1, y + 1, EP - 2, 1, cl); px(x + 1, y + 1, 1, EP - 2, cl); R.forEach((l, j) => [...l].forEach((c, i) => { if (c !== '.') px(x + 2 + i, y + 2 + j, 1, 1, c === '#' ? en : c === '@' ? '#ffffff' : i + j < 10 ? cl : mo); })); }
  if (!bijou) return;
  // médaillons : une pierre à la couleur du personnage, et une couronne de laurier en haut
  const pierre = (cx, cy, r) => { for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) { const d = Math.abs(x) + Math.abs(y); if (d <= r + 2) px(cx + x, cy + y, 1, 1, d === r + 2 ? en : d === r + 1 ? (x + y < 0 ? cl : so) : x + y < -r * .4 ? bijou[0] : x + y < r * .5 ? bijou[1] : bijou[2]); } px(cx - 1, cy - r + 2, 1, 2, '#ffffff'); };
  const mx = w >> 1, my = h >> 1;
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const x = mx + s * (9 + k * 4), y = 8 - (k > 3 ? k - 3 : 0); for (const d of [-1, 1]) { px(x - 1, y + d * 2 - 1, 4, 3, en); } } // ombre des feuilles
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const x = mx + s * (9 + k * 4), y = 8 - (k > 3 ? k - 3 : 0); for (const d of [-1, 1]) { px(x, y + d * 2 - 1, 3, 1, d < 0 ? '#e6f29a' : '#9cc44a'); px(x - s, y + d * 2, 3, 1, d < 0 ? '#9cc44a' : '#5f8f2c'); } px(x - 1, y, 4, 1, '#3f6a1e'); }
  pierre(mx, 8, 5); pierre(mx, h - 8, 4); pierre(7, my, 4); pierre(w - 8, my, 4);
}

// bordure des cartes et du scoreboard : le même cadre, découpé en neuf et agrandi sans flou
const memo = {};
export function imageCadre(nom) {
  if (memo[nom]) return memo[nom]; const n = EP * 2 + 8, c = toile(n, n), g = c.getContext('2d'), big = toile(n * 6, n * 6), G = big.getContext('2d'), [cl, mo, , en] = D.theme.cadres[nom]; dessineCadre(g, n, n, nom);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) { g.fillStyle = CLE[y][x] === '#' ? (y < 3 ? cl : mo) : en; g.fillRect(EP + x, 5 + y, 1, 1); g.fillRect(EP + x, n - 6 - y, 1, 1); g.fillRect(5 + y, EP + x, 1, 1); g.fillRect(n - 6 - y, EP + x, 1, 1); }
  g.clearRect(EP, EP, 8, 8); G.imageSmoothingEnabled = false; G.drawImage(c, 0, 0, n * 6, n * 6); return memo[nom] = `url(${big.toDataURL()})`;
}
export const encadre = (n, nom) => { n.style.borderImageSource = imageCadre(nom); n.style.borderImageSlice = EP * 6; n.dataset.cadre = nom; };
