// Le ciel des chargements : des étoiles s'allument, des lignes les relient, et une figure de la mythologie grecque apparaît dedans. Ce fichier est recopié dans chaque page par outils/version.py : il s'affiche avant tout le reste.
// Il demande d'un coup tous les fichiers de la page (au lieu de les découvrir un par un) et compte ceux qui sont arrivés.
(() => {
  const L = /*LISTE*/{}, R = document.documentElement, q = new URLSearchParams(location.search).get('appareil'), tel = q ? q === 'telephone' : /Mobi|iPhone|iPod|Android.+Mobile/i.test(navigator.userAgent), sw = navigator.serviceWorker?.controller, mode = sw ? 'default' : 'no-cache';
  const lien = (rel, href, o) => document.head.append(Object.assign(document.createElement('link'), { rel, href }, o)), abs = u => new URL(u, location.href).href, vus = new Set(), A = [...L.m, ...(tel ? L.tel : L.pc) || []], D = window.donnees = {};
  let lettres = false; try { const u = L.p.find(x => /caesar/i.test(x)) || L.p[0], ff = new FontFace('Constellation', `url(${u})`); ff.load().then(() => { document.fonts.add(ff); lettres = true; }, () => { }); } catch { } // les noms des figures
  const css = window.styleCharge = new Promise(ok => lien('stylesheet', L.css, { onload: ok, onerror: ok })); for (const u of A) lien('modulepreload', u); for (const u of L.p) lien('preload', u, { as: 'font', crossOrigin: '' });
  for (const n of L.d || []) { const t = n.endsWith('.txt'); D[n] = fetch(t ? `${n}?v=${Date.now()}` : `data/${n}.json`, { cache: mode === 'default' ? mode : t ? 'no-store' : mode }); D[n].then(() => vus.add(n), () => { }); }
  const X = new Set([L.css, ...A, ...L.p].map(abs)), total = X.size + (L.d || []).length; try { new PerformanceObserver(l => l.getEntries().forEach(e => X.has(e.name) && vus.add(e.name))).observe({ type: 'resource', buffered: true }); } catch { }

  // ---------- les constellations : des tracés dans un carré de 100 × 100 ----------
  // « p » : contours remplis ; « l » : traits ; « t » : traits épais (cous, serpents), avec leur épaisseur
  const o = (x, y, r) => Array.from({ length: 8 }, (_, i) => `${x + Math.round(Math.cos(i * .785) * r)},${y + Math.round(Math.sin(i * .785) * r)}`).join(' '), mir = l => [...l, ...l.map(s => s.split(' ').map(q => { const [x, y] = q.split(','); return `${100 - x},${y}`; }).join(' '))];
  const F = [
    ['Pégase', ['91,31 85,20 79,17 77,9 72,17 63,27 56,40 42,45 29,45 21,50 12,62 5,80 17,72 24,60 25,68 16,78 21,94 28,94 24,80 37,67 53,66 64,61 79,58 76,71 84,73 89,55 73,50 75,40 81,35 89,37'], ['82,24 84,24'], [], ['60,41 48,36 34,24 22,3 34,9 35,1 46,10 49,4 58,17 64,30']],
    ["La lyre d'Orphée", ['36,92 23,78 18,56 24,36 18,20 9,18 12,9 25,11 33,30 29,54 34,70 44,77 56,77 66,70 71,54 67,30 75,11 88,9 91,18 82,20 76,36 82,56 77,78 64,92'], ['42,31 44,77', '50,31 50,77', '58,31 56,77'], [], ['20,25 80,25 80,31 20,31']],
    ["L'Argo", ['3,40 11,46 19,60 81,60 88,46 98,34 95,52 84,72 68,80 32,80 16,72 6,56'], ['50,3 50,60', '30,79 20,95', '43,80 33,96', '56,80 46,96', '69,79 59,95', '28,32 73,32', '50,3 60,6 50,9', '12,55 15,55'], [], ['28,14 72,14 77,32 72,51 28,51 24,32']],
    ['Le Minotaure', ['31,34 15,31 4,17 7,2 14,16 27,22 39,21 50,18 61,21 73,22 86,16 93,2 96,17 85,31 69,34 84,35 80,46 68,44 66,61 61,74 62,87 55,93 45,93 38,87 39,74 34,61 32,44 20,46 16,35'], ['36,46 46,51 38,53 36,46', '64,46 54,51 62,53 64,46', '43,82 46,84', '57,82 54,84', '45,86 46,97 54,97 55,86', '44,26 50,36 56,26'], []],
    ["La chouette d'Athéna", ['22,5 35,17 50,14 65,17 78,5 79,28 86,52 80,74 64,89 36,89 20,74 14,52 21,28'], [o(37, 34, 12), o(63, 34, 12), o(37, 34, 4), o(63, 34, 4), '46,43 54,43 50,54 46,43', '40,62 45,67 50,62 55,67 60,62', '40,73 45,78 50,73 55,78 60,73', '22,46 30,64 28,80', '78,46 70,64 72,80', '40,89 36,97', '44,89 46,97', '56,89 54,97', '60,89 64,97'], []],
    ["L'Hydre de Lerne", ['30,98 20,90 30,78 50,74 70,78 80,90 70,98'], ['16,18 18,18', '47,8 49,8', '84,18 82,18'], [[8, '40,84 26,70 22,54 32,42 27,26 18,20'], [8, '50,84 52,66 45,50 53,36 49,20 48,12'], [8, '60,84 74,70 78,54 68,42 73,26 82,20'], [5, '76,92 90,90 96,80 92,70']], ['26,12 14,11 3,20 16,24 5,28 22,30', '57,14 52,2 40,1 33,8 45,12 36,16 48,20', '74,12 86,11 97,20 84,24 95,28 78,30']],
    ['Orion', ['40,25 55,24 60,28 86,29 86,35 60,36 56,46 60,60 68,74 70,94 61,94 59,78 48,64 40,78 30,94 21,92 31,74 39,58 39,46 35,38 24,36 19,29 25,25'], ['39,47 56,46', '78,4 89,14 95,31 90,50 79,60', '78,4 26,31 79,60', '24,32 99,32 94,28', '99,32 94,36'], [], [o(47, 14, 8)]],
    ['Méduse', ['33,42 36,30 50,24 64,30 67,42 64,60 57,73 50,78 43,73 36,60'], ['39,46 46,47 41,50 39,46', '61,46 54,47 59,50 61,46', '50,48 48,58 52,58', '43,65 50,63 57,65 50,69 43,65', '44,78 42,92', '56,78 58,92'], mir([[5, '37,34 27,36 23,26 12,27 7,20'], [5, '41,29 34,22 36,12 26,9 24,2'], [5, '34,46 24,46 21,56 11,55 5,62'], [5, '37,58 29,62 29,72 19,75 18,85']].map(a => a[1])).map(q => [5, q]).concat([[5, '50,26 46,16 53,9 49,1']])]
  ].map(([nom, p, l, t, p2 = []]) => { const q = s => s.split(' ').map(c => c.split(',').map(Number)); return { nom, p: [...p, ...p2].map(q), l: l.map(q), t: t.map(([w, s]) => [w, q(s)]) }; });
  const CY = 3600, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], h1 = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, calme = matchMedia('(prefers-reduced-motion: reduce)').matches, borne = v => Math.max(0, Math.min(1, v));
  // le remplissage d'une figure, en petits carrés : calculé une fois par taille
  let corpsC = {}, fondC = null; const pleins = {}; function plein(f, n) {
    const k = `${F.indexOf(f)} ${n}`; if (pleins[k]) return pleins[k]; const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), e = n / 100; g.scale(e, e); g.lineJoin = g.lineCap = 'round'; for (const p of f.p) { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); } for (const [w, p] of f.t) { g.lineWidth = w; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); }
    const d = g.getImageData(0, 0, n, n).data, l = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 110) l.push([x, y, (d[((y - 1) * n + x) * 4 + 3] || 0) < 110 || y === 0]); return pleins[k] = l;
  }
  // une figure à l'instant u (0 à 1) : étoiles, puis lignes, puis le corps
  function figure(g, f, X, Y, n, u, T) {
    const e = n / 100, P = [...f.p.map(p => [...p, p[0]]), ...f.t.map(t => t[1]), ...f.l], fin = 1 - borne((u - .9) / .1), r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, corps = borne((u - .34) / .26) * 16 * fin; if (fin <= 0) return;
    const niv = Math.ceil(corps); if (niv > 0) { const k = `${f.nom} ${n}`; if (corpsC.k !== k || corpsC.niv !== niv) { corpsC = { k, niv, c: document.createElement('canvas') }; corpsC.c.width = corpsC.c.height = n; const q = corpsC.c.getContext('2d'); for (const [x, y, haut] of plein(f, n)) if (B4[(x & 3) + (y & 3) * 4] < niv) { q.fillStyle = haut ? '#8fb4f0' : ['#4a70c4', '#3c5eb0', '#304f9c', '#264285'][Math.max(0, Math.min(3, Math.floor(y / n * 4.4 - .7 + B4[(x & 3) + (y & 3) * 4] / 16)))]; q.fillRect(x, y, 1, 1); } } g.drawImage(corpsC.c, X, Y); }
    P.forEach((p, i) => { const a = borne((u - .05 - i / P.length * .18) / .22), L = p.slice(1).map((q, k) => Math.hypot(q[0] - p[k][0], q[1] - p[k][1])), tot = L.reduce((s, v) => s + v, 0) * a; let d = 0; for (let k = 0; k < L.length && d < tot; k++) { const m = Math.max(1, Math.ceil(L[k] * e)), z = Math.min(1, (tot - d) / (L[k] || 1)); for (let s = 0; s <= m * z; s++) { const x = X + (p[k][0] + (p[k + 1][0] - p[k][0]) * s / m) * e, y = Y + (p[k][1] + (p[k + 1][1] - p[k][1]) * s / m) * e; if (fin > .5 || s % 2) r(x, y, 1, 1, corps > 8 ? '#e6f0ff' : '#9fc0f5'); } d += L[k]; } });
    const E = [...f.p, ...f.t.map(t => t[1])].flat(); E.forEach(([x, y], i) => { if (i % 2 && E.length > 26) return; const v = borne((u - h1(i) * .2) / .04) * fin; if (v < .5) return; const b = calme || Math.sin(T * 5 + i * 2.1) > -.3, a = X + x * e, q = Y + y * e; r(a - 1, q, 3, 1, '#ffffff'); r(a, q - 1, 1, 3, '#ffffff'); if (b && i % 3 === 0) { r(a - 2, q, 5, 1, '#ffe9a0'); r(a, q - 2, 1, 5, '#ffe9a0'); r(a, q, 1, 1, '#ffffff'); } });
  }
  // le ciel entier ; p : avancement de 0 à 1, en rangée d'étoiles
  function ciel(g, W, H, p, t) {
    const T = calme ? 2.2 : t / 1000, r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }, N = ['#070b22', '#0a1030', '#0e173f', '#13204f', '#1a2b63'], nb = W * H / 260;
    if (!fondC || fondC.width !== W || fondC.height !== H) { fondC = document.createElement('canvas'); fondC.width = W; fondC.height = H; const q = fondC.getContext('2d'), R = (x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); }; N.forEach((c, i) => { const y = Math.round(H * i / 5); R(0, y, W, Math.ceil(H / 5) + 1, c); if (i) for (let x = 0; x < W; x += 2) R(x + (i & 1), y - 1, 1, 1, c); }); for (let i = 0; i < nb; i++) R(h1(i) * W, h1(i + .37) * H, 1, 1, i % 9 ? '#5670b2' : '#b4c8f2'); }
    g.drawImage(fondC, 0, 0); for (let i = 0; i < nb; i += 5) { const x = h1(i) * W, y = h1(i + .37) * H, b = Math.sin(T * (1 + h1(i + .7) * 2.5) + i * 1.7); if (b > .3) { r(x, y, 1, 1, '#ffffff'); if (i % 4 === 0 && b > .6) { r(x - 1, y, 3, 1, '#dfe9ff'); r(x, y - 1, 1, 3, '#dfe9ff'); } } }
    const s = (T * .21) % 1; if (s < .12 && !calme) { const x = W * (.15 + h1(Math.floor(T * .21)) * .6) + s * W * 2, y = H * .08 + s * H * 1.4; for (let i = 0; i < 12; i++) r(x - i * 1.6, y - i, 1, 1, i < 3 ? '#ffffff' : i < 7 ? '#a9c2f2' : '#5f7cc0'); }
    const n = Math.round(Math.min(W * .74, H * .6)), X = Math.round((W - n) / 2), Y = Math.round(H * .46 - n / 2), k = calme ? 0 : Math.floor(t / CY) % F.length; figure(g, F[k], X, Y, n, calme ? .7 : (t % CY) / CY, T);
    if (p !== null) for (let i = 0; i < 12; i++) { const x = Math.round(W / 2 + (i - 5.5) * 9), y = Math.round(H * .46 + n / 2 + Math.min(34, H * .13)), on = p * 12 > i + .01; if (on) { r(x - 2, y, 5, 1, '#ffd24a'); r(x, y - 2, 1, 5, '#ffd24a'); r(x - 1, y - 1, 3, 3, '#ffd24a'); r(x, y, 1, 1, '#fff6d0'); } else r(x, y, 1, 1, '#6d86c6'); } return F[k].nom;
  }

  // ---------- plein écran : pendant que la page arrive ----------
  let V = null, c, g, nom, vu = 0, bouge = -1, dernier = 0, fini = false, aller = null, ech = 3; const lisS = k => { try { const v = sessionStorage.getItem(k); sessionStorage.removeItem(k); return v; } catch { return null; } };
  function ouvre() {
    if (V) return; V = document.createElement('div'); V.setAttribute('role', 'progressbar'); V.setAttribute('aria-label', 'Chargement'); V.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0e173f;visibility:visible;overflow:hidden;cursor:progress'; c = document.createElement('canvas'); c.style.cssText = 'position:absolute;left:0;top:0;image-rendering:pixelated'; nom = document.createElement('p'); nom.style.cssText = 'position:absolute;left:0;right:0;top:5%;margin:0;text-align:center;color:#ffd24a;font-size:min(44px,8vw,9vh);line-height:1.1;opacity:0'; V.append(c, nom); g = c.getContext('2d'); R.append(V); taille();
  }
  const taille = () => { if (!V) return; ech = Math.max(2, Math.round(Math.min(innerWidth, innerHeight) / 230)); c.width = Math.ceil(innerWidth / ech); c.height = Math.ceil(innerHeight / ech); c.style.width = `${c.width * ech}px`; c.style.height = `${c.height * ech}px`; }; addEventListener('resize', taille);
  const ferme = () => { const v = V; V = null; if (!v) return; if (calme || !v.animate) return v.remove(); v.style.pointerEvents = 'none'; v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'steps(6)', fill: 'forwards' }).onfinish = () => v.remove(); setTimeout(() => v.remove(), 400); };
  function secours() { if (V.querySelector('button')) return; const b = document.createElement('button'); b.textContent = 'La connexion est lente. Recharger'; b.style.cssText = 'position:absolute;left:50%;bottom:5%;transform:translateX(-50%);font:20px "Jersey 20",system-ui,sans-serif;padding:8px 16px;border:3px solid #10203c;background:#f0b93a;color:#10203c;border-radius:0;cursor:pointer'; b.onclick = () => location.reload(); V.append(b); }
  const pret = () => R.classList.contains('pret') && document.querySelector('main,iframe')?.matches('iframe,:not(:empty)'), police = () => lettres;
  const suite = lisS('ciel'), debut = performance.now(), MINI = suite ? 120 : 0; let visible = !!suite, der = 0; vu = suite ? +suite : 0;
  const tour = t => {
    if (!V) return; requestAnimationFrame(tour); const reel = aller ? aller.p : Math.min(1, vus.size / total); if (reel !== bouge) { bouge = reel; dernier = t; V.querySelector('button')?.remove(); } if (t - dernier > 25000) secours();
    if (!aller && pret() && t - debut > MINI) fini = true; vu = fini ? 1 : Math.max(vu, Math.min(reel * .97, vu + .05)); if (fini && !aller) return ferme(); if (t - der < 50) return; der = t;
    const q = ciel(g, c.width, c.height, vu, Date.now()); V.setAttribute('aria-valuenow', Math.round(vu * 100)); if (police()) { if (nom.textContent !== q) nom.textContent = q; nom.style.fontFamily = 'Constellation'; nom.style.opacity = calme ? 1 : borne(((Date.now() % CY) / CY - .3) * 6) * borne((.97 - (Date.now() % CY) / CY) * 12); }
  };
  ouvre(); dernier = debut; requestAnimationFrame(tour); setInterval(() => { if (V && !aller && document.hidden && pret()) ferme(); }, 500); // onglet caché : requestAnimationFrame dort

  // ---------- on part vers une autre page ----------
  // Le ciel s'ouvre au moment du clic, et la page suivante est demandée derrière lui avant d'y aller : certains navigateurs figent l'écran dès que le changement de page commence.
  const peint = () => new Promise(r => { requestAnimationFrame(() => setTimeout(r, 30)); setTimeout(r, 150); }), attend = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
  async function pars(href) {
    if (aller) return; const u = new URL(href, location.href), A = aller = { p: 0 }; fini = false; vu = 0; bouge = -1; dernier = performance.now(); ouvre(); requestAnimationFrame(tour); await peint();
    try {
      const propre = new URL(u); propre.search = propre.hash = ''; const la = window.caches && await attend(caches.match(propre.href).catch(() => null), 400);
      if (!la) { A.p = .1; await attend(fetch(propre.href).then(r => r.text()), 20000); } // ses autres fichiers se comptent une fois là-bas, sous le même ciel
    } catch { }
    A.p = .2; try { sessionStorage.setItem('ciel', String(Math.max(.05, Math.min(.2, vu)))); } catch { } location.assign(u.href); setTimeout(reste, 15000);
  }
  const reste = () => { if (aller) { aller = null; ferme(); lisS('ciel'); } }; window.pars = pars;
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || a.target || a.hasAttribute('download') || a.origin !== location.origin || a.pathname === location.pathname && a.hash || a.href === location.href) return; e.preventDefault(); pars(a.href); }); addEventListener('pageshow', e => e.persisted && reste());

  // ---------- petit ciel dans un coin : les autres pages se préparent ----------
  let n = null, off; window.temple = { petit(p) { // p : de 0 à 1, ou null quand c'est fini
    clearTimeout(off); const d = q => { const G = n.getContext('2d'), f = F[1]; G.fillStyle = '#10203c'; G.fillRect(0, 0, 40, 40); G.fillStyle = '#131f4e'; G.fillRect(1, 1, 38, 38); for (let i = 0; i < 14; i++) { G.fillStyle = i % 3 ? '#4a61a3' : '#9db7ee'; G.fillRect(2 + h1(i) * 36 | 0, 2 + h1(i + .4) * 36 | 0, 1, 1); } figure(G, f, 5, 3, 30, .1 + q * .6, performance.now() / 1000); G.fillStyle = '#0a1030'; G.fillRect(4, 35, 32, 2); G.fillStyle = '#ffd24a'; G.fillRect(4, 35, Math.round(32 * q), 2); };
    if (p === null) { if (n) { d(1); off = setTimeout(() => { n.remove(); n = null; }, 1500); } return; } if (!n) { n = document.createElement('canvas'); n.width = n.height = 40; n.setAttribute('role', 'img'); n.setAttribute('aria-label', 'Les autres pages se préparent'); n.className = 'petit-temple'; document.body.append(n); } d(p);
  } };
})();
