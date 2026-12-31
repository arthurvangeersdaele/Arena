// Dessine les personnages pixel par pixel, à partir du champ "apparence" de personnages.json.
// Aucun fichier image : corps articulé + cheveux, barbe, tenue, coiffe et arme interchangeables.
import { boucle as anim } from './boucle.js?v=587';
import { U } from './univers.js?v=587';
import { NIVEAUX } from './artefacts.js?v=587';
import * as MT from './matiere.js?v=587';
import * as FL from './flamme.js?v=587';
const RR = new Map(), rp = h => { if (!RR.has(h)) RR.set(h, rampe(h)); return RR.get(h); };
export const LARG = 112, HAUT = 100, PX = 50, PY = 90; // taille d'une image et position des pieds
export const NOIR = [11, 9, 7];

export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mul = (c, f, b = 0) => c.map((v, i) => Math.max(0, Math.min(255, v * f + (i === 2 ? b : 0))));
// rampe : clair, base, ombre, sombre
export const rampe = h => { const c = hex(h); return [c.map(v => v + (255 - v) * .45), c, mul(c, .68, 6), mul(c, .44, 10)]; };
export const rad = a => a * Math.PI / 180;
export const bout = (p, l, a) => [p[0] + l * Math.sin(rad(a)), p[1] + l * Math.cos(rad(a))];

export class Toile { // k = échelle : les monstres sont dessinés plus grands, au même grain de pixel
  constructor(k = 1) { this.k = k; this.W = Math.ceil(LARG * k); this.H = Math.ceil(HAUT * k); this.ox = Math.round(PX * k); this.oy = Math.round(PY * k); this.d = new Uint8ClampedArray(this.W * this.H * 4); this.m = new Uint8Array(this.W * this.H); }
  pose(x, y, c, a = 255) { if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; const i = (y * this.W + x) * 4, d = this.d; if (a < 255 && d[i + 3]) { const u = a / 255; for (let k = 0; k < 3; k++) d[i + k] = d[i + k] * (1 - u) + c[k] * u; return; } d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a; } // a < 255 : voile translucide (tulle), mélangé à ce qui est déjà peint
  px(x, y, c) {
    x = Math.round(x); y = Math.round(y); if (this.k === 1) { this.pose(x, y, c); return; }
    const X = v => Math.round((v - PX) * this.k) + this.ox, Y = v => Math.round((v - PY) * this.k) + this.oy; for (let b = Y(y); b < Y(y + 1); b++) for (let a = X(x); a < X(x + 1); a++) this.pose(a, b, c);
  }
  dans(s, x, y) {
    if (s[0] === 'c') return (x - s[1]) ** 2 + (y - s[2]) ** 2 <= s[3] * s[3];
    if (s[0] === 'e') return ((x - s[1]) / s[3]) ** 2 + ((y - s[2]) / s[4]) ** 2 <= 1;
    if (s[0] === 'k') {
      const [, x1, y1, r1, x2, y2, r2] = s, dx = x2 - x1, dy = y2 - y1;
      const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)));
      return (x - x1 - t * dx) ** 2 + (y - y1 - t * dy) ** 2 <= (r1 + (r2 - r1) * t) ** 2;
    }
    const p = s[1]; let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
    return r;
  }
  masque(formes) {
    const { m, W, H, k, ox, oy } = this; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const b = (x, y, r) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
    for (const s of formes) { if (s[0] === 'c') b(s[1], s[2], s[3]); else if (s[0] === 'e') b(s[1], s[2], Math.max(s[3], s[4])); else if (s[0] === 'k') { b(s[1], s[2], s[3]); b(s[4], s[5], s[6]); } else for (const p of s[1]) b(p[0], p[1], 0); }
    x0 = Math.max(0, Math.floor((x0 - PX) * k + ox) - 3); x1 = Math.min(W - 1, Math.ceil((x1 - PX) * k + ox) + 3); y0 = Math.max(0, Math.floor((y0 - PY) * k + oy) - 3); y1 = Math.min(H - 1, Math.ceil((y1 - PY) * k + oy) + 3);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { let v = 0; const lx = (x - ox) / k + PX, ly = (y - oy) / k + PY; for (let i = formes.length - 1; i >= 0; i--) if (this.dans(formes[i], lx, ly)) { v = i + 1; break; } m[y * W + x] = v; }
    const g = (x, y) => x >= x0 && y >= y0 && x <= x1 && y <= y1 ? m[y * W + x] : 0; g.b = [x0, y0, x1, y1]; return g;
  }
  // une pièce = plusieurs formes fusionnées, ombrées à droite et en bas, cernées de noir
  piece(formes, pal, o = {}) {
    const g = this.masque(formes), n = o.sombre || 0, [x0, y0, x1, y1] = g.b, { k, ox, oy } = this, lx = x => (x - ox) / k + PX, ly = y => (y - oy) / k + PY;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const v = g(x, y);
      if (!v) {
        if (o.contour !== false && (g(x + 1, y) || g(x - 1, y) || g(x, y + 1) || g(x, y - 1)) &&
          !(o.ouvre || []).some(q => (lx(x) - q[0]) ** 2 + (ly(y) - q[1]) ** 2 <= q[2] ** 2)) this.pose(x, y, o.cerne || NOIR, o.alpha ?? 255);
        continue;
      }
      let t = 1;
      if (o.boucles) {
        const s = formes[v - 1], q = ((lx(x) - s[1]) + (ly(y) - s[2])) / s[3];
        t = q > .75 ? 2 : q < -.95 ? 0 : 1;
        if (!g(x + 1, y) || !g(x, y + 1)) t = 2;
      } else {
        if (!g(x + 1, y) || !g(x, y + 1) || !g(x + 2, y + 1)) t = 2;
        if (k > 1.2 && (!g(x + 3, y + 2) || !g(x + 1, y + 3))) t = 2;
        if (o.metal && !g(x - 2, y - 1) && g(x - 1, y)) t = 0;
        if (o.metal && !g(x + 1, y + 1)) t = 3;
      }
      if (o.plis) t += o.plis(x, y);
      this.pose(x, y, pal[Math.max(0, Math.min(3, t + n))], o.alpha ?? 255);
    }
  }
  boite() { const b = [1e9, 1e9, -1, -1]; for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) if (this.d[(y * this.W + x) * 4 + 3]) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; }
  // relief : pixels isolés ajoutés à la main
  pts(liste, c) { for (const [x, y] of liste) this.px(x, y, c); }
}

// ---------- poses ----------
// angles en degrés : 0 = vers le bas, 90 = devant, 180 = vers le haut
const BASE = { y: 0, pen: 0, jA: [18, 2], jR: [-16, -24], bA: [28, 84], bR: [-14, 6], arme: 164, tete: [0, 0], lueur: 0, av: 0, mord: 0, mal: 0, boire: 0, allonge: 0, t: 0 }; // av : avancée, mord : gueule, mal : visage de douleur, t : phase
const mix = (a, b, t) => {
  const o = {};
  for (const k in BASE) {
    const u = a[k] ?? BASE[k], v = b[k] ?? BASE[k];
    o[k] = Array.isArray(u) ? u.map((n, i) => n + (v[i] - n) * t) : u + (v - u) * t;
  }
  return o;
};
const suite = cles => n => Array.from({ length: n }, (_, i) => {
  const f = i / (n - 1 || 1) * (cles.length - 1), k = Math.min(cles.length - 2, Math.floor(f));
  return mix(cles[k], cles[k + 1], f - k);
});
const boucle = (n, f) => Array.from({ length: n }, (_, i) => mix(BASE, f(i / n * Math.PI * 2), 1));

const FRAPPE = {
  taille: suite([{ bA: [-60, -130], arme: 220, pen: -5, jA: [16, 4] }, { bA: [-30, -150], arme: 235, pen: -7, jA: [18, 6] },
    { bA: [80, 95], arme: 75, pen: 9, jA: [34, 8], jR: [-30, -38] }, { bA: [52, 62], arme: 40, pen: 9, jA: [34, 8], jR: [-30, -38] }, {}]),
  estoc: suite([{ bA: [-40, 30], arme: 92, pen: -5 }, { bA: [-50, 40], arme: 92, pen: -7 }, { bA: [84, 90], arme: 92, pen: 10, jA: [36, 8], jR: [-32, -40] },
    { bA: [80, 90], arme: 92, pen: 9, jA: [34, 8], jR: [-30, -38] }, {}]),
  arc: suite([{ bA: [84, 92], bR: [60, 92], arme: 178 }, { bA: [86, 92], bR: [-30, 80], arme: 178, pen: -4 }, { bA: [88, 92], bR: [-40, 60], arme: 178, pen: -3 },
    { bA: [80, 88], bR: [-20, 20], arme: 178 }, {}])
};
FRAPPE.morsure = suite([{ pen: -8, av: -5, mord: .3 }, { pen: -12, av: -8, mord: .6 }, { pen: 12, av: 13, mord: 1 }, { pen: 8, av: 9, mord: .1 }, {}]);
// troisième coup de l'enchaînement : grand élan, jambe tendue, tout le poids du corps
FRAPPE.lourd = suite([{ pen: -16, av: -4, bA: [-110, -170], bR: [60, 90], arme: 200, jA: [40, -20], jR: [-10, -30], mord: .5 }, { pen: -20, av: -5, bA: [-150, -190], bR: [70, 100], arme: 190, jA: [46, -24], jR: [-8, -24], mord: .8 },
  { pen: 24, av: 9, bA: [72, 80], bR: [-70, -80], arme: 62, jA: [52, 10], jR: [-44, -56], mord: 1 }, { pen: 26, av: 10, bA: [40, 44], bR: [-70, -80], arme: 30, jA: [52, 10], jR: [-44, -56], mord: .2 }, { pen: 12, av: 4 }]);
