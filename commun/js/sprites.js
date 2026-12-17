// Dessine les personnages pixel par pixel, à partir du champ "apparence" de personnages.json.
// Aucun fichier image : corps articulé + cheveux, barbe, tenue, coiffe et arme interchangeables.
export const LARG = 112, HAUT = 100, PX = 50, PY = 90; // taille d'une image et position des pieds
const NOIR = [11, 9, 7];

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mul = (c, f, b = 0) => c.map((v, i) => Math.max(0, Math.min(255, v * f + (i === 2 ? b : 0))));
// rampe : clair, base, ombre, sombre
const rampe = h => { const c = hex(h); return [c.map(v => v + (255 - v) * .45), c, mul(c, .68, 6), mul(c, .44, 10)]; };
const rad = a => a * Math.PI / 180;
const bout = (p, l, a) => [p[0] + l * Math.sin(rad(a)), p[1] + l * Math.cos(rad(a))];

class Toile {
  constructor() { this.d = new Uint8ClampedArray(LARG * HAUT * 4); this.m = new Uint8Array(LARG * HAUT); }
  px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= LARG || y >= HAUT) return;
    const i = (y * LARG + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = 255;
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
    const m = this.m; m.fill(0);
    for (let y = 0; y < HAUT; y++) for (let x = 0; x < LARG; x++)
      for (let i = formes.length - 1; i >= 0; i--) if (this.dans(formes[i], x, y)) { m[y * LARG + x] = i + 1; break; }
    return (x, y) => x >= 0 && y >= 0 && x < LARG && y < HAUT ? m[y * LARG + x] : 0;
  }
  // une pièce = plusieurs formes fusionnées, ombrées à droite et en bas, cernées de noir
  piece(formes, pal, o = {}) {
    const g = this.masque(formes), n = o.sombre || 0;
    for (let y = 0; y < HAUT; y++) for (let x = 0; x < LARG; x++) {
      const v = g(x, y);
      if (!v) {
        if (o.contour !== false && (g(x + 1, y) || g(x - 1, y) || g(x, y + 1) || g(x, y - 1)) &&
          !(o.ouvre || []).some(q => (x - q[0]) ** 2 + (y - q[1]) ** 2 <= q[2] ** 2)) this.px(x, y, o.cerne || NOIR);
        continue;
      }
      let t = 1;
      if (o.boucles) {
        const s = formes[v - 1], k = ((x - s[1]) + (y - s[2])) / s[3];
        t = k > .75 ? 2 : k < -.95 ? 0 : 1;
        if (!g(x + 1, y) || !g(x, y + 1)) t = 2;
      } else {
        if (!g(x + 1, y) || !g(x, y + 1) || !g(x + 2, y + 1)) t = 2;
        if (o.metal && !g(x - 2, y - 1) && g(x - 1, y)) t = 0;
        if (o.metal && !g(x + 1, y + 1)) t = 3;
      }
      if (o.plis) t += o.plis(x, y);
      this.px(x, y, pal[Math.max(0, Math.min(3, t + n))]);
    }
  }
  // relief : pixels isolés ajoutés à la main
  pts(liste, c) { for (const [x, y] of liste) this.px(x, y, c); }
}

