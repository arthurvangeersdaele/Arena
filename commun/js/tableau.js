// Tableau du héros sur la fiche : son décor, son cadre grec, et le mur de pierre dorée derrière. Tout est dessiné sur la même grille de pixels.
import { D } from './commun.js?v=2';
import { anime } from './sprites.js?v=2';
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

// mur en grand appareil, de la pierre dorée du Panthéon
const DORE = ['#fbeab8', '#ecd08a', '#d9b56a', '#b08a48', '#73552c'];
export function mur() {
  const c = document.querySelector('.ciel') || toile(1, 1); const n = toile(1, 1), g = n.getContext('2d'); n.className = 'ciel mur'; n.setAttribute('aria-hidden', 'true'); if (c.parentNode) c.replaceWith(n); else document.body.prepend(n);
  const trace = () => {
    if (!n.isConnected) return removeEventListener('resize', trace);
    const W = n.width = Math.ceil(innerWidth / 2), H = n.height = Math.ceil(innerHeight / 2), px = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(x | 0, y | 0, a | 0, b | 0); }; let s = 7; const al = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let y = 0, r = 0; y < H; y += 26, r++) for (let x = r % 2 ? -30 : 0, k = 0; x < W; x += 60, k++) {
      const t = al(), b = t < .2 ? '#e2c27a' : t < .75 ? DORE[1] : '#f1d998'; px(x, y, 60, 26, DORE[4]); px(x, y, 59, 25, DORE[3]); px(x, y, 58, 24, b); px(x, y, 58, 1, DORE[0]); px(x, y, 1, 24, DORE[0]); px(x + 1, y + 22, 57, 2, DORE[2]); px(x + 56, y + 1, 2, 22, DORE[2]);
      for (let q = 0; q < 26; q++) px(x + 2 + al() * 52, y + 2 + al() * 20, 1 + al() * 4, 1, al() < .5 ? DORE[2] : DORE[0]); // grain
      if (al() < .22) { let X = x + 10 + al() * 36, Y = y + 1; for (let q = 0; q < 13; q++) { px(X, Y, 1, 2, DORE[3]); px(X + 1, Y, 1, 1, DORE[0]); X += (al() * 3 | 0) - 1; Y += 1.4; } } // fissure
    }
    const o = g.createLinearGradient(0, 0, 0, H); o.addColorStop(0, 'rgba(255,240,190,.22)'); o.addColorStop(.5, 'rgba(255,240,190,0)'); o.addColorStop(1, 'rgba(90,55,15,.28)'); g.fillStyle = o; g.fillRect(0, 0, W, H);
  };
  trace(); addEventListener('resize', trace);
}

// section .cadre : fond animé + cadre sur une toile, personnage sur une autre
const decors = () => import(new URL('decors.js?v=2', location.href));
export function tableau(sec, p, nom) {
  const f = toile(1, 1), cv = sec.querySelector('canvas'), g = f.getContext('2d'), K = 2, h0 = anime(cv, p), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; f.className = 'decor-heros'; f.setAttribute('aria-hidden', 'true'); sec.prepend(f);
  let W = 0, H = 0, cad, sol, dec, vif = true, id; const bijou = [p.palette.eclat, p.palette.principal, p.palette.fond];
  const mesure = () => { const r = sec.getBoundingClientRect(); W = Math.max(60, r.width / K | 0); H = Math.max(60, r.height / K | 0); f.width = W; f.height = H; cad = toile(W, H); dessineCadre(cad.getContext('2d'), W, H, nom, bijou); peint(); };
  const tampon = toile(640, 360), t = tampon.getContext('2d');
  const peint = () => {
    if (!W) return; g.clearRect(0, 0, W, H);
    if (dec) {
      const T = performance.now() / 1000, iw = W - 2 * EP, ih = H - 2 * EP, e = Math.max(1, Math.ceil(iw / 420)), w = iw / e, h = ih / e, x0 = Math.max(0, Math.min(640 - w, p.cadrage - w / 2)), y0 = Math.max(0, 106 - h * .56), cam = { x: 320, y: 200, z: 1 };
      t.clearRect(0, 0, 640, 360); dec.lointain(t, T, 0, 0, cam); t.drawImage(sol, 0, 0); dec.anime(t, T, 0); g.imageSmoothingEnabled = false; g.drawImage(tampon, x0 | 0, y0 | 0, w, h, EP, EP, iw, ih);
      g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .3; g.fillStyle = p.palette.principal; g.fillRect(EP, EP, iw, ih); g.restore(); // une lumière à la couleur du personnage
      g.fillStyle = 'rgba(10,14,36,.34)'; for (const [a, b] of [[.2, 0], [.16, 2], [.16, -2]]) g.fillRect(W / 2 - H * a | 0, H - EP - ih * .075 + b | 0, H * a * 2 | 0, 2); // ombre sous les pieds
      for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(10,14,36,${.34 - i * .1})`; g.fillRect(EP, EP + i * 2, iw, 2); g.fillRect(EP + i * 2, EP, 2, ih); } // ombre portée du cadre
    }
    g.drawImage(cad, 0, 0);
  };
  decors().then(m => { dec = m.DECORS.find(d => d.id === (p.decor || 'pantheon')) || m.DECORS[0]; const plan = toile(640, 360), q = plan.getContext('2d'), z = []; q.drawImage(dec.fond(), 0, 0); dec.COLONNES.forEach(([x, y], i) => { const c = dec.colonne(i); z.push([y, c, x - 23, y - 86]); }); dec.ARBRES.forEach(([r, s, x, y]) => { const c = dec.arbre(r, s); z.push([y, c, x - (c.width >> 1), y - c.height + 3]); }); z.filter(a => a[0] < 215).sort((a, b) => a[0] - b[0]).forEach(([, c, x, y]) => q.drawImage(c, x, y)); sol = plan; if (!vif) return; peint(); if (!calme) id = setInterval(() => document.hidden || peint(), 110); });
  const ob = new ResizeObserver(mesure); ob.observe(sec);
  return { ...h0, stop() { vif = false; clearInterval(id); ob.disconnect(); h0.stop(); } };
}
// bordure des cartes et du scoreboard : le même cadre, découpé en neuf et agrandi sans flou
const memo = {};
export function imageCadre(nom) {
  if (memo[nom]) return memo[nom]; const n = EP * 2 + 8, c = toile(n, n), g = c.getContext('2d'), big = toile(n * 6, n * 6), G = big.getContext('2d'), [cl, mo, , en] = D.theme.cadres[nom]; dessineCadre(g, n, n, nom);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) { g.fillStyle = CLE[y][x] === '#' ? (y < 3 ? cl : mo) : en; g.fillRect(EP + x, 5 + y, 1, 1); g.fillRect(EP + x, n - 6 - y, 1, 1); g.fillRect(5 + y, EP + x, 1, 1); g.fillRect(n - 6 - y, EP + x, 1, 1); }
  g.clearRect(EP, EP, 8, 8); G.imageSmoothingEnabled = false; G.drawImage(c, 0, 0, n * 6, n * 6); return memo[nom] = `url(${big.toDataURL()})`;
}
export const encadre = (n, nom) => { n.style.borderImageSource = imageCadre(nom); n.style.borderImageSlice = EP * 6; n.dataset.cadre = nom; };
