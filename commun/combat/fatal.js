// Mise en scène du coup qui termine une manche. S'il donne aussi la victoire du match, elle est complète :
// arrêt sur image en silhouettes, envol au ralenti, chute, long plan sur le perdant, puis le vainqueur.
import { planche } from './sprites.js?v=172';
import * as FX from './effets.js?v=172';
const ENCRE = '#0b1024', lis = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

export function cree(C, g, c, src, special, temps) {
  const grand = !!C.enjeu?.[g.i], o = src && src !== c ? src : g; let dx = c.x - o.x, dy = c.y - o.y; const n = Math.hypot(dx, dy); if (n < 1) { dx = c.dir * -1; dy = 0; } else { dx /= n; dy /= n; }
  const D = temps ? { gel: 0, vol: 0, sol: 1.7 } : grand ? { gel: .62, vol: 1.2, sol: 2.6 } : { gel: .26, vol: .62, sol: 1.5 }, lourd = (c.p.apparence.echelle || 1) > 1.2;
  const f = { g, c, t: 0, etape: 0, grand, temps, nom: special && src === g ? g.spe?.nom || '' : '', dx, dy, x: c.x, y: c.y, z: c.z, gz: g.z, D: { ...D, gloire: grand ? 1.9 : 0 }, L: (grand ? 92 : 52) * (lourd ? .5 : 1), H: (grand ? 50 : 24) * (lourd ? .45 : 1) };
  c.kx = c.ky = g.kx = g.ky = 0; if (dx) c.dir = dx > 0 ? -1 : 1;
  if (grand && !temps) { C.mots = []; C.gel = 0; Object.assign(C.cam, { x: c.x * .65 + g.x * .35, y: (c.y * .65 + g.y * .35) - 30, z: Math.min(2.7, Math.max(1.25, 3 - Math.abs(c.x - g.x) / 130)) }); }
  return f;
}
// avance la scène avec le temps réel, et renvoie le temps à donner au reste de l'arène
export function avance(C, f, dt) {
  const { gel, vol, sol, gloire } = f.D, { c, g } = f; f.t += dt; const t = f.t; C.gel = 0;
  if (t < gel) return 0;
  if (f.etape === 0) { f.etape = 1; if (!f.temps) { C.secousse = f.grand ? 9 : 7; C.eclat = .6; C.lignes = f.grand ? .5 : .3; for (const k of ['#ffffff', '#fff3c9', g.p.palette.eclat, g.p.palette.principal]) C.gerbe(c, k, f.grand ? 16 : 7, 150, 28); } }
  if (f.etape === 1 && t < gel + vol) {
    const u = (t - gel) / vol, v = 1 - (1 - u) ** 1.6; c.x = f.x + f.dx * f.L * v; c.y = f.y + f.dy * f.L * .45 * v; C.contient(c); c.z = f.z * (1 - u) + Math.sin(u * Math.PI) * f.H; g.z = f.gz * Math.max(0, 1 - u * 1.6); C.anime(c, 'projete');
    if ((f.o = (f.o || 0) + dt) > .07) { f.o = 0; C.fantome(c, g.p.palette.eclat, .22); } return dt * (f.grand ? .3 : .45);
  }
  if (f.etape === 1) {
    f.etape = 2; f.t0 = t; c.z = g.z = 0; C.contient(c); for (const e of C.ent) if (e.type === 'divin') { e.maj = null; e.fin = Math.min(e.fin, e.t + .5); }
    if (f.temps) C.anime(c, 'etourdi'); else { C.anime(c, 'ko'); c.ta = .4; C.secousse = f.grand ? 10 : 6; C.trace(c.x, c.y, f.grand ? 44 : 28, 'sol'); for (const k of ['#e9dcc0', '#cdbb9f', '#8d7c62']) C.gerbe(c, k, f.grand ? 22 : 9, 110, 3); C.ev('chute', c); }
  }
  if (C.divin?.mort) C.divin = null; // la lumière revient après un cataclysme
  if (f.etape === 2) { const u = (t - f.t0) / .26; if (!f.temps) c.z = u < 1 ? Math.sin(u * Math.PI) * 7 : 0; if (t > gel + vol + sol) { f.etape = 3; f.t1 = t; c.z = 0; C.anime(g, 'victoire'); if (f.grand) C.ev('gloire', g); } return dt * .7; }
  if (t > gel + vol + sol + gloire) f.fini = true; return dt;
}
export function vise(f) { // où regarde la caméra, ou rien quand la scène est finie
  const { c, g } = f; if (f.etape === 3) return f.grand ? [g.x, g.y - 36, 1.95] : null;
  return f.etape === 2 ? [c.x, c.y - 18 - c.z * .6, (f.grand ? 1.95 : 1.7) + Math.min(1, (f.t - f.t0) / f.D.sol) * (f.grand ? .5 : .25)] : [c.x, c.y - 24 - c.z * .6, f.grand ? 1.7 : 1.75];
}

