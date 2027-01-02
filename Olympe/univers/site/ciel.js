// Ciel en pixels derrière les pages : les couleurs passent lentement d'une ambiance à l'autre, ou suivent le personnage.
import { D } from '../../../commun/site/commun.js?v=597';
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mel = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = c => `rgb(${c.map(Math.round)})`;
export function ciel(perso) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; c.className = 'ciel'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
  let W, H; const taille = () => { const k = Math.max(3, Math.round(innerWidth / 420)); W = c.width = Math.ceil(innerWidth / k); H = c.height = Math.ceil(innerHeight / k); }; taille(); addEventListener('resize', () => { taille(); dessin(performance.now()); });
  const C = D.theme.ciels, nuages = Array.from({ length: 9 }, (_, i) => ({ x: i * 61 % 420, y: .06 + (i * 37 % 60) / 100, s: .6 + (i * 29 % 70) / 100, v: .6 + i % 4 * .35 }));
  const dessin = t => {
    let k;
    if (perso) { const p = perso.palette; k = { haut: hex(p.fond), milieu: hex(p.principal), bas: hex(p.eclat), nuage: mel(hex(p.eclat), [255, 255, 255], .5), mont: mel(hex(p.fond), hex(p.principal), .45) }; }
    else { const u = calme ? 0 : t / 1000 / C.duree_secondes, i = Math.floor(u), f = Math.max(0, (u - i) * 2 - 1), a = C.liste[i % C.liste.length], b = C.liste[(i + 1) % C.liste.length]; k = {}; for (const q of ['haut', 'milieu', 'bas', 'nuage', 'mont']) k[q] = mel(hex(a[q]), hex(b[q]), f); }
    const N = 12, bande = i => { const u = Math.min(1, i / (N - 1)); return css(u < .5 ? mel(k.haut, k.milieu, u * 2) : mel(k.milieu, k.bas, u * 2 - 1)); }, hB = H / N;
    for (let i = 0; i < N; i++) { g.fillStyle = bande(i); g.fillRect(0, Math.floor(i * hB), W, Math.ceil(hB) + 1); if (i) { const y = Math.floor(i * hB); g.fillStyle = bande(i); for (let r = 1; r <= 3; r++) for (let x = r % 2; x < W; x += r === 3 ? 4 : 2) g.fillRect(x, y - r, 1, 1); } }
    // le mont Olympe
    const mx = W * .5, mh = H * .52; for (let x = 0; x < W; x++) { const d = Math.abs(x - mx) / (W * .5), h = mh * Math.max(.12, 1 - d * 1.25) + Math.sin(x * .21) * 3 + Math.sin(x * .07) * 6, y = H - h | 0; g.fillStyle = css(x < mx ? mel(k.mont, k.bas, .18) : k.mont); g.fillRect(x, y, 1, h + 1); const n = Math.max(0, h - mh * .72); if (n > 0) { g.fillStyle = css(mel(k.nuage, k.mont, x < mx ? 0 : .22)); g.fillRect(x, y, 1, n * (.7 + .3 * Math.sin(x * .9)) | 0); } }
    for (const n of nuages) { const x = ((n.x + (calme ? 0 : t / 1000 * n.v)) % (W + 90)) - 45, y = n.y * H; for (const [dy, q] of [[1.5, mel(k.nuage, k.milieu, .35)], [0, k.nuage]]) { g.fillStyle = css(q); for (const [a, b, r] of [[0, 0, 8], [11, -4, 11], [25, -1, 9], [36, 2, 6], [-9, 3, 5]]) { const R = r * n.s; for (let j = -R; j < R * .55; j++) { const w = Math.sqrt(R * R - j * j); g.fillRect(x + a * n.s - w | 0, y + b * n.s + j + dy | 0, w * 2 | 0, 1); } } } }
  };
  dessin(0); if (!calme) setInterval(() => document.hidden || dessin(performance.now()), 130);
}