export const ANIMS = {
  repos: { fps: 5, images: boucle(6, a => ({ y: Math.sin(a) > .3 ? 1 : 0, bA: [28 + 3 * Math.sin(a), 84 + 3 * Math.sin(a)], bR: [-14 - 2 * Math.sin(a), 6] })) },
  marche: {
    fps: 12, images: boucle(8, a => {
      const s = Math.sin(a), c = Math.cos(a);
      return { jA: [30 * s, 30 * s - (c > 0 ? 34 * c : 6)], jR: [-30 * s, -30 * s - (c < 0 ? -34 * c : 6)], bA: [24 - 10 * s, 78 - 10 * s], bR: [26 * s, 26 * s + 24], pen: 4 };
    })
  },
  attaque: { fps: 16, images: null },
  lourd: { fps: 14, images: FRAPPE.lourd(6) },
  // épuisé : plié en deux, mains basses, souffle court
  fatigue: { fps: 7, images: boucle(8, a => ({ y: 2 + 2 * Math.sin(a), pen: 20 + 4 * Math.sin(a), tete: [2, 3 + Math.sin(a)], bA: [14, 40 + 4 * Math.sin(a)], bR: [16, 34], arme: 60, jA: [30, -6], jR: [-12, -34], mal: 1, mord: .4 })) },
  // blessé : il traîne la jambe arrière
  boite: { fps: 9, images: boucle(8, a => { const s = Math.sin(a), c = Math.cos(a); return { y: c > 0 ? 2 : 0, jA: [26 * s + 4, 26 * s - (c > 0 ? 26 * c : 4)], jR: [-12 * s - 6, -12 * s - 24], bA: [18, 56], bR: [34, 100], pen: 15 + 3 * c, tete: [1, 2], arme: 110, mal: 1 }; }) },
  projete: { fps: 9, images: suite([{ pen: -46, tete: [-3, 2], bA: [100, 130], bR: [70, 110], jA: [70, 40], jR: [50, 20], arme: 120, mal: 1, mord: .8 }, { pen: -66, tete: [-3, 3], bA: [120, 150], bR: [90, 130], jA: [88, 60], jR: [70, 40], arme: 100, mal: 1, mord: .8 }])(4) },
  special: {
    fps: 9, images: suite([{ pen: -3, bA: [40, 60], bR: [20, 50], lueur: 1 }, { pen: -7, bA: [165, 178], bR: [-40, -60], arme: 180, lueur: 1, y: -1 },
      { pen: -8, bA: [168, 180], bR: [-50, -70], arme: 180, lueur: 1, y: -2 }, { pen: 7, bA: [92, 96], bR: [-50, -60], arme: 100, jA: [30, 6], jR: [-28, -36], lueur: 1 }, { bA: [70, 80], arme: 120, lueur: 1 }])(6)
  },
  esquive: { fps: 10, images: suite([{ pen: 24, jA: [55, -10], jR: [-35, -70], bA: [-40, -30], bR: [-50, -40], arme: 120 }, { pen: 16, jA: [40, 0], jR: [-30, -50], bA: [-30, -10], bR: [-40, -20], arme: 130 }])(3) },
  touche: { fps: 8, images: suite([{ pen: -26, av: -4, tete: [-4, 1], bA: [70, 110], bR: [50, 90], arme: 140, jA: [34, 14], jR: [2, -20], mal: 1, mord: .7 }, { pen: -18, av: -3, tete: [-3, 2], bA: [50, 90], bR: [40, 80], arme: 150, jA: [28, 10], jR: [-2, -22], mal: 1 }])(3) },
  etourdi: { fps: 4, images: boucle(4, a => ({ mal: 1, pen: 5 + 5 * Math.sin(a), tete: [2 * Math.sin(a), 2], bA: [0, 4], bR: [-4, 0], arme: 160 })) },
  // victoire : l'arme brandie en avant, au-dessus de l'épaule et devant le visage, jamais posée sur la tête ; l'autre bras (et le bouclier) reste à la hanche, le visage dégagé
  victoire: { fps: 6, images: boucle(4, a => ({ bA: [100 + 4 * Math.sin(a), 124 + 4 * Math.sin(a)], bR: [-30, -8], arme: 150 + 4 * Math.sin(a), y: Math.sin(a) > 0 ? 1 : 0, tete: [0, -1] })) },
  // danses de la scène des platines (jamais en combat) : un cycle = deux temps de la musique
  // dandinement : le poids passe d'un pied à l'autre, les épaules roulent, les bras se balancent
  dandine: { fps: 8, images: boucle(8, a => { const s = Math.sin(a), c = Math.cos(a); return { y: Math.abs(s) > .7 ? 0 : 1, pen: 7 * s, tete: [Math.round(s), Math.abs(c) > .7 ? 1 : 0], bA: [30 + 26 * s, 90 + 20 * s], bR: [-10 - 26 * s, 40 - 10 * s], jA: [12 + 10 * s, 6 + 10 * s - (s > 0 ? 14 * s : 0)], jR: [-12 + 10 * s, -18 + 10 * s + (s < 0 ? 14 * s : 0)], arme: 120 }; }) },
  // saut sur place : accroupi, bras levés en haut du saut, jambes repliées, réception
  bond: { fps: 8, images: suite([{ y: 3, pen: 8, bA: [20, 60], bR: [10, 50], jA: [34, -14], jR: [-18, -46] }, { y: 0, pen: -2, bA: [150, 172], bR: [-150, -172], arme: 175, jA: [40, -30], jR: [-34, -70] }, { y: 0, pen: -4, bA: [160, 178], bR: [-160, -178], arme: 178, jA: [46, -40], jR: [-40, -80] }, { y: 2, pen: 6, bA: [60, 100], bR: [-20, 30], jA: [24, -6], jR: [-20, -30] }])(8) },
  // toprock : pas croisé devant, poing levé puis bras croisés, le buste qui bouge
  toprock: { fps: 8, images: boucle(8, a => { const s = Math.sin(a), c = Math.cos(a), cr = c > 0; return { y: Math.abs(s) > .5 ? 0 : 1, pen: 6 * c, av: 2 * s, bA: cr ? [70, 150] : [20, 110], bR: cr ? [-20, 60] : [40, 120], jA: [26 * s, 26 * s - (s > 0 ? 18 : 4)], jR: [-22 * s - 6, -22 * s - 24], arme: 130 }; }) },
  // vague hip-hop : rebond des genoux, un bras qui ondule au-dessus de la tête, l'autre au cœur
  vague: { fps: 8, images: boucle(8, a => { const s = Math.sin(a), s2 = Math.sin(a * 2); return { y: s2 > 0 ? 2 : 0, pen: 4 + 4 * s2, tete: [Math.round(s * 1.5), s2 > 0 ? 1 : 0], bA: [120 + 40 * s, 160 + 50 * Math.sin(a + 1)], bR: [20, 120], jA: [22, s2 > 0 ? -12 : 4], jR: [-16, s2 > 0 ? -40 : -26], arme: 160 }; }) },
  // boire une potion (gros plan d'avant-combat) : la fiole tenue au ventre, montée à la bouche, puis bue la tête renversée ; la main ne tient plus l'arme
  boire: { fps: 6, images: [{ boire: 1, bA: [40, 128], bR: [-14, 6] }, { boire: 1, bA: [126, 106], allonge: 3, bR: [-14, 6], tete: [0, -1] }, { boire: 1, bA: [132, 142], allonge: 3, bR: [-18, 4], tete: [-1, -2], pen: -6 }, { boire: 1, bA: [148, 146], allonge: 3, bR: [-20, 2], tete: [-2, -3], pen: -9 }].map(p => mix(BASE, p, 1)) },
  ko: { fps: 9, images: suite([{ mal: 1, mord: 1, pen: -16, tete: [-2, 1], bA: [60, 90], bR: [40, 70] }, { mal: 1, mord: .6, pen: -30, tete: [-2, 2], bA: [90, 110], bR: [60, 90], jA: [40, 10], jR: [20, -10] }])(4) }
};

