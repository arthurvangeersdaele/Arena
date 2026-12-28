// Scène plein écran de la fiche : le décor du personnage sur plusieurs plans, et le personnage qui y vit.
// Plus un plan est proche, plus il glisse quand la caméra bouge : c'est ce décalage qui donne la profondeur.
import { U } from './univers.js?v=564';
import * as FL from './flamme.js?v=564';
import { parure, petiteFiole } from './parure.js?v=564';
import { dessineFamilier } from './familiers.js?v=564';
import { boucle } from './boucle.js?v=564';
import { planche } from './sprites.js?v=564';
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, borne = (v, a, b) => Math.max(a, Math.min(b, v)), hasard = (a, b) => a + Math.random() * (b - a);
const HORIZON = 108, plan = y => y < 130 ? .3 : .3 + (y - 130) / 80; // vitesse de glissement d'une ligne du sol
export function scene(zone, p) {
  const c = toile(1, 1), g = c.getContext('2d'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, P = planche(p), aura = [p.palette.eclat, p.palette.principal, '#ffffff'];
  document.querySelector('.ciel')?.remove(); c.className = 'ciel'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
  const fond = toile(640, 360), gf = fond.getContext('2d'), air = toile(640, 360), ga = air.getContext('2d'); let dec, sol, objets = [], R = 1, W, H, Z, S, X, Y, y0, cx, cad, pre, bords = [94, 94], vif = true, avant = 0, lent = 0, tCiel = -1;
  const cam = { x: 0, doigt: 0, pente: 0 }, h = { x: 0, sens: 1, nom: 'repos', t: 0, fin: 3, but: null, saut: 0 }, part = [];
  // la taille et la place de la scène, relues souvent : sur iPhone, la barre d'adresse, le retour d'arrière-plan ou un bandeau qui arrive plus tard déplacent la zone sans toujours prévenir
  let vu = '', relu = 0; const signe = b => [b.left, b.top, b.width, b.height, c.clientWidth, c.clientHeight].map(Math.round).join();
  function mesure() {
    if (!vif || !zone.isConnected) return; R = lent > 20 ? 1 : Math.min(2, devicePixelRatio || 1); W = c.clientWidth || innerWidth; H = c.clientHeight || innerHeight; c.width = W * R; c.height = H * R; const b = zone.getBoundingClientRect(), bas = b.bottom - 12; vu = signe(b);
    S = Math.max(1.5, Math.floor(Math.min((b.height - 14) / (80 * P.k), b.width / (64 * P.k)) * 2) / 2); X = b.left + b.width / 2; Y = bas; Z = Math.max(2, Math.round(Math.max(S * P.k * .72, W / 500, H / 330) * 2) / 2);
    y0 = HORIZON - (Y - 80 * P.k * S * .5) / Z; if (y0 + H / Z > 358) y0 = 358 - H / Z; const g1 = X / Z + 34, d1 = (W - X) / Z + 34; cad = borne(p.cadrage ?? 320, g1, Math.max(g1, 640 - d1)); recule(); if (pre) pre.width = pre.height = 0; pre = toile(Math.ceil(W / 3), Math.ceil(Math.min(H, Y + 46) / 3)); try { rendu(performance.now()); } catch { } // la boucle redessinera
  }
  // Ce qui est planté plus près de l'œil que le personnage passe devant lui. Le cadrage glisse un peu pour que ces colonnes restent au bord, et il ne s'arrête pas derrière (la caméra le suit et les rapproche : c'est compté).
  function recule() {
    const pres = objets.filter(o => o.y > y0 + Y / Z), a = X / Z + 34, b = Math.max(a, 640 - (W - X) / Z - 34), milieu = o => o.x + o.c.width / 2, corps = 17 * S * P.k, l = Math.min(W * .24, 110), c0 = cad; bords = [l, l];
    for (let k = 0; k < 200; k++) { const v = borne(c0 + (k % 2 ? -1 : 1) * k, a, b); if (pres.every(o => Math.abs(milieu(o) - v) * Z > Math.min(W * .36, l + corps + o.c.width * Z / 2))) { cad = v; break; } }
    for (const o of pres) { const d = (milieu(o) - cad) * Z, i = d > 0 ? 1 : 0, k = plan(o.y); bords[i] = Math.max(8, Math.min(bords[i], (Math.abs(d) - o.c.width * Z / 2 - corps - 6 * k * Z) / (1 + .8 * k))); }
  }
  const ex = (x, k) => X + (x - cad - cam.x * k) * Z, ey = y => (y - y0) * Z;
  // ---------- vie du personnage ----------
  const joue = (n, fin) => { h.nom = n; h.t = 0; h.fin = fin ?? P[n].images.length / P[n].fps; };
  const marcheA = x => { h.but = x; h.sens = x > h.x ? 1 : -1; joue('marche', 9); };
  const gerbe = n => { for (let i = 0; i < n; i++) part.push({ x: X + h.x + hasard(-60, 60), y: Y - hasard(0, 30), vx: hasard(-14, 14), vy: hasard(-190, -60), t: 0, d: hasard(.6, 1.6), c: aura[i % 3], s: i % 4 ? 4 : 7 }); };
  function suite() {
    const [lg, ld] = bords, l = h.x > 0 ? ld : lg, q = Math.random(); h.but = null; if (calme) return joue('repos', 9); // mouvements réduits : il ne bouge que si on le touche
    if (h.nom !== 'repos') return joue('repos', hasard(1.6, 3.8)); // il souffle entre deux gestes
    if (Math.abs(h.x) > l * .75 || q < .42) return marcheA(h.x > 0 ? hasard(-lg, -lg * .2) : hasard(ld * .2, ld));
    if (q < .54) { h.sens *= -1; return joue('repos', hasard(1, 2)); } // il regarde derrière lui
    if (q < .72) return joue('attaque'); if (q < .82) return joue('lourd'); if (q < .92) { h.saut = .62; return joue('esquive', .62); } if (P.victoire) return joue('victoire', 1.8); joue('attaque');
  }
  function vit(dt) {
    h.t += dt; if (h.saut > 0) h.saut = Math.max(0, h.saut - dt); if (h.but !== null) { h.x += h.sens * dt * 46; if ((h.but - h.x) * h.sens <= 0) return suite(); } if (h.t >= h.fin) suite();
    const vise = h.x / Z * .8 + (calme ? 0 : Math.sin(performance.now() / 2600) * 5) + cam.doigt + cam.pente; cam.x += (borne(vise, -24, 24) - cam.x) * Math.min(1, dt * 3); if (!tient) cam.doigt *= Math.exp(-dt * 1.2);
    for (const q of part) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; } for (let i = part.length; i--;) if (part[i].t > part[i].d) part.splice(i, 1);
    if (h.nom === 'special') { if (part.length < 70) gerbe(2); } else if (!calme && Math.random() < dt * 5) part.push({ x: X + h.x + hasard(-W * .3, W * .3), y: Y - hasard(-10, 60), vx: hasard(-6, 6), vy: hasard(-34, -14), t: 0, d: hasard(1.5, 3), c: aura[0], s: 4 });
  }
  // ---------- dessin, du plus loin au plus proche ----------
  function rendu(t) {
    if (!W) return; const T = t / 1000, pas = S; g.setTransform(R, 0, 0, R, 0, 0); g.imageSmoothingEnabled = false; if (!dec) { g.fillStyle = p.palette.fond; g.fillRect(0, 0, W, H); return; }
    if (T - tCiel > .09 || tCiel < 0) { tCiel = T; gf.clearRect(0, 0, 640, 360); dec.lointain(gf, T, 0, 0, { x: 320 + cam.x * 2, y: 200, z: 1 }); ga.clearRect(0, 0, 640, 360); dec.anime(ga, T, 0); }
    const nuit = dec.nuit?.(), larg = W / Z, x = k => cad + cam.x * k - X / Z;
    if (y0 < 0) g.drawImage(fond, x(.08), 0, larg, 1, 0, 0, W, -y0 * Z + 1); g.drawImage(fond, x(.08), Math.max(0, y0), larg, 132 - Math.max(0, y0), 0, Math.max(0, -y0 * Z), W, (132 - Math.max(0, y0)) * Z); // ciel
    { const a = Math.max(0, y0); g.drawImage(sol, x(.3), a, larg, 130 - a, 0, ey(a), W, (130 - a) * Z + 1); } // temple
    for (let y = 130; y < Math.min(360, y0 + H / Z + 2); y += 2) g.drawImage(sol, x(plan(y)), y, larg, 2, 0, ey(y), W, 2 * Z + 1); // le sol, ligne par ligne
    const pose = o => g.drawImage(o.c, ex(o.x, plan(o.y)), ey(o.b), o.c.width * Z, o.c.height * Z), derriere = y0 + Y / Z;
    for (const o of objets) if (o.y <= derriere) pose(o);
    g.drawImage(air, x(.7), Math.max(0, y0), larg, H / Z, 0, Math.max(0, -y0 * Z), W, H);
    // brume de distance : le fond s'éclaircit, le personnage ressort
    const b = g.createLinearGradient(0, ey(HORIZON - 60), 0, Y); b.addColorStop(0, 'rgba(255,255,255,0)'); b.addColorStop(.55, nuit ? 'rgba(120,140,220,.16)' : 'rgba(255,250,235,.26)'); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; g.fillRect(0, 0, W, Y);
    // personnage
    const a = P[h.nom], i = Math.max(0, h.t * a.fps | 0), im = a.images[calme && h.nom === 'repos' ? 0 : ['repos', 'marche', 'victoire'].includes(h.nom) ? i % a.images.length : Math.min(i, a.images.length - 1)], haut = h.saut > 0 ? Math.sin(h.saut / .62 * Math.PI) * 34 : 0, px = Math.round((X + h.x) / 1), l = 25 * P.k * S * (1 - haut / 90);
    for (const [k, q] of [[1, .2], [.78, .26], [.5, .3]]) { g.fillStyle = `rgba(8,10,28,${q})`; const e = Math.max(1, Math.round(3 * k)); for (let j = -e; j <= e; j++) { const w = l * k * Math.sqrt(Math.max(0, 1 - (j / (e + .5)) ** 2)); g.fillRect(Math.round((px - w) / pas) * pas, Y + j * pas - pas, Math.round(w * 2 / pas) * pas, pas); } }
    if (h.nom === 'special') { const f = Math.sin(Math.min(1, h.t / h.fin) * Math.PI); g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 9; k++) { const u = (k * 37 % 9 - 4) * S * 7, w = S * (2 + k % 3 * 2); g.globalAlpha = f * .24; g.fillStyle = aura[k % 2]; g.fillRect(px + u, 0, w, Y); } g.restore(); }
    const va = h.nom === 'marche', eff = c => p.effet && parure(g, p.effet, px, Y - haut, T, { H: 60 * P.k, z: S, dir: h.sens, couche: c, va });
    eff(0); g.save(); g.translate(px, Y - haut); g.scale(h.sens, 1); g.drawImage(im, -P.ox * S, -P.oy * S, im.width * S, im.height * S); g.restore(); if (im.feu) FL.flamme(g, px + h.sens * (im.feu[0] - P.ox) * S, Y - haut + (im.feu[1] - P.oy) * S, performance.now() / 1000, P.k * S, 3); eff(1);
    if (p.potion) { const bx = px - h.sens * 27 * S; pxx = pxx === null ? bx : pxx + (bx - pxx) * .12; g.save(); g.translate(px + Math.round((pxx - px) / S) * S, Y - Math.round(36 + (calme ? 0 : Math.sin(T * 2.2) * 2)) * S); g.scale(S, S); petiteFiole(g, p.potion.couleurs, T); g.restore(); } // la potion flotte derrière lui, prête à servir
    for (const q of part) { g.globalAlpha = Math.min(1, (1 - q.t / q.d) * 1.6); g.fillStyle = q.c; const e = q.s > 5 ? 2 * S : S; g.fillRect(px + Math.round((q.x - px) / S) * S, Y + Math.round((q.y - Y) / S) * S, e, e); } g.globalAlpha = 1;
    // le familier est devant son maître et devant le feuillage ; seule une colonne plus proche que lui peut le cacher
    const pres = objets.filter(o => o.y > derriere), compagnon = () => { const bx = px - h.sens * 27 * S; fx ??= bx; const d = bx - fx, v = Math.min(Math.abs(d), 3.2 * S); fx += Math.sign(d) * v; const c = Math.abs(d) > 2 * S; fs = c ? Math.sign(d) : h.sens; dessineFamilier(g, p.familier, h.nom === 'special' ? 'aboie' : c ? 'marche' : Math.floor(T / 4) % 2 ? 'repos' : 'debout', T, fx, Y + 4 * S, fs, S); }, cache = p.familier && fx !== null && pres.some(o => Math.abs(ex(o.x, plan(o.y)) + o.c.width * Z / 2 - fx) < o.c.width * Z / 2 + 22 * S);
    if (cache) compagnon();
    for (const o of pres) pose(o); // colonnes et arbres plus proches : devant lui et tout ce qu'il porte
    { const G = pre.getContext('2d'), k = pre.width / 700, big = { width: 700, height: pre.height / k }; G.setTransform(1, 0, 0, 1, 0, 0); G.clearRect(0, 0, pre.width, pre.height); G.setTransform(k, 0, 0, k, 0, 0); dec.premierPlan(new Proxy(G, { get: (o, n) => n === 'canvas' ? big : typeof o[n] === 'function' ? o[n].bind(o) : o[n], set: (o, n, v) => { o[n] = v; return true; } }), cam.x / 45, T, nuit ? 1 : 0, 1); G.setTransform(1, 0, 0, 1, 0, 0); G.globalCompositeOperation = 'destination-out'; for (let q = 0; q < 14; q++) { G.globalAlpha = q / 13; G.fillRect(0, pre.height - 14 + q, pre.width, 1); } G.globalAlpha = 1; G.globalCompositeOperation = 'source-over'; g.drawImage(pre, 0, 0, pre.width * 3, pre.height * 3); } // feuillage, algues ou rochers tout près de l'œil
    if (p.familier && !cache) compagnon();
    for (let k = 0; k < 9; k++) { const u = (T * .03 * (1 + k % 3) + k * .37) % 1, s = 6 + k % 3 * 4; g.globalAlpha = .16 + .12 * Math.sin(T + k); g.fillStyle = aura[k % 3 ? 0 : 2]; g.fillRect(((k * 137 + Math.sin(T * .4 + k) * 20 - cam.x * 9) % (W + 40) + W + 40) % (W + 40) - 20, H * (1 - u), s, s); } g.globalAlpha = 1; // poussière floue au premier plan
  }
  const image = t => { if (t - avant < 28) return; if (t - relu > 400) { relu = t; if (zone.isConnected && signe(zone.getBoundingClientRect()) !== vu) mesure(); } const dt = Math.max(0, Math.min(.1, (t - avant) / 1000)); avant = t; vit(dt); const a = performance.now(); rendu(t); lent = lent * .9 + (performance.now() - a) * .1; if (lent > 20 && R > 1 && t > 4000) { R = 1; c.width = W; c.height = H; } };
  // ---------- toucher, glisser, incliner ----------
  let fx = null, fs = 1, pxx = null, arrete = () => { }, tient = false, dx0 = 0, bouge = false, dernier = 0; const special = () => { h.but = null; joue('special'); gerbe(26); dernier = performance.now(); };
  zone.onpointerdown = e => { tient = true; bouge = false; dx0 = e.clientX; zone.setPointerCapture?.(e.pointerId); }; zone.onpointermove = e => { if (!tient) return; const d = e.clientX - dx0; if (Math.abs(d) > 8) bouge = true; if (bouge) cam.doigt = borne(-d / 6, -24, 24); }; zone.onpointerup = zone.onpointercancel = () => { tient = false; };
  const penche = e => { if (e.gamma !== null) cam.pente = borne(e.gamma * .5, -15, 15); }; if (!calme) addEventListener('deviceorientation', penche);
  Promise.resolve(U).then(m => {
    if (!vif) return; dec = m.DECORS.find(d => d.id === (p.decor || 'pantheon')) || m.DECORS[0]; sol = dec.fond(); dec.COLONNES.forEach(([x, y], i) => { const c = dec.colonne(i); objets.push({ y, c, x: x - 23, b: y - 86 }); }); dec.ARBRES.forEach(([r, s, x, y]) => { const c = dec.arbre(r, s); objets.push({ y, c, x: x - (c.width >> 1), b: y - c.height + 3 }); }); objets.sort((a, b) => a.y - b.y); arrete = boucle(image); mesure();
  });
  const ob = new ResizeObserver(mesure); ob.observe(zone); ob.observe(c); addEventListener('resize', mesure); addEventListener('pageshow', mesure); visualViewport?.addEventListener('resize', mesure); mesure();
  return { touche: () => !bouge, joue(n) { n === 'special' ? special() : (h.but = null, joue(n)); }, stop() { vif = false; arrete(); ob.disconnect(); for (const t of [c, fond, air, pre, sol, ...objets.map(o => o.c)]) if (t) t.width = t.height = 0; /* un iPhone a peu de mémoire pour les images */ removeEventListener('resize', mesure); removeEventListener('pageshow', mesure); visualViewport?.removeEventListener('resize', mesure); removeEventListener('deviceorientation', penche); } };
}