// ---------- dessin ----------
let petit, voile; const toile = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function ombrage() { // pénombre tramée autour du perdant
  if (voile) return voile; voile = toile(400, 240); const q = voile.getContext('2d'), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; q.fillStyle = ENCRE;
  for (let y = 0; y < 240; y++) for (let x = 0; x < 400; x++) { const d = Math.hypot((x - 200) / 1.25, y - 124), v = Math.max(0, Math.min(1, (d - 26) / 62)) * 16; if (v > B[(x & 3) + (y & 3) * 4] + .5) q.fillRect(x, y, 1, 1); } return voile;
}
function corps(s, C, j, P, e, couleur, bord) {
  const p = planche(j.p, j.pv / j.pvMax < .33 ? 2 : 1), im = p[j.anim || 'repos'].images[C.numero(j)], [x, y] = P(j.x, j.y - j.z); s.save(); s.translate(Math.round(x), Math.round(y)); s.scale(j.dir * e, e); s.imageSmoothingEnabled = false;
  if (bord) { const b = FX.teinte(im, bord); for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) s.drawImage(b, -p.ox + a, -p.oy + d); } s.drawImage(couleur ? FX.teinte(im, couleur) : im, -p.ox, -p.oy); s.restore();
}
function poly(q, c, pts) { q.fillStyle = c; FX.plein(q, pts); }
export function dessine(s, C, f, calme, P, e, police) {
  const W = s.canvas.width, H = s.canvas.height, k = W / 1280, { c, g } = f, A = g.p.palette; if (!f.grand) return;
  const u = f.t / (f.D.gel || 1), gele = f.etape === 0 && !f.temps;
  if (gele && !calme) { // arrêt sur image : deux silhouettes, les couleurs du vainqueur, et l'entaille du coup
    petit ||= toile(320, 180); const q = petit.getContext('2d'), r = 320 / W, [X, Y] = P(c.x, c.y - 28 - c.z).map(v => v * r); q.fillStyle = A.fond; q.fillRect(0, 0, 320, 180);
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + u * .12, b = a + (i % 3 ? .1 : .17); poly(q, i % 2 ? A.principal : A.eclat, [[X + Math.cos(a + .05) * 26, Y + Math.sin(a + .05) * 26], [X + Math.cos(a) * 400, Y + Math.sin(a) * 400], [X + Math.cos(b) * 400, Y + Math.sin(b) * 400]]); }
    s.imageSmoothingEnabled = false; s.drawImage(petit, 0, 0, W, H); corps(s, C, g, P, e, ENCRE, A.eclat); corps(s, C, c, P, e, ENCRE, '#fffbe6');
    q.clearRect(0, 0, 320, 180); const an = Math.atan2(f.dy * .5 - .38, f.dx || 1), l = 330 * Math.min(1, u * 7), w = 7.5 * Math.max(.12, 1 - Math.max(0, u - .15) * 1.1), cs = Math.cos(an), sn = Math.sin(an); for (const [m, col] of [[1.7, ENCRE], [1, '#fffbe6']]) poly(q, col, [[X - cs * l, Y - sn * l], [X - sn * w * m, Y + cs * w * m], [X + cs * l, Y + sn * l], [X + sn * w * m, Y - cs * w * m]]); s.drawImage(petit, 0, 0, W, H);
  }
  if (f.etape >= 2) { // le monde perd ses couleurs, sauf celui qui vient de tomber
    const a = lis(0, .5, f.t - f.t0) * (f.etape === 3 ? 1 - lis(0, .45, f.t - f.t1) : 1);
    if (a > .02) { s.save(); s.globalCompositeOperation = 'saturation'; s.globalAlpha = a * .85; s.fillStyle = '#808080'; s.fillRect(0, 0, W, H); s.globalCompositeOperation = 'source-over'; s.globalAlpha = a * .62; s.imageSmoothingEnabled = false; const [X, Y] = P(c.x, c.y - 14), z = W / 200; s.drawImage(ombrage(), Math.round(X - 200 * z), Math.round(Y - 124 * z), 400 * z, 240 * z); s.restore(); s.globalAlpha = a; corps(s, C, c, P, e); s.globalAlpha = 1; }
  }
  const b = Math.round(H * .125 * lis(0, .3, f.t - (f.temps ? 0 : f.D.gel * .2))); s.fillStyle = ENCRE; s.fillRect(0, 0, W, b); s.fillRect(0, H - b, W, b);
  const ecrit = (t, y, taille, zoom = 1) => { s.save(); s.translate(W / 2, y); s.scale(zoom, zoom); s.textAlign = 'center'; s.font = `${taille * k}px ${police}`; const w = s.measureText(t).width; if (w > W * .9) s.scale(W * .9 / w, W * .9 / w); FX.ecrit(s, t, 0, 0, taille * k); s.restore(); };
  if (f.etape < 2 && !f.temps) ecrit(f.nom || 'Coup ultime', H * .955, 64, calme ? 1 : 1 + .9 * Math.max(0, 1 - u * 5));
  else if (f.etape === 2 && f.t - f.t0 > .5) ecrit(f.temps ? 'Temps écoulé' : `${c.p.nom} tombe`, H * .95, 46); else if (f.etape === 3) ecrit(`${g.p.nom} l'emporte`, H * .955, 64, calme ? 1 : 1 + .6 * Math.max(0, 1 - (f.t - f.t1) * 6));
}