// ---------- personnage ----------
function dessine(ap, P, usure = 0) {
  const T = new Toile(ap.echelle || 1); if (ap.forme) { U.CORPS[ap.forme](T, ap, P, usure); return T; }
  const nu = ap.tenue === 'drape' || ap.tenue === 'pagne', peau = rampe(ap.peau), chev = rampe(ap.cheveux), tis = rampe(ap.tissu), sec = rampe(ap.second), met = rampe(ap.metal), cuir = rampe(ap.cuir || '#7a4a26');
  const F = ap.silhouette === 'f', fort = ap.silhouette === 'fort', long = ap.tenue === 'peplos';
  const e = ap.muscle ? 2 : fort ? 1 : 0;
  // pieds au sol
  const cu = 11, ti = 10, h0 = [0, 0];
  const gA = bout(h0, cu, P.jA[0]), pA = bout(gA, ti, P.jA[1]), gR = bout(h0, cu, P.jR[0]), pR = bout(gR, ti, P.jR[1]);
  const bassin = [PX + P.av, PY - 2 - Math.max(pA[1], pR[1])], add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const hA = add(bassin, [-1, 0]), hR = add(bassin, [2, 0]);
  const haut = (x, y) => { const a = rad(P.pen); return [bassin[0] + x * Math.cos(a) - y * Math.sin(a), bassin[1] + P.y + x * Math.sin(a) + y * Math.cos(a)]; };
  const epA = haut(-4 - e, -14), epR = haut(5 + e, -14), cou = haut(1, -17);
  const coA = bout(epA, 8 + P.allonge / 2, P.bA[0]), maA = bout(coA, 8 + P.allonge / 2, P.bA[1]), coR = bout(epR, 8, P.bR[0]), maR = bout(coR, 8, P.bR[1]);
  const tete = add(haut(2, -26), P.tete), tx = Math.round(tete[0]), ty = Math.round(tete[1]);
  const at = (x, y) => [tx + x, ty + y];
  const r = ap.os ? 1.7 : F ? 2.5 : 3 + e * .6;

  // cape et ailes, derrière
  if (ap.halo) { // roue du ciel derrière la tête : anneau denté, douze clous, une aiguille
    for (let i = 0; i < 150; i++) { const a = i / 150 * 6.2832, c = Math.cos(a), s = Math.sin(a); T.px(tx + c * 18.6, ty - 3 + s * 18.6, NOIR); T.px(tx + c * 14.4, ty - 3 + s * 14.4, NOIR); T.px(tx + c * 17.4, ty - 3 + s * 17.4, s < -.2 ? met[0] : met[1]); T.px(tx + c * 16.5, ty - 3 + s * 16.5, met[1]); T.px(tx + c * 15.5, ty - 3 + s * 15.5, met[2]); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + P.t * .5236; T.piece([['c', tx + Math.cos(a) * 18, ty - 3 + Math.sin(a) * 18, i % 3 ? 1.3 : 2.3]], i % 3 ? met : rampe(ap.aura), { metal: 1 }); }
  }
  if (ap.cape) {
    const v = P.pen * .5 + Math.abs(P.jA[0]) * .25;
    T.piece([['p', [haut(-6, -16), haut(4, -16), haut(-1, 4), [bassin[0] - 5 - v * .5, PY - 9], [bassin[0] - 16 - v, PY - 10], haut(-11, -2)]]], ap.capeVoile ? rampe(ap.capeVoile) : sec, { plis: (x, y) => (x + (y >> 3)) % 5 === 0 ? 1 : 0, ...(ap.capeVoile ? { alpha: 150, cerne: [214, 220, 232] } : {}) }); // capeVoile : une cape de tulle, translucide
  }
  if (ap.ailes) { // de vraies ailes d'oiseau (matiere.aileTampon, d'après photos d'aigles) : attachées aux omoplates, dressées vers l'arrière, l'aile du fond plus haute et plus sombre
    const g = ap.ailes === 'grandes', L = g ? 38 : 24, lev = g ? Math.max(-.3, Math.min(1, (P.bA[0] - 28) / 140)) * .5 + Math.sin(P.t * 6.28) * .04 : Math.sin(P.t * 6.28) * .05, h = hex(ap.plumage || '#eef3fb');
    const ton = (f, b) => Array.from({ length: 8 }, (_, i) => { const u = i / 7, m = u < .5 ? .22 + u * 1.56 : 1, w = u > .5 ? (u - .5) * 1.3 : 0; return h.map(v => Math.round(Math.min(255, (v * m + (255 - v * m) * w) * f + b))); });
    const X = v => Math.round((v - PX) * T.k) + T.ox, Y = v => Math.round((v - PY) * T.k) + T.oy;
    for (const [x0, y0, loin] of [[2, -15, 1], [-3, -13, 0]]) { const ep = haut(x0, y0), A = MT.aileTampon(X(ep[0]), Y(ep[1]), -1, loin ? ton(.72, 0) : ton(1, 0), { L: L * T.k, leve: (loin ? -1.05 : -.72) - lev * .7, ouvre: g ? .9 : .7, doigts: .25 });
      for (let b = 0; b < A.H; b++) for (let a = 0; a < A.W; a++) { const k = (b * A.W + a) * 4; if (A.d[k + 3]) T.pose(A.xa + a, A.ya + b, [A.d[k], A.d[k + 1], A.d[k + 2]]); } }
  }
  if (ap.coiffure === 'longue') T.piece([['c', tx - 8, ty + 2, 5], ['c', tx - 9, ty + 8, 4.5], ['c', tx - 9, ty + 13, 4], ['c', tx - 10, ty + 18, 3]], chev, { boucles: 1, sombre: 1 });

  // bras arrière (et bouclier)
  const cui = ap.cuirasseCouleur ? rampe(ap.cuirasseCouleur) : met, manche = ap.tenue === 'cuirasse' ? cui : tis; // cuirasseCouleur : une cuirasse de cuir (casque et armes restent en métal)
  T.piece([['k', ...epR, r, ...coR, r - .3], ['k', ...coR, r - .3, ...maR, r - .6], ['c', ...maR, r - .1]], peau, { sombre: 1 });
  const TS = ap.tshirt && rampe('#f07a1a'); if (TS) T.piece([['k', ...epR, r + 1, ...bout(epR, 4.5, P.bR[0]), r + .9]], TS, { sombre: 1 });
  if (!F && !nu) T.piece([['k', ...epR, r + 1, ...bout(epR, 4, P.bR[0]), r + 1]], manche, { sombre: 1 });
  if (ap.epaulettes) T.piece([['e', epR[0], epR[1] - .5, r + 2.4, r + .6]], rampe(ap.epaulettes), { metal: 1, sombre: 1 }); // épaulettes de métal

  if (ap.jambes === 'cheval') { // croupe, quatre jambes et queue : le buste humain sort du poitrail
    const rob = rampe(ap.robe), cr = rampe(ap.cheveux), bx = bassin[0] - 2, by = PY - 20 + P.y * .5, a = P.jA[0], b = P.jR[0], sab = rampe('#3a3030'), pat = (x, w, n) => { const g = [x + Math.sin(rad(w)) * 9, by + 10], z = [x + Math.sin(rad(w)) * 15 - 1, PY - 1 - Math.max(0, Math.cos(rad(w * 3))) * Math.abs(w) * .06]; T.piece([['k', x, by + 1, 4.4, ...g, 2.7], ['k', ...g, 2.6, ...z, 1.9]], rob, { sombre: n }); T.piece([['p', [[z[0] - 2.4, z[1] - 1], [z[0] + 2.4, z[1] - 1], [z[0] + 3.6, z[1] + 3], [z[0] - 2.6, z[1] + 3]]]], sab, { sombre: n }); };
    T.piece([0, 1, 2, 3, 4].map(i => ['c', bx - 31 - i * 1.6, by - 3 + i * 4.5 + Math.sin(P.t * 6.28 + i) * .8, 3.2 - i * .3]), cr, { boucles: 1 }); pat(bx - 22, b, 1); pat(bx + 5, -b * .8, 1); T.piece([['e', bx - 20, by - 1, 10, 8.5], ['e', bx - 8, by, 12, 7], ['e', bx + 3, by - 3, 8, 9], ['k', bx + 2, by - 4, 6, bassin[0], bassin[1] - 2, 6]], rob, {}); pat(bx - 25, a, 0); pat(bx + 2, -a * .8, 0);
  } else if (ap.jambes === 'poisson') { // longue queue d'écailles et nageoire
    const q = []; for (let i = 0; i <= 14; i++) { const t = i / 14; q.push([bassin[0] + Math.sin(t * 4 + P.t * 6.28) * 3 * t - t * t * 22, bassin[1] - 2 + Math.min(1, t * 1.5) * (PY - 3 - bassin[1]), 7 - t * 4.8]); } const e = q[14], s = Math.sin(P.t * 6.28) * 2; T.piece([['p', [[e[0] + 2, e[1] - 2], [e[0] - 9, e[1] - 12 + s], [e[0] - 18, e[1] - 12 + s], [e[0] - 11, e[1] - 2], [e[0] - 17, e[1] + 4], [e[0] - 5, e[1] + 3]]]], rampe(ap.second), { plis: (x, y) => (x + y) % 4 === 0 ? 1 : 0 }); T.piece(q.slice(0, -1).map((v, i) => ['k', ...v, ...q[i + 1]]).reverse(), rampe(ap.ecaille), { plis: (x, y) => (x + (y >> 1) * 2) % 5 === 0 ? 1 : 0 });
  } else if (ap.jambes === 'serpents') { // deux queues de serpent
    for (const [d, n] of [[8, 1], [-5, 0]]) { const q = []; for (let i = 0; i <= 18; i++) { const t = i / 18; q.push([bassin[0] + d * Math.min(1, t * 2) + Math.sin(t * 5.4 + d + P.t * 6.28 * (t > .4 ? 1 : 0)) * (2 + t * 9) - (d < 0 ? t * 14 : -t * 8), bassin[1] + Math.min(1, t * 1.9) * (PY - 3 - bassin[1]), 6.6 - t * 5]); } T.piece(q.slice(0, -1).map((v, i) => ['k', ...v, ...q[i + 1]]).reverse(), rampe(ap.ecaille), { sombre: n, plis: (x, y) => (x + y * 2) % 6 === 0 ? 1 : 0 }); }
  }
  // jambes
  const jambe = (h, g, p, n) => {
    const G = add(h, g), B = add(h, p);
    T.piece([['k', ...h, ap.os ? 2 : 4 + e * .5, ...G, ap.os ? 1.8 : 3.4], ['k', ...G, ap.os ? 1.8 : 3.3, B[0], B[1] - 1, ap.os ? 1.5 : 2.4]], ap.jambes === 'fourrure' ? rampe(ap.fourrure || ap.cheveux) : ap.pantalon ? rampe(ap.pantalon) : peau, { sombre: n });
    if (ap.jambes === 'fourrure') { T.piece([['p', [[B[0] - 3, B[1] - 2], [B[0] + 3, B[1] - 2], [B[0] + 5, B[1] + 3], [B[0] - 3, B[1] + 3]]]], rampe('#3a3030'), { sombre: n }); return; }
    if (ap.jambes === 'serres') { for (const q of [-4, 2, 7]) T.piece([['k', B[0], B[1] - 1, 1.2, B[0] + q, B[1] + 2, 1]], rampe('#e8b440'), { sombre: n }); return; }
    if (ap.jambes === 'nues') { T.piece([['p', [[B[0] - 4, B[1] - 2], [B[0] + 2, B[1] - 2], [B[0] + 7, B[1] + 1], [B[0] + 7, B[1] + 3], [B[0] - 4, B[1] + 3]]]], peau, { sombre: n }); return; }
    if (ap.bottes === 'jambieres') T.piece([['k', G[0], G[1] + 1, 3.4, B[0], B[1] - 2, 2.6]], ap.cuirasseCouleur ? rampe(ap.cuirasseCouleur) : met, { sombre: n, metal: 1 });
    // sandale : semelle et lanières
    T.piece([['p', [[B[0] - 4, B[1] - 2], [B[0] + 2, B[1] - 2], [B[0] + 7, B[1] + 1], [B[0] + 7, B[1] + 3], [B[0] - 4, B[1] + 3]]]], cuir, { sombre: n });
    T.pts([[B[0] + 2, B[1]], [B[0] + 3, B[1]], [B[0] + 4, B[1] + 1], [B[0], B[1] + 1]], peau[1 + n]);
    if (ap.bottes !== 'jambieres') T.pts([[-2, -4], [-1, -5], [0, -4], [1, -5], [2, -4], [-1, -8], [0, -7], [1, -8], [2, -7]].map(q => add(q, B)), cuir[Math.min(3, 1 + n)]);
    if (ap.bottes === 'ailees') T.piece([['p', [[B[0] - 4, B[1] - 1], [B[0] - 9, B[1] - 8], [B[0] - 8, B[1] - 3], [B[0] - 10, B[1] - 3], [B[0] - 5, B[1] + 1]]]], rampe('#f4f7ff'), {});
  };
  if (ap.jambes === 'serpent') { // longue queue enroulée
    const o = Math.sin(P.jA[0] * .05) * 3, q = []; for (let i = 0; i <= 22; i++) { const t = i / 22; q.push([bassin[0] - 2 + Math.sin(t * 5.2 + .4) * (5 + t * 13) - t * 10 + o * t, bassin[1] + Math.min(1, t * 2.1) * (PY - 4 - bassin[1]), 6.4 - t * 5]); }
    T.piece(q.slice(0, -1).map((a, i) => ['k', ...a, ...q[i + 1]]).reverse(), peau, { plis: (x, y) => (x + y * 2) % 6 === 0 ? 1 : 0 });
  } else if (!['cheval', 'poisson', 'serpents'].includes(ap.jambes)) { jambe(hR, gR, pR, 1); jambe(hA, gA, pA, 0); }

  // jupe / robe
  const plis = (x, y) => (x * 2 + (y >> 2)) % 7 < 2 ? 1 : 0;
  const ecart = Math.max(gA[0], gR[0]), recul = Math.min(gA[0], gR[0]);
  const tail = haut(0, -4);
  if (long) {
    const av = bassin[0] + Math.max(pA[0], pR[0]), ar = bassin[0] + Math.min(pA[0], pR[0]);
    T.piece([['p', [haut(-6, -6), haut(6, -6), [bassin[0] + 8 + ecart * .4, bassin[1] + 8], [Math.max(av + 3, bassin[0] + 8), PY - 4], [Math.min(ar - 4, bassin[0] - 8), PY - 4], [bassin[0] - 9 + recul * .4, bassin[1] + 8]]]], tis, { plis });
    const teint = (f) => { for (let Y = Math.round((bassin[1] - PY) * T.k) + T.oy - 4; Y < T.H; Y++) for (let X = 0; X < T.W; X++) { const i = (Y * T.W + X) * 4; if (!T.d[i + 3]) continue; const t = tis.findIndex(c => Math.abs(c[0] - T.d[i]) < 2 && Math.abs(c[1] - T.d[i + 1]) < 2 && Math.abs(c[2] - T.d[i + 2]) < 2); if (t < 0) continue; const c = f(X, Y, t, (Y - T.oy) / T.k + PY, (X - T.ox) / T.k + PX); if (c) { T.d[i] = c[0]; T.d[i + 1] = c[1]; T.d[i + 2] = c[2]; } } };
    if (ap.degrade) { const dg = rampe(ap.degrade); teint((X, Y, t, y) => { const u = Math.max(0, Math.min(1, (y - (PY - 25)) / 20)), q = Math.floor(u * 5 + ((X + Y) % 2 ? .5 : 0)) / 5; return tis[t].map((v, i) => v + (dg[t][i] - v) * Math.min(1, q)); }); } // dégradé tramé vers le bas de la robe
    if (ap.grecque) { const gr = hex(ap.grecque), M = ['####', '#..#', '#.##', '#...']; teint((X, Y, t, y, x) => { const a = Math.round(y) - (PY - 13); return a === -2 || a === 5 || (a >= 0 && a < 4 && M[a][((Math.round(x) % 5) + 5) % 5] === '#') ? gr : null; }); }
    const y = PY - 6; for (let x = Math.ceil(Math.min(ar - 3, bassin[0] - 7)); x < Math.max(av + 2, bassin[0] + 7); x++) T.px(x, y, x % 3 ? met[1] : met[2]);
  } else {
    const L = ap.tenue === 'cuirasse' ? 7 : ap.dessous ? 12 : 9; if (ap.dessous) T.piece([['p', [haut(-6 - e, -4), haut(6 + e, -4), [bassin[0] + 10 + ecart * .7, bassin[1] + 17], [bassin[0] - 10 + recul * .7, bassin[1] + 17]]]], rampe(ap.dessous), { plis });
    const jupe = [['p', [haut(-6 - e, -5), haut(6 + e, -5), [bassin[0] + 8 + ecart * .6, bassin[1] + L], [bassin[0] - 8 + recul * .6, bassin[1] + L]]]];
    if (ap.tenue === 'cuirasse') {
      T.piece(jupe, cuir, { plis: x => x % 4 === 0 ? 2 : 0 });
      for (let x = bassin[0] - 7; x < bassin[0] + 8; x++) if (x % 4 === 2) T.px(x + (recul + ecart) * .3, bassin[1] + L - 2, met[0]);
    } else {
      T.piece(jupe, ap.pantalon ? rampe(ap.tablier || ap.pantalon) : tis, { plis });
      if (!ap.pantalon) for (let x = Math.ceil(bassin[0] - 7 + recul * .6); x < bassin[0] + 7 + ecart * .6; x++) T.px(x, bassin[1] + L - 2, x % 3 ? met[1] : met[2]);
    }
  }

  // torse
  const torse = [['p', F ? [haut(-6, -16), haut(6, -16), haut(7, -11), haut(5, -5), haut(6, 0), haut(-6, 0), haut(-5, -5), haut(-7, -11)]
    : [haut(-8 - e, -15), haut(-5, -17), haut(6, -17), haut(8 + e, -14), haut(7 + e, -6), haut(6, 0), haut(-6, 0), haut(-7 - e, -6)]]];
  T.piece([['k', ...haut(1, -16), 3, ...haut(1, -19), 3]], peau, { sombre: 1 });
  if (ap.tenue === 'tshirt') { T.piece(torse, tis, { plis: (x, y) => (x * 2 + (y >> 2)) % 11 === 0 ? 1 : 0 }); T.pts([[0, -16], [1, -16], [2, -16], [3, -16]].map(q => haut(...q)), peau[2]); T.pts([[0, -13], [2, -13], [1, -12], [0, -11], [1, -11], [2, -11], [3, -11], [-1, -10], [3, -10]].map(q => haut(...q)), tis[3]); if (ap.tablier) T.piece([['p', [haut(-4, -11), haut(6, -11), haut(8, 1), haut(-6, 1)]]], rampe(ap.tablier), {}); }
  else if (ap.tenue === 'pagne') {
    T.piece(torse, peau);
    if (ap.os) { for (const y of [-14, -12, -10, -8]) for (let x = -5; x <= 5; x++) if (x !== 0) T.px(...haut(x, y), NOIR); }
    else T.pts([[1, -12], [1, -11], [1, -10], [0, -9], [-1, -9], [-2, -9], [-3, -10], [2, -9], [3, -9], [4, -9], [5, -10], [1, -7], [1, -6], [1, -5], [-3, -6], [4, -6], [-2, -4], [3, -4]].map(q => haut(...q)), peau[2]);
  } else if (ap.tenue === 'cuirasse') {
    T.piece(torse, cui, { metal: 1 });
    const l = (a, c) => T.pts(a.map(q => haut(...q)), c);
    l([[1, -13], [1, -12], [1, -11], [1, -10], [0, -9], [-1, -9], [-2, -9], [-3, -10], [2, -9], [3, -9], [4, -9], [5, -10], [1, -7], [1, -6], [1, -5], [-3, -6], [4, -6], [-2, -4], [3, -4]], cui[2]);
    l([[-3, -13], [-2, -13], [-4, -12], [3, -13], [4, -13]], cui[0]);
  } else if (ap.tenue === 'drape') {
    // torse nu, étoffe en travers
    T.piece(torse, peau);
    T.pts([[1, -12], [1, -11], [0, -9], [-1, -9], [-2, -9], [2, -9], [3, -9], [4, -9], [5, -10], [1, -6], [1, -5], [-3, -6], [4, -6]].map(q => haut(...q)), peau[2]);
    T.piece([['p', [haut(-8, -15), haut(-3, -17), haut(2, -11), haut(7, -5), haut(7, 1), haut(-6, 1), haut(-3, -5)]]], tis, { plis: (x, y) => (x - y + 400) % 5 === 0 ? 1 : 0 });
  } else {
    T.piece(torse, tis, { plis: (x, y) => F ? 0 : (x * 2 + (y >> 2)) % 9 === 0 ? 1 : 0 });
    T.pts([[0, -16], [1, -16], [2, -16], [3, -16], [1, -15], [2, -15]].map(q => haut(...q)), peau[2]);
    if (F) T.pts([[-3, -10], [-2, -9], [-1, -9], [0, -9], [1, -9], [2, -9], [3, -9], [4, -9], [5, -10]].map(q => haut(...q)), tis[2]);
    if (ap.second && !ap.bandouliere) T.piece([['p', [haut(-7, -15), haut(-3, -17), haut(8, -4), haut(7, 0), haut(4, -1)]]], sec, { contour: false, plis: (x, y) => (x - y + 400) % 4 === 0 ? 1 : 0 });
    if (ap.lisere) { const li = rampe(ap.lisere); for (const [a, b] of [[[-3.4, -16.2], [7.6, -3.6]], [[-6.2, -14.6], [4.2, -1.8]]]) for (let i = 0; i <= 16; i++) { const t = i / 16, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; T.px(...haut(x, y), i % 3 ? li[1] : hex('#f2c544')); T.px(...haut(x - .7, y + .7), li[2]); } if (long) { const a = haut(5, -2); for (let y = Math.round(a[1]); y < PY - 6; y++) { const x = Math.round(a[0] + (y - a[1]) * .12); T.px(x, y, li[2]); T.px(x + 1, y, (y % 3) ? li[1] : hex('#f2c544')); T.px(x + 2, y, li[2]); } } } // liseré : la bordure brodée (grecque violette et or) de l'étoffe en travers
  }
  if (ap.corset) { const c = rampe(ap.corset); for (let y = -10; y <= -5; y++) for (let x = -6 + (y < -8 ? 1 : 0); x <= 6 - (y < -8 ? 1 : 0); x++) T.px(...haut(x, y), c[x > 3 ? 2 : 1]); for (let y = -10; y <= -5; y += 2) T.pts([haut(0, y), haut(2, y), haut(1, y + 1)], [255, 240, 244]); } // corset : un buste lacé sur le devant
  if (ap.bandouliere) { const c = rampe(ap.bandouliere); for (let k = 0; k <= 22; k++) { const x = 6 - k * .55, y = -17 + k * .7; T.px(...haut(x, y), c[1]); T.px(...haut(x + 1, y), c[2]); } } // bandoulière : de l'épaule à la hanche opposée
  // ceinture
  for (let x = -6; x <= 6; x++) { T.px(...haut(x, -4), met[x > 3 ? 2 : 1]); T.px(...haut(x, -3), met[2]); T.px(...haut(x, -2), NOIR); }
  T.pts([haut(1, -4), haut(2, -4), haut(1, -3)], met[0]);

  if (P.boire) { T.main = maA; T.bouche = at(6, 4); } else arme(T, ap, maA, P.arme, maR);

  if (ap.tete) U.TETES[ap.tete](T, at, { P, ap, peau, chev, met, tx, ty });
  else {
  // tête
  const bc = l => l.map(([x, y, q]) => ['c', tx + x, ty + y, q]);
  const dome = [[-8, 3, 3], [-9, -1, 3.4], [-8, -5, 3.6], [-5, -8, 3.8], [-1, -9, 4], [3, -9, 3.8], [6, -7, 3.4]];
  const casq = ['corinthien', 'attique'].includes(ap.coiffe);
  const nuc = ap.coiffure === 'chauve' || ap.coiffure === 'rase'; T.piece([['e', tx - 1, ty - 2, 9, 8.5]], nuc ? peau : chev, { sombre: nuc ? 0 : 1 });
  T.piece([['p', [at(-5, -8), at(8, -8), at(9.5, -5), at(9.5, 4), at(8, 7), at(6, 8.5), at(0, 8.5), at(-4, 5), at(-6, 1)]]], peau, {});
  T.pts([at(-3, 5), at(-2, 6), at(-1, 6), at(-1, 7), at(0, 7), at(1, 7), at(-4, 3), at(-4, 4)], peau[2]);
  if (P.mal > .5) { // paupières serrées, sourcils en colère, dents
    T.pts([at(1, -2), at(2, -1), at(3, 0), at(2, 1), at(1, 1), at(7, 0), at(8, -1), at(8, 1)], NOIR); T.pts([at(1, -4), at(2, -4), at(3, -3), at(4, -2), at(7, -3), at(8, -4)], F ? NOIR : chev[3]);
  } else {
  // yeux, sourcils, nez, bouche
  const oeil = P.lueur > .5 ? hex(ap.aura) : ap.yeux ? hex(ap.yeux) : [53, 52, 51], bl = P.lueur > .5 ? [255, 255, 255] : oeil;
  T.pts([at(2, -1), at(3, -1), at(2, 0), at(3, 0), at(2, 1), at(3, 1)], oeil);
  T.pts([at(7, -1), at(7, 0), at(7, 1)], P.lueur > .5 ? oeil : ap.biche ? oeil : [20, 16, 14]);
  if (ap.biche && P.lueur <= .5) { T.pts([at(2, -2), at(3, -2), at(4, -1), at(4, 0), at(4, 1), at(3, -1), at(7, -2)], oeil); T.pts([at(1, -2), at(1, -3), at(2, -3), at(3, -3), at(4, -2), at(0, -3), at(7, -3), at(8, -2)], NOIR); T.pts([at(2, -1), at(3, -1)], [245, 240, 236]); T.pts([at(4, 1)], [134, 82, 52]); } // grands yeux, longs cils
  if (P.lueur > .5) T.pts([at(2, 0), at(7, 0)], bl); else T.pts([at(3, -1)], [235, 238, 245]);
  T.pts(F ? [at(1, -2), at(2, -3), at(3, -3), at(4, -2), at(7, -3), at(8, -2)] : [at(1, -3), at(2, -3), at(3, -3), at(4, -3), at(7, -3), at(8, -3)], F ? NOIR : chev[3]);
  }
  T.pts([at(6, 2), at(6, 3), at(5, 3)], peau[2]);
  T.pts([at(4, 5), at(5, 5), at(6, 5)], F ? [186, 74, 70] : peau[3]);
  // barbe
  if (ap.barbe === 'longue') {
    T.piece(bc([[-4, 4, 2.4], [-3, 7, 3], [8, 5, 1.7], [7, 8, 2.6], [0, 9, 3.4], [4, 9, 3.4], [1, 13, 3.2], [4, 13, 2.8], [3, 16, 2.2]]), chev, { boucles: 1 });
    T.pts([at(3, 4), at(4, 4), at(5, 4), at(6, 4), at(7, 4), at(2, 5), at(8, 5)], chev[1]); T.pts([at(4, 5), at(5, 5), at(6, 5)], peau[3]);
  } else if (ap.barbe === 'parsemee') { // barbe de quelques jours, clairsemée sur les joues et le menton
    T.pts([at(1, 3), at(1, 5), at(2, 6), at(3, 7), at(4, 8), at(6, 8), at(8, 7), at(2, 4), at(5, 9), at(7, 8), at(4, 5), at(6, 5)], chev[2]); T.pts([at(1, 4), at(3, 8), at(5, 8)], chev[1]);
  } else if (ap.barbe === 'bouc') { // barbe de quelques jours et bouc au menton
    T.pts([at(2, 6), at(3, 7), at(4, 8), at(6, 8), at(7, 7), at(8, 6), at(1, 4), at(1, 5)], chev[2]); T.pts([at(5, 8), at(4, 9), at(5, 9), at(6, 9), at(5, 10)], chev[1]); T.pts([at(4, 5), at(5, 5), at(6, 5), at(7, 5)], chev[1]);
  } else if (ap.barbe === 'courte') {
    T.piece(bc([[-4, 4, 1.8], [-2, 7, 2.2], [8, 6, 1.5], [1, 8, 2.4], [4, 8, 2.4], [7, 8, 1.8]]), chev, { boucles: 1 });
    T.pts([at(3, 4), at(4, 4), at(5, 4), at(6, 4), at(7, 4)], chev[2]); T.pts([at(4, 5), at(5, 5), at(6, 5)], peau[3]);
  }
  if (P.mal > .5) { T.pts([at(3, 4), at(4, 4), at(5, 4), at(6, 4), at(7, 4), at(3, 5), at(7, 5), at(3, 6), at(4, 7), at(5, 7), at(6, 7), at(7, 6)], [70, 20, 24]); T.pts([at(4, 5), at(5, 5), at(6, 5)], [250, 246, 235]); T.pts([at(4, 6), at(5, 6), at(6, 6)], [170, 50, 54]); }
  // oreille
  if (!casq) { T.piece([['e', tx - 5, ty + 1, 2, 2.6]], peau, {}); T.pts([at(-5, 1), at(-5, 2)], peau[3]); }
  // cheveux
  if (!casq) {
    if (ap.coiffure === 'rase') { } else if (ap.coiffure === 'chauve') T.piece(bc([[-8, 2, 3], [-9, -1, 2.8], [-7, 5, 2.4]]), chev, { boucles: 1 });
    else if (ap.coiffure === 'epis') T.piece([['p', [at(-9, 5), at(-11, 0), at(-13, -3), at(-10, -5), at(-11, -10), at(-7, -10), at(-6, -14), at(-2, -11), at(2, -14), at(4, -11), at(9, -12), at(9, -8), at(12, -6), at(9, -3), at(7, -6), at(5, -3), at(3, -6), at(0, -4), at(-2, -6), at(-4, -2), at(-6, 0), at(-6, 4)]]], chev, {});
    else if (ap.coiffure === 'chignon') {
      T.piece(bc([[-13, -6, 4], [-11, -9, 2.5]]), chev, { boucles: 1 });
      T.piece(bc([...dome, [8, -4, 2], [0, -6, 2.5], [5, -5, 2.2], [-6, -2, 2.4]]), chev, { boucles: 1 });
    } else if (ap.coiffure === 'bouclee') T.piece(bc([...dome.filter(([, y]) => y < 0).map(([x, y, q]) => [x, y - .6, q + .5]), [-9, 1, 2.6], [-10, -3, 2.6], [-7, -10.5, 2.6], [-2.5, -12, 2.8], [2, -12, 2.6], [6, -10.5, 2.4], [9, -7.5, 2.2], [10, -4.5, 1.8], [1, -7, 2.6], [5, -6.5, 2.4], [-3, -6, 2.8], [-6, -2, 2.6]]), chev, { boucles: 1 }); // courts et frisés
    else T.piece(bc([...dome, [8, -5, 2.2], [1, -6, 2.6], [5, -5.5, 2.4], [-3, -5, 2.8], [-6, -2, 2.6]]), chev, { boucles: 1 });
    if (ap.coiffure === 'longue') T.piece(bc([[-7, 3, 2.6], [-7, 7, 2.4], [-6, 11, 2.2], [-5, 14, 1.8]]), chev, { boucles: 1 });
  }
  if (ap.deux) { // deuxième visage, tourné vers l'arrière : un ancien barbu derrière, un jeune homme devant
    const v = rampe(ap.deux); T.piece([['p', [at(-5, -7), at(-12, -7), at(-13.5, -4), at(-13.5, 4), at(-12, 7), at(-9, 8), at(-5, 7)]]], peau, {}); T.piece(bc([[-12, 6, 2.2], [-9, 8, 2.8], [-6, 9, 2.6], [-11, 10, 2.4], [-8, 12, 2.4], [-10, 14, 1.8], [-6, 5, 1.6]]), v, { boucles: 1 });
    T.pts([at(-9, -1), at(-9, 0), at(-9, 1), at(-12, -1), at(-12, 0), at(-12, 1)], NOIR); T.pts([at(-8, -3), at(-9, -3), at(-10, -3), at(-12, -3), at(-13, -3)], v[1]); T.pts([at(-11, 2), at(-11, 3)], peau[2]); T.pts([at(-12, 5), at(-11, 5), at(-10, 5)], peau[3]);
    T.piece(bc([[-9, -8, 2.6], [-12, -6, 2], [-6, -9, 2.8]]), v, { boucles: 1 });
  }
  if (ap.piercing) { const o = rampe(ap.piercing); T.piece([['e', tx - 5, ty, 2.2, 3]], peau, {}); T.pts([at(-5, 0), at(-5, 1)], peau[3]); T.pts([at(-6, -2), at(-7, 0), at(-6, 2), at(-4, 3), at(-5, 5), at(-3, 5), at(-4, 6)], o[1]); T.pts([at(-6, -2), at(-7, 0), at(-5, 4), at(-3, 4)], o[0]); T.pts([at(-4, 4), at(-4, 5)], NOIR); } // clou en haut, anneau au lobe
  // coiffes
  const or = rampe('#f0b93a');
  if (ap.coiffe === 'laurier') for (const [x, y] of [[-10, -1], [-8, -4], [-5, -6], [-1, -7], [3, -7], [7, -7]]) {
    T.pts([at(x, y), at(x + 1, y - 1), at(x + 2, y - 2)], or[1]); T.pts([at(x, y - 2)], or[0]); T.pts([at(x + 1, y), at(x + 2, y - 1)], or[2]); T.pts([at(x + 2, y)], NOIR);
  }
  if (ap.coiffe === 'couronne') {
    T.piece([['p', [at(-9, -5), at(-10, -11), at(-6, -8), at(-4, -14), at(-1, -9), at(2, -15), at(4, -9), at(8, -13), at(9, -6), at(0, -4)]]], or, { metal: 1 });
    T.pts([at(2, -8), at(2, -9), at(-4, -8), at(6, -8)], hex(ap.aura));
  }
  if (ap.coiffe === 'fleurs') { // couronne de fleurs et de grains de grenade
    for (let x = -10; x <= 9; x++) T.px(...at(x, -5 - Math.round((1 - (x / 10) ** 2) * 2)), [58, 110, 52]);
    for (const [x, y, c] of [[-9, -5, '#ffffff'], [-5, -8, '#e23548'], [-1, -9, '#ffe3ec'], [3, -9, '#c41c30'], [7, -7, '#ffffff']]) { T.piece([['c', tx + x, ty + y, 2.5]], rampe(c), {}); T.px(...at(x, y), [255, 210, 90]); } }
  if (ap.coiffe === 'sombre') { // couronne de fer noir aux longues pointes
    const f = rampe(ap.couronne || '#5c4a74'); T.piece([['p', [at(-10, -3), at(-12, -15), at(-7, -9), at(-5, -20), at(-1, -10), at(3, -22), at(5, -10), at(10, -17), at(10, -4), at(0, -6)]]], f, { metal: 1 }); T.pts([at(-5, -9), at(-5, -8), at(1, -9), at(1, -8), at(7, -8), at(7, -7)], hex(ap.aura)); T.pts([at(-11, -13), at(-5, -18), at(3, -20), at(9, -15)], [214, 196, 240]); }
  if (ap.coiffe === 'bandeau') for (let x = -9; x <= 9; x++) { const y = -5 - Math.round((1 - (x / 9) ** 2) * 1.5); T.px(...at(x, y), met[1]); T.px(...at(x, y + 1), met[2]); }
  if (ap.coiffe === 'pilos') { const f = rampe('#b5894e'); T.piece([['p', [at(-10, -4), at(-9, -10), at(-4, -17), at(0, -19), at(4, -17), at(9, -10), at(10, -5), at(0, -6)]]], f, {}); T.piece([['p', [at(-11, -3), at(-11, -6), at(0, -8), at(11, -6), at(11, -3), at(0, -5)]]], rampe('#8a6234'), {}); }
  if (ap.coiffe === 'petase') {
    T.piece([['p', [at(-13, -12), at(-18, -20), at(-13, -18), at(-11, -21), at(-7, -13)]]], rampe('#f4f7ff'), {});
    T.piece([['e', tx - 1, ty - 9, 8, 6]], met, { metal: 1 }); T.piece([['e', tx, ty - 6, 13, 2.2]], met, { metal: 1 });
    T.piece([['p', [at(-5, -9), at(-9, -17), at(-4, -15), at(-1, -18), at(1, -9)]]], rampe('#f4f7ff'), {});
  }
  if (U.COIFFES[ap.coiffe]) U.COIFFES[ap.coiffe]({ T, at, tx, ty, r: rp, ap, P });
  if (ap.moustache) T.piece(bc([[3, 4, 1.7], [6, 4, 1.7], [1, 5, 1.2], [8, 5, 1]]), chev, {});
  if (ap.coiffe === 'lion') {
    const l = rampe('#c98a3c'), c = rampe('#8a4f22');
    T.piece(bc([[-9, 6, 4], [-11, 1, 4], [-11, -4, 4], [-9, 11, 3.6], [-8, -9, 4]]), c, { boucles: 1 });
    T.piece([['p', [at(-9, 4), at(-10, -6), at(-6, -12), at(0, -14), at(7, -13), at(12, -9), at(12, -6), at(8, -5), at(0, -5), at(-5, -2), at(-5, 4)]], ['c', tx - 6, ty - 12, 2.6]], l, {});
    T.pts([at(5, -10), at(6, -10), at(11, -9), at(11, -8)], NOIR); T.pts([at(6, -5), at(6, -4), at(9, -5), at(9, -4), at(1, -5), at(1, -4)], [250, 246, 230]);
  }
  if (casq) {
    const cr = rampe(ap.crete || ap.second), ferme = ap.coiffe === 'corinthien';
    T.piece([['p', [at(6, -15), at(8, -19), at(2, -22), at(-6, -21), at(-13, -15), at(-16, -6), at(-16, 3), at(-12, 1), at(-11, -6), at(-7, -12), at(-1, -15)]]], cr, { plis: (x, y) => (x + y) % 4 === 0 ? 1 : 0 });
    T.piece([['p', ferme ? [at(-10, 6), at(-11, -4), at(-8, -11), at(-2, -14), at(5, -13), at(9, -9), at(10, -4), at(5, -3), at(5, 2), at(4, 2), at(4, -2), at(0, -2), at(0, 2), at(4, 5), at(4, 10), at(1, 9), at(-5, 7)]
      : [at(-10, 7), at(-11, -4), at(-8, -11), at(-2, -14), at(5, -13), at(9, -9), at(10, -5), at(0, -4), at(-3, 0), at(0, 6), at(-3, 7), at(-6, 6)]]], met, { metal: 1 });
    if (!ferme && F) T.piece(bc([[-9, 9, 3], [-9, 14, 2.6], [-9, 18, 2]]), chev, { boucles: 1 });
  }

  }
  if (usure) blessures(T, { at, haut, peau, usure, gA: add(hA, gA), gR: add(hR, gR), coA, monstre: !!ap.tete });
  // bouclier (bras arrière, visible devant le torse)
  if (ap.bouclier) {
    const [bx, by] = [maR[0] + 3, maR[1] - 1];
    T.piece([['e', bx, by, 8, 10]], met, { metal: 1 }); T.piece([['e', bx, by, 5, 7]], sec, { metal: 1 }); T.piece([['c', bx, by, 2]], rampe('#f0b93a'), { metal: 1 });
  }
  // le T-shirt orange, par-dessus la tenue ou l'armure : manches courtes, encolure ronde, un cheval noir sur la poitrine (le ventre est caché par les bras)
  if (TS) { const w = 6 + e; T.piece([['p', [haut(-w - 1.5, -15.5), haut(w + 1.5, -15.5), haut(w + 2, -1), haut(-w - 2, -1)]]], TS, { plis: (x, y) => (x * 3 + y) % 7 === 0 ? 1 : 0 });
    for (let i = -2; i <= 3; i++) T.px(...haut(i, -15 + (i > -2 && i < 3 ? 1 : 0)), NOIR);
    ['....##', '#..###', '#####.', '#####.', '#...#.'].forEach((l, j) => [...l].forEach((c, i) => { if (c === '#') T.px(...haut(i + 1, j - 13), hex('#16110c')); })); }
  // artéfact porté, partie du corps : ceinture à la taille, dent en collier (sous le bras avant)
  const AR = ap.artefact, NV = AR && (NIVEAUX[AR.niveau] || NIVEAUX.bronze);
  if (AR?.forme === 'ceinture') { const w = 6 + e; T.piece([['p', [haut(-w - 1, -3.5), haut(w + .5, -3.5), haut(w + .5, 0), haut(-w - 1, 0)]]], rampe(NV[2]), { metal: 1 }); T.piece([['p', [haut(1.5, -4.5), haut(5.5, -4.5), haut(5.5, 1), haut(1.5, 1)]]], rampe('#f0b429'), { metal: 1 }); T.pts([haut(3.5, -2), haut(3.5, -1.5)], hex('#e2452f')); }
  // bras avant
  T.piece([['k', ...epA, r + .2, ...coA, r], ['k', ...coA, r, ...maA, r - .5], ['c', ...maA, r]], peau, { ouvre: nu ? [[epA[0], epA[1] - 1, 4]] : [] });
  T.pts([[maA[0] + 1, maA[1]], [maA[0] + 1, maA[1] + 1]], peau[2]);
  if (ap.tenue === 'cuirasse') T.piece([['k', ...epA, r + 1.6, ...bout(epA, 4, P.bA[0]), r + 1.2]], cui, { metal: 1 });
  if (ap.epaulettes) T.piece([['e', epA[0], epA[1] - .5, r + 2.6, r + .8]], rampe(ap.epaulettes), { metal: 1 });
  else if (!nu) T.piece([['k', ...epA, r + .9, ...bout(epA, F ? 2 : 4, P.bA[0]), r + .8]], tis, { ouvre: [[epA[0], epA[1], 4]] });
  else if (ap.tenue === 'drape') T.piece([['k', epA[0], epA[1] - 1, r + .4, ...bout(epA, 1, 0), r + .4]], tis, { ouvre: [[epA[0] + 2, epA[1] + 1, 5]] });
  if (TS) T.piece([['k', ...epA, r + 1.2, ...bout(epA, 4.5, P.bA[0]), r + 1.1]], TS, {});
  if (ap.brassards !== false) { const a = mix2(coA, maA, .45), b = mix2(coA, maA, .75); T.piece([['k', ...a, r - .3, ...b, r - .3]], met, { contour: false, metal: 1 }); }
  if (ap.tatouage) { const tt = hex(ap.tatouage); for (const [a, b, c] of [[epR, coR, maR], [epA, coA, maA]]) for (let i = 2; i < 17; i++) { const t = i / 17, p = t < .5 ? mix2(a, b, t * 2) : mix2(b, c, t * 2 - 1), o = Math.sin(i * 1.15 + P.t * 2) * 1.7; if (i % 5 !== 4) { T.px(p[0] + o, p[1], tt); if (i % 3 === 0) T.px(p[0] + o + (o > 0 ? -1 : 1), p[1] - 1, tt); } } } // volutes de fumée
  if (ap.mainOs) { const os = rampe(ap.mainOs), s = haut(-6, -15); T.piece([['k', s[0] - 5, s[1] - 1.5, 1.3, s[0] - 2, s[1] - 1, 1.7], ['c', s[0], s[1] - .4, 2.7]], os, { metal: 1 }); for (const [x, y] of [[-2.6, 5.6], [.2, 6.8], [3, 6.2], [5.4, 3.6]]) { T.piece([['k', s[0] + x * .55, s[1] + 1, .9, s[0] + x, s[1] + y * .6, .9], ['k', s[0] + x, s[1] + y * .6, .9, s[0] + x + .2, s[1] + y, .6]], os, {}); T.px(s[0] + x, s[1] + y * .6, NOIR); } } // main de squelette posée sur l'épaule, phalange par phalange
  if (AR?.forme === 'peau') { // la tête du lion en capuche, la crinière sur la nuque
    const cr = rampe('#c9702c'), fa = rampe('#e8a25a');
    T.piece([['p', [at(-12, 10), at(-13, -2), at(-10, -10), at(-4, -14), at(3, -14), at(8, -12), at(11, -8), at(10, -6), at(3, -8), at(-3, -7), at(-6, -2), at(-7, 4), at(-6, 12), at(-10, 13)]]], cr, { plis: (x, y) => (x * 2 + y) % 5 === 0 ? 1 : 0 });
    T.piece([['c', ...at(-5, -14), 2.2], ['c', ...at(4, -14.5), 2.2]], cr, {}); T.piece([['p', [at(3, -12), at(10, -10), at(11, -7), at(4, -8)]]], fa, {}); T.pts([at(5, -11), at(8, -10)], NOIR); T.pts([at(11, -8)], cr[3]);
  }
  if (AR?.forme === 'bonnet') { // le bonnet d'âne, posé de travers, avec ses deux oreilles grises
    const cr = rampe('#f6f1e3'), gr = rampe('#9aa0ad'), ro = rampe('#e2452f');
    T.piece([['p', [at(-3, -13), at(-9, -18), at(-11, -26), at(-6, -20)]], ['p', [at(6, -13), at(11, -18), at(14, -25), at(9, -19)]]], gr, {});
    T.piece([['p', [at(-9, -8), at(8, -11), at(4, -24), at(1, -33), at(-3, -24)]]], cr, { plis: (x, y) => (x + 2 * y) % 6 === 0 ? 1 : 0 });
    T.piece([['p', [at(-9, -8), at(8, -11), at(8, -14), at(-9, -11)]]], ro, {}); T.pts([at(1, -33), at(1, -34)], hex('#e2452f'));
  }
  if (AR?.forme === 'plume') { // piquée derrière l'oreille, couchée vers l'arrière
    T.piece([['k', ...at(-7, -4), 1.2, ...at(-12, -9), 2.6], ['k', ...at(-12, -9), 2.6, ...at(-20, -12), 1.4], ['k', ...at(-20, -12), 1.4, ...at(-24, -12), .6]], rampe('#ffffff'), {});
    T.pts([at(-8, -5), at(-9, -6), at(-10, -7), at(-11, -8), at(-12, -9), at(-13, -9), at(-14, -10), at(-15, -10), at(-16, -11), at(-17, -11), at(-18, -11), at(-19, -12)], hex('#f0b429')); T.pts([at(-14, -12), at(-17, -13), at(-12, -6)], hex('#c4d0e2'));
  }
  if (AR?.forme === 'dent') { // la dent du dragon en pendentif, au cou
    for (let i = -4; i <= 5; i++) T.px(...haut(i + 1, -15.5 + Math.abs(i - .5) * .35), hex('#f0b429'));
    T.piece([['p', [haut(-1, -14), haut(4.5, -14), haut(3.5, -9), haut(1.5, -6)]]], rampe('#f6f1e3'), {}); T.pts([haut(0, -13), haut(.5, -12), haut(1, -11)], hex(NV[3]));
  }
  if (AR?.forme === 'casque') { const mt = rampe('#3b2d58'), cr = rampe('#7a3ad8');
    T.piece([['p', [at(5, -16), at(8, -21), at(1, -24), at(-7, -22), at(-13, -15), at(-15, -6), at(-12, -8), at(-8, -13), at(-1, -16)]]], cr, { plis: (x, y) => (x + y) % 3 === 0 ? 1 : 0 });
    T.piece([['p', [at(-10, 8), at(-11, -4), at(-8, -11), at(-2, -14), at(5, -13), at(9, -9), at(10, -5), at(0, -4), at(-3, 0), at(0, 6), at(-3, 8), at(-6, 7)]]], mt, { metal: 1 });
    T.pts([at(6, -9), at(7, -9)], hex(NV[3]));
  }
  return T;
}
// marques du combat : égratignures et poussière, puis bleus, plaies et bandages
function blessures(T, { at, haut, peau, usure, gA, gR, coA, monstre }) {
  const R = [176, 38, 34], r2 = [122, 22, 26], bleu = [124, 82, 128], terre = [104, 84, 62], h = l => l.map(q => haut(...q));
  if (!monstre) { T.pts([at(5, 1), at(4, 2)], R); T.pts([at(0, 3), at(-1, 4)], terre); }
  T.pts(h([[-4, -12], [-3, -11], [-2, -10], [-1, -9]]), R); T.pts(h([[-3, -12], [-2, -11]]), r2); T.pts([[gA[0] + 1, gA[1]], [gA[0] + 2, gA[1] + 1], [gA[0], gA[1] + 1]], R); T.pts([[coA[0] - 1, coA[1]], [coA[0], coA[1] + 1]], terre);
  if (usure > 1) {
    if (!monstre) { T.pts([at(1, 2), at(2, 2), at(3, 2), at(2, 3)], bleu); T.pts([at(5, -4), at(5, -3), at(6, -2), at(6, -1), at(6, 0)], R); T.pts([at(7, 6), at(7, 7), at(7, 8)], R); }
    T.pts(h([[2, -13], [3, -12], [4, -11], [5, -10], [3, -13], [4, -12], [5, -11], [-5, -6], [-4, -5], [-3, -6], [-2, -5]]), R); T.pts(h([[4, -10], [5, -9], [-4, -4]]), r2);
    T.pts([[gR[0], gR[1]], [gR[0] + 1, gR[1] + 1], [gR[0] + 1, gR[1] + 2], [gA[0] + 1, gA[1] + 3], [gA[0] + 1, gA[1] + 4], [gA[0], gA[1] + 5]], R); T.pts([[coA[0], coA[1] - 2], [coA[0] + 1, coA[1] - 1], [coA[0] + 2, coA[1]]], R);
  }
}
const mix2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function arme(T, ap, m, ang, m2) {
  const q = (l, w = 0) => { const a = rad(ang); return [m[0] + l * Math.sin(a) + w * Math.cos(a), m[1] + l * Math.cos(a) - w * Math.sin(a)]; };
  const bois = rampe('#8a5a2e'), or = rampe('#f0b93a'), fer = rampe('#c9d3df'), aura = rampe(ap.aura);
  const manche = (a, b, p = bois, r = .9) => T.piece([['k', ...q(a), r, ...q(b), r]], p, {});
  const poly = (l, p, o = { metal: 1 }) => T.piece([['p', l.map(v => q(...v))]], p, o);
  if (U.ARMES[ap.arme]) { U.ARMES[ap.arme]({ T, ap, q, manche, poly, r: rp }); return; }
  switch (ap.arme) {
    case 'foudre': poly([[-17, 0], [-6, 5], [-6, 1], [7, 5], [5, 0], [23, 1], [6, -6], [8, -2], [-6, -5], [-4, -1]], rampe('#ffe36b'), {}); break;
    case 'trident': manche(-16, 18, or); poly([[17, -5], [26, -6], [26, -4], [20, -3], [20, -1], [28, 0], [20, 1], [20, 3], [26, 4], [26, 6], [17, 5]], or); break;
    case 'bident': manche(-18, 18, rampe('#4a3a5e')); poly([[16, -6], [18, -7], [30, -4], [20, -4], [19, 0], [20, 4], [30, 4], [18, 7], [16, 6]], rampe('#c9b6ea')); T.piece([['c', ...q(16), 2.2]], aura, { metal: 1 }); break;
    case 'grenade': { const c = q(5), k = rampe('#c41c30'); T.piece([['p', [q(8, -3), q(13, -4), q(11, -1.5), q(13.5, 0), q(11, 1.5), q(13, 4), q(8, 3)]]], rampe('#e8743a'), {}); T.piece([['c', ...c, 5]], k, { metal: 1 }); T.pts([[c[0] - 2, c[1] - 2], [c[0] - 1, c[1] - 3]], [255, 200, 190]); break; }
    case 'lance': manche(-18, 20); poly([[19, -2.5], [23, -3], [30, 0], [23, 3], [19, 2.5]], fer); break;
    case 'epee': manche(-3, 2, or, 1.2); poly([[2, -4], [4, -4], [4, 4], [2, 4]], or); poly([[4, -2], [17, -2], [21, 0], [17, 2], [4, 2]], fer); break;
    case 'harpe': manche(-3, 2, or, 1.2); poly([[3, -2], [13, -2], [16, -7], [18, -2], [21, 0], [17, 2], [3, 2]], fer); break;
    case 'marteau': manche(-6, 15); poly([[13, -7], [21, -7], [21, 7], [13, 7]], fer); break;
    case 'massue': T.piece([['k', ...q(-4), 1.3, ...q(19), 4.2]], bois, { plis: (x, y) => (x * 3 + y * 5) % 11 === 0 ? 1 : 0 }); break;
    case 'caducee': manche(-9, 15, or); poly([[13, -1], [18, -8], [15, -7], [13, -8], [11, -1]], rampe('#f4f7ff'), {}); poly([[13, 1], [18, 8], [15, 7], [13, 8], [11, 1]], rampe('#f4f7ff'), {});
      for (let i = 0; i < 12; i++) T.px(...q(i, Math.sin(i * .9) * 3), [70, 150, 90]); break;
    case 'hache': manche(-12, 20); poly([[10, -2], [9, -11], [16, -8], [21, -11], [20, -2]], fer); poly([[10, 2], [9, 11], [16, 8], [21, 11], [20, 2]], fer); break;
    case 'griffes': for (const w of [-2.5, 0, 2.5]) poly([[1, w - 1], [8, w], [1, w + 1]], rampe('#f4ead0'), {}); break;
    case 'sceptre': manche(-16, 20, or); T.piece([['c', ...q(22), 3.4]], aura, { metal: 1 }); break;
    case 'sablier': manche(-20, 15, or); for (const [a, b] of [[16, 1], [28, -1]]) poly([[a - 1, -6], [a + 1.5, -6], [a + 1.5, 6], [a - 1, 6]], or); poly([[17.5, -4.5], [20.5, -3.5], [22.5, -.8], [24.5, -3.5], [27, -4.5], [27, 4.5], [24.5, 3.5], [22.5, .8], [20.5, 3.5], [17.5, 4.5]], rampe('#c3d2de'), {}); T.pts([q(18.5, -2), q(18.5, 0), q(18.5, 2), q(19.5, -1), q(19.5, 1), q(19.5, 0), q(21, 0), q(22.5, 0), q(24, 0), q(25, -1), q(25, 1), q(25, 0)], [228, 178, 84]); break;
    case 'miroir': manche(-3, 5, or); T.piece([['c', ...q(10), 5]], or, { metal: 1 }); T.piece([['c', ...q(10), 3]], rampe('#cfe9ff'), { metal: 1 }); break;
    case 'arc': {
      const p = []; for (let i = -15; i <= 15; i += 3) p.push(q(i, -(1 - (i / 15) ** 2) * 6));
      for (let i = 0; i < p.length - 1; i++) T.piece([['k', ...p[i], 1.1, ...p[i + 1], 1.1]], i % 2 ? or : or, {});
      for (let t = 0; t <= 1; t += .02) T.px(...mix2(q(-15), q(15), t), [235, 235, 245]); break;
    }
    case 'lyre': {
      const c = [m[0] + 5, m[1] - 5];
      T.piece([['e', c[0], c[1] + 5, 6, 4]], or, { metal: 1 });
      T.piece([['k', c[0] - 5, c[1] + 4, 1.2, c[0] - 6, c[1] - 7, 1.2]], or, {}); T.piece([['k', c[0] + 5, c[1] + 4, 1.2, c[0] + 6, c[1] - 7, 1.2]], or, {}); T.piece([['k', c[0] - 6, c[1] - 6, .9, c[0] + 6, c[1] - 6, .9]], bois, {});
      for (const x of [-3, -1, 1, 3]) for (let y = -4; y < 3; y++) T.px(c[0] + x, c[1] + y, [250, 246, 230]);
    }
  }
}

