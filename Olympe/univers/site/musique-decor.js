// Les platines : les trois décors peints (ciel, nuages, montagnes, temple, liquide qui reflète), le parvis de pierre, le DJ, le 2027 d'or et les shaders.
// Le décor fixe se peint une fois, pixel par pixel ; à chaque image ne bougent que le liquide, les reflets, les personnages, les lumières et le 2027.
import { D } from '../../../commun/site/commun.js?v=594';
import { planche } from '../../../commun/combat/sprites.js?v=594';
export const LARGEUR = 640, HAUTEUR = 360;
const W = 640, H = 360, WL = 262; // WL : la ligne d'eau, au pied du temple
const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, s, o = 5) => { let t = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { t += a * vn(x * f, y * f, s + i * 17); f *= 2.03; a *= .5; } return t / (1 - Math.pow(.5, o)); };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rampe = l => l.map(hex);
// une teinte de la rampe, tramée : c'est le grain du pixel art
const ton = (R, t, x, y) => { const n = R.length - 1, v = cl(t) * n + (B4[(x & 3) + (y & 3) * 4] / 16 - .5) * .55, i = Math.round(cl(v, 0, n)); return R[i]; };

function ecran(M, sansEau) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const img = g.createImageData(W, H), P = img.data, Z = new Float32Array(W * H).fill(1e9); // Z : la profondeur déjà peinte (plus petit = plus près)
  const px = (x, y, k, z = 0, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y * W + x; if (z > Z[i]) return; Z[i] = z; const j = i * 4; if (a >= 1) { P[j] = k[0]; P[j + 1] = k[1]; P[j + 2] = k[2]; } else { P[j] += (k[0] - P[j]) * a; P[j + 1] += (k[1] - P[j + 1]) * a; P[j + 2] += (k[2] - P[j + 2]) * a; } P[j + 3] = 255; };
  const lit = (nx, ny, nz) => { const L = M.L, d = nx * L[0] + ny * L[1] + nz * L[2]; return M.amb + (1 - M.amb) * Math.max(0, d); };
  // ---- le fond : ciel (ou voûte), lueur, étoiles ----
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let k = mix(M.haut, M.bas, Math.pow(Math.min(1, y / WL), 1.3)); const s = M.astre; if (s) { const d = Math.hypot(x - s[0], y - s[1]); k = mix(k, M.lueur, cl(1 - d / s[2]) ** 2 * .8); } if (M.voute) { const n = fbm(x / 40, y / 22, 3), f = cl((y - 30) / 220); k = mix(mix(M.roche[0], M.roche[2], n), M.lueur, f * f * .7); if (y < 40 + 30 * fbm(x / 9, 1, 9)) k = mix(M.roche[0], M.roche[1], n * .7); } P.set([...k.map(Math.round), 255], (y * W + x) * 4); }
  if (M.etoiles) for (let i = 0; i < 260; i++) { const x = Math.floor(hash(i, 1, 5) * W), y = Math.floor(hash(i, 2, 5) * 200), b = hash(i, 3, 5); px(x, y, b > .9 ? [255, 255, 255] : [170, 190, 230], 9e8); if (b > .96) { px(x + 1, y, [140, 160, 210], 9e8); px(x - 1, y, [140, 160, 210], 9e8); px(x, y - 1, [140, 160, 210], 9e8); px(x, y + 1, [140, 160, 210], 9e8); } }
  if (M.lune) { const [lx, ly, lr] = M.lune; for (let y = -lr; y <= lr; y++) for (let x = -lr; x <= lr; x++) { const d = Math.hypot(x, y) / lr; if (d > 1) continue; const n = fbm((x + 40) / 6, (y + 40) / 6, 4), nz = Math.sqrt(1 - d * d); px(lx + x, ly + y, ton(M.lunaire, .35 + .5 * (nz * .6 + (-x / lr) * .3) + (n - .5) * .5, x, y), 8e8); } }
  // ---- nuages : volume éclairé côté astre ----
  if (M.nuages) for (let y = 0; y < 200; y++) for (let x = 0; x < W; x++) { const m = cl(1 - Math.abs(y - M.nuages[0]) / M.nuages[1]), d = fbm(x / 110, y / 46, 21) * m * 1.25 + fbm(x / 26, y / 18, 31) * .18 * m; if (d < .58) continue; const e = d - (fbm((x - M.L[0] * 7) / 110, (y - M.L[1] * 7) / 46, 21) * m * 1.25), t = cl(.55 + e * 5 + (d - .58) * .9 - (y - M.nuages[0] + 40) / 260); px(x, y, ton(M.nuage, t, x, y), 7e8, cl((d - .58) * 14)); }
  // ---- montagnes en couches : relief éclairé, brume qui avale le lointain ----
  M.monts.forEach(([base, amp, sc, brume, R], k) => { const R2 = rampe(R), crete = x => base - amp * Math.pow(fbm(x / sc, k * 7.3, 40 + k, 6), 1.6) * 1.6;
    for (let x = 0; x < W; x++) { const h = crete(x); for (let y = Math.max(0, Math.floor(h)); y < WL; y++) { const sl = (crete(x + 2) - crete(x - 2)) / 4, rg = (a, b) => 1 - Math.abs(2 * fbm(a / (sc / 3), b / (sc / 5), 60 + k, 4) - 1), q = rg(x, y), gx = (rg(x + 1.5, y) - rg(x - 1.5, y)) * 9 + sl * 1.6, gy = (rg(x, y + 1.5) - rg(x, y - 1.5)) * 9, nl = Math.hypot(gx, gy, 1), t = lit(-gx / nl, -gy / nl - .2, 1 / nl) * (.85 + .3 * q) - (y - h) / 300; let col = ton(R2, t, x, y); if (M.neige && k === 0 && y - h < 9 + 8 * q && t > .45) col = ton(rampe(['#9fb4cf', '#dfe8f2', '#ffffff']), t, x, y); col = mix(col, M.brume, brume * (.75 + .25 * (y - h) / 120)); px(x, y, col, 6e8 - k * 1e7); } } });
  // ---- arbres : feuillages en sphères ombrées ----
  const F = rampe(M.feuille), E = rampe(M.ecorce);
  // une touffe : contour déchiqueté par le bruit, ombre dessous, lumière dessus, feuilles en grain
  const touffe = (cx, cy, rx, ry, z, sd) => { for (let y = -ry - 3; y <= ry + 3; y++) for (let x = -rx - 3; x <= rx + 3; x++) { const X = cx + x, Y = cy + y, n = fbm(X / 4, Y / 3, sd), d = Math.hypot(x / rx, y / ry); if (d > .78 + .45 * n) continue; const nz = Math.sqrt(cl(1 - d * d)), f = fbm(X / 1.6, Y / 1.6, sd + 5), t = lit(x / rx * .8, y / ry, nz + .2) * (.72 + .45 * f) - (y > 0 ? y / ry * .18 : 0) - (d > .8 ? .12 : 0); px(X, Y, ton(F, t, X, Y), z); } };
  const branche = (x0, y0, x1, y1, w, z) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u + Math.sin(u * 5 + x0) * 1.5, y = y0 + (y1 - y0) * u, ww = Math.max(1, w * (1 - u * .6)); for (let k = -ww; k <= ww; k++) px(Math.round(x + k), Math.round(y), ton(E, lit(k / ww, 0, .7) + (fbm(x / 2, y / 2, 3) - .5) * .4, Math.round(x + k), Math.round(y)), z); } };
  const arbre = (x, y, h, z, type, sd) => {
    if (type === 'cypres') { // une flamme sombre et serrée, texturée d'écailles
      for (let j = 0; j < h; j++) { const u = j / h, w = h * .085 * Math.pow(Math.sin(Math.PI * Math.min(1, (1 - u) * 1.05)), .55) * (u < .12 ? .7 + u * 2.5 : 1); for (let k = -Math.ceil(w) - 2; k <= w + 2; k++) { const X = x + k + Math.round(Math.sin(u * 9 + sd) * 1.2), Y = y - j, n = fbm(X / 2.5, Y / 3.5, sd); if (Math.abs(k) > w * (.7 + .5 * n)) continue; const q = k / (w + 1), t = lit(q, -.2, Math.sqrt(cl(1 - q * q))) * (.65 + .5 * fbm(X / 1.4, Y / 2.2, sd + 7)) - .04; px(X, Y, ton(F, t, X, Y), z); } }
      for (let j = 0; j < 5; j++) for (let k = -1; k <= 1; k++) px(x + k, y + j - 4, ton(E, .4, x, y), z + .1); return; }
    // olivier : tronc noueux, branches, puis une canopée de touffes irrégulières
    const tops = []; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (hash(sd, i, 1) - .5) * 2.4, d = h * (.28 + .2 * hash(sd, i, 2)); tops.push([x + Math.cos(a) * d * 1.3, y - h * .38 + Math.sin(a) * d * .9]); }
    for (let j = 0; j < h * .42; j++) { const w = 3.5 - j / h * 3 + (j < 4 ? 2 - j / 2 : 0), xx = x + Math.sin(j / 5 + sd) * 2; for (let k = -w; k <= w; k++) px(Math.round(xx + k), y - j, ton(E, lit(k / w, 0, .7) + (fbm(xx / 2, j / 3, sd) - .5) * .5, Math.round(xx + k), y - j), z + .4); }
    for (const [a, b] of tops.slice(0, 5)) branche(x, y - h * .38, a, b + 4, 2, z + .3);
    tops.forEach(([a, b], i) => touffe(Math.round(a), Math.round(b), Math.round(h * (.13 + .07 * hash(sd, i, 3))), Math.round(h * (.08 + .04 * hash(sd, i, 4))), z - i * .01, sd + i * 3)); };
  M.arbres?.forEach(([x, y, h, t], i) => arbre(x, y, h, 4e8 + y, t, 70 + i * 5));
  // ---- le temple dorique ----
  const T = rampe(M.pierre), cx = 320, cols = [-138, -83, -28, 28, 83, 138], cw = 13, y0 = 128, y1 = 244, Zt = 3e8;
  const pierre = (x, y, nx, ny, nz, k = 0) => { const w = fbm(x / 7, y / 11, 81), cr = fbm(x / 2.5, y / 2.5, 83) > .78 ? -.18 : 0; let t = lit(nx, ny, nz) * (.82 + .36 * w) + cr + k; if (M.chaleur) t += M.chaleur(x, y); return ton(T, t, x, y); };
  const casse = (x, y) => M.ruine && fbm(x / 18, y / 14, 91) > .62;
  // l'intérieur sombre, avec les colonnes du fond
  for (let y = y0 - 9; y < y1; y++) for (let x = cx - 150; x <= cx + 150; x++) { const f = cl((y - y0) / (y1 - y0)); px(x, y, mix(ton(T, .12 + .1 * fbm(x / 6, y / 6, 3), x, y), M.ombre, .55 - f * .2), Zt + 5); }
  for (const dx of [-110, -55, 0, 55, 110]) for (let y = y0 + 6; y < y1 - 6; y++) for (let k = -6; k <= 6; k++) { const u = k / 6.5; px(cx + dx + k, y, mix(pierre(cx + dx + k, y, u, 0, Math.sqrt(1 - u * u), -.18), M.ombre, .5), Zt + 4); }
  // marches
  [[y1, 166], [y1 + 6, 172], [y1 + 12, 178]].forEach(([y, hw]) => { for (let j = 0; j < 6; j++) for (let x = cx - hw; x <= cx + hw; x++) px(x, y + j, pierre(x, y + j, 0, j < 2 ? -1 : 0, j < 2 ? .4 : 1, j < 2 ? .12 : -.06), Zt - 2); });
  // colonnes cannelées, chapiteaux
  for (const dx of cols) { const top = M.ruine && (dx === 83 || dx === -138) ? Math.round(y0 + 30 + Math.abs(dx) / 6) : y0; for (let y = top; y < y1; y++) for (let k = -cw; k <= cw; k++) { const u = k / (cw * (.92 + .08 * (y - y0) / (y1 - y0))); if (Math.abs(u) > 1) continue; const nz = Math.sqrt(1 - u * u), fl = .92 + .08 * Math.cos(u * Math.PI * 7); px(cx + dx + k, y, pierre(cx + dx + k, y, u, 0, nz, (fl - 1) * 1.5 - (y > y1 - 10 ? .08 : 0)), Zt - 1); }
    if (top === y0) for (let y = y0 - 9; y < y0; y++) { const hw = y < y0 - 5 ? 18 : 16 - (y - y0 + 5); for (let k = -hw; k <= hw; k++) px(cx + dx + k, y, pierre(cx + dx + k, y, 0, y < y0 - 5 ? -.6 : .5, .8), Zt - 1); } }
  // entablement : architrave, frise à triglyphes, corniche ; puis le fronton
  // entablement : architrave (106-119), frise à triglyphes (92-106), puis la corniche qui déborde et jette son ombre
  for (let y = 84; y < y0 - 9; y++) for (let x = cx - 172; x <= cx + 172; x++) { if (casse(x, y)) continue; const corn = y < 92; if (!corn && Math.abs(x - cx) > 160) continue; let t = 0, ny = 0, nz = .9;
    if (corn) { if (y < 86) { ny = -1; nz = .3; t = .14; } else if (y >= 90) { ny = 1; nz = .3; t = -.3; if ((x - cx + 172) % 13 < 7) t -= .1; } }
    else if (y < 95) t = -.32 + (y - 92) * .08; // l'ombre portée de la corniche sur la frise
    else if (y < 106) { const m = (x - cx + 160) % 26; if (m < 8) t = -.1 + (m === 2 || m === 5 ? -.22 : 0); else t = -.05; } // triglyphes et métopes
    else if (y < 108) { ny = -1; t = .08; } else t = y > y0 - 12 ? -.12 : 0;
    px(x, y, pierre(x, y, 0, ny, nz, t), Zt - 3); }
  // le fronton : une corniche rampante épaisse qui avance, son ombre sur le tympan en retrait, le tympan appareillé
  for (let y = 34; y < 84; y++) for (let x = cx - 176; x <= cx + 176; x++) { const e = 34 + Math.abs(x - cx) / 176 * 50, d = y - e; if (d < 0 || casse(x, y)) continue; let t, ny = 0, nz = .9, nx = 0;
    if (d < 2) { ny = -1; nz = .35; nx = Math.sign(x - cx) * .3; t = .16; } else if (d < 8) t = .02; else if (d < 9) t = -.35;
    else { const o = cl(1 - (d - 9) / 9); t = -.2 - o * .3; const j = (y - 34) % 7 === 0 || (x + ((Math.floor((y - 34) / 7) % 2) * 8)) % 16 === 0; if (j) t -= .12; if (Math.abs(x - cx) > 160) continue; }
    px(x, y, pierre(x, y, nx, ny, nz, t), Zt - 3); }
  // l'herbe folle sur la corniche (ou des braises)
  for (let i = 0; i < 40; i++) { const x = cx - 150 + Math.floor(hash(i, 5, 2) * 300), h = 2 + Math.floor(hash(i, 6, 2) * 4); for (let j = 0; j < h; j++) px(x + (j > 2 ? 1 : 0), Math.floor(33 + Math.abs(x - cx) / 176 * 50) - j, M.herbe ? ton(rampe(M.feuille), .6 - j * .08, x, j) : [255, 140, 40], Zt - 4); }
  // ---- l'eau (ou la lave) : reflet ondulé de tout ce qui est au-dessus ----
  const ph = M.phase || 0;
  if (!sansEau) for (let y = WL; y < H; y++) { const dy = y - WL, k = dy / (H - WL); for (let x = 0; x < W; x++) { const o = Math.round(Math.sin(y * .55 + ph + Math.sin(x * .03) * 2) * (1 + k * 4)), sy = cl(WL - 1 - Math.round(dy * 1.05), 0, WL - 1), sx = cl(x + o, 0, W - 1), j = (sy * W + sx) * 4; let col = [P[j], P[j + 1], P[j + 2]];
    if (M.lave) { const f = fbm(x / 30 + y / 60, y / 8, 101), v = fbm(x / 9, y / 3, 103); col = mix(col, ton(rampe(M.lave), cl(f * 1.4 - .25 + (v > .7 ? .4 : 0)), x, y), .78); }
    else { col = mix(col, M.eau, .28 + k * .3); const sp = fbm(x / 3, y * 1.6, 107); if (sp > .8 && col[0] + col[1] + col[2] > 420) col = mix(col, [255, 255, 255], .7); if ((y & 1) && fbm(x / 14, y / 2, 109) > .68) col = mix(col, [255, 255, 255], .12); }
    px(x, y, col, 1e8 + y); } }
  g.putImageData(img, 0, 0);
  return { c, g };
}