// ---------- poses ----------
// angles en degrés : 0 = vers le bas, 90 = devant, 180 = vers le haut
const BASE = { y: 0, pen: 0, jA: [18, 2], jR: [-16, -24], bA: [28, 84], bR: [-14, 6], arme: 164, tete: [0, 0], lueur: 0 };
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
export const ANIMS = {
  repos: { fps: 5, images: boucle(6, a => ({ y: Math.sin(a) > .3 ? 1 : 0, bA: [28 + 3 * Math.sin(a), 84 + 3 * Math.sin(a)], bR: [-14 - 2 * Math.sin(a), 6] })) },
  marche: {
    fps: 12, images: boucle(8, a => {
      const s = Math.sin(a), c = Math.cos(a);
      return { jA: [30 * s, 30 * s - (c > 0 ? 34 * c : 6)], jR: [-30 * s, -30 * s - (c < 0 ? -34 * c : 6)], bA: [24 - 10 * s, 78 - 10 * s], bR: [26 * s, 26 * s + 24], pen: 4 };
    })
  },
  attaque: { fps: 16, images: null },
  special: {
    fps: 9, images: suite([{ pen: -3, bA: [40, 60], bR: [20, 50], lueur: 1 }, { pen: -7, bA: [165, 178], bR: [-40, -60], arme: 180, lueur: 1, y: -1 },
      { pen: -8, bA: [168, 180], bR: [-50, -70], arme: 180, lueur: 1, y: -2 }, { pen: 7, bA: [92, 96], bR: [-50, -60], arme: 100, jA: [30, 6], jR: [-28, -36], lueur: 1 }, { bA: [70, 80], arme: 120, lueur: 1 }])(6)
  },
  esquive: { fps: 10, images: suite([{ pen: 24, jA: [55, -10], jR: [-35, -70], bA: [-40, -30], bR: [-50, -40], arme: 120 }, { pen: 16, jA: [40, 0], jR: [-30, -50], bA: [-30, -10], bR: [-40, -20], arme: 130 }])(3) },
  touche: { fps: 8, images: suite([{ pen: -14, tete: [-2, 1], bA: [40, 70], bR: [30, 60], arme: 150, jA: [24, 10], jR: [-6, -20] }, {}])(2) },
  etourdi: { fps: 4, images: boucle(4, a => ({ pen: 5 + 5 * Math.sin(a), tete: [2 * Math.sin(a), 2], bA: [0, 4], bR: [-4, 0], arme: 160 })) },
  victoire: { fps: 6, images: boucle(4, a => ({ bA: [168, 176], bR: [-150, -168], arme: 180, y: Math.sin(a) > 0 ? 1 : 0, tete: [0, -1] })) },
  ko: { fps: 9, images: suite([{ pen: -16, tete: [-2, 1], bA: [60, 90], bR: [40, 70] }, { pen: -30, tete: [-2, 2], bA: [90, 110], bR: [60, 90], jA: [40, 10], jR: [20, -10] }])(4) }
};

