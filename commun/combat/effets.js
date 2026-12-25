import { lueur } from './matiere.js?v=390';
// Effets de mise en scène : arcs de frappe, impacts, éclairs, lignes de vitesse, bandeau de coup spécial.
const al = (a, b) => a + Math.random() * (b - a), ENCRE = '#0b1024';
const graine = n => { let s = (n * 7919 + 13) % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; };

// silhouettes teintées, gardées en mémoire (rémanences, flash blanc, pierre)
const teintes = new WeakMap();
const ORS = ['#5c2a06', '#8a420a', '#b86512', '#dc8a1c', '#f0a82a', '#f9c64a', '#ffe07e', '#fff2c4'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), dores = new WeakMap();
export function dore(img) { // une statue d'or : la lumière de chaque pixel devient de l'or, le contour aussi (en or sombre)
  let t = dores.get(img); if (t) return t; t = document.createElement('canvas'); t.width = img.width; t.height = img.height; const g = t.getContext('2d'); g.drawImage(img, 0, 0); const I = g.getImageData(0, 0, t.width, t.height), d = I.data;
  for (let n = 0; n < d.length; n += 4) { if (!d[n + 3]) continue; const l = (d[n] * .3 + d[n + 1] * .55 + d[n + 2] * .15) / 255; const c = ORS[Math.min(7, Math.round(l * 7.4))]; d[n] = c[0]; d[n + 1] = c[1]; d[n + 2] = c[2]; }
  g.putImageData(I, 0, 0); dores.set(img, t); return t;
}
export function reflets(g, x, y, h, T, k = 1) { for (let i = 0; i < 4; i++) { const u = (T * .9 + i * .27) % 1; if (u > .35) continue; const a = Math.sin(u / .35 * 3.14) * k, X = x + Math.sin(i * 2.4) * 9, Y = y - h * (.2 + i * .19); g.globalAlpha = a; g.fillStyle = '#fffbe8'; g.fillRect(X - 3 | 0, Y | 0, 7, 1); g.fillRect(X | 0, Y - 3 | 0, 1, 7); g.fillRect(X - 1 | 0, Y - 1 | 0, 3, 3); } g.globalAlpha = 1; }
export function teinte(img, c, f = 1) {
  let m = teintes.get(img); if (!m) teintes.set(img, m = {}); const k = c + f; if (m[k]) return m[k];
  const t = document.createElement('canvas'); t.width = img.width; t.height = img.height; const g = t.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = f; g.fillStyle = c; g.fillRect(0, 0, t.width, t.height); return m[k] = t;
}
// croissant de lame : cœur blanc, aura, bord sombre. u = avancée 0..1
export function taillade(g, x, y, dir, e, u) {
  const { r, a0, a1, c } = e, tete = Math.min(1, u * 2.2), queue = Math.max(0, u * 1.9 - .9), n = Math.ceil(r * 3.2);
  for (let i = 0; i <= n; i++) {
    const t = i / n; if (t > tete || t < queue) continue; const a = (a0 + (a1 - a0) * t) * Math.PI / 180, f = Math.sin(Math.max(0, Math.min(1, (t - queue) / (tete - queue || 1))) * Math.PI * .82 + .12), w = r * .42 * f * (1 - u * .35);
    for (const [k, q] of [[1.12, ENCRE], [1, c[1]], [.72, c[0]], [.4, '#ffffff']]) for (let d = 0; d < w * k; d += 1) { const R = r - d + (k > 1 ? 1 : -(1 - k) * w * .25); g.fillStyle = q; g.fillRect(Math.round(x + dir * Math.sin(a) * R), Math.round(y + Math.cos(a) * R * .82), 2, 2); }
  }
}
// estoc : fuseau horizontal et traits de vitesse
export function estoc(g, x, y, dir, e, u) {
  const L = e.r * (1.1 + u * .5), q = Math.max(0, u * 1.6 - .6) * L; for (const [k, c] of [[1.25, ENCRE], [1, e.c[1]], [.65, e.c[0]], [.3, '#ffffff']]) { g.fillStyle = c; for (let i = q; i < L; i++) { const w = Math.sin((i - q) / (L - q) * Math.PI) ** .7 * e.r * .2 * k * (1 - u * .5); g.fillRect(Math.round(x + dir * i), Math.round(y - w), 1, Math.max(1, Math.round(w * 2))); } }
  g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const o = (i * 37 % 11 - 5) * 2.6; g.fillRect(Math.round(x + dir * (q + i * 6)) - (dir < 0 ? 16 : 0), Math.round(y + o), 16, 1); }
}
// étoile d'impact irrégulière, comme une case de manga
export function choc(g, x, y, e, u) {
  const R = graine(e.g), n = e.lourd ? 13 : 9, T = e.r * (u < .25 ? .6 + u * 1.8 : 1.05), v = 1 - Math.max(0, u - .35) * 1.5; if (v <= 0) return; const p = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * 6.283 + e.g, r = i % 2 ? T * .42 : T * (.75 + R() * .55); p.push([Math.cos(a) * r, Math.sin(a) * r * .85]); }
  for (const [k, c] of [[1.2, ENCRE], [1, e.c[1]], [.74, e.c[0]], [.45, '#ffffff']]) { g.fillStyle = c; plein(g, p.map(q => [x + q[0] * k * v, y + q[1] * k * v])); }
  g.fillStyle = '#ffffff'; for (let i = 0; i < (e.lourd ? 14 : 7); i++) { const a = R() * 6.283, r = T * (1 + u * 2.2 + R() * .4); for (let k = 0; k < 5 * (1 - u); k++) g.fillRect(x + Math.cos(a) * (r + k) | 0, y + Math.sin(a) * (r + k) * .85 | 0, 2, 2); }
}
export function plein(g, p) { const ys = p.map(q => q[1]), b = Math.max(...ys); for (let y = Math.ceil(Math.min(...ys)); y <= b; y++) { const xs = []; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y)) xs.push(p[i][0] + (y - p[i][1]) * (p[j][0] - p[i][0]) / (p[j][1] - p[i][1])); xs.sort((a, c) => a - c); for (let i = 0; i + 1 < xs.length; i += 2) g.fillRect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1] - xs[i])), 1); } }