// ---- les personnages, leur ombre et leur reflet ----
function perso(g, p, x, y, z, nom, sens, i = 0, filtre) { const P = planche(p), a = P[nom] || P.repos, m = a.images[i % a.images.length]; g.save(); if (filtre) g.filter = filtre; g.translate(x, y); g.scale(sens * z, z); g.drawImage(m, -P.ox, -P.oy); g.restore(); }
function parvis(M) { const q = document.createElement('canvas'); q.width = W; q.height = H; const h = q.getContext('2d'); h.imageSmoothingEnabled = false;
  const lit = (nx, ny, nz) => M.amb + (1 - M.amb) * Math.max(0, nx * M.L[0] + ny * M.L[1] + nz * M.L[2]);
  // le parvis : un disque de pierre naturelle qui émerge du liquide, serti de pépites d'or sur son pourtour
  const cx = 320, cy = 300, rx = 182, ry = 28, ep = 16, S = rampe(M.dalle), OR = rampe(['#6a3e0c', '#a8701a', '#dfa53a', '#f6d580', '#fff6d0']), MO = M.mousse && rampe(M.mousse);
  const im = h.createImageData(W, H), P = im.data, put = (x, y, k, a = 1) => { const j = (y * W + x) * 4; P[j] = k[0]; P[j + 1] = k[1]; P[j + 2] = k[2]; P[j + 3] = 255 * a; };
  const bord = th => 1 + .1 * (fbm(th * 2.2 + 9, 3, 131) - .5) + .04 * (fbm(th * 9, 5, 133) - .5), haut = (x, y) => fbm(x / 9, y / 4, 135) * .6 + fbm(x / 3, y / 1.5, 137) * .4;
  const PEP = []; for (let i = 0; i < 26; i++) { const th = (i + .4 * hash(i, 7, 143)) / 26 * 6.283, b = bord(th), q = .86 + .06 * hash(i, 8, 143); PEP.push([cx + Math.cos(th) * rx * b * q, cy + Math.sin(th) * ry * b * q, 2.2 + 2 * hash(i, 9, 143)]); } // les pépites d'or serties sur le pourtour
  const dessus = (x, y) => { const dx = (x - cx) / rx, dt = (y - cy) / ry; return Math.hypot(dx, dt) / bord(Math.atan2(dt, dx)) <= 1; };
  const fond = {}; for (let x = cx - rx - 24; x <= cx + rx + 24; x++) { let b = null; for (let y = cy + ry + 8; y >= cy - ry - 8; y--) if (dessus(x, y)) { b = y; break; } fond[x] = b; } // le bas du dessus, colonne par colonne
  for (let y = cy - ry - 8; y <= cy + ry + ep + 8; y++) for (let x = cx - rx - 24; x <= cx + rx + 24; x++) {
    const dx = (x - cx) / rx, dt = (y - cy) / ry, th = Math.atan2(dt, dx), b = bord(th), r = Math.hypot(dx, dt) / b, dtb = (y - ep - cy) / ry, rb = Math.hypot(dx, dtb) / b;
    if (r <= 1) { // le dessus : relief de roche, fissures, mousse, éclat d'or
      const e = haut(x, y), gx = (haut(x + 1, y) - haut(x - 1, y)) * 6 - dx * .5, gy = (haut(x, y + 1) - haut(x, y - 1)) * 6 - dt * .5, nl = Math.hypot(gx, gy, 1); let t = lit(-gx / nl, -gy / nl - .3, 1 / nl) * (.85 + .3 * e) - r * r * .12; if (fbm(x / 3, y / 1.2, 139) > .74) t -= .25; if (M.chaleur) t += M.chaleur(x, y) * .7;
      let k = ton(S, t, x, y); if (MO && fbm(x / 14, y / 6, 141) > .6 && t > .3) k = ton(MO, t, x, y);
      const pe = PEP.find(q => Math.hypot((x - q[0]) * .8, y - q[1]) < q[2] * (.8 + .35 * fbm(x / 1.5, y / 1.5, 144))); if (pe) { const u = (x - pe[0]) / pe[2], v = (y - pe[1]) / pe[2]; k = ton(OR, .55 - u * .3 - v * .45 + (fbm(x, y, 145) - .5) * .25, x, y); }
      put(x, y, k); continue; }
    const fb = fond[x]; if (fb == null || y <= fb) continue; const hf = Math.round(ep * Math.sqrt(cl(1 - ((x - cx) / (rx * 1.08)) ** 2))) + 2, v = (y - fb) / hf;
    if (v <= 1) { // le flanc : strates, plus sombre et mouillé vers le bas
      const st = Math.sin(y * 1.3 + fbm(x / 8, y, 147) * 6) * .5 + .5; let t = .34 - (x - cx) / rx * .22 + st * .14 - v * .28 + (fbm(x / 4, y / 2, 149) - .5) * .3; if (M.chaleur) t += M.chaleur(x, y) * .9;
      put(x, y, mix(ton(S, t, x, y), M.lave ? [255, 120, 30] : M.eau, cl(v - .5) * (M.lave ? .7 : .5))); continue; }
    if (v <= 1.5) { const f = fbm(x / 3, y / 2, 151); if (f > .42) put(x, y, M.lave ? ton(rampe(M.lave), .7 + f * .3, x, y) : mix(M.eau, [235, 245, 255], .5 + f * .3), M.lave ? .9 : .75); } }
  h.putImageData(im, 0, 0);
  return q;
}

