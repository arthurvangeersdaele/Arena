// Une flamme vivante, d'après la méthode Codixel (P.Flame, github.com/mankidev/codixel, MIT) et l'observation d'une torche :
// chaque pixel reçoit une chaleur = forme réelle (pied étroit et calme sur la mèche, ventre, pointe effilée) moins un bruit qui MONTE ;
// le bruit et le balancement grandissent vers le haut, si bien que la base reste posée et que le sommet se déchire en langues qui se détachent.
// On ne dessine qu'au-dessus d'un seuil (corps plein, bords déchirés) ; couleurs en bandes plates, tramage seulement à la lisière de deux bandes ;
// le cœur blanc-jaune reste petit, près de la mèche ; les bords et les bouts sont les plus sombres. Une flamme vacille environ dix fois par seconde,
// le cycle de 12 images à 12 images par seconde se reboucle sans saut (bruit périodique dans le temps). Elle monte toujours, quel que soit l'angle de l'arme.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const h2 = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 2246822519) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// bruit de valeur lisse, périodique de période P en y (pour boucler dans le temps)
function bruit(x, y, P, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), m = k => ((k % P) + P) % P, a = h2(xi, m(yi), s), b = h2(xi + 1, m(yi), s), c = h2(xi, m(yi + 1), s), d = h2(xi + 1, m(yi + 1), s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
const fbm = (x, y, P, s) => bruit(x, y, P, s) * .62 + bruit(x * 2.1, y * 2, P * 2, s + 7) * .38;
export const IMAGES = 12, FPS = 12;
// rampe de la torche : du bord rouge sombre au cœur presque blanc ; teinte qui glisse vers le jaune en montant en lumière
const RAMPE = [[122, 28, 14], [196, 62, 18], [238, 118, 30], [252, 180, 52], [255, 230, 128], [255, 251, 222]];
const CACHE = new Map();
function image(W, H, i, s) {
  const c = document.createElement('canvas'), M = 3; c.width = W + M * 2; c.height = H + M; const g = c.getContext('2d'), im = g.createImageData(c.width, c.height), d = im.data;
  const t = i / IMAGES, P = 4, vit = P, cx = c.width / 2, base = c.height - 1;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const hh = (base - y) / H; if (hh < 0 || hh > 1.25) continue;
    // balancement : nul au pied, croissant vers la pointe, deux fréquences
    const sw = (Math.sin(t * 6.283 + hh * 2.2 + s) * .55 + Math.sin(t * 12.566 * 1 + hh * 4 + s * 2) * .3) * hh * hh * W * .32;
    const prof = hh < .16 ? .52 + hh * 3 : Math.max(0, 1 - (hh - .16) / .84) ** .9, dx = (x + .5 - cx - sw) / (W * .5 * Math.max(.05, prof));
    const forme = Math.max(0, 1 - dx * dx) * (1 - hh * .55);
    const n = fbm((x - cx) * .8 / Math.max(1, W / 7), (y * .42 / Math.max(1, H / 16)) + t * vit, P, s);
    const v = forme * 1.12 - n * (.12 + 1.15 * hh) - (hh > 1 ? (hh - 1) * 2 : 0);
    if (v < .08) continue;
    const f = Math.min(1, (v - .08) / .85) ** 1.15 * (RAMPE.length - 1) * (1 - hh * .5), k0 = Math.floor(f), fr = f - k0, k = Math.min(RAMPE.length - 1, k0 + (BAYER[(y & 3) * 4 + (x & 3)] < Math.max(0, Math.min(1, (fr - .5) * 3 + .5)) ? 1 : 0));
    const o = (y * c.width + x) * 4, col = RAMPE[k]; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = k ? 255 : 220;
  }
  // une étincelle de temps en temps, qui monte et s'éteint
  for (let e = 0; e < 2; e++) { const u = (t + e * .5 + h2(e, 3, s) * .3) % 1, x = Math.round(cx + (h2(e, 9, s) - .5) * W * .8 + Math.sin(u * 9 + e) * 1.5), y = Math.round(base - H * (.75 + u * .55)); if (u < .7 && y >= 0 && x >= 0 && x < c.width) { const o = (y * c.width + x) * 4; d[o] = 255; d[o + 1] = u < .35 ? 220 : 150; d[o + 2] = 90; d[o + 3] = 255; } }
  g.putImageData(im, 0, 0); c.pied = [c.width / 2, base]; return c;
}
export function images(W = 7, H = 16, s = 1) { const cle = `${W}|${H}|${s}`; let l = CACHE.get(cle); if (!l) { l = Array.from({ length: IMAGES }, (_, i) => image(W, H, i, s)); CACHE.set(cle, l); } return l; }
// dessine la flamme dont la mèche est en (x, y), à l'échelle k, au temps T (secondes) ; lueur chaude autour
export function flamme(g, x, y, T, k = 1, s = 1, lueur = true) {
  const W = Math.max(4, Math.round(7 * k)), H = Math.max(8, Math.round(16 * k)), l = images(W, H, s), im = l[Math.floor(T * FPS + s * 5) % IMAGES];
  if (lueur) { const r = H * 1.5, gr = g.createRadialGradient(x, y - H * .35, 0, x, y - H * .35, r); gr.addColorStop(0, `rgba(255,170,60,${.2 + .05 * Math.sin(T * 23 + s)})`); gr.addColorStop(1, 'rgba(255,120,30,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - H * .35 - r, r * 2, r * 2); g.restore(); }
  g.drawImage(im, Math.round(x - im.pied[0]), Math.round(y - im.pied[1]));
}
