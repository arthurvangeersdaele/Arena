// Le site entier est gardé sur l'appareil : une page s'ouvre tout de suite, puis les nouveautés arrivent en arrière-plan.
// - Pages et code : pris dans la copie. precache.json donne la version et une empreinte par fichier ; à chaque nouvelle version, seuls les fichiers changés sont téléchargés.
// - Une nouvelle version ne sert que quand elle est complète et vérifiée. L'avant-dernière reste, pour les pages encore ouvertes.
// - Données (json, txt) : la copie au démarrage, puis le réseau pour les relectures (cache: 'no-cache' ou 'no-store'), et la copie s'il ne répond pas.
const NOM = 'arena-2', ATTEND = 5000, META = new URL('__version', registration.scope).href, BINAIRE = /\.(woff2|png)$/;
addEventListener('install', () => skipWaiting()); addEventListener('activate', e => e.waitUntil(clients.claim()));
const version = u => /^\d{1,6}$/.test(u.searchParams.get('v') || '') ? u.searchParams.get('v') : null, cle = h => { const u = new URL(h); u.hash = ''; if (!version(u)) u.search = ''; u.pathname = u.pathname.replace(/\/index\.html$/, '/'); return u.href; }; // ni code de joueur ni récompense dans la mémoire du navigateur
// le type d'un fichier d'après son extension : un module servi en « text/plain » est refusé par Firefox
const TYPES = { js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', html: 'text/html; charset=utf-8', json: 'application/json', txt: 'text/plain; charset=utf-8', woff2: 'font/woff2', png: 'image/png', svg: 'image/svg+xml' }, typeDe = (u, r) => TYPES[new URL(u).pathname.split('.').pop()] || r?.headers.get('content-type') || 'text/plain';
const vieille = async (r, u = r.url, h = { 'x-hors-ligne': '1' }) => new Response(await r.blob(), { status: 200, headers: { 'content-type': typeDe(u || 'https://x/a', r), ...h } }), estPage = u => /\/$|\.html$/.test(u.pathname);
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /\/(precache\.json|sw\.js)$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const C = await caches.open(NOM), k = cle(u.href), la = await C.match(k), code = version(u) && /\.(m?js|css)$/.test(u.pathname), frais = ['no-cache', 'no-store', 'reload'].includes(e.request.cache) && !code && !estPage(u) && !BINAIRE.test(u.pathname);
    if (la && !frais) return /\.m?js$/.test(u.pathname) && !/javascript/.test(la.headers.get('content-type') || '') ? vieille(la, u.href, {}) : la; if (!la) presse = Date.now(); const net = fetch(e.request).then(r => { if (r.ok && !estPage(u)) C.put(k, r.clone()).catch(() => { }); return r; }); if (!la) return net;
    net.catch(() => { }); let m; try { const r = await Promise.race([net, new Promise((_, non) => m = setTimeout(non, ATTEND))]); if (r.status < 500) return r; } catch { } finally { clearTimeout(m); } return vieille(la, u.href);
  })());
});
addEventListener('message', e => { if (['tout', 'garde'].includes(e.data?.t)) e.waitUntil(tout(e.data)); });