// ---- le DJ scanné : il mixe sur les marches du temple, derrière une table de marbre aux platines de bronze ----
// le meuble des platines : un autel de la même pierre que le temple, peint une fois, pixel par pixel — corniche, frise à la grecque gravée, pilastres cannelés, lyre d'or au centre, socle à degrés
const MW = 150, MH = 58;
function meuble(M) { const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d'), im = g.createImageData(MW, MH), D2 = im.data, T = rampe(M.pierre), OR = rampe(['#6a3e0c', '#a8701a', '#dfa53a', '#f6d580', '#fff6d0']);
  const lit = (nx, ny, nz) => M.amb + (1 - M.amb) * Math.max(0, nx * M.L[0] + ny * M.L[1] + nz * M.L[2]), put = (x, y, k) => { const j = (y * MW + x) * 4; D2[j] = k[0]; D2[j + 1] = k[1]; D2[j + 2] = k[2]; D2[j + 3] = 255; };
  const pierre = (x, y, nx, ny, nz, k = 0) => { const w = fbm(x / 6, y / 9, 81 + x * 0), t = lit(nx, ny, nz) * (.82 + .36 * w) + k + (fbm(x / 2.2, y / 2.2, 83) > .8 ? -.15 : 0); return ton(T, t, x, y); };
  // la frise à la grecque : un méandre continu, gravé (sillon sombre, arête claire dessous)
  const cle = new Set(); for (let u = 0; u < 12; u++) { const o = 22 + u * 9, pts = [[0, 7], [0, 0], [6, 0], [6, 5], [2, 5], [2, 2], [4, 2]]; for (let i = 0; i < pts.length - 1; i++) { let [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; while (x0 !== x1 || y0 !== y1) { cle.add((o + x0) + ',' + (14 + y0)); x0 += Math.sign(x1 - x0); y0 += Math.sign(y1 - y0); } cle.add((o + x1) + ',' + (14 + y1)); } for (let x = 0; x < 9; x++) cle.add((o + x) + ',21'); }
  // la lyre d'or, au centre, en relief
  const lyre = (x, y) => { const X = x - 75, Y = y - 36; const bras = Math.abs(Math.abs(X) - (5 + Math.round(2 * Math.sin((Y + 10) / 4)))) < 1.2 && Y > -10 && Y < 6, joug = Y === -10 && Math.abs(X) < 8, corde = Y > -10 && Y < 5 && (X === -2 || X === 0 || X === 2), base = Y >= 5 && Y < 8 && Math.abs(X) < 6 - (Y - 5); return bras || joug ? 2 : base ? 2 : corde ? 1 : 0; };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { let k;
    const bordG = x < 16, bordD = x >= MW - 16;
    if (y < 4) k = pierre(x, y, 0, -1, .4, .14); // dessus de la corniche
    else if (y < 9) { k = pierre(x, y, 0, 0, 1, .02); if (y === 8 || (x % 7 === 0 && y > 5)) k = pierre(x, y, 0, 1, .4, -.28); } // corniche à denticules
    else if (y < 11) k = pierre(x, y, 0, 1, .3, -.34); // ombre sous la corniche
    else if (y >= 46) { const d = y < 49 ? 0 : y < 53 ? 1 : 2, retrait = 2 - d * 2; if (x < -retrait + d * 0 || x >= MW + retrait) continue; k = pierre(x, y, 0, y === 46 || y === 49 || y === 53 ? -1 : 0, .6, (y === 46 || y === 49 || y === 53) ? .14 : -.06 - d * .05); } // socle à degrés
    else if (bordG || bordD) { const u = bordG ? (x - 8) / 8.5 : (x - (MW - 8)) / 8.5, nz = Math.sqrt(Math.max(0, 1 - u * u)), fl = .9 + .1 * Math.cos(u * Math.PI * 4); k = pierre(x, y, u, 0, nz, (fl - 1) * 1.6 + (y < 14 || y > 42 ? .06 : 0)); if (y === 13 || y === 43) k = pierre(x, y, 0, -1, .5, .12); } // pilastres cannelés, base et chapiteau
    else { // le panneau : frise gravée en haut, lyre au centre, pierre appareillée
      let t = -.02; if (cle.has(x + ',' + y)) t = -.42; else if (cle.has(x + ',' + (y - 1))) t = .16; if (y === 24 || y === 12) t = y === 12 ? -.2 : .12;
      const ly = lyre(x, y); if (ly) { k = ton(OR, ly === 2 ? .7 - (x - 75) * .02 + (y - 36) * -.02 : .45, x, y); put(x, y, k); continue; }
      if (y > 26 && Math.hypot(x - 75, (y - 35) * 1.1) < 13 && Math.hypot(x - 75, (y - 35) * 1.1) > 11.6) { put(x, y, ton(OR, .55 - (y - 35) * .03, x, y)); continue; } // cerclage d'or
      if (y > 26 && (x - 16) % 30 === 0) t -= .25; k = pierre(x, y, 0, 0, 1, t); }
    put(x, y, k); }
  g.putImageData(im, 0, 0); return c; }
function dj(g, M, p, u, S, nom) { const x = 320, y = 252, top = 214, t = u.t || 0;
  // le DJ, au repos : il hoche la tête sur le temps pour qu'on la voie bien, et change parfois de côté
  const cote = Math.floor((u.temps || 0) / 8) % 3 === 2 ? -1 : 1, hoche = Math.round(Math.sin(Math.min(1, (u.phase || 0) * 2) * Math.PI) * 3 * (.4 + .6 * (u.k || 0))), P = planche(p), A = P.repos, i = Math.floor(t * (A.fps || 6)) % A.images.length;
  perso(g, p, x, y - 16 + hoche, 1.2, 'repos', cote, i, M.filtreDj);
  g.drawImage(S.meuble ||= meuble(M), x - MW / 2, top);
  // les platines de bronze, dessus : un reflet qui tourne avec le temps
  for (const a of [-34, 34]) { const cx = x + a, cy = top + 1; g.fillStyle = '#2a1a08'; g.beginPath(); g.ellipse(cx, cy, 20, 5.5, 0, 0, 7); g.fill(); g.fillStyle = '#8a5a14'; g.beginPath(); g.ellipse(cx, cy - 1, 18, 4.5, 0, 0, 7); g.fill(); g.fillStyle = '#c98f26'; g.beginPath(); g.ellipse(cx, cy - 1.5, 13, 3, 0, 0, 7); g.fill();
    const ang = (u.phase || 0) * Math.PI * 2 + (a > 0 ? 1 : 0); g.fillStyle = '#fff0b0'; g.fillRect(Math.round(cx + Math.cos(ang) * 10) - 1, Math.round(cy - 1.5 + Math.sin(ang) * 2.4), 3, 1); g.fillStyle = '#3a2408'; g.fillRect(cx - 1, cy - 2, 2, 1); }
  for (let k = 0; k < 4; k++) { g.fillStyle = '#2a3048'; g.fillRect(x - 8 + k * 5, top - 3, 2, 4); g.fillStyle = '#f0bf45'; g.fillRect(x - 9 + k * 5, top - 3 + Math.round(((u.t || 0) * 2 + k) % 3), 4, 1); }
  // le prénom du DJ sur une plaque de bronze, à la place de la frise
  if (nom) { if (S.plaque?.nom !== nom) S.plaque = { nom, c: plaque(nom) }; g.drawImage(S.plaque.c, x - (S.plaque.c.width >> 1), top + 9); }
  if (M.lueurDj) { const q = g.createRadialGradient(x, y - 40, 4, x, y - 40, 90); q.addColorStop(0, M.lueurDj); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.globalCompositeOperation = 'screen'; g.fillRect(x - 90, y - 130, 180, 180); g.globalCompositeOperation = 'source-over'; } }

// une plaque de bronze gravée d'or ; les lettres sont seuillées pour rester en pixels nets
const PH = 17;
function plaque(nom) {
  const m = document.createElement('canvas').getContext('2d'), police = n => `${n}px "Jersey 20", monospace`; let s = 15; m.font = police(s); while (m.measureText(nom).width > 92 && s > 8) m.font = police(--s);
  const PW = Math.min(104, Math.ceil(m.measureText(nom).width) + 12), c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d');
  g.fillStyle = '#f0bf45'; g.fillRect(0, 0, PW, PH); g.fillStyle = '#7a4a12'; g.fillRect(0, PH - 1, PW, 1); g.fillStyle = '#241205'; g.fillRect(1, 1, PW - 2, PH - 3);
  const t = document.createElement('canvas'); t.width = PW; t.height = PH; const h = t.getContext('2d'); h.font = m.font; h.textAlign = 'center'; h.textBaseline = 'middle'; h.fillStyle = '#fff'; h.fillText(nom, PW / 2, PH / 2);
  const d = h.getImageData(0, 0, PW, PH).data, o = g.getImageData(0, 0, PW, PH), e = o.data, lettre = (x, y) => x > 1 && y > 1 && x < PW - 2 && y < PH - 3 && d[(y * PW + x) * 4 + 3] > 110;
  // lettres d'or (claires en haut, plus chaudes en bas), cernées de brun foncé pour se lire de loin
  for (let y = 1; y < PH - 2; y++) for (let x = 1; x < PW - 1; x++) { const j = (y * PW + x) * 4; if (lettre(x, y)) { const k = (y - 3) / (PH - 6), r = [255, 246, 216, 174], gg = [244, 214, 160, 112], b = [176, 110, 48, 30], i = Math.max(0, Math.min(3, k * 3.4 | 0)); e[j] = r[i]; e[j + 1] = gg[i]; e[j + 2] = b[i]; }
    else if (lettre(x - 1, y) || lettre(x + 1, y) || lettre(x, y - 1) || lettre(x, y + 1)) { e[j] = 20; e[j + 1] = 8; e[j + 2] = 2; } }
  g.putImageData(o, 0, 0); return c;
}
// la barre de son : dans les entrecolonnements du temple (quatre bandes par intervalle), en blocs de pixels, un dégradé de couleurs qui tourne avec l'harmonie, un plafond qui retombe
function barreSon(g, B) {
  const ec = [-110, -55, 0, 55, 110], y1 = 240, H0 = 104, n = B.v.length; g.save();
  for (let i = 0; i < n; i++) { const e = ec[Math.floor(i / 4)], x = 320 + e - 14 + (i % 4) * 7, v = B.v[i] * B.f, blocs = Math.round(v * H0 / 4), teinte = ((B.hu + i / n * .75) % 1) * 360;
    for (let b = 0; b < blocs; b++) { const y = y1 - (b + 1) * 4, l = 52 + b / (H0 / 4) * 18; g.globalAlpha = B.f * (.55 + .45 * b / (H0 / 4)); g.fillStyle = `hsl(${teinte},95%,${l}%)`; g.fillRect(x, y + 1, 6, 3); }
    const yp = y1 - Math.max(1, Math.round(B.pic[i] * B.f * H0 / 4)) * 4; g.globalAlpha = B.f; g.fillStyle = '#ffffff'; g.fillRect(x, yp, 6, 1); }
  g.globalCompositeOperation = 'screen'; g.globalAlpha = .35 * B.f; for (let i = 0; i < n; i++) { const e = ec[Math.floor(i / 4)], x = 320 + e - 14 + (i % 4) * 7, h = B.v[i] * H0 * B.f; const q = g.createLinearGradient(0, y1 - h, 0, y1); q.addColorStop(0, `hsla(${((B.hu + i / n * .75) % 1) * 360},100%,60%,0)`); q.addColorStop(1, `hsla(${((B.hu + i / n * .75) % 1) * 360},100%,60%,.8)`); g.fillStyle = q; g.fillRect(x - 2, y1 - h - 6, 10, h + 6); }
  g.restore();
}

// ---------- les trois ambiances ----------
const pl = (h, l, a, b) => { perso(h, l[a[0]], 262, 300, 1.35, a[1], 1, a[2], a[3]); perso(h, l[b[0]], 380, 302, 1.35, b[1], -1, b[2], b[3]); };
const FB = 'brightness(.55) sepia(.5) saturate(2) hue-rotate(-20deg) drop-shadow(0 3px 0 #ff7a1f)', FN = 'brightness(.62) saturate(.8) hue-rotate(10deg)';
const MODES = {
  fete: { haut: hex('#2a64b8'), bas: hex('#cfe7f6'), lueur: hex('#fff6d6'), astre: [150, 46, 180], L: [-.55, -.5, .67], amb: .38, nuages: [70, 95], nuage: rampe(['#7d97bd', '#a9c0dc', '#d4e2f0', '#f3f7fc', '#ffffff']),
    monts: [[150, 70, 120, .55, ['#5d6f8e', '#7d8fae', '#a3b2cb', '#c9d4e4']], [196, 60, 80, .3, ['#4f6a52', '#6d8a5e', '#93a96e', '#bcc78c']], [232, 40, 60, .1, ['#3c5530', '#567a3a', '#7d9f48', '#a9c55e']]], brume: hex('#bcd6ec'), neige: true,
    feuille: ['#1f3b1c', '#2f5a24', '#46792e', '#64983a', '#8cb84c', '#b7d56a'], ecorce: ['#3a2618', '#5a3c24', '#7d5836'], herbe: true,
    arbres: [[96, 262, 96, 'cypres'], [120, 262, 70, 'cypres'], [40, 264, 110, 'olivier'], [532, 262, 100, 'olivier'], [596, 264, 120, 'cypres'], [470, 262, 64, 'cypres']],
    pierre: ['#3c2c20', '#5f4632', '#87684a', '#a98a62', '#c8aa7c', '#e3c999', '#f6e6c2'], ombre: hex('#2a1f2a'), dalle: ['#6b6f7d', '#9a9fac', '#c6cad3', '#e6e9ef', '#ffffff'], eau: hex('#2f7fbf'), phase: 1.2, mousse: ['#2f4a22', '#4a6e2c', '#6e9238', '#9ab84c'], dj: 20, lueurDj: 'rgba(255,240,180,.25)', dalle: ['#4a443e', '#6e665c', '#938a7c', '#b8ae9c', '#dcd3c0'],
    duo: (h, l) => pl(h, l, [3, 'attaque', 2], [11, 'esquive', 1]) },
  enfers: { haut: hex('#0c0610'), bas: hex('#3a0f0c'), lueur: hex('#ff6a1a'), voute: true, roche: rampe(['#0d0709', '#2a1414', '#4d1f16']), L: [0, .8, .6], amb: .18,
    monts: [[176, 80, 50, .25, ['#120a0c', '#2a1210', '#5a2414', '#a8431a']], [214, 50, 34, .1, ['#0a0608', '#22100e', '#4a1c12', '#c4541c']]], brume: hex('#4a1410'),
    feuille: ['#120a0a', '#2a1210', '#4a1c12', '#7a2a14'], ecorce: ['#0a0606', '#1a0e0c', '#2e1810'], arbres: [[70, 262, 90, 'cypres'], [578, 262, 96, 'cypres']], ruine: true,
    pierre: ['#0c080c', '#1c1418', '#2e2228', '#46343a', '#6a4a44', '#a8603a', '#ffb066'], ombre: hex('#050306'), dalle: ['#0a0708', '#1d1517', '#35262a', '#5a3c36', '#c9622a'],
    chaleur: (x, y) => cl((y - 150) / 160) ** 2 * .55, dj: 13, filtreDj: FB, lueurDj: 'rgba(255,110,30,.35)', marbre: ['#05040a', '#2a1c1e', '#46343a', '#6a4a44', '#c9622a'], lave: ['#2a0a06', '#6a1408', '#b8300c', '#f0651a', '#ffb23a', '#fff0a0'], phase: 2.4, braise: true, or: ['#fff6c0', '#ffd24a', '#ff9a1a', '#d85a10', '#ffcf50'],
    duo: (h, l) => pl(h, l, [5, 'lourd', 2, FB], [9, 'touche', 0, FB]) },
  nuit: { haut: hex('#050a1e'), bas: hex('#24406e'), lueur: hex('#cfe0ff'), astre: [500, 58, 120], lune: [500, 58, 15], lunaire: rampe(['#8a93a8', '#c4cad8', '#eef0f6', '#ffffff']), etoiles: true, L: [.6, -.45, .66], amb: .22,
    nuages: [120, 50], nuage: rampe(['#16203c', '#24345a', '#3a5080', '#6a84b4']),
    monts: [[150, 70, 120, .45, ['#0e1630', '#1c2a4c', '#34487a', '#7f96c4']], [196, 60, 80, .22, ['#0c1426', '#16243e', '#26405e', '#5a7aa0']], [232, 40, 60, .08, ['#0a1220', '#12203a', '#1e3452', '#3e6080']]], brume: hex('#1e3258'), neige: true,
    feuille: ['#060c14', '#0c1a22', '#14303a', '#1f4a4e', '#3a6e6a'], ecorce: ['#0a0a12', '#1a1820', '#2c2830'], herbe: true,
    arbres: [[96, 262, 96, 'cypres'], [120, 262, 70, 'cypres'], [40, 264, 110, 'olivier'], [532, 262, 100, 'olivier'], [596, 264, 120, 'cypres']],
    pierre: ['#0e1424', '#1c2538', '#2e3a52', '#4a5672', '#76809c', '#b4b8c8', '#ffe2a8'], ombre: hex('#04060e'), dalle: ['#0c1322', '#1c2a42', '#33466a', '#5a709a', '#b4c4e4'], eau: hex('#0d2a54'), phase: .4, mousse: ['#0c1e22', '#16343a', '#24504e', '#3e7066'], dj: 16, filtreDj: FN, lueurDj: 'rgba(150,180,255,.3)', marbre: ['#04060e', '#2a3448', '#4a5672', '#8a96b4', '#d4dcf0'], dalle: ['#0a0e18', '#182234', '#2c3a52', '#4c5e7e', '#8ea2c4'],
    chaleur: (x, y) => { const d = Math.min(Math.hypot(x - 152, y - 230), Math.hypot(x - 488, y - 230)); return cl(1 - d / 110) ** 2 * .5; },
    or: ['#fff6d0', '#f2d070', '#c9962c', '#8a6420', '#e8c060'],
    duo: (h, l) => pl(h, l, [7, 'marche', 1, FN], [14, 'esquive', 2, FN]) },
};
// les flammes des braseros de la nuit, les braises des enfers, les rayons du jour
function lumieres(g, k, u, S) {
  const t = u.t || 0;
  if (k === 'nuit') for (const x of [152, 488]) { const f = .5 + .1 * Math.sin(t * 9 + x) + .2 * (u.b || 0), r = g.createRadialGradient(x, 226, 2, x, 226, 70); r.addColorStop(0, `rgba(255,190,90,${f})`); r.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = r; g.fillRect(x - 70, 156, 140, 140); g.fillStyle = '#3a2a20'; g.fillRect(x - 5, 232, 10, 14); g.fillStyle = '#ff9a3a'; g.fillRect(x - 4, 224 - Math.round(2 * Math.sin(t * 11 + x)), 8, 8); g.fillStyle = '#fff0a0'; g.fillRect(x - 2, 222 - Math.round(3 * Math.abs(Math.sin(t * 7 + x))), 4, 6); }
  if (k === 'nuit') { g.fillStyle = `rgba(255,214,90,${.25 + .6 * (u.a || 0)})`; for (let i = 0; i < 40; i++) if (hash(i, Math.floor(t * 2 + i), 9) > .7) g.fillRect(Math.floor(hash(i, 1, 5) * W), Math.floor(hash(i, 2, 5) * 150), 1, 1); }
  if (k === 'enfers') { const v = 18 + 70 * (u.b || 0); for (const e of S.braises) { e.y -= v * e.v * (u.dt || .016); e.x += Math.sin(t * 2 + e.s) * .3; if (e.y < 40) { e.y = 340; e.x = Math.random() * W; } g.fillStyle = e.c; g.fillRect(Math.round(e.x), Math.round(e.y), 2, 2); } }
  if (k === 'fete') { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 7; i++) { const a = .5 + i * .13 + Math.sin(t * .2) * .02; g.fillStyle = `rgba(255,244,200,${(.05 + (i % 2) * .03) * (1 + 1.4 * (u.m || 0))})`; g.beginPath(); g.moveTo(150, 46); g.lineTo(150 + Math.cos(a) * 700, 46 + Math.sin(a) * 700); g.lineTo(150 + Math.cos(a + .06) * 700, 46 + Math.sin(a + .06) * 700); g.fill(); } g.restore();
    for (const c of S.confettis) { c.y += c.v * (u.dt || .016) * 60; c.x += Math.sin(t * 3 + c.s) * .4; if (c.y > 330) c.vie = 0; } S.confettis = S.confettis.filter(c => c.vie); for (const c of S.confettis) { g.fillStyle = c.c; g.fillRect(Math.round(c.x), Math.round(c.y), 3, (c.s * 10 | 0) % 2 ? 3 : 5); } }
}
// ---------- les shaders réactifs, en option, posés sur le décor ----------
// u : { t temps, b basses, m médiums, a aigus, k frappe du temps (0..1), n/m2 : les deux modes de la note dominante (cymatique) }
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}';
const ENTETE = `precision highp float;varying vec2 v;uniform sampler2D T;uniform float t,b,m,a,k,n1,n2,f,hu,hc,te,sd,lx,la,ls;uniform vec2 R;
vec3 arc(float x){return .5+.5*cos(6.28*(x+vec3(0.,.33,.67)));}
// les néons de l'acide : couleurs saturées seulement, du vert acide au magenta en passant par le jaune toxique, le cyan et le violet UV
vec3 neon(float x){vec3 c=clamp(.5+.75*cos(6.28*(x+vec3(0.,.33,.67))),0.,1.);float mx=max(c.r,max(c.g,c.b));return c/max(mx,.001);}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 tx(vec2 q){return texture2D(T,clamp(q,0.,1.)).rgb;}
vec2 px(vec2 q){return (floor(q*R)+.5)/R;}`;
const FS = {
  // A : éclats de prisme — le décor se fend en cellules de verre qui glissent et diffractent ; elles prennent la couleur de l'accord (cercle des quintes)
  // et se redistribuent à chaque changement d'accord, avec un éclat ; f est la force choisie au clavier (faible, moyen, fort) ; la grille part du centre de l'image, et change à peine de taille avec la force
  prisme: ENTETE + `void main(){vec2 q=px(v),g=(q-vec2(.5,.45))*vec2(R.x/R.y,1.)*(5.2+.8*f)+vec2(37.,19.);vec2 i=floor(g),fr=fract(g);float d1=9.,d2=9.;vec2 c=vec2(0);vec2 gr=vec2(sd*1.7,sd*3.1);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),r=o+h2(i+o+gr)*(.5+.5*sin(t*.6+6.28*h2(i+o+gr)))-fr;float d=dot(r,r);if(d<d1){d2=d1;d1=d;c=i+o;}else if(d<d2)d2=d;}
vec2 dir=normalize(h2(c+gr)-.5),dep=dir*(.004+.03*k*h(c)+.025*hc)*(.4+b)*(.4+.6*f);float s=(.004+.012*a+.018*hc+.01*te)*(.5+.5*f);
vec3 col=vec3(tx(q+dep+dir*s).r,tx(q+dep).g,tx(q+dep-dir*s).b);float e=sqrt(d2)-sqrt(d1);
vec3 ac=arc(hu+.12*h(c+gr)+.05*sin(t*.5));col+=ac*smoothstep(.06,0.,e)*(.2+.5*k+.9*hc)*(.5+.5*f);col=mix(col,col*(1.+.35*ac),(.25*m+.3*hc)*f);gl_FragColor=vec4(mix(tx(q),col,min(1.,f*1.6)),1);}`,
  // B : fonte acide — le ciel et le haut du temple coulent par colonnes sur les basses (presque pas la piste de danse, pour garder les combattants nets) ; la lumière vire aux néons acides, qui tournent
  acide: ENTETE + `void main(){vec2 q=px(v);float x=floor(q.x*R.x/3.)/(R.x/3.);float g=vn(vec2(x*18.,t*.7))*vn(vec2(x*5.,t*.3+3.));
float coule=min(.05,pow(g,2.5)*(.04+.22*b)*(.4+.6*f))*(.15+.85*smoothstep(.42,.8,q.y));vec2 s=q+vec2(sin(q.y*40.+t*3.)*.002*m,coule);vec3 c=tx(s);
float l=dot(c,vec3(.3,.59,.11));float pal=t*.035+hu*.5+q.x*.22+floor(sd*.25)*.13;vec3 n1c=neon(pal),n2c=neon(pal+.42+.1*sin(t*.2)),fond=mix(vec3(.04,0.,.1),neon(pal+.7)*.12,.5);
vec3 ac=mix(fond,n1c,smoothstep(.2,.9,l));ac=mix(ac,n2c,smoothstep(.55,.95,fract(l*3.+t*.4))*(.3+.7*a));
c=mix(c,ac,(.25+.3*k)*(.5+.5*f));c+=vec3(.9,.3,.05)*coule*2.;gl_FragColor=vec4(mix(tx(q),c,min(1.,f*1.6)),1);}`,
  // E : éclairs de Zeus — un éclair en zigzag (et sa branche) tombe du ciel sur le temple, avec un flash bref ; lx sa place, la son âge (0 à 1), ls son tirage
  eclairs: ENTETE + `void main(){vec2 q=px(v);vec3 col=tx(q);float vie=step(la,1.)*(1.-la),scint=vie*(.55+.45*step(.35,fract(la*5.)));
float yb=.5+.12*h(vec2(ls,5.)),y=q.y,off=(vn(vec2(y*9.,ls))-.5)*.11+(vn(vec2(y*31.,ls+7.))-.5)*.035,x0=lx+off*(1.-y)*2.2,d=abs(q.x-x0)*R.x/R.y,dans=smoothstep(yb,yb+.12,y),fin=mix(.35,1.,dans);
float coeur=smoothstep(.0045*fin,0.,d)*dans,halo=smoothstep(.07*fin,0.,d)*dans*dans;float sg=h(vec2(ls,3.))<.5?-1.:1.,y1=.8+.1*h(vec2(ls,9.));
float x1=x0+(y<y1?(y1-y)*.7*sg:0.)+(vn(vec2(y*17.,ls+3.))-.5)*.05,d1=abs(q.x-x1)*R.x/R.y,dans1=smoothstep(yb+.05,yb+.16,y)*smoothstep(y1,y1-.04,y);coeur+=.8*smoothstep(.0035,0.,d1)*dans1;halo+=.5*smoothstep(.045,0.,d1)*dans1;
float flash=vie*vie*.4*(.5+.5*f);col=col*(1.+flash)+vec3(.55,.65,1.)*flash*.3+(vec3(.9,.95,1.)*coeur*2.2+vec3(.45,.55,1.)*halo*.9)*scint;
gl_FragColor=vec4(mix(tx(q),col,min(1.,f*1.6)),1);}`,
  // C : cymatique — les figures de Chladni de la note dominante se dessinent en lignes d'or, l'eau vibre en anneaux
  cymatique: ENTETE + `void main(){vec2 q=px(v),c=(q-vec2(.5,.38))*vec2(R.x/R.y,1.);float r=length(c);
vec2 rip=c/max(r,.001)*sin(r*90.-t*8.)*.003*(b+k+hc)*(.4+.6*f);vec3 col=tx(q+rip*step(.27,1.-q.y)*0.+rip);
vec2 z=c*3.1415*1.6;float ch=cos(n1*z.x)*cos(n2*z.y)-cos(n2*z.x)*cos(n1*z.y);float ligne=smoothstep(.1+.08*m+.14*te,0.,abs(ch))*smoothstep(.95,.2,r);vec3 lc=mix(vec3(1.,.82,.36),arc(hu),.45);
col=mix(col,col*.72,(.25*m+.15*hc)*f);col+=lc*ligne*(.3+.5*k+1.1*hc)*(.4+.6*f);gl_FragColor=vec4(mix(tx(q),col,min(1.,f*1.6)),1);}`,
};
export function shader() {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const gl = c.getContext('webgl', { premultipliedAlpha: false }); if (!gl) return null; const P = {};
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
  const prog = nom => { if (P[nom]) return P[nom]; const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS[nom])); gl.linkProgram(pr); return P[nom] = pr; };
  return { c, passe(src, nom, u) { const pr = prog(nom); gl.useProgram(pr); const lp = gl.getAttribLocation(pr, 'p'); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    const U = { t: 0, b: 0, m: 0, a: 0, k: 0, n1: 3, n2: 5, f: 1, hu: 0, hc: 0, te: 0, sd: 0, lx: .5, la: 9, ls: 0, ...u }; for (const k of ['t', 'b', 'm', 'a', 'k', 'n1', 'n2', 'f', 'hu', 'hc', 'te', 'sd', 'lx', 'la', 'ls']) gl.uniform1f(gl.getUniformLocation(pr, k), U[k]); gl.uniform2f(gl.getUniformLocation(pr, 'R'), W, H);
    gl.viewport(0, 0, W, H); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return c; } };
}