// ---------- personnage ----------
function dessine(ap, P, tourne = 0) {
  const T = new Toile(), peau = rampe(ap.peau), chev = rampe(ap.cheveux), tis = rampe(ap.tissu), sec = rampe(ap.second), met = rampe(ap.metal), cuir = rampe(ap.cuir || '#7a4a26');
  const F = ap.silhouette === 'f', fort = ap.silhouette === 'fort', long = ap.tenue === 'peplos';
  const e = fort ? 1 : 0;
  // pieds au sol
  const cu = 11, ti = 10, h0 = [0, 0];
  const gA = bout(h0, cu, P.jA[0]), pA = bout(gA, ti, P.jA[1]), gR = bout(h0, cu, P.jR[0]), pR = bout(gR, ti, P.jR[1]);
  const bassin = [PX, PY - 2 - Math.max(pA[1], pR[1])], add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const hA = add(bassin, [-1, 0]), hR = add(bassin, [2, 0]);
  const haut = (x, y) => { const a = rad(P.pen); return [bassin[0] + x * Math.cos(a) - y * Math.sin(a), bassin[1] + P.y + x * Math.sin(a) + y * Math.cos(a)]; };
  const epA = haut(-4 - e, -14), epR = haut(5 + e, -14), cou = haut(1, -17);
  const coA = bout(epA, 8, P.bA[0]), maA = bout(coA, 8, P.bA[1]), coR = bout(epR, 8, P.bR[0]), maR = bout(coR, 8, P.bR[1]);
  const tete = add(haut(2, -26), P.tete), tx = Math.round(tete[0]), ty = Math.round(tete[1]);
  const at = (x, y) => [tx + x, ty + y];
  const r = F ? 2.5 : 3 + e * .6;

  // cape et ailes, derrière
  if (ap.cape) {
    const v = P.pen * .5 + Math.abs(P.jA[0]) * .25;
    T.piece([['p', [haut(-6, -16), haut(4, -16), haut(-1, 4), [bassin[0] - 5 - v * .5, PY - 9], [bassin[0] - 16 - v, PY - 10], haut(-11, -2)]]], sec, { plis: (x, y) => (x + (y >> 3)) % 5 === 0 ? 1 : 0 });
  }
  if (ap.ailes) for (const [ox, n] of [[-4, 1], [0, 0]])
    T.piece([['p', [haut(-4 + ox, -13), haut(-13 + ox, -25), haut(-24 + ox, -27), haut(-21 + ox, -20), haut(-23 + ox, -15), haut(-17 + ox, -11), haut(-18 + ox, -6), haut(-9 + ox, -5)]]], rampe('#eef3fb'), { sombre: n, plis: (x, y) => (x + y) % 5 === 0 ? 1 : 0 });
  if (ap.coiffure === 'longue') T.piece([['c', tx - 8, ty + 2, 5], ['c', tx - 9, ty + 8, 4.5], ['c', tx - 9, ty + 13, 4], ['c', tx - 10, ty + 18, 3]], chev, { boucles: 1, sombre: 1 });

  // bras arrière (et bouclier)
  const manche = ap.tenue === 'cuirasse' ? met : tis;
  T.piece([['k', ...epR, r, ...coR, r - .3], ['k', ...coR, r - .3, ...maR, r - .6], ['c', ...maR, r - .1]], peau, { sombre: 1 });
  if (!F && ap.tenue !== 'drape') T.piece([['k', ...epR, r + 1, ...bout(epR, 4, P.bR[0]), r + 1]], manche, { sombre: 1 });

  // jambes
  const jambe = (h, g, p, n) => {
    const G = add(h, g), B = add(h, p);
    T.piece([['k', ...h, 4 + e * .5, ...G, 3.4], ['k', ...G, 3.3, B[0], B[1] - 1, 2.4]], peau, { sombre: n });
    if (ap.bottes === 'jambieres') T.piece([['k', G[0], G[1] + 1, 3.4, B[0], B[1] - 2, 2.6]], met, { sombre: n, metal: 1 });
    // sandale : semelle et lanières
    T.piece([['p', [[B[0] - 4, B[1] - 2], [B[0] + 2, B[1] - 2], [B[0] + 7, B[1] + 1], [B[0] + 7, B[1] + 3], [B[0] - 4, B[1] + 3]]]], cuir, { sombre: n });
    T.pts([[B[0] + 2, B[1]], [B[0] + 3, B[1]], [B[0] + 4, B[1] + 1], [B[0], B[1] + 1]], peau[1 + n]);
    if (ap.bottes !== 'jambieres') T.pts([[-2, -4], [-1, -5], [0, -4], [1, -5], [2, -4], [-1, -8], [0, -7], [1, -8], [2, -7]].map(q => add(q, B)), cuir[Math.min(3, 1 + n)]);
    if (ap.bottes === 'ailees') T.piece([['p', [[B[0] - 4, B[1] - 1], [B[0] - 9, B[1] - 8], [B[0] - 8, B[1] - 3], [B[0] - 10, B[1] - 3], [B[0] - 5, B[1] + 1]]]], rampe('#f4f7ff'), {});
  };
  jambe(hR, gR, pR, 1); jambe(hA, gA, pA, 0);

  // jupe / robe
  const plis = (x, y) => (x * 2 + (y >> 2)) % 7 < 2 ? 1 : 0;
  const ecart = Math.max(gA[0], gR[0]), recul = Math.min(gA[0], gR[0]);
  const tail = haut(0, -4);
  if (long) {
    const av = bassin[0] + Math.max(pA[0], pR[0]), ar = bassin[0] + Math.min(pA[0], pR[0]);
    T.piece([['p', [haut(-6, -6), haut(6, -6), [bassin[0] + 8 + ecart * .4, bassin[1] + 8], [Math.max(av + 3, bassin[0] + 8), PY - 4], [Math.min(ar - 4, bassin[0] - 8), PY - 4], [bassin[0] - 9 + recul * .4, bassin[1] + 8]]]], tis, { plis });
    const y = PY - 6; for (let x = Math.ceil(Math.min(ar - 3, bassin[0] - 7)); x < Math.max(av + 2, bassin[0] + 7); x++) T.px(x, y, x % 3 ? met[1] : met[2]);
  } else {
    const L = ap.tenue === 'cuirasse' ? 7 : 9;
    const jupe = [['p', [haut(-6 - e, -5), haut(6 + e, -5), [bassin[0] + 8 + ecart * .6, bassin[1] + L], [bassin[0] - 8 + recul * .6, bassin[1] + L]]]];
    if (ap.tenue === 'cuirasse') {
      T.piece(jupe, cuir, { plis: x => x % 4 === 0 ? 2 : 0 });
      for (let x = bassin[0] - 7; x < bassin[0] + 8; x++) if (x % 4 === 2) T.px(x + (recul + ecart) * .3, bassin[1] + L - 2, met[0]);
    } else {
      T.piece(jupe, tis, { plis });
      for (let x = Math.ceil(bassin[0] - 7 + recul * .6); x < bassin[0] + 7 + ecart * .6; x++) T.px(x, bassin[1] + L - 2, x % 3 ? met[1] : met[2]);
    }
  }

  // torse
  const torse = [['p', F ? [haut(-6, -16), haut(6, -16), haut(7, -11), haut(5, -5), haut(6, 0), haut(-6, 0), haut(-5, -5), haut(-7, -11)]
    : [haut(-8 - e, -15), haut(-5, -17), haut(6, -17), haut(8 + e, -14), haut(7 + e, -6), haut(6, 0), haut(-6, 0), haut(-7 - e, -6)]]];
  T.piece([['k', ...haut(1, -16), 3, ...haut(1, -19), 3]], peau, { sombre: 1 });
  if (ap.tenue === 'cuirasse') {
    T.piece(torse, met, { metal: 1 });
    const l = (a, c) => T.pts(a.map(q => haut(...q)), c);
    l([[1, -13], [1, -12], [1, -11], [1, -10], [0, -9], [-1, -9], [-2, -9], [-3, -10], [2, -9], [3, -9], [4, -9], [5, -10], [1, -7], [1, -6], [1, -5], [-3, -6], [4, -6], [-2, -4], [3, -4]], met[2]);
    l([[-3, -13], [-2, -13], [-4, -12], [3, -13], [4, -13]], met[0]);
  } else if (ap.tenue === 'drape') {
    // torse nu, étoffe en travers
    T.piece(torse, peau);
    T.pts([[1, -12], [1, -11], [0, -9], [-1, -9], [-2, -9], [2, -9], [3, -9], [4, -9], [5, -10], [1, -6], [1, -5], [-3, -6], [4, -6]].map(q => haut(...q)), peau[2]);
    T.piece([['p', [haut(-8, -15), haut(-3, -17), haut(2, -11), haut(7, -5), haut(7, 1), haut(-6, 1), haut(-3, -5)]]], tis, { plis: (x, y) => (x - y + 400) % 5 === 0 ? 1 : 0 });
  } else {
    T.piece(torse, tis, { plis: (x, y) => F ? 0 : (x * 2 + (y >> 2)) % 9 === 0 ? 1 : 0 });
    T.pts([[0, -16], [1, -16], [2, -16], [3, -16], [1, -15], [2, -15]].map(q => haut(...q)), peau[2]);
    if (F) T.pts([[-3, -10], [-2, -9], [-1, -9], [0, -9], [1, -9], [2, -9], [3, -9], [4, -9], [5, -10]].map(q => haut(...q)), tis[2]);
    if (ap.second) T.piece([['p', [haut(-7, -15), haut(-3, -17), haut(8, -4), haut(7, 0), haut(4, -1)]]], sec, { contour: false, plis: (x, y) => (x - y + 400) % 4 === 0 ? 1 : 0 });
  }
  // ceinture
  for (let x = -6; x <= 6; x++) { T.px(...haut(x, -4), met[x > 3 ? 2 : 1]); T.px(...haut(x, -3), met[2]); T.px(...haut(x, -2), NOIR); }
  T.pts([haut(1, -4), haut(2, -4), haut(1, -3)], met[0]);

  arme(T, ap, maA, P.arme, maR);

  // tête
  const bc = l => l.map(([x, y, q]) => ['c', tx + x, ty + y, q]);
  const dome = [[-8, 3, 3], [-9, -1, 3.4], [-8, -5, 3.6], [-5, -8, 3.8], [-1, -9, 4], [3, -9, 3.8], [6, -7, 3.4]];
  const casq = ['corinthien', 'attique'].includes(ap.coiffe);
  T.piece([['e', tx - 1, ty - 2, 9, 8.5]], chev, { sombre: 1 });
  T.piece([['p', [at(-5, -8), at(8, -8), at(9.5, -5), at(9.5, 4), at(8, 7), at(6, 8.5), at(0, 8.5), at(-4, 5), at(-6, 1)]]], peau, {});
  T.pts([at(-3, 5), at(-2, 6), at(-1, 6), at(-1, 7), at(0, 7), at(1, 7), at(-4, 3), at(-4, 4)], peau[2]);
  // yeux, sourcils, nez, bouche
  const oeil = P.lueur > .5 ? hex(ap.aura) : ap.yeux ? hex(ap.yeux) : [53, 52, 51], bl = P.lueur > .5 ? [255, 255, 255] : oeil;
  T.pts([at(2, -1), at(3, -1), at(2, 0), at(3, 0), at(2, 1), at(3, 1)], oeil);
  T.pts([at(7, -1), at(7, 0), at(7, 1)], P.lueur > .5 ? oeil : [20, 16, 14]);
  if (P.lueur > .5) T.pts([at(2, 0), at(7, 0)], bl); else T.pts([at(3, -1)], [235, 238, 245]);
  T.pts(F ? [at(1, -2), at(2, -3), at(3, -3), at(4, -2), at(7, -3), at(8, -2)] : [at(1, -3), at(2, -3), at(3, -3), at(4, -3), at(7, -3), at(8, -3)], F ? NOIR : chev[3]);
  T.pts([at(6, 2), at(6, 3), at(5, 3)], peau[2]);
  T.pts([at(4, 5), at(5, 5), at(6, 5)], F ? [186, 74, 70] : peau[3]);
  // barbe
  if (ap.barbe === 'longue') {
    T.piece(bc([[-4, 4, 2.4], [-3, 7, 3], [8, 5, 1.7], [7, 8, 2.6], [0, 9, 3.4], [4, 9, 3.4], [1, 13, 3.2], [4, 13, 2.8], [3, 16, 2.2]]), chev, { boucles: 1 });
    T.pts([at(3, 4), at(4, 4), at(5, 4), at(6, 4), at(7, 4), at(2, 5), at(8, 5)], chev[1]); T.pts([at(4, 5), at(5, 5), at(6, 5)], peau[3]);
  } else if (ap.barbe === 'courte') {
    T.piece(bc([[-4, 4, 1.8], [-2, 7, 2.2], [8, 6, 1.5], [1, 8, 2.4], [4, 8, 2.4], [7, 8, 1.8]]), chev, { boucles: 1 });
    T.pts([at(3, 4), at(4, 4), at(5, 4), at(6, 4), at(7, 4)], chev[2]); T.pts([at(4, 5), at(5, 5), at(6, 5)], peau[3]);
  }
  // oreille
  if (!casq) { T.piece([['e', tx - 5, ty + 1, 2, 2.6]], peau, {}); T.pts([at(-5, 1), at(-5, 2)], peau[3]); }
  // cheveux
  if (!casq) {
    if (ap.coiffure === 'epis') T.piece([['p', [at(-9, 5), at(-11, 0), at(-13, -3), at(-10, -5), at(-11, -10), at(-7, -10), at(-6, -14), at(-2, -11), at(2, -14), at(4, -11), at(9, -12), at(9, -8), at(12, -6), at(9, -3), at(7, -6), at(5, -3), at(3, -6), at(0, -4), at(-2, -6), at(-4, -2), at(-6, 0), at(-6, 4)]]], chev, {});
    else if (ap.coiffure === 'chignon') {
      T.piece(bc([[-13, -6, 4], [-11, -9, 2.5]]), chev, { boucles: 1 });
      T.piece(bc([...dome, [8, -4, 2], [0, -6, 2.5], [5, -5, 2.2], [-6, -2, 2.4]]), chev, { boucles: 1 });
    } else T.piece(bc([...dome, [8, -5, 2.2], [1, -6, 2.6], [5, -5.5, 2.4], [-3, -5, 2.8], [-6, -2, 2.6]]), chev, { boucles: 1 });
    if (ap.coiffure === 'longue') T.piece(bc([[-7, 3, 2.6], [-7, 7, 2.4], [-6, 11, 2.2], [-5, 14, 1.8]]), chev, { boucles: 1 });
  }
  // coiffes
  const or = rampe('#f0b93a');
  if (ap.coiffe === 'laurier') for (const [x, y] of [[-10, -1], [-8, -4], [-5, -6], [-1, -7], [3, -7], [7, -7]]) {
    T.pts([at(x, y), at(x + 1, y - 1), at(x + 2, y - 2)], or[1]); T.pts([at(x, y - 2)], or[0]); T.pts([at(x + 1, y), at(x + 2, y - 1)], or[2]); T.pts([at(x + 2, y)], NOIR);
  }
  if (ap.coiffe === 'couronne') {
    T.piece([['p', [at(-9, -5), at(-10, -11), at(-6, -8), at(-4, -14), at(-1, -9), at(2, -15), at(4, -9), at(8, -13), at(9, -6), at(0, -4)]]], or, { metal: 1 });
    T.pts([at(2, -8), at(2, -9), at(-4, -8), at(6, -8)], hex(ap.aura));
  }
  if (ap.coiffe === 'bandeau') for (let x = -9; x <= 9; x++) { const y = -5 - Math.round((1 - (x / 9) ** 2) * 1.5); T.px(...at(x, y), met[1]); T.px(...at(x, y + 1), met[2]); }
  if (ap.coiffe === 'petase') {
    T.piece([['p', [at(-13, -12), at(-18, -20), at(-13, -18), at(-11, -21), at(-7, -13)]]], rampe('#f4f7ff'), {});
    T.piece([['e', tx - 1, ty - 9, 8, 6]], met, { metal: 1 }); T.piece([['e', tx, ty - 6, 13, 2.2]], met, { metal: 1 });
    T.piece([['p', [at(-5, -9), at(-9, -17), at(-4, -15), at(-1, -18), at(1, -9)]]], rampe('#f4f7ff'), {});
  }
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

  // bouclier (bras arrière, visible devant le torse)
  if (ap.bouclier) {
    const [bx, by] = [maR[0] + 3, maR[1] - 1];
    T.piece([['e', bx, by, 8, 10]], met, { metal: 1 }); T.piece([['e', bx, by, 5, 7]], sec, { metal: 1 }); T.piece([['c', bx, by, 2]], rampe('#f0b93a'), { metal: 1 });
  }
  // bras avant
  T.piece([['k', ...epA, r + .2, ...coA, r], ['k', ...coA, r, ...maA, r - .5], ['c', ...maA, r]], peau, { ouvre: ap.tenue === 'drape' ? [[epA[0], epA[1] - 1, 4]] : [] });
  T.pts([[maA[0] + 1, maA[1]], [maA[0] + 1, maA[1] + 1]], peau[2]);
  if (ap.tenue === 'cuirasse') T.piece([['k', ...epA, r + 1.6, ...bout(epA, 4, P.bA[0]), r + 1.2]], met, { metal: 1 });
  else if (ap.tenue !== 'drape') T.piece([['k', ...epA, r + .9, ...bout(epA, F ? 2 : 4, P.bA[0]), r + .8]], tis, { ouvre: [[epA[0], epA[1], 4]] });
  else T.piece([['k', epA[0], epA[1] - 1, r + .4, ...bout(epA, 1, 0), r + .4]], tis, { ouvre: [[epA[0] + 2, epA[1] + 1, 5]] });
  if (ap.brassards !== false) { const a = mix2(coA, maA, .45), b = mix2(coA, maA, .75); T.piece([['k', ...a, r - .3, ...b, r - .3]], met, { contour: false, metal: 1 }); }
  return T.d;
}
const mix2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function arme(T, ap, m, ang, m2) {
  const q = (l, w = 0) => { const a = rad(ang); return [m[0] + l * Math.sin(a) + w * Math.cos(a), m[1] + l * Math.cos(a) - w * Math.sin(a)]; };
  const bois = rampe('#8a5a2e'), or = rampe('#f0b93a'), fer = rampe('#c9d3df'), aura = rampe(ap.aura);
  const manche = (a, b, p = bois, r = .9) => T.piece([['k', ...q(a), r, ...q(b), r]], p, {});
  const poly = (l, p, o = { metal: 1 }) => T.piece([['p', l.map(v => q(...v))]], p, o);
  switch (ap.arme) {
    case 'foudre': poly([[-17, 0], [-6, 5], [-6, 1], [7, 5], [5, 0], [23, 1], [6, -6], [8, -2], [-6, -5], [-4, -1]], rampe('#ffe36b'), {}); break;
    case 'trident': manche(-16, 18, or); poly([[17, -5], [26, -6], [26, -4], [20, -3], [20, -1], [28, 0], [20, 1], [20, 3], [26, 4], [26, 6], [17, 5]], or); break;
    case 'lance': manche(-18, 20); poly([[19, -2.5], [23, -3], [30, 0], [23, 3], [19, 2.5]], fer); break;
    case 'epee': manche(-3, 2, or, 1.2); poly([[2, -4], [4, -4], [4, 4], [2, 4]], or); poly([[4, -2], [17, -2], [21, 0], [17, 2], [4, 2]], fer); break;
    case 'harpe': manche(-3, 2, or, 1.2); poly([[3, -2], [13, -2], [16, -7], [18, -2], [21, 0], [17, 2], [3, 2]], fer); break;
    case 'marteau': manche(-6, 15); poly([[13, -7], [21, -7], [21, 7], [13, 7]], fer); break;
    case 'massue': T.piece([['k', ...q(-4), 1.3, ...q(19), 4.2]], bois, { plis: (x, y) => (x * 3 + y * 5) % 11 === 0 ? 1 : 0 }); break;
    case 'caducee': manche(-9, 15, or); poly([[13, -1], [18, -8], [15, -7], [13, -8], [11, -1]], rampe('#f4f7ff'), {}); poly([[13, 1], [18, 8], [15, 7], [13, 8], [11, 1]], rampe('#f4f7ff'), {});
      for (let i = 0; i < 12; i++) T.px(...q(i, Math.sin(i * .9) * 3), [70, 150, 90]); break;
    case 'sceptre': manche(-16, 20, or); T.piece([['c', ...q(22), 3.4]], aura, { metal: 1 }); break;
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

function enCanvas(d, w = LARG, h = HAUT) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d').putImageData(new ImageData(d, w, h), 0, 0); return c;
}
const cache = new Map();
// renvoie { anim: { fps, images:[canvas] } } ; chaque animation n'est calculée qu'à la première demande
export function planche(perso) {
  if (cache.has(perso.code)) return cache.get(perso.code);
  const ap = perso.apparence, out = {};
  for (const n in ANIMS) {
    let im;
    Object.defineProperty(out, n, {
      enumerable: true, get() {
        if (im) return im;
        const poses = n === 'attaque' ? FRAPPE[ap.frappe || 'taille'](6) : ANIMS[n].images;
        const images = poses.map(p => enCanvas(dessine(ap, p)));
        if (n === 'ko') {
          // chute : on finit couché
          const src = images[images.length - 1];
          for (const a of [-50, -90]) {
            const c = document.createElement('canvas'); c.width = LARG; c.height = HAUT; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
            g.translate(PX + 22, PY - (a === -90 ? 6 : 3)); g.rotate(rad(a === -90 ? -62 : -32)); g.drawImage(src, -PX, -PY); images.push(c);
          }
        }
        return im = { fps: ANIMS[n].fps, images };
      }
    });
  }
  cache.set(perso.code, out); return out;
}
// petit lecteur pour les fiches : anime un <canvas>
export function anime(canvas, perso, nom = 'repos') {
  canvas.width = 84; canvas.height = 92; const g = canvas.getContext('2d'); let cours = nom, t0 = performance.now(), fini = null, vif = true;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pas = t => {
    if (!vif) return;
    const a = planche(perso)[cours]; let i = Math.max(0, Math.floor((t - t0) / 1000 * a.fps));
    if (fini && i >= a.images.length) { cours = nom; t0 = t; fini = null; i = 0; }
    g.clearRect(0, 0, 84, 92); g.drawImage(planche(perso)[cours].images[calme && !fini ? 0 : i % planche(perso)[cours].images.length], -(PX - 38), -(PY - 88));
    requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
  return { joue(n) { cours = n; t0 = performance.now(); fini = true; }, stop() { vif = false; } };
}
export const portrait = (perso, n = 'repos', i = 0) => {
  const c = document.createElement('canvas'); c.width = 84; c.height = 92;
  c.getContext('2d').drawImage(planche(perso)[n].images[i], -(PX - 38), -(PY - 88)); return c;
};