// une arme seule, posée en biais, dans une image de 64 × 64
const rangees = new Map(); export function imageArme(nom, aura = '#ffe9a0', angle = 140) { const cle = nom + angle; if (!rangees.has(cle)) { const T = new Toile(1), c = document.createElement('canvas'); arme(T, { arme: nom, aura, metal: '#d3dce8' }, angle === 140 ? [46, 52] : [64, 64], angle); c.width = c.height = 64; const b = T.boite(), g = c.getContext('2d'), w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, k = Math.min(2.4, 58 / Math.max(w, h)); g.imageSmoothingEnabled = false; const E = enCanvas(T); g.drawImage(E, b[0], b[1], w, h, 32 - w * k / 2, 32 - h * k / 2, w * k, h * k); if (E.feu) FL.flamme(g, 32 - w * k / 2 + (E.feu[0] - b[0]) * k, 32 - h * k / 2 + (E.feu[1] - b[1]) * k, .3, Math.min(1.6, k * .8), 2, false); rangees.set(cle, c); } return rangees.get(cle); }
const enCanvas = T => { const c = document.createElement('canvas'); c.width = T.W; c.height = T.H; c.getContext('2d').putImageData(new ImageData(T.d, T.W, T.H), 0, 0); const px = v => v && [(v[0] - PX) * T.k + T.ox, (v[1] - PY) * T.k + T.oy]; c.main = px(T.main); c.bouche = px(T.bouche); c.feu = px(T.feu); return c; };
const cache = new Map();
const paresseux = fs => { const a = new Array(fs.length); fs.forEach((f, i) => { let v; Object.defineProperty(a, i, { enumerable: true, get: () => v || (v = f()) }); }); return a; };
// renvoie { anim: { fps, images:[canvas] }, ox, oy, k } ; chaque image n'est calculée qu'à la première demande. usure : 0 indemne, 1 marqué, 2 en piteux état
export function planche(perso, usure = 0) {
  const cle = `${perso.id}|${perso.forme || ''}|${usure}|${perso.artefact?.forme || ''}`; if (cache.has(cle)) return cache.get(cle);
  // un artéfact porté sur la tête (casque d'Hadès, peau du lion) remplace la coiffe du personnage, qui n'est qu'une pièce posée, jamais dessinée dans le corps
  const ap = perso.artefact && !perso.apparence.forme ? { ...perso.apparence, artefact: perso.artefact, ...(['casque', 'peau', 'bonnet'].includes(perso.artefact.forme) && perso.apparence.coiffe !== 'ocornes' ? { coiffe: null, crete: null } : {}) } : perso.apparence, k = ap.echelle || 1, out = { k, ox: Math.round(PX * k), oy: Math.round(PY * k) };
  for (const n in ANIMS) {
    const poses = n === 'attaque' ? FRAPPE[ap.frappe || 'taille'](6) : n === 'lourd' && ap.frappe === 'morsure' ? FRAPPE.morsure(6) : ANIMS[n].images, fs = poses.map((p, i) => () => enCanvas(dessine(ap, { ...p, t: i / poses.length }, usure)));
    const a = { fps: ANIMS[n].fps }; a.images = paresseux(n !== 'ko' || ap.chute === false ? fs : [...fs, ...[-32, -62].map((d, i) => () => { // chute : on finit couché
      const s = a.images[poses.length - 1], c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(out.ox + 22 * k, out.oy - (i ? 6 : 3) * k); g.rotate(rad(d)); g.drawImage(s, -out.ox, -out.oy); return c;
    })]); out[n] = a;
  }
  cache.set(cle, out); return out;
}
export const DANSES = new Set(['dandine', 'bond', 'toprock', 'vague', 'boire']);
// calcule les images d'avance, par petites tranches, pour ne pas saccader pendant le combat
export function prechauffe(perso) {
  const f = []; for (const u of [0, 1, 2]) { const p = planche(perso, u); for (const n in ANIMS) if (!DANSES.has(n)) for (let i = 0; i < p[n].images.length; i++) f.push(() => p[n].images[i]); }
  const pas = () => { const t = performance.now(); while (f.length && performance.now() - t < 6) f.shift()(); if (f.length) setTimeout(pas, 12); }; pas();
}
// petit lecteur pour les fiches : anime un <canvas>
export function anime(canvas, perso, nom = 'repos', usure = 0) {
  const p = planche(perso, usure), w = canvas.width = Math.ceil(84 * p.k), h = canvas.height = Math.ceil(92 * p.k), g = canvas.getContext('2d'), dx = -(p.ox - 38 * p.k | 0), dy = -(p.oy - 88 * p.k | 0); let cours = nom, t0 = performance.now(), fini = null;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stop = anim(t => {
    const a = p[cours]; let i = Math.max(0, Math.floor((t - t0) / 1000 * a.fps)), b = a;
    if (fini && i >= a.images.length) { cours = nom; t0 = t; fini = null; i = 0; b = p[cours]; }
    g.clearRect(0, 0, w, h); const im = b.images[calme && !fini ? 0 : i % b.images.length]; g.drawImage(im, dx, dy); if (im.feu) FL.flamme(g, im.feu[0] + dx, im.feu[1] + dy, calme ? 0 : t / 1000, p.k, 1, false);
  });
  return { joue(n) { cours = n; t0 = performance.now(); fini = true; }, stop };
}
export const portrait = (perso, n = 'repos', i = 0) => {
  const p = planche(perso), c = document.createElement('canvas'); c.width = Math.ceil(84 * p.k); c.height = Math.ceil(92 * p.k);
  const im = p[n].images[i], X = -(p.ox - 38 * p.k | 0), Y = -(p.oy - 88 * p.k | 0); c.getContext('2d').drawImage(im, X, Y); if (im.feu) FL.flamme(c.getContext('2d'), im.feu[0] + X, im.feu[1] + Y, 0, p.k, 1, false); return c;
};

// le personnage découpé au plus juste, sans marge : il remplit la place qu'on lui donne
export const detoure = p => {
  const m = planche(p).repos.images[0], { width: W, height: H } = m, d = m.getContext('2d').getImageData(0, 0, W, H).data, c = document.createElement('canvas'); let a = W, b = H, e = 0, f = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 60) { a = Math.min(a, x); b = Math.min(b, y); e = Math.max(e, x + 1); f = Math.max(f, y + 1); }
  c.width = Math.max(1, e - a); c.height = Math.max(1, f - b); c.getContext('2d').drawImage(m, -a, -b); return c;
};
// une petite tête de 24 pixels pour les listes ; les créatures, trop différentes, y tiennent en entier
export const minois = p => {
  const P = planche(p), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 24; c.setAttribute('aria-hidden', 'true'); if (p.type !== 'monstre') { g.drawImage(P.repos.images[0], -(P.ox - 10), -Math.round(P.oy - 58 * P.k)); return c; }
  const m = detoure(p); c.width = c.height = 96; const k = 96 / Math.max(m.width, m.height), w = m.width * k, h = m.height * k; g.imageSmoothingEnabled = false; g.drawImage(m, (96 - w) / 2, 96 - h, w, h); c.classList.add('entier'); return c;
};