// les effets, indépendants des ambiances : chacun sa touche, trois forces
// (l'ordre est celui de l'enchaînement : les éclairs d'abord, que le prisme diffracte ; la rémanence en dernier, qui garde la trace de tout)
export const EFFETS = [{ nom: 'eclairs', titre: 'Éclairs', long: 'Éclairs de Zeus', touche: 5 }, { nom: 'prisme', titre: 'Prisme', long: 'Éclats de prisme', touche: 7 }, { nom: 'acide', titre: 'Acide', long: 'Fonte acide', touche: 8 }, { nom: 'cymatique', titre: 'Cymatique', long: 'Cymatique', touche: 9 }, { nom: 'remanence', titre: 'Rémanence', long: 'Rémanence', touche: 6, plan: true }];
// ---------- l'ambiance prête à jouer ----------
export const AMBIANCES = { fete: { genre: 'pop', nom: 'Pop', titre: 'Panthéon en fête', effet: 'prisme', effetNom: 'Éclats de prisme' }, enfers: { genre: 'tech', nom: 'Techno, drum and bass', titre: 'Les Enfers', effet: 'acide', effetNom: 'Fonte acide' }, nuit: { genre: 'hiphop', nom: 'Rap, hip-hop, pop française', titre: 'Nuit étoilée', effet: 'cymatique', effetNom: 'Cymatique' } };
// chaque chiffre de 2027, peint une fois en or biseauté, pour l'animer ensuite tout seul
function chiffres(M) { return '2027'.split('').map(ch => { const c = document.createElement('canvas'); c.width = 64; c.height = 76; const g = c.getContext('2d'); annee1(g, ch, M); return c; }); }
function annee1(g, ch, M) { const taille = 52; g.font = `${taille}px "${D.theme.polices.titre.nom}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(30, 36);
  if (M.braise) { g.shadowColor = '#ff6a1a'; g.shadowBlur = 14; } g.fillStyle = 'rgba(30,18,6,.55)'; g.fillText(ch, 4, 5); g.shadowBlur = 0;
  g.fillStyle = '#5c3a08'; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2]]) g.fillText(ch, a, b); g.fillStyle = '#fff3b8'; g.fillText(ch, -1.5, -1.5); g.fillStyle = '#8a5a10'; g.fillText(ch, 1.5, 1.5);
  const gr = g.createLinearGradient(0, -taille / 2, 0, taille / 2); (M.or || ['#fff1a0', '#f4c73a', '#d99a18', '#b87610', '#f0c040']).forEach((k, i, l) => gr.addColorStop(i / (l.length - 1), k)); g.fillStyle = gr; g.fillText(ch, 0, 0); }
export async function prepare(k) { await document.fonts.load(`52px "${D.theme.polices.titre.nom}"`); const M = MODES[k], e = ecran(M, true);
  const S = { k, M, fond: e.c, sol: parvis(M), ch: chiffres(M), braises: Array.from({ length: 140 }, (_, i) => ({ x: hash(i, 1, 77) * W, y: 40 + hash(i, 2, 77) * 300, v: .5 + hash(i, 4, 77), s: i, c: hash(i, 3, 77) < .5 ? '#ffb23a' : '#ff6a1a' })), confettis: [] };
  // le liquide : sa teinte et ses éclats, calculés une fois ; seul le reflet bouge
  const n = W * (H - WL); S.liq = new Float32Array(n * 4); for (let y = WL; y < H; y++) for (let x = 0; x < W; x++) { const i = ((y - WL) * W + x) * 4, kk = (y - WL) / (H - WL);
    if (M.lave) { const f = fbm(x / 30 + y / 60, y / 8, 101), v = fbm(x / 9, y / 3, 103), c = ton(rampe(M.lave), cl(f * 1.4 - .25 + (v > .7 ? .4 : 0)), x, y); S.liq.set([c[0], c[1], c[2], .78], i); }
    else { const sp = fbm(x / 3, y * 1.6, 107) > .8 ? 1 : 0, ri = (y & 1) && fbm(x / 14, y / 2, 109) > .68 ? 1 : 0; S.liq.set([.28 + kk * .3, sp, ri, 0], i); } }
  S.sinx = Float32Array.from({ length: W }, (_, x) => Math.sin(x * .03) * 2); return S; }
const ACTIONS = ['attaque', 'esquive'];
// une image : u = { t, dt, b, m, a, k (frappe), phase (dans le temps), temps (compteur de temps), n1, n2 } ; sc = { duo: [p, p], dj: p | null }
export function image(S, gFin, u, sc) { const M = S.M, X = u.sec || SEC0, buf = S.buf ||= Object.assign(document.createElement('canvas'), { width: W, height: H }), g = buf.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(S.fond, 0, 0, W, HAUTEUR);
  // les lumières du temple (chenillard des colonnes, faisceaux, aurore, halo du refrain) passent derrière le DJ et son autel
  lumieres(g, S.k, u, S); ciel(S, g, u, X);
  if (u.barre) barreSon(g, u.barre);
  if (X.refrain > .05) { const q = g.createRadialGradient(320, 112, 10, 320, 112, 130); q.addColorStop(0, `rgba(255,220,120,${.45 * X.refrain * (.6 + .4 * u.k)})`); q.addColorStop(1, 'rgba(255,200,80,0)'); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(320 - 130, 112 - 130, 260, 260); g.globalCompositeOperation = 'source-over'; }
  if (sc.dj) dj(g, M, sc.dj, u, S, sc.djNom);
  // l'humeur de la musique teinte le décor, très doucement : chaud et doré quand elle est joyeuse, bleu froid quand elle est sombre ; une musique calme baisse un peu la lumière
  { const hu = u.humeur; if (hu) { const vv = hu.valence * (1 - (u.noir || 0)); if (Math.abs(vv) > .05) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = vv > 0 ? `rgba(255,190,90,${(.22 * vv).toFixed(3)})` : `rgba(60,90,210,${(-.3 * vv).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    if (hu.arousal < .35) { g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(0,0,10,${((.35 - hu.arousal) * .45).toFixed(3)})`; g.fillRect(0, 0, W, H); } g.globalCompositeOperation = 'source-over'; } }
  // 2027 : le premier 2 saute sur les basses, le 0 s'écrase sur la frappe, le second 2 penche avec les médiums, le 7 grandit avec les aigus
  // le fondu au noir (u.noir) calme tout doucement : les chiffres et la caméra perdent leur mouvement à mesure que le noir monte
  const t = u.t || 0, v = 1 - (u.noir || 0), A = [{ dy: v * (-8 * u.b + Math.sin(t * 1.3) * 1.5) }, { sx: 1 + v * .14 * u.k, sy: 1 - v * .12 * u.k, dy: v * (3 * u.k + Math.sin(t * 1.1 + 1) * 1.5) }, { rot: v * .1 * Math.sin(u.phase * Math.PI * 2) * (.3 + u.m), dy: v * Math.sin(t * 1.5 + 2) * 1.5 }, { sx: 1 + v * .14 * u.a, sy: 1 + v * .14 * u.a, dy: v * (-4 * u.a + Math.sin(t * .9 + 3) * 1.5) }];
  const annee = h => S.ch.forEach((c, i) => { const d = A[i]; h.save(); h.translate(320 + (i - 1.5) * 52 * .74, 112 + (d.dy || 0)); h.rotate(d.rot || 0); h.scale(d.sx || 1, d.sy || 1); h.drawImage(c, -30, -36); h.restore(); }); annee(g);
  // le liquide reflète tout ce qui est au-dessus, et ondule plus fort sur les basses
  const src = g.getImageData(0, 159, W, WL - 159).data, out = g.createImageData(W, H - WL), O = out.data, ph = (M.phase || 0) + t * 1.6, amp = 1 + 2.5 * u.b, lav = !!M.lave, eau = M.eau || [0, 0, 0], dl = Math.floor(t * 6) % 128;
  for (let y = WL; y < H; y++) { const dy = y - WL, kk = dy / (H - WL), sy = cl(WL - 1 - Math.round(dy * 1.05), 159, WL - 1) - 159; for (let x = 0; x < W; x++) { const o = Math.round(Math.sin(y * .55 + ph + S.sinx[x]) * (1 + kk * 4) * amp), sx = cl(x + o, 0, W - 1), j = (sy * W + sx) * 4, q = (dy * W + x) * 4; let r = src[j], v = src[j + 1], b = src[j + 2];
    if (lav) { const qi = (dy * W + ((x + dl) % W)) * 4, L = S.liq, a = L[qi + 3]; r += (L[qi] - r) * a; v += (L[qi + 1] - v) * a; b += (L[qi + 2] - b) * a; }
    else { const L = S.liq, a = L[q]; r += (eau[0] - r) * a; v += (eau[1] - v) * a; b += (eau[2] - b) * a; if (L[q + 1] && r + v + b > 420) { r += (255 - r) * .7; v += (255 - v) * .7; b += (255 - b) * .7; } if (L[q + 2]) { r += (255 - r) * .12; v += (255 - v) * .12; b += (255 - b) * .12; } }
    O[q] = r; O[q + 1] = v; O[q + 2] = b; O[q + 3] = 255; } }
  g.putImageData(out, 0, WL);
  // le parvis, les combattants qui frappent et esquivent en rythme, leur ombre et leur reflet
  // le drop : de grands ronds partent du parvis sur tout le liquide
  const q = S.tmp ||= Object.assign(document.createElement('canvas'), { width: W, height: H }), h = q.getContext('2d'); h.imageSmoothingEnabled = false; h.clearRect(0, 0, W, H); const SC = sc.scene || SCENE_PLEINE; if (u.dt) avance(SC, u, S); if (X.dropNeuf && u.dt) SC.ondes.push({ t: 0, f: 1.6, choc: 1 }, { t: -.18, f: 1.2, choc: 1 }, { t: -.4, f: .8, choc: 1 }); ondesParvis(g, S, SC, u); emerge(h, S, SC, u);
  const ap = SC.a; if (ap > .01) { h.globalAlpha = ap; h.fillStyle = 'rgba(8,10,24,.38)'; for (const x of [254, 388]) { h.beginPath(); h.ellipse(x - M.L[0] * 10, 302 + SC.s, 24, 5, 0, 0, 7); h.fill(); } h.globalAlpha = 1; }
  const tour = (u.temps || 0) % 2, lourd = X.refrain > .5, filtre = { enfers: FB, nuit: FN }[S.k];
  // ils dansent sur le temps : chacun change de pas toutes les huit mesures (dandinement, saut sur place, toprock, vague) ; sans musique, ils attendent
  const vit = (u.phase ?? .99) < .98, bp = ((u.temps || 0) % 2) + Math.min(1, u.phase || 0), PAS = ['dandine', 'bond', 'toprock', 'vague'];
  if (ap > .01) sc.duo.forEach((p, i) => { if (!p) return; const P = planche(p), x0 = i ? 388 : 254, y0 = (i ? 302 : 300) + SC.s; let nom = 'repos', f = Math.floor(t * (P.repos.fps || 6)) % P.repos.images.length, dx = 0, dy = 0, sens = i ? -1 : 1;
    if (vit && SC.niveau >= 3) { nom = lourd && i === tour ? 'bond' : PAS[(Math.floor((u.temps || 0) / 16) + i * 2) % 4]; const a = P[nom], ph = u.phase || 0;
      if (nom === 'bond') { f = Math.min(3, Math.floor(ph * 4)); dy = -Math.round(16 * Math.sin(Math.min(1, ph / .8) * Math.PI)); }
      else { f = Math.floor(bp / 2 * a.images.length) % a.images.length; if (nom === 'dandine') dx = Math.round(4 * Math.sin(bp * Math.PI)); if (nom === 'toprock') { dx = Math.round(7 * Math.sin(bp * Math.PI)); if ((u.temps || 0) % 8 >= 6) sens = -sens; } if (nom === 'vague') dy = (bp % 1) < .3 ? 2 : 0; } }
    h.globalAlpha = ap; perso(h, p, x0 + dx * (i ? -1 : 1), y0 + dy, 1.35, nom, sens, f, filtre); h.globalAlpha = 1; if (ap < .99) materialise(h, x0, y0, ap, t, i); });
  const bas = 300 + 28 + 16; for (let y = bas; y < H; y++) { const d = y - bas, o = Math.sin(y * .6 + ph) * (1 + d / 12) * amp; g.globalAlpha = M.lave ? .18 : .42 * (1 - d / 80); g.drawImage(q, 0, bas - d * 1.6 - 1, W, 1, o, y, W, 1); } g.globalAlpha = 1;
  if (S.onde != null) tremble(g, S.onde);
  g.drawImage(q, 0, 0);
  devant(S, g, u, X);
  if (S.onde != null) choc(g, S, u);
  // la caméra : dérive lente entre les plans, petit coup de zoom sur la grosse caisse au refrain, secousse au drop ; la montée resserre et refroidit l'image
  const z = 1.03 + v * (.012 * Math.sin(t * .23) + X.montee * .05 + X.refrain * .02 * u.k + X.drop * .04), sx = v * (Math.random() - .5) * 10 * X.drop, sy = v * (Math.random() - .5) * 8 * X.drop, dx = v * Math.sin(t * .17) * 8 * (1 - X.refrain * .5);
  gFin.save(); gFin.imageSmoothingEnabled = false; gFin.fillStyle = '#000'; gFin.fillRect(0, 0, W, H); gFin.translate(W / 2 + dx + sx, H / 2 + sy); gFin.scale(z, z); gFin.drawImage(buf, -W / 2, -H / 2); gFin.restore();
  if (X.montee > .02) { gFin.fillStyle = `rgba(16,24,60,${.28 * X.montee})`; gFin.fillRect(0, 0, W, H); }
  if (X.flash > .01) { gFin.fillStyle = `rgba(255,248,225,${.65 * X.flash})`; gFin.fillRect(0, 0, W, H); }
  // le noir monte sur tout, sauf le 2027 : le même, à la même place, avec la même caméra
  if (u.noir > 0) { gFin.fillStyle = `rgba(0,0,0,${u.noir})`; gFin.fillRect(0, 0, W, H); gFin.save(); gFin.imageSmoothingEnabled = false; gFin.translate(W / 2 + dx + sx, H / 2 + sy); gFin.scale(z, z); gFin.translate(-W / 2, -H / 2); annee(gFin); gFin.restore(); }
}
const SEC0 = { refrain: 0, montee: 0, drop: 0, flash: 0 };
// ---------- le spectacle des refrains, un par ambiance ----------
// particules partagées : feux d'artifice, gerbes de lave, poussière d'or, éclats du drop
const part = (S, o) => { (S.parts ||= []).push({ vie: 1, g: 0, t: 2, ...o }); if (S.parts.length > 900) S.parts.splice(0, S.parts.length - 900); };
function ciel(S, g, u, X) { const t = u.t || 0, R = X.refrain, col = { fete: [255, 226, 150], enfers: [255, 120, 40], nuit: [170, 200, 255] }[S.k];
  // l'aurore de la nuit, les faisceaux qui jaillissent du temple, le chenillard des colonnes
  if (S.k === 'nuit' && R > .02) { g.globalCompositeOperation = 'screen'; for (let x = 0; x < W; x += 2) { const y0 = 40 + Math.sin(x * .012 + t * .4) * 18 + Math.sin(x * .031 - t * .7) * 8, h = 50 + 25 * Math.sin(x * .02 + t); const q = g.createLinearGradient(0, y0, 0, y0 + h); q.addColorStop(0, 'rgba(120,80,220,0)'); q.addColorStop(.5, `rgba(80,230,170,${.55 * R * (.6 + .4 * u.m)})`); q.addColorStop(1, 'rgba(60,120,255,0)'); g.fillStyle = q; g.fillRect(x, y0, 2, h); } g.globalCompositeOperation = 'source-over'; }
  if (R > .05) { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + Math.sin(t * .8 + i * 1.3) * 1.1, l = 460, w = .045 + .03 * u.k; g.fillStyle = `rgba(${col},${.3 * R * (.55 + .45 * u.k)})`; g.beginPath(); g.moveTo(320, 60); g.lineTo(320 + Math.cos(a - w) * l, 60 + Math.sin(a - w) * l); g.lineTo(320 + Math.cos(a + w) * l, 60 + Math.sin(a + w) * l); g.fill(); g.fillStyle = `rgba(255,255,255,${.18 * R * u.k})`; g.beginPath(); g.moveTo(320, 60); g.lineTo(320 + Math.cos(a - w / 4) * l, 60 + Math.sin(a - w / 4) * l); g.lineTo(320 + Math.cos(a + w / 4) * l, 60 + Math.sin(a + w / 4) * l); g.fill(); } g.restore();
    const ci = ((u.temps || 0) % 6 + 6) % 6, xs = [-138, -83, -28, 28, 83, 138], ph = 1 - Math.min(1, (u.phase || 0) * 1.6); g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const a = (i === ci ? .85 * ph + .12 : .08) * R; g.fillStyle = `rgba(${col},${a})`; g.fillRect(320 + xs[i] - 13, 128, 26, 116); } g.restore(); }
  // les événements du ciel, sur les temps du refrain
  if (u.nouveau && R > .4) { if (S.k === 'fete') { const x = 80 + Math.random() * 480, y = 30 + Math.random() * 90, c = ['#ffd65a', '#ff6a8a', '#7fd4ff', '#ffffff', '#a8ff6a'][Math.random() * 5 | 0]; for (let i = 0; i < 80; i++) { const a = i / 80 * 6.283, v = 1.6 + Math.random() * 1.4; part(S, { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .025, c: i % 4 ? c : '#ffffff', t: i % 3 ? 2 : 3, ciel: 1, vie: 1.4 }); } }
    if (S.k === 'nuit' && Math.random() < .6) { const x = 100 + Math.random() * 500, y = 10 + Math.random() * 60; part(S, { x, y, vx: -5 - Math.random() * 3, vy: 2 + Math.random(), c: '#ffffff', t: 2, filante: 1, ciel: 1, vie: .9 }); }
    if (S.k === 'enfers' && (u.temps || 0) % 4 === 0) S.eclair = { x: 60 + Math.random() * 520, vie: 1, graine: Math.random() * 1e4 }; }
  if (S.eclair) { const e = S.eclair; e.vie -= (u.dt || .016) * 5; if (e.vie <= 0) S.eclair = null; else { g.strokeStyle = `rgba(230,210,255,${e.vie})`; g.lineWidth = 2; g.beginPath(); let x = e.x, y = 0; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (hash(k, e.graine | 0, 3) - .5) * 30; y += 14; g.lineTo(Math.round(x), y); } g.stroke(); g.fillStyle = `rgba(200,160,255,${.12 * e.vie})`; g.fillRect(0, 0, W, 160); } }
  dessineParts(S, g, u, 1);
}
function devant(S, g, u, X) { const R = X.refrain;
  // gerbes de lave aux Enfers, poussière d'or qui monte pendant la montée, éclats du drop
  if (S.k === 'enfers' && R > .3 && u.nouveau) for (const x of [70 + Math.random() * 120, 450 + Math.random() * 120]) for (let i = 0; i < 26; i++) part(S, { x, y: 300 + Math.random() * 20, vx: (Math.random() - .5) * 1.2, vy: -3 - Math.random() * 3 * (.5 + u.b), g: .09, c: ['#fff0a0', '#ffb23a', '#f0651a'][i % 3], t: 3, vie: 1.4 });
  if (X.montee > .1 && Math.random() < X.montee * .8) part(S, { x: Math.random() * W, y: 360, vx: 0, vy: -.6 - Math.random() * 1.2 * X.montee, c: S.k === 'enfers' ? '#ffb23a' : S.k === 'nuit' ? '#cfe0ff' : '#ffe9a0', t: 2, vie: 2.5 });
  if (X.dropNeuf) { for (let i = 0; i < 160; i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * 5; part(S, { x: 320, y: 300, vx: Math.cos(a) * v * 1.6, vy: Math.sin(a) * v * .6 - 1.5, g: .06, c: ['#ffffff', '#ffd65a', '#f0bf45'][i % 3], t: 2 + (i % 3 === 0), vie: 1.3 }); } S.onde = 0; gerbeChoc(S); }
  if (S.onde !== undefined && S.onde !== null) { S.onde += (u.dt || .016) / .9; if (S.onde > 1) S.onde = null; }
  dessineParts(S, g, u, 0);
}
function dessineParts(S, g, u, ciel) { const dt = Math.min(.05, u.dt || .016) * 60; for (const p of S.parts || []) { if (!!p.ciel !== !!ciel) continue; p.vx *= .985; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vie -= .016 * dt * (p.filante ? 1.4 : 1); if (p.vie <= 0) continue; g.globalAlpha = Math.min(1, p.vie * 1.5); g.fillStyle = p.c; if (p.filante) { g.fillRect(Math.round(p.x), Math.round(p.y), 3, 1); g.globalAlpha *= .5; g.fillRect(Math.round(p.x + 3), Math.round(p.y - 1), 14, 1); } else g.fillRect(Math.round(p.x), Math.round(p.y), p.t, p.t); } g.globalAlpha = 1; if (S.parts) S.parts = S.parts.filter(p => p.vie > 0); }
// au temps fort, les confettis du Panthéon
export function frappe(S) { if (S.k !== 'fete') return; const C = ['#ffd65a', '#ffffff', '#f0bf45', '#e2452f', '#4d97e2']; for (let i = 0; i < 24; i++) S.confettis.push({ x: Math.random() * W, y: -10 - Math.random() * 60, v: 1 + Math.random() * 1.5, s: Math.random() * 6, c: C[i % 5], vie: 1 }); }

// ---------- la scène des platines : le parvis émerge du liquide, puis les danseurs apparaissent, puis ils dansent ----------
// niveau 0 : rien ; 1 : le parvis ; 2 : les danseurs, immobiles ; 3 : ils dansent. Flèche du haut : un niveau de plus ; flèche du bas : un de moins.
export const SCENE_PLEINE = { niveau: 3, e: 1, v: 0, s: 0, a: 1, mouille: 0, ondes: [], perce: true };
export const nouvelleScene = () => ({ niveau: 0, e: 0, v: 0, s: 90, a: 0, mouille: 0, ondes: [], perce: false });
const PROF = 90; // de combien de pixels le parvis plonge sous la surface quand il est caché
// la flottaison : un ressort amorti (la poussée d'Archimède ramène vers l'équilibre, l'eau freine) ; le parvis dépasse un peu puis se pose
function avance(SC, u, S) {
  const dt = Math.min(.05, u.dt), cible = SC.niveau >= 1 ? 1 : 0, k = cible ? 14 : 9, c = cible ? 5.2 : 6;
  SC.v += (k * (cible - SC.e) - c * SC.v) * dt; SC.e += SC.v * dt; if (!cible && SC.e < -.02) { SC.e = -.02; SC.v = 0; }
  SC.s = Math.round((1 - SC.e) * PROF);
  // le dessus perce la surface : l'eau qui le couvrait ruisselle, une gerbe part du pourtour, des ondes s'en vont ; même chose à l'envers quand il replonge
  const dehors = SC.s < 40; if (dehors !== SC.perce) { SC.perce = dehors; SC.mouille = 1; SC.ondes.push({ t: 0, f: Math.min(1.4, .5 + Math.abs(SC.v) * .9) }); gerbeParvis(S, Math.abs(SC.v), dehors); }
  if (Math.abs(SC.v) > .25 && SC.s < 60 && Math.random() < dt * 6) SC.ondes.push({ t: 0, f: .35 }); // le roulis de la flottaison fait encore quelques ronds
  SC.mouille = Math.max(0, SC.mouille - dt / 3.2);
  for (const o of SC.ondes) o.t += dt; SC.ondes = SC.ondes.filter(o => o.t < 2.6);
  SC.a += ((SC.niveau >= 2 && SC.e > .9 ? 1 : 0) - SC.a) * Math.min(1, dt / .45); if (SC.a < .005) SC.a = 0;
}
// le parvis, décalé vers le bas ; ce qui passe sous la ligne d'eau (fixe, au pied du flanc) est vu à travers le liquide : teinté, ondulant, de plus en plus pâle
function emerge(h, S, SC, u) {
  if (SC.e >= .999 && SC.mouille <= 0 && SC.s === 0) { h.drawImage(S.sol, 0, 0); return; }
  if (SC.s >= PROF) return;
  const B = S.solB ||= (() => { const d = S.sol.getContext('2d').getImageData(0, 0, W, H).data, b = new Int16Array(W).fill(-1), top = new Int16Array(W).fill(-1); for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (d[(y * W + x) * 4 + 3] > 200) { if (top[x] < 0) top[x] = y; b[x] = y; } return { d, b, top }; })();
  const s = SC.s, eau = S.M.lave ? [255, 120, 40] : S.M.eau, t = u.t || 0, x0 = 110, x1 = 532, y0 = 262, img = h.getImageData(x0, y0, x1 - x0, H - y0), O = img.data, w = x1 - x0;
  for (let y = y0; y < H; y++) for (let x = x0; x < x1; x++) {
    const ys = y - s; if (ys < 0) continue; const j = (ys * W + x) * 4; if (B.d[j + 3] < 128) continue; const bas = B.b[x]; let r = B.d[j], v = B.d[j + 1], b = B.d[j + 2], a = 255;
    if (y > bas + 1) { // sous l'eau : vu à travers le liquide
      const p = (y - bas) / 34; if (p > 1) continue; const xo = Math.round(Math.sin(y * .7 + t * 3) * 1.5), jj = (ys * W + Math.max(0, Math.min(W - 1, x + xo))) * 4; r = B.d[jj]; v = B.d[jj + 1]; b = B.d[jj + 2];
      const m = .55 + p * .4; r += (eau[0] - r) * m; v += (eau[1] - v) * m; b += (eau[2] - b) * m; a = 255 * (1 - p) * .8;
    } else if (SC.mouille > 0 && y < bas - 1) { // mouillé : la pierre fonce, l'eau brille en filets qui coulent vers les bords
      const m = SC.mouille, k = 1 - .32 * m; r *= k; v *= k; b *= k * 1.04;
      const dx = (x - 320) / 182, rad = Math.hypot(dx, (ys - 300) / 28); if (((x * 13 + ys * 7) % 23 === 0) || hash(x, Math.floor(ys - t * 22 * (1 + rad)), 5) > 1 - .06 * m) { r += (255 - r) * .55 * m; v += (255 - v) * .55 * m; b += (255 - b) * .6 * m; }
    }
    const o = ((y - y0) * w + x - x0) * 4; O[o] = r; O[o + 1] = v; O[o + 2] = b; O[o + 3] = Math.max(O[o + 3], a);
  }
  h.putImageData(img, x0, y0);
  // l'eau qui retombe du bord en filets, plus fins et plus rares à mesure que le dessus s'égoutte
  if (SC.mouille > .02 && s < 40) for (let x = x0; x < x1; x++) { const tp = B.top[x], bas = B.b[x]; if (tp < 0 || hash(x, 3, 9) > .22 * SC.mouille + .04) continue; const ya = Math.max(tp + s, 0), yb = bas + 2; const fl = (t * 60 + hash(x, 4, 9) * 40) % 8; h.fillStyle = `rgba(${eau.map(c => Math.round(c + (255 - c) * .6)).join(',')},${.55 * SC.mouille})`; h.fillRect(x, Math.round(ya + (bas - ya) * .55), 1, Math.max(1, Math.round(yb - (ya + (bas - ya) * .55)))); if (fl < 2) h.fillRect(x, yb, 1, 1); }
}
// les ronds dans l'eau autour du parvis : des anneaux à plat sur la surface, qui s'élargissent en ralentissant et s'effacent
function ondesParvis(g, S, SC, u) {
  if (!SC.ondes.length) return; const eau = S.M.lave ? [255, 200, 120] : [235, 245, 255];
  for (const o of SC.ondes) { if (o.t < 0) continue; const r = 1 + Math.sqrt(o.t) * (o.choc ? 1.5 : .55), al = o.f * .45 * (1 - o.t / 2.6) ** 1.5; if (al < .02) continue; for (let k = 0; k < (o.choc ? 3 : 2); k++) { const rr = r + k * .06; g.strokeStyle = `rgba(${eau},${al * (k ? .5 : 1)})`; g.lineWidth = o.choc && !k ? 2 : 1; g.beginPath(); g.ellipse(320, 304 + 8, 186 * rr, 30 * rr * (1 + o.t * .15), 0, 0, 7); g.stroke(); } }
  // le dôme d'eau soulevé juste avant que le dessus perce
  if (SC.s > 40 && SC.s < PROF - 4 && SC.v > .1) { const al = Math.min(.22, SC.v * .12) * (1 - Math.abs(SC.s - 62) / 30); if (al > 0) { const q = g.createRadialGradient(320, 300, 10, 320, 300, 170); q.addColorStop(0, `rgba(${eau},${al})`); q.addColorStop(1, `rgba(${eau},0)`); g.save(); g.translate(320, 300); g.scale(1, .17); g.translate(-320, -300); g.fillStyle = q; g.fillRect(140, 130, 360, 340); g.restore(); } }
}
// la gerbe : des gouttes lancées du pourtour, en cloche, qui retombent dans le liquide
function gerbeParvis(S, v, monte) { const n = Math.round(70 + v * 60), col = S.M.lave ? ['#fff0a0', '#ffb23a', '#f0651a'] : ['#ffffff', '#dff2ff', '#a8d8ff'];
  for (let i = 0; i < n; i++) { const th = Math.random() * 6.283, x = 320 + Math.cos(th) * 184 * (.92 + Math.random() * .12), y = 300 + Math.sin(th) * 30 + 6, sp = (.6 + Math.random()) * (monte ? 1.6 : 1) * (.6 + v * .5); part(S, { x, y, vx: Math.cos(th) * sp * .9, vy: -sp * (1.4 + Math.random()), g: .11, c: col[i % 3], t: i % 4 ? 1 : 2, vie: 1 }); } }
// l'apparition d'un danseur : une colonne de lumière dorée qui se resserre sur lui, et des étincelles qui tombent
function materialise(h, x, y, a, t, i) { const k = Math.sin(a * Math.PI), w = 26 * (1 - a) + 6; if (k < .02) return; h.save(); h.globalCompositeOperation = 'screen'; const q = h.createLinearGradient(x - w, 0, x + w, 0); q.addColorStop(0, 'rgba(255,214,120,0)'); q.addColorStop(.5, `rgba(255,236,170,${.75 * k})`); q.addColorStop(1, 'rgba(255,214,120,0)'); h.fillStyle = q; h.fillRect(x - w, 0, w * 2, y + 2); const v = h.createLinearGradient(0, 0, 0, y); v.addColorStop(0, `rgba(255,250,225,${.35 * k})`); v.addColorStop(1, 'rgba(255,250,225,0)'); h.fillStyle = v; h.fillRect(x - w * .35, 0, w * .7, y); // la colonne de lumière descend du haut de l'écran jusqu'au danseur
  for (let n = 0; n < 26; n++) { const u = (t * .9 + n / 26 + i * .37) % 1, xx = x + (hash(n, i, 21) - .5) * 30, yy = u * y; h.fillStyle = `rgba(255,246,210,${k * (1 - u)})`; h.fillRect(Math.round(xx), Math.round(yy), 1 + (n % 3 === 0), 1 + (n % 3 === 0)); } h.restore(); }
// ---------- l'onde de choc du drop ----------
// elle part du pourtour de l'îlot et court sur le liquide : un anneau à plat sur la surface (vu en perspective, très écrasé),
// rapide puis ralenti ; on la voit à ce qu'elle tord (le reflet est poussé vers l'extérieur devant la crête, tiré derrière) et à sa crête claire.
// La façade du temple ne la reçoit pas : elle tremble seulement un peu, quelques pixels, le temps que le choc passe.
function choc(g, S, u) {
  const p = S.onde, cx = 320, cy = 306, E = 186 / 30, R = 190 + 560 * (1 - (1 - p) ** 2.2), L = 22 + 34 * p, A = 7 * (1 - p) ** 1.3; if (A < .3) return;
  const src = g.getImageData(0, 0, W, H), d = src.data, out = g.createImageData(W, H), o = out.data; o.set(d);
  for (let y = WL; y < H; y++) { const dy = (y - cy) * E; for (let x = 0; x < W; x++) {
    const dx = x - cx, r = Math.hypot(dx, dy), q = (r - R) / L; if (q < -1 || q > 1) continue;
    const prof = Math.sin(q * Math.PI) * (1 - q * q), off = A * prof, ux = dx / (r || 1), uy = dy / (r || 1) / E, sx = Math.round(x - ux * off), sy = Math.round(y - uy * off);
    if (sx < 0 || sy < WL || sx >= W || sy >= H) continue; const j = (sy * W + sx) * 4, i = (y * W + x) * 4, li = (Math.abs(q + .15) < .12 ? .22 : Math.max(0, -prof) * .08) * (1 - p);
    o[i] = d[j] + (255 - d[j]) * li; o[i + 1] = d[j + 1] + (255 - d[j + 1]) * li; o[i + 2] = d[j + 2] + (255 - d[j + 2]) * li;
  } }
  g.putImageData(out, 0, 0);
}
// au ras du liquide, le souffle soulève un anneau de poussière d'eau qui file vers l'extérieur
function gerbeChoc(S) { const col = S.M.lave ? ['#ffd080', '#ff9a3a'] : ['#ffffff', '#cfeaff']; for (let i = 0; i < 120; i++) { const th = Math.random() * 6.283, sp = 3 + Math.random() * 3; part(S, { x: 320 + Math.cos(th) * 190, y: 306 + Math.sin(th) * 32, vx: Math.cos(th) * sp, vy: Math.sin(th) * sp * .16 - .6 - Math.random() * .8, g: .03, c: col[i % 2], t: 1, vie: .8 }); } }
// le tremblement de la façade, avant que l'îlot et les danseurs soient posés par-dessus : le décor au-dessus de l'eau se décale d'un ou deux pixels, au hasard, de moins en moins
function tremble(g, p) { const tr = (1 - p) ** 2 * 2.2, tx = Math.round((Math.random() * 2 - 1) * tr), ty = Math.round((Math.random() * 2 - 1) * tr * .5); if (!tx && !ty) return; const im = g.getImageData(0, 0, W, WL); g.putImageData(im, tx, ty, Math.max(0, -tx), Math.max(0, -ty), W - Math.abs(tx), WL - Math.abs(ty)); }
