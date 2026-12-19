// Garde le site sur l'appareil : sans réseau, une page déjà ouverte une fois se recharge avec tout ce qu'elle avait.
// Les fichiers de code portent leur version (?v=N) : la copie gardée suffit. Les pages et les données viennent du réseau, et de la copie s'il ne répond pas.
const NOM = 'arena-1', ATTEND = 5000;
addEventListener('install', () => skipWaiting()); addEventListener('activate', e => e.waitUntil(clients.claim()));
const version = u => /^\d{1,6}$/.test(u.searchParams.get('v') || '') ? u.searchParams.get('v') : null, cle = h => { const u = new URL(h); u.hash = ''; if (!version(u)) u.search = ''; return u.href; }; // ni code de joueur ni récompense dans la mémoire du navigateur
const vieille = async r => new Response(await r.blob(), { status: 200, headers: { 'content-type': r.headers.get('content-type') || 'text/plain', 'x-hors-ligne': '1' } });
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const C = await caches.open(NOM), k = cle(u.href), la = await C.match(k); if (version(u) && la) return la;
    const net = fetch(e.request).then(r => { if (r.ok && e.request.mode !== 'navigate') C.put(k, r.clone()).catch(() => { }); return r; });
    if (!la) return net; net.catch(() => { }); let m; try { const r = await Promise.race([net, new Promise((_, non) => m = setTimeout(non, ATTEND))]); if (r.status < 500) return r; } catch { } finally { clearTimeout(m); } return vieille(la);
  })());
});
// la page, une fois ouverte, donne la liste de ce qu'elle a chargé. Elle n'est gardée que si tout y est : une copie est toujours complète.
addEventListener('message', e => { if (e.data?.t === 'garde') e.waitUntil(garde(e.data)); });
async function garde({ page, urls, v }) {
  const C = await caches.open(NOM); try {
    await Promise.all([...new Set(urls.map(cle))].map(async k => { if (version(new URL(k)) && await C.match(k)) return; const r = await fetch(k, version(new URL(k)) ? {} : { cache: 'no-cache' }); if (!r.ok) { if (version(new URL(k))) throw 0; return; } await C.put(k, r); }));
    const r = await fetch(page, { cache: 'no-cache' }), t = await r.clone().text(); if (!r.ok || !t.includes(`?v=${v}"`)) return; await C.put(cle(page), r);
    for (const q of await C.keys()) { const u = new URL(q.url), w = version(u); if (w && w !== v) C.delete(q); else if (!w && /\/$|\.html$/.test(u.pathname) && !(await (await C.match(q)).text()).includes(`?v=${v}"`)) C.delete(q); } // une seule version à la fois
  } catch { }
}
