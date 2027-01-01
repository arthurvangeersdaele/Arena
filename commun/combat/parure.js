// Ce qui habille un personnage : effets autour de lui, potions, et le dessin de chaque objet de la garde-robe.
import { dessineArtefact } from './artefacts.js?v=594';
import { etincelle, ecrit } from './effets.js?v=594';
import { planche, imageArme } from './sprites.js?v=594';
import { dessineFamilier } from './familiers.js?v=594';
import { habit } from './habit.js?v=594';
import { boucle } from './boucle.js?v=594';
import { mot } from '../site/commun.js?v=594';
import * as MT from './matiere.js?v=594';
const TAU = 6.283, h1 = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const croix = (r, x, y, c, b) => { r(x - b, y, b * 2 + 1, 1, c); r(x, y - b, 1, b * 2 + 1, c); };
// (r, T, H, couche, va) : r(x, y, w, h, couleur) dessine par rapport aux pieds ; H hauteur du personnage ; couche 0 derrière lui, 1 devant ; va : il se déplace
export const EFFETS = {
  braises(r, T, H, c) { if (!c) for (let i = 0; i < 9; i++) { const u = (T * 1.1 + h1(i)) % 1, x = (h1(i + 9) - .5) * 30 * (1 - u * .4), w = Math.round(7 * (1 - u)); r(x - w / 2, -u * H * .8 - 4, w, 5 + 6 * (1 - u), u < .3 ? '#ffe08a' : u < .6 ? '#f39a2e' : '#c9431c'); } else for (let i = 0; i < 12; i++) { const u = (T * .8 + h1(i + 40)) % 1; r(Math.sin(T * 3 + i * 2) * 4 + (h1(i + 60) - .5) * 34, -u * H * 1.15, 2, 2, i % 3 ? '#ffb84a' : '#fff0b0'); } },
  constellation(r, T, H, c) { const P = Array.from({ length: 8 }, (_, i) => { const a = T * .7 + i * TAU / 8; return [Math.cos(a) * 24, -H * .52 + Math.sin(a) * 9 + Math.sin(i * 2.4) * H * .3, Math.sin(a) > 0]; }); P.forEach(([x, y, d], i) => { if (d !== !!c) return; const [X, Y] = P[(i + 1) % 8]; for (let k = 1; k < 6; k++) r(x + (X - x) * k / 6, y + (Y - y) * k / 6, 1, 1, '#9fb8ee'); const b = Math.sin(T * 4 + i * 1.7) > .2; croix(r, x, y, '#ffffff', b ? 2 : 1); r(x, y, 1, 1, '#ffe89a'); }); },
  petales(r, T, H, c) { for (let i = 0; i < 12; i++) { const u = (T * .32 + h1(i)) % 1, a = T * 1.4 + i * 1.9, d = Math.sin(a) > 0; if (d !== !!c) continue; const x = Math.cos(a) * (17 + i % 3 * 5), y = -H * 1.1 * (1 - u); r(x, y, 3, 2, i % 3 ? '#f3a3b8' : '#ffd9e2'); r(x + 1, y + (Math.sin(a * 3) > 0 ? 2 : -1), 2, 1, '#d9688a'); } },
  eclairs(r, T, H, c) { for (let i = 0; i < 4; i++) { const n = Math.floor(T * 7 + i * 1.7), v = h1(n + i * 31); if (v < .45 || (i % 2 === 1) !== !!c) continue; const x = (h1(n * 3 + i) - .5) * 34, y = -H * (.3 + h1(n + i * 7) * .7); etincelle(r, n + i * 97 + 1, x, y, x + (h1(n * 5 + i) - .5) * 22, y + 24); } },
  papillons(r, T, H, c) { const C = ['#5cc4ff', '#ffb84a', '#c08cff', '#7fd68a']; for (let i = 0; i < 5; i++) { const a = T * (.6 + i * .09) + i * 1.3, d = Math.sin(a) > 0; if (d !== !!c) continue; const x = Math.cos(a) * 25, y = -H * .55 + Math.sin(a * 2.3 + i) * H * .4, w = Math.abs(Math.sin(T * 13 + i)) * 3 + 1; r(x - w, y - 2, w, 3, C[i % 4]); r(x + 1, y - 2, w, 3, C[i % 4]); r(x - w + 1, y + 1, w - 1, 2, '#fff6dc'); r(x + 1, y + 1, w - 1, 2, '#fff6dc'); r(x, y - 2, 1, 5, '#201826'); } },
  arcenciel(r, T, H, c, va) { const C = ['#ff5a5a', '#ffab3d', '#ffe45c', '#5fd47a', '#4ea8ff', '#a274ff']; if (!c) C.forEach((q, k) => { for (let i = 0; i < 15; i++) { const x = -6 - i * (va ? 3 : 1.7), y = -H * .62 + k * 4 + Math.sin(T * 6 - i * .5) * 2.4; r(x, y, 3, 4, i > 11 && (i + k) % 2 ? 'transparent' : q); } }); else for (let i = 0; i < 5; i++) { const u = (T * .9 + i / 5) % 1; croix(r, (h1(i + 3) - .5) * 40, -H * h1(i + 8), '#ffffff', u < .3 ? 2 : 1); } }
};
export function parure(g, nom, x, y, T, o = {}) { const { H = 60, z = 1, dir = 1, couche = 0, va = false } = o; EFFETS[nom]?.((a, b, w, h, c) => { if (c === 'transparent' || w <= 0 || h <= 0) return; g.fillStyle = c; const W = Math.max(1, Math.round(w)), X = dir > 0 ? Math.round(a) : -Math.round(a) - W; g.fillRect(Math.round(x + X * z), Math.round(y + Math.round(b) * z), Math.ceil(W * z), Math.ceil(Math.max(1, Math.round(h)) * z)); }, T, H, couche, va); }

