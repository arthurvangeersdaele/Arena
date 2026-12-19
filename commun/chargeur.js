// Le Parthénon qui se construit pendant les chargements. Ce fichier est recopié dans chaque page par outils/version.py : il s'affiche avant tout le reste.
// Il demande d'un coup tous les fichiers de la page (au lieu de les découvrir un par un) et compte ceux qui sont arrivés.
(() => {
  const L = /*LISTE*/{}, R = document.documentElement, q = new URLSearchParams(location.search).get('appareil'), tel = q ? q === 'telephone' : /Mobi|iPhone|iPod|Android.+Mobile/i.test(navigator.userAgent), sw = navigator.serviceWorker?.controller, mode = sw ? 'default' : 'no-cache';
  const lien = (rel, href, o) => document.head.append(Object.assign(document.createElement('link'), { rel, href }, o)), abs = u => new URL(u, location.href).href, vus = new Set(), A = [...L.m, ...(tel ? L.tel : L.pc) || []], D = window.donnees = {};
  const css = window.styleCharge = new Promise(ok => lien('stylesheet', L.css, { onload: ok, onerror: ok })); for (const u of A) lien('modulepreload', u); for (const u of L.p) lien('preload', u, { as: 'font', crossOrigin: '' });
  for (const n of L.d || []) { const t = n.endsWith('.txt'); D[n] = fetch(t ? `${n}?v=${Date.now()}` : `data/${n}.json`, { cache: mode === 'default' ? mode : t ? 'no-store' : mode }); D[n].then(() => vus.add(n), () => { }); }
  const X = new Set([L.css, ...A, ...L.p].map(abs)), total = X.size + (L.d || []).length; try { new PerformanceObserver(l => l.getEntries().forEach(e => X.has(e.name) && vus.add(e.name))).observe({ type: 'resource', buffered: true }); } catch { }

  // ---------- le temple : une liste de pierres, posées de bas en haut ----------
  const P = []; for (const [y, a, b] of [[48, 4, 60], [45, 7, 57], [42, 10, 54]]) for (let x = a; x < b; x += 8) P.push([x, y, Math.min(8, b - x), 3, 0]);
  for (let k = 0; k < 6; k++) for (let i = 0; i < 6; i++) P.push(i < 5 ? [12 + k * 7.2, 38 - i * 4, 4, 4, 1] : [11 + k * 7.2, 19, 6, 3, 2]);
  for (let x = 10; x < 54; x += 11) P.push([x, 15, 11, 4, 0]); for (let k = 0; k < 4; k++) P.push([10 + k * 11, 11, 11, 4, 3]); for (let i = 0; i < 5; i++) P.push([9 + i * 4.6, 9 - i * 2, 46 - i * 9.2, 2, 4]); P.push([30, -2, 4, 3, 5]);
  const C = [['#f7f1dd', '#fffdf2', '#cdbd92'], ['#efe6cb', '#fffdf2', '#c3b184'], ['#f7f1dd', '#fffdf2', '#b9a67c'], ['#2f6fc4', '#6fb0f0', '#f0bf45'], ['#f2e8cc', '#fffdf2', '#c9b88c'], ['#f0bf45', '#fff0b0', '#a66d14']], E = '#10203c';
  const N = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111', '101001010100101'];
  function dessine(g, p, t, chiffres) { // p de 0 à 1 ; t en secondes
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y) + 8, Math.round(w), Math.round(h)); }, n = Math.min(P.length, Math.floor(p * P.length + .001)), bloc = ([x, y, w, h, k], o = 0) => { r(x - 1, y - 1 + o, w + 2, h + 2, E); }, peau = ([x, y, w, h, k], o = 0) => { const c = C[k]; r(x, y + o, w, h, c[0]); r(x, y + o, w, 1, c[1]); r(x + w - 1, y + o, 1, h, c[2]); if (k === 1) r(x + 1, y + o, 1, h, c[2]); if (k === 3) for (let i = 1; i < w - 1; i += 4) r(x + i, y + o, 1, h, c[2]); };
    g.clearRect(0, 0, 80, 74); r(0, 51, 80, 2, '#5f8f2c'); r(0, 51, 80, 1, '#9cc44a'); r(0, 53, 80, 1, E); const F = P.slice(0, n); F.forEach(b => bloc(b)); F.forEach(b => peau(b));
    if (n < P.length) { // la grue apporte la pierre suivante
      const b = P[n], u = (t * .9) % 1, m = b[0] + b[2] / 2, X = 70 + (m - 70) * Math.min(1, u * 1.8), bas = u < .55 ? 2 : 2 + (b[1] - 5) * (u - .55) / .45, s = [X - Math.min(b[2], 12) / 2, Math.max(bas, 0) + 2, Math.min(b[2], 12), b[3], b[4]];
      r(69, -6, 4, 57, E); r(70, -5, 2, 56, '#a5713e'); r(66, 49, 10, 3, E); r(67, 49, 8, 2, '#7a4a26'); r(X - 1, -7, 74 - X, 3, E); r(X, -6, 72 - X, 1, '#c98b4e'); r(X, -4, 1, s[1] + 4, '#f0e2b8'); bloc(s); peau(s);
    }
    if (chiffres) { const T = [...String(Math.round(p * 100))].map(Number).concat(10); let x = 32 - T.length * 4 + 1; for (const o of [1, 0]) T.forEach((d, i) => [...N[d]].forEach((c, k) => { if (c === '1') { const a = x + i * 8 + k % 3 * 2, b = 56 + (k / 3 | 0) * 2; o ? r(a - 1, b - 1, 4, 4, E) : r(a, b, 2, 2, '#ffd24a'); } })); }
  }
  const toile = () => { const c = document.createElement('canvas'); c.width = 80; c.height = 76; c.style.imageRendering = 'pixelated'; return c; }, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- plein écran : pendant que la page arrive ----------
  let V = null, c, g, vu = 0, bouge = 0, dernier = 0, fini = false, aller = false;
  function ouvre() {
    if (V) return; V = document.createElement('div'); V.setAttribute('role', 'progressbar'); V.setAttribute('aria-label', 'Chargement'); V.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-content:center;justify-items:center;gap:20px;background:linear-gradient(#1f68bf 0 18%,#2f78cf 18% 38%,#4a93de 38% 60%,#6fb0ee 60% 82%,#93c9f6 82%);visibility:visible';
    c = toile(); c.style.width = 'min(480px,84vw,90vh)'; c.style.opacity = 0; g = c.getContext('2d'); V.append(c); R.append(V);
  }
  const ferme = () => { V?.remove(); V = null; };
  function secours() { if (V.querySelector('button')) return; const b = document.createElement('button'); b.textContent = 'La connexion est lente. Recharger'; b.style.cssText = 'font:20px "Jersey 20",system-ui,sans-serif;padding:8px 16px;border:3px solid #10203c;background:#f0b93a;color:#10203c;border-radius:0;cursor:pointer'; b.onclick = () => location.reload(); V.append(b); }
  let debut = performance.now(); const pret = () => R.classList.contains('pret') && document.querySelector('main,iframe')?.matches('iframe,:not(:empty)');
  const tour = t => {
    if (!V) return; const reel = aller ? 0 : Math.min(1, vus.size / total); if (vus.size !== bouge) { bouge = vus.size; dernier = t; V.querySelector('button')?.remove(); } if (!aller && t - dernier > 25000) secours();
    if (!aller && pret()) fini = true; vu = fini ? Math.min(1, vu + .09) : Math.min(reel * .98, vu + .02); if (t - debut > 250) c.style.opacity = 1; if (fini && (c.style.opacity == 0 || vu >= 1)) return ferme();
    dessine(g, vu, calme ? .3 : t / 1000, !aller); V.setAttribute('aria-valuenow', Math.round(vu * 100)); requestAnimationFrame(tour);
  };
  ouvre(); dernier = debut; requestAnimationFrame(tour); setInterval(() => { if (V && !aller && document.hidden && pret()) ferme(); }, 500); // onglet caché : requestAnimationFrame dort

  // ---------- on part vers une autre page : elle peut mettre du temps à répondre ----------
  let part; const va = () => { clearTimeout(part); part = setTimeout(() => { if (V) return; aller = true; fini = false; vu = 0; debut = 0; ouvre(); requestAnimationFrame(tour); part = setTimeout(reste, 20000); }, 300); }, reste = () => { clearTimeout(part); if (aller) { aller = false; ferme(); } };
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (a && !e.defaultPrevented && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !a.target && !a.hasAttribute('download') && a.origin === location.origin && a.pathname !== location.pathname) va(); }); addEventListener('beforeunload', va); addEventListener('pageshow', e => e.persisted && reste());

  // ---------- petit temple dans un coin : les autres pages se préparent ----------
  let n = null, off; window.temple = { petit(p) { // p : de 0 à 1, ou null quand c'est fini
    clearTimeout(off); if (p === null) { if (n) { dessine(n.getContext('2d'), 1, 0); off = setTimeout(() => { n.remove(); n = null; }, 1500); } return; }
    if (!n) { n = toile(); n.setAttribute('role', 'img'); n.setAttribute('aria-label', 'Les autres pages se préparent'); n.className = 'petit-temple'; document.body.append(n); } dessine(n.getContext('2d'), p, performance.now() / 1000);
  } };
})();