// ---------- éclair ramifié ----------
function ligne(R, x0, y0, x1, y1, o) { let p = [[x0, y0], [x1, y1]]; while (o > 1.6) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i]; q.push([(a + c) / 2 + (R() - .5) * o * 2, (b + d) / 2 + (R() - .5) * o * .6], p[i]); } p = q; o *= .52; } return p; }
export function creeEclair(x, y, n) { const R = graine(n), t = ligne(R, x + (R() - .5) * 150, -6, x, y, 30), b = []; for (let i = 0; i < 7; i++) { const k = 2 + R() * (t.length * .8) | 0, [a, c] = t[k], s = R() < .5 ? -1 : 1, l = 24 + R() * 60; b.push([ligne(R, a, c, a + s * l, Math.min(y - 4, c + l * (.5 + R() * .7)), 12), 1]); } return { t, b }; }
const trace = (g, p, w, c) => { g.fillStyle = c; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [x, y] = p[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(x - a), Math.abs(y - b)))); for (let k = 0; k < n; k++) g.fillRect(Math.round(a + (x - a) * k / n - w / 2), Math.round(b + (y - b) * k / n - w / 2), w, w); } };
export function foudre(g, e, T) {
  const { x, y } = e, t = e.t; if (!e.ecl || (t * 24 | 0) !== e.pas) { e.pas = t * 24 | 0; e.ecl = creeEclair(x, y, (x * 13 + e.pas * 101) | 0); if (e.double === undefined) e.double = Math.random() < .6; }
  const vif = t < .09 || (t > .14 && t < .34) || (e.double && t > .42 && t < .5);
  if (vif) { // un arc fin et presque blanc ; la lumière vient du halo autour et du sol éclairé
    lueur(g, x, y, 150, 'rgb(166,184,228)', .6, .5); lueur(g, x, y - 4, 46, 'rgb(240,238,230)', .9, .6); const t0 = e.ecl.t; for (let i = 0; i < t0.length; i += 3) lueur(g, t0[i][0], t0[i][1], 34, 'rgb(130,152,212)', .3);
    const ga = g.globalAlpha; g.globalAlpha = ga * .4; trace(g, t0, 8, '#5f74a8'); g.globalAlpha = ga * .75; for (const [p] of e.ecl.b) trace(g, p, 2, '#7f92c0'); g.globalAlpha = ga; for (const [p] of e.ecl.b) trace(g, p, 1, '#dde2e8'); trace(g, t0, 4, '#a9bbe0'); trace(g, t0, 2, '#fbfaf4');
  }
  arcs(g, x, y, e.r * (.6 + t * 1.6), T, Math.max(0, 1 - t / e.fin), 9);
}
// petits arcs électriques qui courent sur le sol
export function arcs(g, x, y, r, T, v, n) { const R = graine((T * 18 | 0) + (x | 0)); for (let i = 0; i < n * v; i++) { const a = R() * 6.283, d = r * (.3 + R() * .4), b = a + R() - .5; trace(g, ligne(R, x + Math.cos(a) * d, y + Math.sin(a) * d * .5, x + Math.cos(b) * r, y + Math.sin(b) * r * .5, 7), 1, i % 2 ? '#f6f5ee' : '#9fb2da'); } }
// le même éclair en petit, pour les étincelles d'une tenue ; r(x, y, l, h, couleur) peint un rectangle
export function etincelle(r, n, x0, y0, x1, y1) { const p = ligne(graine(n), x0, y0, x1, y1, 5), g = { fillRect(x, y, w, h) { r(x, y, w, h, this.fillStyle); } }; trace(g, p, 3, '#a9bbe0'); trace(g, p, 1, '#fbfaf4'); }
// nuée noire qui se forme avant l'impact
export function nuee(g, x, u, T) { const n = 7; for (let i = 0; i < n; i++) { const r = (8 + i * 5 % 9) * Math.min(1, u * 1.8), X = x + (i - 3) * 11 * (2 - u), Y = 12 + i * 7 % 10; for (const [k, c] of [[0, '#1f232b'], [-3, '#3f454f']]) { g.fillStyle = c; for (let j = -r; j < r * .7; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)); g.fillRect(X - w + k * .4 | 0, Y + j + k | 0, w * 2 + k, 1); } } } if (u > .45 && Math.sin(T * 47) > .2) { const R = graine(T * 30 | 0); trace(g, ligne(R, x + (R() - .5) * 40, 22, x + (R() - .5) * 26, 40 + u * 60, 10), 1, '#dfe4ea'); } }