// ---------- potions : une gorgée par combat, bue au bon moment ----------
export function fiole(g, x, y, c, T = 0, z = 1) {
  const r = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x + a * z), Math.round(y + b * z), Math.ceil(w * z), Math.ceil(h * z)); }, [f, m, cl] = c, E = '#10203c';
  r(-3, -22, 6, 4, E); r(-2, -21, 4, 3, '#a5713e'); r(-4, -18, 8, 7, E); r(-3, -18, 6, 7, '#dcecf8'); for (const [b, w] of [[-12, 12], [-11, 14], [-10, 16], [-9, 18], [-3, 18], [-2, 16], [-1, 14]]) r(-w / 2, b, w, 1, E); r(-9, -9, 18, 7, E);
  for (const [b, w] of [[-11, 12], [-10, 14], [-9, 16], [-8, 16], [-7, 16], [-6, 16], [-5, 16], [-4, 16], [-3, 14], [-2, 12]]) r(-w / 2, b, w, 1, b < -8 ? '#eef7ff' : b < -5 ? m : f); r(-8, -8, 16, 1, cl); r(-6, -7, 2, 4, cl); r(-2, -17, 1, 6, '#ffffff');
  for (let i = 0; i < 4; i++) { const u = (T * .7 + i * .27) % 1; r(-5 + i * 3, -3 - u * 5, 1, 1, '#ffffff'); if (i < 3) r(-2 + i * 2, -23 - u * 9, 1, 1, cl); }
}
// la même, à la grille du personnage : un point du dessin = un point du héros
const FLACON = ['...ooooo...', '...obbbo...', '...ooooo...', '....owo....', '....owo....', '...oovoo...', '..ovvvvvo..', '.ovwvvvvvo.', '.ocwccccco.', 'omwmmmmmmmo', 'ommmmmmffmo', '.offfffffo.', '..offfffo..', '...ooooo...'];
export function petiteFiole(g, [f, m, cl], T = 0) { const K = { o: '#10203c', b: '#a5713e', w: '#ffffff', v: '#dcecf8', c: cl, m, f }; FLACON.forEach((l, y) => [...l].forEach((k, x) => { if (K[k]) { g.fillStyle = K[k]; g.fillRect(x - 5, y - 14, 1, 1); } })); for (let i = 0; i < 2; i++) { const u = (T * .6 + i * .5) % 1; g.fillStyle = cl; g.fillRect(i * 2 - 1, -16 - Math.floor(u * 7), 1, 1); } }
export function majPotion(C, j) { // C : combat en cours
  const P = j.p.potion; if (!P || j.bu || C.mode !== 'combat' || (P.quand === 'bas' && j.pv > j.pvMax * .35)) return; j.bu = true; const u = P.gorgee || {};
  if (u.soin) j.pv = Math.min(j.pvMax, j.pv + u.soin); if (u.faveur) C.gagne(j, u.faveur); for (const k of ['force', 'vitesse', 'garde']) if (u[k]) j.elan = { ...(j.elan || {}), [k]: u[k], t: u.duree || 12, c: P.couleurs[1] };
  C.gerbe(j, P.couleurs[1], 26, 80); C.gerbe(j, P.couleurs[2], 14, 60); C.mots.push({ x: j.x, y: j.y - 88, t: 0, fin: 1.1, txt: P.nom, gros: .55, rot: -.06 }); C.ev('boit', j);
}

