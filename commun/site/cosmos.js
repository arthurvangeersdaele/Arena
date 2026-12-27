// Le fond de la page Arena : un cosmos en noir et blanc, d'origine indéterminable. Rien que deux couleurs ;
// la profondeur vient de l'épaisseur des traits et du contraste : au loin, des points et des trames clairsemées ;
// au milieu, une planète à anneau et sa lune au trait fin ; devant, des rochers au trait épais ; tout devant, le sol d'une lune, blanc plein.
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], h = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const bruit = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, l = (a, b, t) => a + (b - a) * t * t * (3 - 2 * t), v = (i, j) => h(i * 57 + j * 131); return l(l(v(X, Y), v(X + 1, Y), fx), l(v(X, Y + 1), v(X + 1, Y + 1), fx), fy); };
const fbm = (x, y) => bruit(x, y) * .55 + bruit(x * 2.1, y * 2.1) * .3 + bruit(x * 4.3, y * 4.3) * .15;
const trame = (x, y, v) => v * 16 > B4[(x & 3) + (y & 3) * 4]; // vrai : le pixel est blanc pour une valeur v de 0 à 1

export function cosmos(cible = document.body) {
  const c = document.createElement('canvas'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; c.className = 'cosmos'; c.setAttribute('aria-hidden', 'true'); cible.prepend(c);
  const g = c.getContext('2d'); let W, H, ech, fond, roches, filantes = [], t0 = performance.now();
  function prepare() {
    ech = Math.max(2, Math.round(Math.min(innerWidth, innerHeight) / 260)); W = Math.ceil(innerWidth / ech); H = Math.ceil(innerHeight / ech); c.width = W; c.height = H;
    fond = document.createElement('canvas'); fond.width = W; fond.height = H; const q = fond.getContext('2d'), img = q.createImageData(W, H), d = img.data, px = (x, y, v) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; d[i] = d[i + 1] = d[i + 2] = v ? 255 : 0; d[i + 3] = 255; };
    for (let i = 0; i < W * H; i++) d[i * 4 + 3] = 255;
    // au loin : une nébuleuse en trame très claire, et une galaxie spirale minuscule
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = fbm(x / 70 + 3.1, y / 55 + 1.7), bande = Math.exp(-(((y - H * .38) - (x - W * .5) * .35) ** 2) / (2 * (H * .22) ** 2)), v = Math.max(0, (n - .52) * 1.5) * bande * .2; if (trame(x, y, v)) px(x, y, 1); }
    const gx = W * .16, gy = H * .2, gr = Math.min(W, H) * .07; for (let k = 0; k < 2; k++) for (let a = 0; a < 9; a += .02) { const r = gr * a / 9, x = gx + Math.cos(a + k * Math.PI) * r, y = gy + Math.sin(a + k * Math.PI) * r * .45; if (h(a * 97 + k) < .55) px(Math.round(x + (h(a * 13) - .5) * 2), Math.round(y + (h(a * 31) - .5) * 1.5), 1); }
    px(Math.round(gx), Math.round(gy), 1); px(Math.round(gx) + 1, Math.round(gy), 1); px(Math.round(gx), Math.round(gy) - 1, 1);
    // étoiles fixes : un pixel, parfois une croix (plus proches)
    for (let i = 0; i < W * H / 260; i++) { const x = Math.floor(h(i * 3.7) * W), y = Math.floor(h(i * 9.1) * H * .9); px(x, y, 1); if (h(i * 1.3) > .93) { px(x - 1, y, 1); px(x + 1, y, 1); px(x, y - 1, 1); px(x, y + 1, 1); } }
    // au milieu : la planète à anneau, au trait fin (1 pixel), ombrée en trame
    const P = { x: W * .79, y: H * .3, r: Math.min(W, H) * .17 }, L = [-.62, -.55, .56]; const anneau = (x, y) => { const dx = (x - P.x) / (P.r * 2.15), dy = (y - P.y - (x - P.x) * .22) / (P.r * .42), e = Math.hypot(dx, dy); return e < 1 && e > .66 && !(e > .78 && e < .82); };
    const surPlanete = (x, y) => Math.hypot(x - P.x, y - P.y) <= P.r;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const devant = y > P.y + (x - P.x) * .22; // l'anneau passe derrière en haut, devant en bas
      if (surPlanete(x, y) && !(devant && anneau(x, y))) { const nx = (x - P.x) / P.r, ny = (y - P.y) / P.r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), l = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), bandes = Math.sin(ny * 11 + fbm(nx * 3, ny * 3) * 3) * .08; px(x, y, trame(x, y, Math.min(1, l * 1.05 + bandes))); if (Math.hypot(x - P.x, y - P.y) > P.r - 1) px(x, y, 1); continue; }
      if (anneau(x, y)) { const ombre = !devant && surPlanete(x, y); if (!ombre) { const dx = (x - P.x) / (P.r * 2.15), dy = (y - P.y - (x - P.x) * .22) / (P.r * .42), e = Math.hypot(dx, dy); px(x, y, trame(x, y, e > .82 ? .55 : .3) || Math.abs(e - .66) < .02 || Math.abs(e - 1) < .02); } } }
    // sa lune, plus petite, encore plus fine
    const M = { x: P.x - P.r * 1.75, y: P.y + P.r * .9, r: P.r * .22 }; for (let y = Math.floor(M.y - M.r - 1); y <= M.y + M.r + 1; y++) for (let x = Math.floor(M.x - M.r - 1); x <= M.x + M.r + 1; x++) { const dd = Math.hypot(x - M.x, y - M.y); if (dd <= M.r) px(x, y, dd > M.r - 1 ? 1 : trame(x, y, Math.max(0, ((x - M.x) * -.7 + (y - M.y) * -.6) / M.r) * .8)); }
    // devant : le sol d'une lune, blanc plein, cratères au trait épais noir
    const sol = x => H * .86 - Math.sqrt(Math.max(0, 1 - ((x - W * .5) / (W * .9)) ** 2)) * H * .1 + Math.sin(x * .05) * 1.5 + (fbm(x / 18, 9) - .5) * 5;
    for (let x = 0; x < W; x++) { const s = Math.round(sol(x)); for (let y = s; y < H; y++) px(x, y, y > s + 1); px(x, s, 1); }
    for (let i = 0; i < 7; i++) { const cx = W * (.06 + i * .15 + (h(i * 4.4) - .5) * .06), cy = sol(cx) + 5 + h(i * 2.2) * (H - sol(cx) - 8), rx = 5 + h(i * 7.7) * 10, ry = rx * .28, ep = 1 + (cy > H * .93 ? 1 : 0); for (let a = 0; a < 6.283; a += .02) for (let k = 0; k < ep + 1; k++) { const x = Math.round(cx + Math.cos(a) * (rx - k)), y = Math.round(cy + Math.sin(a) * (ry - k * .4)); if (Math.sin(a) < .2 || k === 0) px(x, y, 0); } }
    q.putImageData(img, 0, 0);
    // devant aussi : trois rochers qui flottent, remplis de noir, cernés d'un trait blanc épais
    roches = [[.07, .58, 15, 1], [.93, .7, 11, 2], [.6, .1, 6, 3]].map(([x, y, r, s]) => { const n = 11, pts = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, k = .72 + h(s * 10 + i) * .4; return [Math.cos(a) * r * k, Math.sin(a) * r * k * .85]; }); return { x: x * W, y: y * H, r, pts, s, ep: r > 10 ? 3 : 2 }; });
  }
  const roche = (R, T) => { const a = calme ? 0 : T * .05 * (R.s % 2 ? 1 : -1), dx = calme ? 0 : Math.sin(T * .2 + R.s) * 2, dy = calme ? 0 : Math.cos(T * .17 + R.s) * 1.5, P = R.pts.map(([x, y]) => [Math.round(R.x + dx + x * Math.cos(a) - y * Math.sin(a)), Math.round(R.y + dy + x * Math.sin(a) + y * Math.cos(a))]);
    g.fillStyle = '#fff'; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); // le trait épais : la forme pleine, puis la même plus petite en noir
    const cx = R.x + dx, cy = R.y + dy, k = (R.r - R.ep) / R.r; g.fillStyle = '#000'; g.beginPath(); P.forEach(([x, y]) => g.lineTo(Math.round(cx + (x - cx) * k), Math.round(cy + (y - cy) * k))); g.closePath(); g.fill();
    g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const u = (h(R.s * 5 + i) - .5) * R.r, v = (h(R.s * 7 + i) - .5) * R.r * .6, rr = Math.max(1, R.r * .16 * (1 + h(R.s + i))); for (let a = 0; a < 6.283; a += .3) g.fillRect(Math.round(cx + u + Math.cos(a) * rr), Math.round(cy + v + Math.sin(a) * rr * .7), 1, 1); }
    // côté lumière : un liseré blanc de plus
    g.fillRect(Math.round(cx - R.r * .5), Math.round(cy - R.r * .62), Math.round(R.r * .5), 1); };
  function dessine(t) {
    const T = (t - t0) / 1000; g.imageSmoothingEnabled = false; g.drawImage(fond, 0, 0);
    // quelques étoiles qui scintillent
    for (let i = 0; i < 24; i++) { const x = Math.floor(h(i * 17.3) * W), y = Math.floor(h(i * 5.9) * H * .75), on = calme || Math.sin(T * (1.3 + h(i) * 2) + i * 3) > .2; g.fillStyle = on ? '#fff' : '#000'; g.fillRect(x, y, 1, 1); if (on && i % 4 === 0) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } }
    for (const R of roches) roche(R, T);
    // une étoile filante de temps en temps
    if (!calme) { if (Math.random() < .004 && filantes.length < 1) filantes.push({ x: Math.random() * W * .7, y: Math.random() * H * .35, t: T }); filantes = filantes.filter(f => T - f.t < 1.1); g.fillStyle = '#fff'; for (const f of filantes) { const u = (T - f.t) / 1.1, x = f.x + u * W * .35, y = f.y + u * H * .14; for (let k = 0; k < 14; k++) if (k < 4 || k % 2 === 0) g.fillRect(Math.round(x - k * 2.5), Math.round(y - k), 1, 1); } }
  }
  let rafraichit = 0; const boucle = t => { if (!c.isConnected) return; if (t - rafraichit > 66) { rafraichit = t; dessine(t); } requestAnimationFrame(boucle); };
  prepare(); dessine(performance.now()); if (!calme) requestAnimationFrame(boucle); let minuteur; addEventListener('resize', () => { clearTimeout(minuteur); minuteur = setTimeout(() => { prepare(); dessine(performance.now()); }, 150); });
  return c;
}
