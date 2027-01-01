// Le ciel des chargements : le ciel du jeu, la montagne de l'univers au loin (img/mont.png du dossier de l'univers, facultative) et des nuages qui s'écartent. Ce fichier est recopié dans chaque page par outils/version.py : il s'affiche avant tout le reste.
// Il demande d'un coup tous les fichiers de la page (au lieu de les découvrir un par un) et compte ceux qui sont arrivés.
(() => {
  const L = /*LISTE*/{}, R = document.documentElement, q = new URLSearchParams(location.search).get('appareil'), tel = q ? q === 'telephone' : /Mobi|iPhone|iPod|Android.+Mobile/i.test(navigator.userAgent), sw = navigator.serviceWorker?.controller, mode = sw ? 'default' : 'no-cache';
  const lien = (rel, href, o) => document.head.append(Object.assign(document.createElement('link'), { rel, href }, o)), abs = u => new URL(u, location.href).href, vus = new Set(), A = [...L.m, ...(tel ? L.tel : L.pc) || []], D = window.donnees = {};
  let lettres = false; try { const u = L.p.find(x => /caesar/i.test(x)) || L.p[0], ff = new FontFace('Constellation', `url(${u})`); ff.load().then(() => { document.fonts.add(ff); lettres = true; }, () => { }); } catch { } // les noms des figures
  const css = window.styleCharge = new Promise(ok => lien('stylesheet', L.css, { onload: ok, onerror: ok })); for (const u of A) lien('modulepreload', u); for (const u of L.p) lien('preload', u, { as: 'font', crossOrigin: '' });
  for (const n of L.d || []) { const t = n.endsWith('.txt'); D[n] = fetch(t ? `${n}?v=${Date.now()}` : `data/${n}.json`, { cache: mode === 'default' ? mode : t ? 'no-store' : mode }); D[n].then(() => vus.add(n), () => { }); }
  const X = new Set([L.css, ...A, ...L.p].map(abs)), total = X.size + (L.d || []).length; try { new PerformanceObserver(l => l.getEntries().forEach(e => X.has(e.name) && vus.add(e.name))).observe({ type: 'resource', buffered: true }); } catch { }

  const CY = 3600, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], h1 = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, calme = matchMedia('(prefers-reduced-motion: reduce)').matches, borne = v => Math.max(0, Math.min(1, v));
  let fondC = null;
  const TAU = 6.2832, mont = new Image(); let montOk = false; mont.onload = () => { montOk = true; fondC = null; }; if (L.mont) mont.src = new URL(L.mont, location.href).href; // la montagne au loin : L.mont, l'image img/mont.png de l'univers, mise par outils/version.py
  // la nuée de midi : le ciel bleu du jeu, la montagne de l'univers au loin, et deux bancs de nuages qui s'écartent comme un rideau à mesure que la page arrive ; p : avancement de 0 à 1
  const AZ = { haut: [27, 111, 201], milieu: [88, 169, 234], bas: [207, 238, 255], mont: [111, 147, 196] }, mel = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), rgb = c => `rgb(${c})`;
  let banc = null, banc2 = null; function bancs(W, H, gr = 0) { // le banc de gauche, fait des mêmes nuages que le ciel du jeu (bas plat, ombre claire dessous), serrés et posés du bas vers le haut, pour que le bas plat et l'ombre de chacun se voient ; celui de droite est son reflet
    const w = Math.ceil(W * .75), c = document.createElement('canvas'); c.width = w; c.height = H; const q = c.getContext('2d'), s = Math.min(Math.max(H, W * .6) / 70, W / 60), F = [[0, 0, 8], [11, -4, 11], [25, -1, 9], [36, 2, 6], [-9, 3, 5]];
    const nuage = (x, y, k) => { for (const [dy, col] of [[2.2 * k, '#c4def6'], [0, '#ffffff']]) { q.fillStyle = col; for (const [a, b, r] of F) { const R = r * k; for (let j = -R; j < R * .55; j++) { const v = Math.sqrt(R * R - j * j); q.fillRect(x + a * k - v | 0, y + b * k + j + dy | 0, v * 2 | 0, 1); } } } };
    let n = 0; for (let y = H + 12 * s; y > -8 * s; y -= 8.5 * s) for (let x = -30 * s; x < W * .5; x += 30 * s) { n++; const m = n + gr * 97.31, k = s * (.7 + h1(m) * .8); nuage(Math.min(x + (h1(m + .4) - .5) * 14 * s + (Math.round(y / s + gr) % 2) * 12 * s, W * (.4 + h1(Math.round(y / s) * 3.1 + gr) * .2 - gr * .05) - 30 * k + h1(m + .8) * 8 * s, w - 48 * k), y + (h1(m + .6) - .5) * 2 * s + gr * 3.7 * s, k); }
    return c;
  }
  // la page Arena (sans univers) : le même chargement, en noir et blanc. Des étoiles s'allument à mesure que la page arrive, une planète à anneau se trace au trait, douze croix comptent l'avancée
  const nb = !L.d; function cosmos(g, W, H, p, t) {
    const T = calme ? 0 : t / 1000, r = (x, y, w, h) => g.fillRect(Math.round(x), Math.round(y), w, h); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff';
    const n = Math.round(W * H / 300 * (.25 + p * .75)); for (let i = 0; i < n; i++) { const x = h1(i * 3.7) * W, y = h1(i * 9.1) * H; if (calme || Math.sin(T * 2 + i) > -.8) r(x, y, 1, 1); if (h1(i * 1.3) > .95) { r(x - 1, y, 3, 1); r(x, y - 1, 1, 3); } }
    const cx = W / 2, cy = H * .45, R = Math.min(W, H) * .16, a = borne(p) * TAU; for (let k = 0; k < 360; k++) { const u = k / 360 * TAU; if (u > a) break; r(cx + Math.cos(u - TAU / 4) * R, cy + Math.sin(u - TAU / 4) * R, 1, 1); }
    for (let k = 0; k < 720; k++) { const u = k / 720 * TAU; if (u > a) break; const x = Math.cos(u) * R * 2, y = Math.sin(u) * R * .42; if (y < 0 && Math.hypot(x, y - 0) < R && Math.hypot(x, y) < R) continue; if (k % 2 === 0) r(cx + x, cy + y + x * .2, 1, 1); }
    for (let i = 0; i < 12; i++) { const x = Math.round(W / 2 + (i - 5.5) * 9), y = Math.round(H * .86), on = p * 12 > i + .01; if (on) { r(x - 2, y, 5, 1); r(x, y - 2, 1, 5); } else r(x, y, 1, 1); } return '';
  }
  function ciel(g, W, H, p, t, sans) { // sans : sans les nuages (le grand écran des platines)
    if (nb && !sans) return cosmos(g, W, H, p, t);
    const T = calme ? 2.2 : t / 1000, r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
    if (!fondC || fondC.width !== W || fondC.height !== H) { fondC = document.createElement('canvas'); fondC.width = W; fondC.height = H; const q = fondC.getContext('2d'), N = 12, bande = i => { const u = i / (N - 1); return rgb(u < .5 ? mel(AZ.haut, AZ.milieu, u * 2) : mel(AZ.milieu, AZ.bas, u * 2 - 1)); }, hB = H / N;
      for (let i = 0; i < N; i++) { q.fillStyle = bande(i); q.fillRect(0, Math.floor(i * hB), W, Math.ceil(hB) + 1); if (i) { const y = Math.floor(i * hB); for (let k = 1; k <= 3; k++) for (let x = k % 2; x < W; x += k === 3 ? 4 : 2) q.fillRect(x, y - k, 1, 1); } }
      if (montOk) { const k = Math.max(1, Math.floor(Math.min(H * .6 / mont.height, W / mont.width * 1.4))), w = mont.width * k, h = mont.height * k; q.imageSmoothingEnabled = false; q.drawImage(mont, Math.round(W * .47 - w / 2), H - h, w, h); } else {const mx = W * .38, mh = H * .52; for (let x = 0; x < W; x++) { const d = Math.abs(x - mx) / (W * (x < mx ? .4 : .66)), h = mh * Math.max(.12, 1 - d * 1.25) + Math.sin(x * .21) * 2 + Math.sin(x * .07) * 5, y = H - h | 0; q.fillStyle = rgb(x < mx ? mel(AZ.mont, AZ.bas, .18) : AZ.mont); q.fillRect(x, y, 1, h + 1); const n = Math.max(0, h - mh * .72); if (n > 0) { q.fillStyle = rgb(mel([255, 255, 255], AZ.mont, x < mx ? 0 : .22)); q.fillRect(x, y, 1, n * (.7 + .3 * Math.sin(x * .9)) | 0); } } }
      // le soleil : dessiné à chaque image, plus bas

      banc = bancs(W, H); banc2 = bancs(W, H, 1); }
    g.drawImage(fondC, 0, 0);
    { const sx = Math.round(W * .8), sy = Math.round(H * .17), sr = Math.max(7, Math.round(H * .06)), tr = calme ? 0 : T * .04; // un soleil d'or : un halo doux qui respire et de larges rais de lumière très pâles
      g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = tr + i * TAU / 7 + (i % 2) * .2, l = Math.max(W, H) * 1.1, e = .07 + (i % 3) * .025; g.fillStyle = `rgba(255,214,120,${.05 + (i % 2) * .03})`; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - e) * l, sy + Math.sin(a - e) * l); g.lineTo(sx + Math.cos(a + e) * l, sy + Math.sin(a + e) * l); g.fill(); } g.restore();
      const resp = calme ? 0 : Math.sin(T * 1.3) * 1.2; g.globalCompositeOperation = 'lighter'; for (const [d, al, k] of [[sr * 2.8 + resp * 2, .1, '#ff9a20'], [sr * 2 + resp, .14, '#ffa830'], [sr * 1.45, .22, '#ffc050']]) { g.globalAlpha = al; for (let j = -Math.round(d); j <= d; j++) { const w = Math.sqrt(Math.max(0, d * d - j * j)) | 0; r(sx - w, sy + j, w * 2, 1, k); } } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      for (const [dd, k, o] of [[1, '#e8a32a', 0], [0, '#ffc843', 0], [-Math.round(sr * .25), '#ffdc6a', -1], [-Math.round(sr * .55), '#fff0b8', -2]]) { const R = sr + dd; for (let j = -R; j <= R; j++) { const w = Math.sqrt(Math.max(0, R * R - j * j)) | 0; r(sx - w + o, sy + j + o, w * 2, 1, k); } } }
    if (!sans) for (let i = 0; i < 6; i++) { const s = .5 + h1(i + .2) * .6, x = ((h1(i) * (W + 90) + (calme ? 0 : T * (3 + i % 3 * 2))) % (W + 90)) - 45, y = H * (.1 + h1(i + .5) * .32); for (const [dy, k] of [[1.5, '#cfe2f6'], [0, '#ffffff']]) { g.fillStyle = k; for (const [a, b, R0] of [[0, 0, 8], [11, -4, 11], [25, -1, 9], [36, 2, 6], [-9, 3, 5]]) { const R = R0 * s; for (let j = -R; j < R * .55; j++) { const w = Math.sqrt(R * R - j * j); g.fillRect(x + a * s - w | 0, y + b * s + j + dy | 0, w * 2 | 0, 1); } } } }
    const e = 1 - (1 - borne(p)) ** 2, e2 = 1 - (1 - borne(p * 1.15 - .1)) ** 2.6, o = calme ? 0 : Math.sin(T * .9) * 2, o2 = calme ? 0 : Math.sin(T * .63 + 2) * 3; if (!sans) { g.drawImage(banc, Math.round(-e * W * .52 + o), 0); g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(banc2, Math.round(-e2 * W * .6 + o2), Math.round(o2 * .7)); g.restore(); } // les deux bancs ne sont pas pareils et ne s'écartent pas au même rythme
    for (let i = 0; i < 12; i++) { const x = Math.round(W / 2 + (i - 5.5) * 9), y = Math.round(H * .86), on = p * 12 > i + .01; if (on) { r(x - 2, y, 5, 1, '#f0b93a'); r(x, y - 2, 1, 5, '#f0b93a'); r(x - 1, y - 1, 3, 3, '#ffd24a'); r(x, y, 1, 1, '#fff6d0'); } else { r(x - 1, y, 3, 1, '#8fb4dc'); r(x, y - 1, 1, 3, '#8fb4dc'); } } return '';
  }

  window.cielChargement = (g, W, H, p, t) => ciel(g, W, H, p, t, 1); // le ciel du chargement, sans les nuages : le grand écran des platines s'en sert en attendant le spectacle
  // ---------- plein écran : pendant que la page arrive ----------
  let V = null, c, g, nom, vu = 0, bouge = -1, dernier = 0, fini = false, aller = null, ech = 3; const lisS = k => { try { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v; } catch { return null; } };
  function ouvre(fondu) {
    if (V) return; V = document.createElement('div'); V.setAttribute('role', 'progressbar'); V.setAttribute('aria-label', 'Chargement'); V.style.cssText = 'position:fixed;inset:0;z-index:99999;background:' + (nb ? '#000' : '#58a9ea') + ';visibility:visible;overflow:hidden;cursor:progress'; c = document.createElement('canvas'); c.style.cssText = 'position:absolute;left:0;top:0;image-rendering:pixelated'; nom = document.createElement('p'); nom.style.cssText = 'position:absolute;left:0;right:0;top:5%;margin:0;text-align:center;color:#ffd24a;font-size:min(44px,8vw,9vh);line-height:1.1;opacity:0'; V.append(c, nom); g = c.getContext('2d'); R.append(V); taille(); if (fondu && !calme && V.animate) V.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
  }
  const taille = () => { if (!V) return; ech = Math.max(1, Math.round(Math.min(innerWidth, innerHeight) / 300)); c.width = Math.ceil(innerWidth / ech); c.height = Math.ceil(innerHeight / ech); c.style.width = `${c.width * ech}px`; c.style.height = `${c.height * ech}px`; }; addEventListener('resize', taille);
  const ferme = () => { const v = V; V = null; if (!v) return; if (calme || !v.animate) return v.remove(); v.style.pointerEvents = 'none'; v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' }).onfinish = () => v.remove(); setTimeout(() => v.remove(), 650); };
  function secours() { if (V.querySelector('button')) return; const b = document.createElement('button'); b.textContent = 'La connexion est lente. Recharger'; b.style.cssText = 'position:absolute;left:50%;bottom:5%;transform:translateX(-50%);font:20px "Jersey 20",system-ui,sans-serif;padding:8px 16px;border-radius:0;cursor:pointer;' + (nb ? 'border:3px solid #fff;background:#000;color:#fff' : 'border:3px solid #10203c;background:#f0b93a;color:#10203c'); b.onclick = () => location.reload(); V.append(b); }
  const pret = () => R.classList.contains('pret') && document.querySelector('main,iframe')?.matches('iframe,:not(:empty)'), police = () => lettres;
  // même quand la page arrive vite, on laisse aux nuages le temps de s'écarter (MINI)
  const suite = lisS('ciel'), debut = performance.now(), MINI = suite ? 1100 : 700; let visible = !!suite, der = 0; vu = suite ? +suite : 0;
  const tour = t => {
    if (!V) return; requestAnimationFrame(tour); const reel = aller ? aller.p : Math.min(1, vus.size / total); if (reel !== bouge) { bouge = reel; dernier = t; V.querySelector('button')?.remove(); } if (t - dernier > 25000) secours();
    if (fini && !aller) return ferme(); if (t - der < 50) return; der = t; const pr = !aller && pret(); vu = Math.max(vu, Math.min(pr ? 1 : reel * .97, vu + (pr ? .07 : .05))); if (pr && vu >= .995 && t - debut > MINI) fini = true;
    const q = ciel(g, c.width, c.height, Math.min(vu, borne((t - debut) / MINI)), Date.now()); V.setAttribute('aria-valuenow', Math.round(vu * 100)); if (police()) { if (nom.textContent !== q) nom.textContent = q; nom.style.fontFamily = 'Constellation'; nom.style.opacity = calme ? 1 : borne(((Date.now() % CY) / CY - .3) * 6) * borne((.97 - (Date.now() % CY) / CY) * 12); }
  };
  ouvre(); dernier = debut; requestAnimationFrame(tour); setInterval(() => { if (V && !aller && document.hidden && pret()) ferme(); }, 500); // onglet caché : requestAnimationFrame dort

  // ---------- on part vers une autre page ----------
  // Le ciel s'ouvre au moment du clic, et la page suivante est demandée derrière lui avant d'y aller : certains navigateurs figent l'écran dès que le changement de page commence.
  const peint = () => new Promise(r => { requestAnimationFrame(() => setTimeout(r, 30)); setTimeout(r, 150); }), attend = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
  async function pars(href) {
    if (aller) return; const u = new URL(href, location.href), A = aller = { p: 0 }; fini = false; vu = 0; bouge = -1; dernier = performance.now(); const t0 = performance.now(); ouvre(true); requestAnimationFrame(tour); dispatchEvent(new Event('arena:depart')); await peint(); // la musique s'éteint en fondu avant de partir
    try {
      const propre = new URL(u); propre.search = propre.hash = ''; const la = window.caches && await attend(caches.match(propre.href).catch(() => null), 400);
      if (!la) { A.p = .1; await attend(fetch(propre.href).then(r => r.text()), 20000); } // ses autres fichiers se comptent une fois là-bas, sous le même ciel
    } catch { }
    A.p = .2; try { sessionStorage.setItem('ciel', String(Math.max(.05, Math.min(.2, vu)))); } catch { } await new Promise(r => setTimeout(r, Math.max(0, 340 - (performance.now() - t0)))); location.assign(u.href); setTimeout(reste, 15000);
  }
  const reste = () => { if (aller) { aller = null; ferme(); lisS('ciel'); dispatchEvent(new Event('arena:reste')); } }; window.pars = pars;
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || a.target || a.hasAttribute('download') || a.origin !== location.origin || a.pathname === location.pathname && a.hash || a.href === location.href) return; e.preventDefault(); pars(a.href); }); addEventListener('pageshow', e => e.persisted && reste());

  // ---------- petit ciel dans un coin : les autres pages se préparent ----------
  let n = null, off; window.rondCoin = { petit(p) { // p : de 0 à 1, ou null quand c'est fini
    clearTimeout(off); const d = q => { if (!n) return; const G = n.getContext('2d'), a = performance.now() / 160; G.clearRect(0, 0, 40, 40); G.lineCap = 'round'; for (const [c, w, o] of [['rgba(16,32,60,.35)', 6, 1], ['#fff', 4, 0]]) { G.strokeStyle = c; G.lineWidth = w; G.beginPath(); G.arc(20 + o, 20 + o, 13, a, a + 4.4); G.stroke(); } }; // un simple cercle de chargement blanc
    if (p === null) { if (n) { d(1); off = setTimeout(() => { n.remove(); n = null; }, 1500); } return; } if (!n) { n = document.createElement('canvas'); n.width = n.height = 40; n.setAttribute('role', 'img'); n.setAttribute('aria-label', 'Les autres pages se préparent'); n.className = 'rond-coin'; document.body.append(n); const m = n, tourne = () => { if (!m.isConnected) return; d(); requestAnimationFrame(tourne); }; requestAnimationFrame(tourne); } d(p);
  } };
})();
