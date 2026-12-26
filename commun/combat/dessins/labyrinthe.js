// Le labyrinthe de Dédale : des murs poussent dans l'arène pendant quelques secondes. Leur maître passe à travers, l'adversaire doit trouver le chemin.
import { quand } from '../univers.js?v=413';
import { P, pt, css, nuage, br, film } from '../matiere.js?v=413';
const NX = 6, NY = 4, LX = 66, LY = 38, X0 = 122, Y0 = 152, E = 8, F = 6, H = 23, RX = 8, RY = 5;
const lis = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
// labyrinthe toujours franchissable : un arbre couvrant, puis quelques murs retirés pour offrir plusieurs chemins
export function trace(alea = Math.random, moins = .3) {
  const id = (i, j) => j * NX + i, vu = new Set([0]), ouvert = new Set(), pile = [[0, 0]], cle = (a, b) => a < b ? a + '|' + b : b + '|' + a;
  while (pile.length) { const [i, j] = pile[pile.length - 1], v = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < NX && b < NY && !vu.has(id(a, b))); if (!v.length) { pile.pop(); continue; } const n = v[alea() * v.length | 0]; ouvert.add(cle(id(i, j), id(...n))); vu.add(id(...n)); pile.push(n); }
  const l = [], h = (i, j) => l.push({ x: X0 + i * LX - E / 2, y: Y0 + j * LY - F / 2, w: LX + E, h: F, d: alea() * .22 }), v = (i, j) => l.push({ x: X0 + i * LX - E / 2, y: Y0 + j * LY - F / 2, w: E, h: LY + F, d: alea() * .22 });
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (i < NX - 1 && !ouvert.has(cle(id(i, j), id(i + 1, j))) && alea() > moins) v(i + 1, j); if (j < NY - 1 && !ouvert.has(cle(id(i, j), id(i, j + 1))) && alea() > moins) h(i, j + 1); }
  for (let i = 0; i < NX; i++) for (const j of [0, NY]) if (alea() > .4) h(i, j); for (let j = 0; j < NY; j++) for (const i of [0, NX]) if (alea() > .4) v(i, j); return l;
}
export const pousse = (j, fin) => ({ j, t: 0, fin, l: trace() });
export const solide = m => m && m.t > .3 && m.t < m.fin - .35;
const dans = (m, x, y, a = RX, b = RY) => m.l.find(r => x > r.x - a && x < r.x + r.w + a && y > r.y - b && y < r.y + r.h + b);
// repousse l'adversaire hors des murs, par le bord le plus proche
export function retient(m, j) { if (!solide(m) || m.j === j || j.z > 40) return; for (let k = 0; k < 4; k++) { const r = dans(m, j.x, j.y); if (!r) return; const g = j.x - (r.x - RX), d = r.x + r.w + RX - j.x, h = (j.y - (r.y - RY)) / .55, b = (r.y + r.h + RY - j.y) / .55, n = Math.min(g, d, h, b); if (n === g) j.x = r.x - RX; else if (n === d) j.x = r.x + r.w + RX; else if (n === h) j.y = r.y - RY; else j.y = r.y + r.h + RY; } }
export const arrete = (m, e) => solide(m) && m.j !== e.j && !!dans(m, e.x, e.y, 2, 2);
// un mur sépare-t-il les deux combattants ? Celui dans lequel se tient Dédale ne le protège pas.
export function separe(m, a, b) { if (!solide(m)) return false; const n = 12; for (let i = 1; i < n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n, r = dans(m, x, y, 0, 0); if (r && ![a, b].some(j => j.x > r.x - RX && j.x < r.x + r.w + RX && j.y > r.y - RY && j.y < r.y + r.h + RY)) return true; } return false; }
// chemin le plus court pour l'ordinateur : parcours en largeur sur des cases de 11 px
export function chemin(m, a, b) {
  const C = 11, W = 52, T = 20, YC = 11, X = v => Math.max(0, Math.min(W - 1, (v - 34) / C | 0)), Y = v => Math.max(0, Math.min(T - 1, (v - 140) / YC | 0)), d = X(a.x) + Y(a.y) * W, f = X(b.x) + Y(b.y) * W, de = new Int16Array(W * T).fill(-1), q = [f]; de[f] = f;
  const libre = k => k === d || !dans(m, 34 + (k % W + .5) * C, 140 + ((k / W | 0) + .5) * YC, RX - 1, RY - 1); for (let i = 0; i < q.length && de[d] < 0; i++) { const k = q[i], x = k % W, y = k / W | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const A = x + u, B = y + v, n = A + B * W; if (A < 0 || B < 0 || A >= W || B >= T || de[n] >= 0 || !libre(n)) continue; de[n] = k; q.push(n); } }
  if (de[d] < 0) return null; let k = d; for (let i = 0; i < 2 && k !== f; i++) k = de[k]; return { x: 34 + (k % W + .5) * C - a.x, y: (140 + ((k / W | 0) + .5) * YC - a.y) / .55 };
}
// dessin : un bloc de pierre à frise grecque, avec sa face et son dessus
let M, O; quand(() => { M = P.daidalos || P.pierre; O = P.daidalosM || P.or; });
const GREC = ['######.', '#....#.', '#.##.#.', '#.#..#.', '#.####.'];
function bloc(g, w, d, suite) { film(g, `mur${w}|${d}|${suite}`, 0, [-1, -H - 1, w + 1, d + 1], 0, 0, q => { pt(q, css(M, 0), -1, suite ? -H : -H - 1, w + 2, H + d + (suite ? 1 : 2)); for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) pt(q, css(M, (x === 0 || y === 0 && !suite ? 7 : 6) - (br(x * 2, y * 3) > .62 ? 1 : 0)), x, y - H, 1); for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const r = y / 8 | 0, j = y % 8 === 7 || (x + r % 2 * 7) % 14 === 13; pt(q, css(M, j ? 1 : x > w - 3 ? 2 : 3 + (br(x * 2 + r * 9, y * 2) > .6 ? 1 : 0)), x, d - H + y, 1); } if (w > 20) { pt(q, css(M, 1), 0, d - H + 2, w, 7); for (let a = 0; a < (w - 2) / 7 - 1; a++) GREC.forEach((l, y) => [...l].forEach((c, x) => c === '#' && pt(q, css(O, y < 2 ? 5 : 4), 2 + a * 7 + x, d - H + 3 + y, 1))); } }); }
export function dessine(m, z, g, T) {
  for (const r of m.l) { const k = lis((m.t - r.d) / .4) * lis((m.fin - m.t - r.d * .6) / .4); if (k <= 0) continue; const n = r.h > 10 ? 4 : 1, p = r.h / n; for (let i = 0; i < n; i++) z.push([r.y + p * (i + 1) - 1, () => { const x = Math.round(r.x), y = Math.round(r.y + p * i), d = Math.round(r.y + p * (i + 1)) - y; g.save(); g.beginPath(); g.rect(x - 2, y - H - 4, r.w + 4, H + d + 6); g.clip(); g.translate(x, y + Math.round((1 - k) * H)); bloc(g, r.w, d, i > 0); g.restore(); if (i === n - 1 && k < 1) nuage(g, r.x + r.w / 2, r.y + r.h, Math.min(26, r.w * .6), (T * 2 + r.d * 9) % 1, T, P.terre, r.d * 20 | 0); }]); }
}