// fissures et brûlures qui restent au sol
export function marque(g, x, y, r, type) { const R = graine(x * 31 + y * 17 | 0); if (type === 'brule') { for (const [k, c] of [[1, 'rgba(30,24,30,.30)'], [.65, 'rgba(22,16,22,.42)']]) { g.fillStyle = c; for (let j = -r * .5 * k; j < r * .5 * k; j++) { const w = Math.sqrt(1 - (j / (r * .5 * k)) ** 2) * r * k * (.85 + R() * .3); g.fillRect(x - w | 0, y + j | 0, w * 2, 1); } } } else { g.fillStyle = 'rgba(40,30,26,.28)'; for (let j = -r * .22; j < r * .22; j++) { const w = Math.sqrt(1 - (j / (r * .22)) ** 2) * r * .5; g.fillRect(x - w | 0, y + j | 0, w * 2, 1); } }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + R() * .5, d = r * (.6 + R() * .6), p = ligne(R, x, y, x + Math.cos(a) * d, y + Math.sin(a) * d * .5, 6); trace(g, p, i % 3 ? 1 : 2, type === 'brule' ? '#2a1c22' : '#4d4234'); if (type !== 'brule') trace(g, p.map(q => [q[0] + 1, q[1] + 1]), 1, '#eadfca'); } }

