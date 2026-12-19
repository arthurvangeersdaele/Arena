// Planning de la soirée : lit planning.txt, le relit souvent, et dit ce qui a changé.
const CLE = () => `${location.pathname.split('/').slice(-2)[0] || 'jeu'}.planning`, TOUTES_LES = 20000;
const NUIT = 8 * 60; // avant 8 h du matin, on est encore dans la soirée de la veille
const minutes = (h, m) => h * 60 + m + (h * 60 + m < NUIT ? 1440 : 0);
export const heure = t => `${String((t / 60 | 0) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
export const maintenant = (d = new Date()) => minutes(d.getHours(), d.getMinutes()) + d.getSeconds() / 60;
export function analyse(texte) {
  return texte.split(/\r?\n/).map(l => /^\s*(\d{1,2})\s*(?:[:hH.]\s*(\d{2})?)\s*[-–—:]?\s*(\S.*?)\s*$/.exec(l)).filter(m => m && +m[1] < 25 && +(m[2] || 0) < 60).map(m => ({ t: minutes(+m[1] % 24, +(m[2] || 0)), nom: m[3] })).sort((a, b) => a.t - b.t);
}
// ce qui a changé entre deux versions
export function compare(a, b) {
  const av = [...a], out = [], neufs = []; for (const e of b) { const i = av.findIndex(x => x.nom === e.nom && x.t === e.t); if (i >= 0) av.splice(i, 1); else neufs.push(e); }
  for (const e of neufs) { let i = av.findIndex(x => x.nom === e.nom); if (i >= 0) { out.push({ type: 'deplace', e, avant: av.splice(i, 1)[0] }); continue; } i = av.findIndex(x => x.t === e.t); if (i >= 0) { out.push({ type: 'remplace', e, avant: av.splice(i, 1)[0] }); continue; } out.push({ type: 'ajout', e }); }
  return [...out, ...av.map(e => ({ type: 'retire', e }))];
}
export const phrase = c => ({ deplace: () => `${c.e.nom} : ${heure(c.e.t)} au lieu de ${heure(c.avant.t)}`, remplace: () => `${heure(c.e.t)} : ${c.e.nom}, à la place de ${c.avant.nom}`, ajout: () => `Ajouté à ${heure(c.e.t)} : ${c.e.nom}`, retire: () => `Annulé : ${c.e.nom} (${heure(c.e.t)})` })[c.type]();
export function etatPlanning(l, n = maintenant()) { const i = l.findIndex(e => e.t > n); return { suivant: i < 0 ? null : l[i], enCours: i < 0 ? l[l.length - 1] || null : l[i - 1] || null, indice: i < 0 ? l.length : i }; }
export const dans = (e, n = maintenant()) => { const d = Math.ceil(e.t - n); return d <= 0 ? 'maintenant' : d < 60 ? `dans ${d} min` : `dans ${d / 60 | 0} h${d % 60 ? ' ' + String(d % 60).padStart(2, '0') : ''}`; };

// suis({ maj(liste), change(changements), bientot(evenement) }) : rappelle à chaque nouveauté
export function suis(r) {
  let brut = null, liste = [], lu = 0, prevenus = new Set(), enRoute = false; const url = () => new URL(`planning.txt?v=${Date.now()}`, location.href);
  const garde = () => { try { return JSON.parse(localStorage.getItem(CLE())); } catch { return null; } }, ecrit = v => { try { localStorage.setItem(CLE(), JSON.stringify(v)); } catch { } };
  const lit = async () => {
    if (enRoute || document.hidden) return; enRoute = true;
    try {
      const x = await fetch(url(), { cache: 'no-store' }); if (!x.ok) throw 0; const t = await x.text(), vieux = x.headers.get('x-hors-ligne'); if (!vieux) lu = Date.now();
      if (t !== brut) { const premier = brut === null, av = premier ? garde() : liste; brut = t; liste = analyse(t); const c = av ? compare(av, liste) : []; ecrit(liste); r.maj(liste, lu, !!vieux); if (c.length) r.change(c); } else r.maj(liste, lu, !!vieux);
    } catch { r.maj(liste, lu, true); } finally { enRoute = false; }
  };
  const tic = () => { if (document.hidden || brut === null) return; const n = maintenant(); for (const e of liste) { const d = e.t - n, k = e.t + e.nom; if (d > 0 && d <= 5 && !prevenus.has(k)) { prevenus.add(k); r.bientot(e); } } r.maj(liste, lu, Date.now() - lu > 90000); };
  const su = garde(); if (Array.isArray(su) && su.length) setTimeout(() => { if (brut === null) { liste = su; r.maj(su, Date.now(), false); } }); // tout de suite, le dernier programme connu
  lit(); const a = setInterval(lit, TOUTES_LES), b = setInterval(tic, 5000); for (const e of ['visibilitychange', 'focus', 'online', 'pageshow']) addEventListener(e, lit); return () => { clearInterval(a); clearInterval(b); };
}