// ce que fait la potion, en une ligne
export function effetPotion(P) {
  const u = P.gorgee || {}, d = u.duree ? ` pendant ${u.duree} s` : '', l = [];
  if (u.soin) l.push(`+${u.soin} de vie`); if (u.force) l.push(`Force +${Math.round((u.force - 1) * 100)} %${d}`); if (u.vitesse) l.push(`Vitesse +${Math.round((u.vitesse - 1) * 100)} %${d}`);
  if (u.garde) l.push(`Coups reçus −${Math.round((1 - u.garde) * 100)} %${d}`); if (u.faveur) l.push(`+${u.faveur} de faveur`);
  return (P.quand === 'bas' ? 'Quand sa vie baisse : ' : '') + l.join(', ');
}
// une fiole en pixels qui se vide : chaque case intérieure est remplie par le bas du monde (la surface reste horizontale quand la fiole penche)
// les cases intérieures de la fiole du jeu (verre, reflet, liquide)
const CASES = []; FLACON.forEach((r, y) => [...r].forEach((c, x) => { if ('wvcmf'.includes(c)) CASES.push([x - 5, y - 7]); }));
// dessinée dans le repère de la fiole (déjà tournée) ; rot sert à faire tomber le liquide vers le bas du monde ; bulle : 0 à 1, une bulle qui remonte vers le fond pendant la gorgée
function flacon(g, rot, niveau, [cf, cm, cc], bouchon = true, bulle = -1) {
  const sn = Math.sin(rot), cs = Math.cos(rot), plein = Math.round(niveau * CASES.length), tri = CASES.map(([x, y]) => [x, y, x * sn + y * cs]).sort((a, b) => b[2] - a[2]), liq = new Set(tri.slice(0, plein).map(([x, y]) => x + ',' + y)), surface = plein ? tri[plein - 1][2] : 99;
  FLACON.forEach((r, yy) => [...r].forEach((ch, xx) => { const x = xx - 5, y = yy - 7; if (ch === '.' || (!bouchon && yy < 3)) return;
    if (ch === 'o') g.fillStyle = '#10203c'; else if (ch === 'b') g.fillStyle = '#a5713e';
    else if (liq.has(x + ',' + y)) { const w = x * sn + y * cs; g.fillStyle = w < surface + 1.2 ? cc : w > surface + 4 ? cf : cm; }
    else g.fillStyle = ch === 'w' ? '#ffffff' : 'rgba(220,236,248,.6)';
    g.fillRect(x - .5, y - .5, 1, 1); if (ch === 'w' && liq.has(x + ',' + y)) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - .5, y - .5, 1, 1); } }));
  // la bulle d'air entre par le goulot et remonte vers le fond (le haut du monde) pendant la gorgée
  if (bulle >= 0 && plein > 3) { const fond = tri[0], k = tri[Math.min(plein - 1, Math.round((1 - bulle) * (plein - 1)))]; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(k[0] - .5, k[1] - .5, 1, 1); }
}
// gros plan : le personnage boit sa potion (ou la garde pour plus tard), ou son T-shirt orange se montre et bloque ; le nom et l'effet s'affichent
const lisse = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), entre = (u, a, b) => lisse((u - a) / (b - a));
export function grosPlanPotion(g, b, pl, police) {
  const W = g.canvas.width, H = g.canvas.height, u = b.t / b.fin, ouv = Math.min(1, u * 7) * Math.min(1, (1 - u) * 7), d = b.j.i ? -1 : 1, P = b.P, habit = P.type === 'tenue', boit = !habit && P.quand !== 'bas';
  const [cf, cm, cc] = habit ? ['#7a2e06', '#ff8a1e', '#ffd08a'] : P.couleurs, h = 300 * ouv, cy = H * .5;
  g.save(); g.fillStyle = `rgba(8,10,30,${.62 * ouv})`; g.fillRect(0, 0, W, H); if (h < 4) { g.restore(); return; }
  g.beginPath(); g.moveTo(0, cy - h / 2 + 30 * d); g.lineTo(W, cy - h / 2 - 30 * d); g.lineTo(W, cy + h / 2 - 30 * d); g.lineTo(0, cy + h / 2 + 30 * d); g.closePath(); g.save(); g.lineWidth = 22; g.strokeStyle = cm; g.stroke(); g.lineWidth = 10; g.strokeStyle = '#10203c'; g.stroke(); g.restore(); g.clip();
  const G = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); G.addColorStop(0, '#10203c'); G.addColorStop(1, cf); g.fillStyle = G; g.fillRect(0, 0, W, H);
  // rayons qui tournent lentement derrière le personnage
  const x = d > 0 ? W * .27 : W * .73; g.save(); g.globalAlpha = .16; g.fillStyle = cc; for (let k = 0; k < 10; k++) { const a = k * .628 + b.t * .5; g.beginPath(); g.moveTo(x, cy); g.lineTo(x + Math.cos(a) * 900, cy + Math.sin(a) * 900); g.lineTo(x + Math.cos(a + .16) * 900, cy + Math.sin(a + .16) * 900); g.fill(); } g.restore();
  // moments : la fiole monte (0-.22), bascule (.22-.34), il boit en trois gorgées (.34-.6), jette la fiole et l'effet éclate (.6-1)
  const fini = boit ? entre(u, .58, .7) : habit ? entre(u, .2, .35) : 0, eclat = boit || habit ? Math.max(0, 1 - Math.abs(u - (boit ? .62 : .26)) * 9) : 0, k = pl.k ** .75, pousse = 1 + .1 * lisse(u), z = 6 / k * pousse * (1 + .06 * eclat), base = cy + 34 + 38 * z * k;
  if (fini) { const R = (130 + 50 * Math.sin(b.t * 7)) * fini, Q = g.createRadialGradient(x, cy, 4, x, cy, R * 1.6); Q.addColorStop(0, cc + 'cc'); Q.addColorStop(1, cm + '00'); g.fillStyle = Q; g.fillRect(x - R * 2, cy - R * 2, R * 4, R * 4); }
  if (eclat) { g.strokeStyle = '#ffffff'; g.globalAlpha = eclat; for (const r of [1, .6]) { g.lineWidth = 10 * r; g.beginPath(); g.arc(x, cy - 20, (1 - eclat) * 380 * r + 30, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  const gorgee = boit && u > .34 && u < .6 ? Math.abs(Math.sin((u - .34) / .26 * Math.PI * 3)) : 0;
  // la pose : la main (ou un tentacule, pour une créature) tient la fiole ; au ventre, montée à la bouche, renversée, puis les bras levés
  const B = pl.boire, fB = habit ? -1 : !boit ? 0 : u < .12 ? 0 : u < .22 ? 1 : u < .45 ? 2 : u < .6 ? 3 : -1, anim = fB < 0 ? (habit && u < .25 ? pl.repos : pl.victoire || pl.repos) : null;
  const img = anim ? anim.images[Math.floor(b.t * (anim.fps || 6)) % anim.images.length] : B.images[fB], jete = boit && u >= .6;
  g.save(); g.imageSmoothingEnabled = false; g.translate(x, base); g.scale(d * z, z); g.drawImage(img, -pl.ox, -pl.oy + 8);
  if (eclat) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = eclat * .8; g.drawImage(img, -pl.ox, -pl.oy + 8); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (!habit) {
    // la fiole est dans la main : le poing serre le corps de la fiole, le goulot touche la bouche
    const ref = B.images[jete ? 3 : Math.max(0, fB)], vers = v => [v[0] - pl.ox, v[1] - pl.oy + 8], bouche = ref.bouche ? vers(ref.bouche) : [8 * pl.k, 8 - 41 * pl.k];
    let main = ref.main ? vers(ref.main) : null; const tentacule = !main; if (tentacule) { const s0 = [[16, 12], [5, 1], [3.5, -3.5], [2.5, -4.3]][Math.max(0, fB)]; main = [bouche[0] + s0[0] * pl.k, bouche[1] + s0[1] * pl.k]; }
    const E = .8, dx = bouche[0] - main[0], dy = bouche[1] - main[1], vise = fB >= 1 || jete ? Math.atan2(dx, -dy) : .12 + Math.sin(b.t * 3) * .05;
    // trois gorgées : le niveau baisse par à-coups, une bulle remonte à chaque gorgée
    const k = boit ? Math.max(0, Math.min(3, (u - .25) / .33 * 3)) : 0, nG = Math.floor(k), fr = k - nG, niveau = !boit ? 1 : jete ? 0 : 1 - Math.min(1, (nG + entre(fr, .05, .6)) / 3), bulle = boit && fB >= 2 && !jete && fr < .6 ? fr / .6 : -1, bouchon = !boit || u < .12;
    let rot = vise, cx = main[0], cy2 = main[1], al = 1; const prise = fB === 0 || !boit ? 1 : -1;
    // le centre de la fiole, pour que le point tenu (prise) tombe dans la main
    cx -= -Math.sin(rot) * prise * E; cy2 -= Math.cos(rot) * prise * E;
    if (jete) { const v = (u - .6) / .2; cx += v * 70; cy2 += -34 * v + 70 * v * v; rot += v * 9; al = 1 - lisse(v); }
    if (tentacule && !jete) { const cs = b.j.p.palette || {}, c0 = [-2 * pl.k, -20 * pl.k + 8]; g.lineCap = 'round'; for (const [w, c] of [[5, '#10203c'], [3, cs.principal || cm]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(...c0); g.quadraticCurveTo(c0[0] + 18 * pl.k, c0[1] + 8 * pl.k, main[0], main[1]); g.stroke(); } }
    if (al > .02) { g.save(); g.globalAlpha = al; g.translate(cx, cy2); g.rotate(rot); g.scale(E, E);
      const L = g.createRadialGradient(0, 0, 1, 0, 0, 14); L.addColorStop(0, cc + '55'); L.addColorStop(1, cc + '00'); g.fillStyle = L; g.fillRect(-16, -16, 32, 32);
      flacon(g, rot, niveau, P.couleurs, bouchon, bulle);
      // les doigts serrés autour du verre (pas de doigts une fois lancée, ni pour un tentacule)
      if (!jete && !tentacule) { const pe = b.j.p.apparence?.peau || '#e0a77a', py = prise - .5; g.fillStyle = '#10203c'; g.fillRect(-4.5, py - 1.5, 9, 3.5); g.fillStyle = pe; g.fillRect(-3.5, py - .5, 7, 1.5); g.fillStyle = 'rgba(0,0,0,.25)'; for (const fx2 of [-1.5, .5, 2.5]) g.fillRect(fx2 - .5, py - .5, .5, 1.5); }
      g.restore(); }
    // le bouchon retiré saute et retombe
    if (boit && u >= .12 && u < .32) { const v = (u - .12) / .2; g.fillStyle = '#a5713e'; g.fillRect(Math.round(bouche[0] + 6 + v * 14), Math.round(bouche[1] - 10 - 22 * v + 40 * v * v), 2, 2); }
  }
  g.restore();
  // étincelles qui montent
  if (fini) for (let i = 0; i < 22; i++) { const a = i * 2.4 + b.t * 2, r = 40 + ((b.t * 90 + i * 37) % 170); g.globalAlpha = fini * (1 - r / 210); g.fillStyle = i % 2 ? cc : '#ffffff'; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(cy - 20 + Math.sin(a) * r * .7 - (b.t * 60 % 40)), 6, 6); } g.globalAlpha = 1;
  // le nom, puis l'effet
  const tx = d > 0 ? W - 70 : 70, ent = Math.max(0, 1 - u * 5), qui = b.j.p.nom; g.textAlign = d > 0 ? 'right' : 'left'; g.translate(tx + d * (1 - lisse(1 - ent)) * 600, cy - 6); g.transform(1, -.05 * d, 0, 1, 0, 0);
  let t = 84; g.font = `${t}px ${police}`; while (g.measureText(P.nom).width > W * .55) g.font = `${t -= 4}px ${police}`; ecrit(g, P.nom, 0, 0, t);
  const sous = habit ? (b.bloque ? `${qui} bloque le coup spécial` : `${qui} porte le ${P.nom}`) : qui + (boit ? ' boit sa potion' : ' garde sa potion');
  g.font = `${t * .42}px ${police}`; ecrit(g, sous, 0, -t * .95, t * .42, '#ffffff');
  const e = habit ? (b.bloque ? `Le coup ${/^[aeiouyéèêâîôûh]/i.test(b.bloque.p.nom) ? "d’" : "de "}${b.bloque.p.nom} ne passe pas` : `Bloque un coup spécial par combat, ${mot('jauge')} à un niveau`) : effetPotion(P); let s2 = 38; g.font = `${s2}px ${police}`; while (g.measureText(e).width > W * .55) g.font = `${s2 -= 2}px ${police}`; g.globalAlpha = Math.min(1, Math.max(0, (u - (boit ? .6 : .3)) * 5)); ecrit(g, e, 0, s2 * 1.6, s2, cc); g.restore();
}

// ---------- montrer un objet ----------
export const bulle = (g, x, y, z, signe) => { const r = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x + a * z), Math.round(y + b * z), Math.ceil(w * z), Math.ceil(h * z)); }; r(-13, -22, 26, 16, '#10203c'); r(-12, -23, 24, 18, '#10203c'); r(-5, -5, 5, 5, '#10203c'); r(-12, -21, 24, 14, '#ffffff'); r(-11, -22, 22, 16, '#ffffff'); r(-4, -6, 3, 4, '#ffffff'); if (signe) signe.forEach((l, j) => [...l].forEach((c, i) => c !== '.' && r(i - l.length / 2, j - 14 - signe.length / 2, 1, 1, { '#': '#10203c', o: '#f0a92e', b: '#1f6fc4', w: '#dfe8f4', r: '#d63a44' }[c]))); else for (const a of [-7, -1, 5]) r(a, -15, 3, 3, '#1f6fc4'); };
// dessine l'objet o, tenu au besoin par le personnage p, dans un canvas de côté n ; t en secondes
export function dessineObjet(g, o, p, n, t) {
  g.clearRect(0, 0, n, n); g.imageSmoothingEnabled = false; const z = n / 64, x = n / 2;
  if (o.type === 'familier') return dessineFamilier(g, o, ['repos', 'debout', 'marche', 'aboie'][Math.floor(t / 2.2) % 4], t, x - 2 * z, n * .84, 1, z * 1.35);
  if (o.type === 'artefact') return dessineArtefact(g, o, x, n * .5, z * 3.4, t);
  if (o.type === 'potion') return fiole(g, x, n * .86, o.couleurs, t, z * 1.9); if (o.type === 'dialogue') return bulle(g, x + z, n * .9, z * 1.9, o.signe);
  if (o.type === 'arme') { const im = imageArme(o.arme, o.aura); g.drawImage(im, x - 32 * z, n / 2 - 32 * z + Math.sin(t * 2) * z, 64 * z, 64 * z); return; }
  const A = p.nu || p.apparence, P = planche(o.type === 'tenue' ? { ...p, forme: `essai ${o.code}`, apparence: o.couleurs ? habit({ ...A }, o.couleurs) : { ...A, tshirt: o.bloque ? 1 : 0 } } : p), a = P.repos, i = a.images[Math.floor(t * a.fps) % a.images.length], k = z * .92; if (o.type === 'effet') parure(g, o.effet, x, n * .95, t, { z: k, couche: 0 }); g.drawImage(i, x - P.ox * k, n * .95 - P.oy * k, i.width * k, i.height * k); if (o.type === 'effet') parure(g, o.effet, x, n * .95, t, { z: k, couche: 1 });
}
export function montreObjet(c, o, p, n = 128) { c.width = c.height = n; const g = c.getContext('2d'), t0 = performance.now(), fixe = matchMedia('(prefers-reduced-motion: reduce)').matches; dessineObjet(g, o, p, n, .4); return fixe ? () => { } : boucle(t => { if (c.isConnected) dessineObjet(g, o, p, n, Math.max(0, t - t0) / 1000); }); }
// le personnage au complet : effet, familier, arme et habit ; t en secondes, z échelle
export function dessineComplet(g, p, x, y, t, o = {}) { const { z = 1, dir = 1, nom = 'repos', va = false, famX = -27 } = o, P = planche(p), a = P[nom] || P.repos, i = a.images[Math.floor(t * a.fps) % a.images.length], H = 60 * P.k; if (p.effet) parure(g, p.effet, x, y, t, { H, z, dir, couche: 0, va }); g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(dir * z, z); g.drawImage(i, -P.ox, -P.oy); g.restore(); if (p.effet) parure(g, p.effet, x, y, t, { H, z, dir, couche: 1, va }); if (p.familier) dessineFamilier(g, p.familier, va ? 'marche' : Math.floor(t / 5) % 3 === 1 ? 'debout' : 'repos', t, x + famX * z * dir, y + 3 * z, dir, z); }