// ---------- tout précharger ----------
let enCours = null, dernier = {}, presse = 0; const dort = ms => new Promise(r => setTimeout(r, ms)); const dis = async m => { for (const c of await clients.matchAll({ type: 'window' })) c.postMessage({ t: 'charge', ...m }); };
const hex = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12), empreinte = async (r, bin) => hex(bin ? await r.arrayBuffer() : new TextEncoder().encode((await r.text()).replace(/\?v=\d+/g, '')));
function tout(m) { const base = registration.scope, u = new URL(m.page).pathname.slice(new URL(base).pathname.length).split('/').slice(0, -1)[0] || '', q = `${u} ${!!m.tel}`; if (enCours) return enCours; const bref = Date.now() - (dernier[q] || 0) < 20000; return enCours = precharge(u, m.tel, bref).then(() => { if (!bref) dernier[q] = Date.now(); }, () => dis({ fini: true, rate: true })).finally(() => enCours = null); } // une page peut redemander aussi souvent qu'elle veut : si rien n'a changé, seul precache.json est relu
async function precharge(univers, tel, bref) {
  const base = registration.scope, M = await (await fetch(new URL(`precache.json?t=${Date.now()}`, base), { cache: 'no-store' })).json(), C = await caches.open(NOM), meta = await (await C.match(META))?.json().catch(() => null) || { v: 0, f: {} };
  univers ||= Object.keys(M.tel)[0] || ''; const L = (tel && M.tel[univers] || Object.keys(M.f).filter(f => /^(commun\/|index\.html)/.test(f) || f.startsWith(univers + '/'))).filter(f => M.f[f]), adresse = (f, v = M.v) => cle(new URL(f + (BINAIRE.test(f) || f.endsWith('.html') ? '' : `?v=${v}`), base).href);
  if (bref && meta.v === M.v && L.every(f => meta.f[f] === M.f[f][0])) return dis({ fini: true, v: M.v });
  const la = new Map(); for (const r of [...await C.keys(), ...await (await caches.open('arena-1')).keys()]) { const u = new URL(r.url), k = u.origin + u.pathname; la.set(k, [...(la.get(k) || []), r.url]); }
  const pose = new Map(), manque = [], change = (t, f) => t.replace(/\?v=\d+/g, `?v=${M.v}`);
  for (const f of L) { // déjà là, ou identique à une copie d'une autre version : il suffit de changer le numéro
    const k = adresse(f), bin = BINAIRE.test(f), page = f.endsWith('.html'), [h] = M.f[f]; if ((bin || page ? meta.f[f] === h && (bin || meta.v === M.v) : true) && await C.match(k)) continue; let r = null;
    for (const x of la.get(k.split('?')[0]) || []) { const a = await caches.match(x); if (a && await empreinte(a.clone(), bin) === h) { r = bin ? a : new Response(change(await a.text()), { headers: { 'content-type': typeDe(k, a) } }); break; } }
    if (!r) manque.push(f); else if (page) pose.set(k, r); else await C.put(k, r);
  }
  const total = manque.reduce((s, f) => s + M.f[f][1], 0); let fait = 0; if (total) dis({ fait, total });
  const un = async f => {
    const k = adresse(f), bin = BINAIRE.test(f), page = f.endsWith('.html'), url = page || bin ? `${k}?m=${M.v}` : k; let r;
    for (const o of page ? [{ cache: 'no-store' }, { cache: 'reload', neuf: 1 }] : [{}, { cache: 'reload', neuf: 1 }]) { const x = await fetch(o.neuf ? `${url}&n=${Date.now()}` : url, o); // juste après une publication, le serveur peut encore donner l'ancien fichier : le second essai demande une adresse jamais vue
      if (x.ok && await empreinte(x.clone(), bin) === M.f[f][0] && (bin || !page || (await x.clone().text()).includes(`?v=${M.v}"`))) { r = x; break; } }
    if (!r) throw new Error(f); if (page) pose.set(k, r); else await C.put(k, r); fait += M.f[f][1]; dis({ fait, total });
  };
  manque.sort((a, b) => a.endsWith('.html') - b.endsWith('.html')); await Promise.all([0, 1, 2].map(async () => { for (let f; f = manque.shift();) { while (Date.now() - presse < 1200) await dort(250); await un(f); } }));
  for (const d of M.d) if (!d.includes('/') || d.startsWith(univers + '/')) { const k = cle(new URL(d, base).href); if (M.vivants.includes(d.split('/').pop().replace(/\.json$/, '')) && await C.match(k)) continue; try { const r = await fetch(k, { cache: 'no-cache' }); if (r.ok) await C.put(k, r); } catch { } } // celles que les pages relisent elles-mêmes ne sont prises qu'une fois
  // tout est là : on bascule d'un coup
  for (const [k, r] of pose) await C.put(k, r); const neuf = meta.v && meta.v !== M.v; await C.put(META, new Response(JSON.stringify({ v: M.v, avant: neuf ? meta.v : meta.avant, f: { ...(neuf ? {} : meta.f), ...Object.fromEntries(L.map(f => [f, M.f[f][0]])) } })));
  for (const r of await C.keys()) { const w = version(new URL(r.url)); if (w && +w !== M.v && +w !== (neuf ? meta.v : meta.avant)) await C.delete(r); } await caches.delete('arena-1'); dis({ fini: true, neuf: !!neuf, v: M.v });
}