// ---------- surimpression plein écran (canvas principal 1280 x 720) ----------
export function lignesVitesse(g, fx, fy, v, T, c = ENCRE) { const R = graine(T * 26 | 0), W = g.canvas.width, H = g.canvas.height; g.fillStyle = c; for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283 + R() * .09, r0 = H * (.42 + R() * .2 + (1 - v) * .5), w = .006 + R() * .017; g.beginPath(); g.moveTo(fx + Math.cos(a) * r0 * 1.35, fy + Math.sin(a) * r0); g.lineTo(fx + Math.cos(a - w) * W * 1.2, fy + Math.sin(a - w) * W * 1.2); g.lineTo(fx + Math.cos(a + w) * W * 1.2, fy + Math.sin(a + w) * W * 1.2); g.fill(); } }
// bandeau de coup spécial : le personnage surgit en gros plan
export function bandeau(g, b, img, pl, police) {
  const W = g.canvas.width, H = g.canvas.height, u = b.t / b.fin, ouv = Math.min(1, u * 7) * Math.min(1, (1 - u) * 7), d = b.j.i ? -1 : 1, pa = b.j.p.palette, h = (230 + 60 * (b.niv || 1)) * ouv, cy = H * .5;
  g.fillStyle = `rgba(8,10,30,${.62 * ouv})`; g.fillRect(0, 0, W, H); if (h < 4) return; g.save(); g.beginPath(); g.moveTo(0, cy - h / 2 + 46 * d); g.lineTo(W, cy - h / 2 - 46 * d); g.lineTo(W, cy + h / 2 - 46 * d); g.lineTo(0, cy + h / 2 + 46 * d); g.closePath(); g.save(); g.lineWidth = 22; g.strokeStyle = '#ffd24a'; g.stroke(); g.lineWidth = 10; g.strokeStyle = ENCRE; g.stroke(); g.restore(); g.clip();
  g.fillStyle = pa.fond; g.fillRect(0, 0, W, H); const R = graine(5); for (let i = 0; i < 44; i++) { const l = 160 + R() * 520, X = ((R() * 2000 - d * b.t * (1800 + R() * 2200)) % 2000 + 2000) % 2000 - 400, Y = cy - 190 + R() * 380; g.fillStyle = i % 3 ? pa.principal : pa.eclat; g.fillRect(X, Y | 0, l, 3 + (R() * 9 | 0)); }
  const z = 7 / pl.k ** .75, ent = Math.max(0, 1 - u * 6) ** 2, x = (d > 0 ? W * .24 : W * .76) - d * ent * 700 + d * u * 46; g.imageSmoothingEnabled = false; g.translate(x, cy + 30 + 40 * z * .9 * pl.k ** .75); g.scale(d * z, z); g.drawImage(img, -pl.ox, -pl.oy + 8); g.restore();
  g.save(); const nom = b.nom || b.j.p.special.nom; let t = 92; g.font = `${t}px ${police}`; while (g.measureText(nom).width > W * .56) g.font = `${t -= 4}px ${police}`; g.textAlign = d > 0 ? 'right' : 'left'; g.translate((d > 0 ? W - 60 : 60) + d * Math.max(0, 1 - u * 5) * 600, cy + 18); g.transform(1, -.07 * d, 0, 1, 0, 0); ecrit(g, nom, 0, 0, t); g.font = `${t * .42}px ${police}`; ecrit(g, b.j.p.nom + ['', '', ', niveau 2', ', niveau 3'][b.niv || 1], 0, -t * .95, t * .42, '#ffffff'); g.restore();
}
export function ecrit(g, t, x, y, s, c = '#ffd24a') { g.lineJoin = 'round'; g.lineWidth = s * .26; g.strokeStyle = ENCRE; g.strokeText(t, x, y + s * .05); g.fillStyle = '#9a5a10'; if (c === '#ffd24a') g.fillText(t, x, y + s * .055); g.fillStyle = c; g.fillText(t, x, y); }
export const mots = { leger: ['PAF !', 'TAC !', 'BIM !'], lourd: ['BAM !', 'KRAK !', 'VLAN !'], pare: ['TCHING !'], foudre: ['KRAAAK !'], colonne: ['BOUM !'], sol: ['BRAAM !'], atome: ['KA-BOUM !'], or: ['GLING !', 'DING !'], esquive: ['RATÉ !', 'FIOU !'], reflet: ['MIROIR !'], sparte: ['SPARTE !'], bloque: ['BLOQUÉ !'] };
// bulles de dialogue en pixels : coins crantés, pointe vers celui qui parle, et jamais l'une sur l'autre
export function bulles(g, l, police, apercu) { // dans l'aperçu, l'arène est affichée en petit : le texte est plus gros
  const W = g.canvas.width, H = g.canvas.height, k = W / 1280 * (apercu ? 1.4 : 1), p = Math.round(4 * k), c = Math.round(30 * k); g.save(); g.font = `${c}px ${police}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const B = l.map(b => { const L = ['']; for (const m of b.txt.split(' ')) { const t = L.at(-1) ? `${L.at(-1)} ${m}` : m; if (g.measureText(t).width > 330 * k && L.at(-1)) L.push(m); else L[L.length - 1] = t; } const w = Math.max(...L.map(t => g.measureText(t).width)) + 34 * k, h = L.length * c * 1.05 + 20 * k; return { ...b, L, w, h, X: Math.max(w / 2 + 14 * k, Math.min(W - w / 2 - 14 * k, b.x)), Y: Math.max(h + (apercu ? 12 : 92) * k, b.y - 18 * k) }; });
  if (B.length > 1) { const [a, b] = B[0].x <= B[1].x ? B : [B[1], B[0]], m = (a.w + b.w) / 2 + 16 * k - (b.X - a.X); if (m > 0 && Math.abs(a.Y - b.Y) < Math.max(a.h, b.h) + 12 * k) { a.X -= m / 2; b.X += m / 2; const g0 = a.w / 2 + 14 * k - a.X, d0 = b.X + b.w / 2 + 14 * k - W; if (g0 > 0) { a.X += g0; b.X += g0; } if (d0 > 0) { b.X -= d0; a.X -= d0; } } }
  for (const b of B) {
    const x = Math.round(b.X - b.w / 2), y = Math.round(b.Y - b.h), w = Math.round(b.w), h = Math.round(b.h), q = Math.max(x + p * 4, Math.min(x + w - p * 8, Math.round(b.x))), s = b.x < b.X ? -1 : 1; g.globalAlpha = Math.min(1, b.t * 9, (b.fin - b.t) * 6);
    g.fillStyle = ENCRE; g.fillRect(x - p, y, w + p * 2, h); g.fillRect(x, y - p, w, h + p * 2); for (let i = 0; i < 4; i++) g.fillRect(q + s * i * p - p, y + h + p * i, p * (6 - i), p * 2);
    g.fillStyle = '#fdf9ee'; g.fillRect(x, y, w, h); for (let i = 0; i < 4; i++) g.fillRect(q + s * i * p, y + h + p * (i - 1), p * (4 - i), p); g.fillStyle = ENCRE; b.L.forEach((t, i) => g.fillText(t, x + w / 2, y + 10 * k + c * 1.05 * (i + .5)));
  } g.restore();
}
