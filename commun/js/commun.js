// Chargement des données, thème, sauvegarde et petits outils communs à toutes les pages.
import qrcode from './qrcode.mjs?v=65';
const racine = new URL('.', location.href); // dossier du jeu ouvert (Olympe/, ...)
const lire = n => fetch(new URL(`data/${n}.json`, racine), { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(n); return r.json(); });
export const D = {};
export const $ = (s, p = document) => p.querySelector(s);
export const el = (t, a = {}, ...e) => {
  const n = document.createElement(t);
  for (const k in a) k.startsWith('on') ? n.addEventListener(k.slice(2), a[k]) : k === 'class' ? n.className = a[k] : a[k] === false || a[k] == null ? 0 : n.setAttribute(k, a[k]);
  n.append(...e.flat().filter(x => x != null)); return n;
};

// téléphone ou ordinateur ? (?appareil=telephone ou ?appareil=ordinateur pour forcer, pratique pour tester)
export const telephone = (() => {
  const f = new URLSearchParams(location.search).get('appareil'); if (f) return f === 'telephone';
  return navigator.userAgentData?.mobile || /Mobi|iPhone|iPod|Android.+Mobile/i.test(navigator.userAgent) || (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600);
})();
// deuxième écran branché (bureau étendu) ? Sans lui, la file d'attente n'existe pas : ni lien, ni caméra.
const tourneTeinte = (h, deg, sat, lum) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(...c), m = Math.min(...c), l = (M + m) / 2, d = M - m; let H = d ? (M === c[0] ? (c[1] - c[2]) / d + 6 : M === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4) * 60 : 30, S = d ? d / (1 - Math.abs(2 * l - 1)) : 0; H = (H + deg) % 360; S = Math.min(1, S * sat); const L = Math.max(.06, Math.min(.95, l * lum)), q = n => { const k = (n + H / 30) % 12; return Math.round(255 * (L - S * Math.min(L, 1 - L) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + q(0) + q(8) + q(4); };
// même personnage, autre costume : II en teintes nocturnes, III dans la couleur opposée
function variante(p, empreinte, n) { const f = n === 2 ? h => tourneTeinte(h, 35, .85, .74) : h => tourneTeinte(h, 165, .8, 1.02), a = { ...p.apparence }; for (const k of ['tissu', 'second', 'plumage', 'crete', 'voile', 'ecaille', 'grecque', 'degrade']) if (typeof a[k] === 'string') a[k] = f(a[k]); if (n === 3 && a.tenue === 'cuirasse') a.metal = '#b9c3d0'; return { ...p, id: `${p.id}_${n}`, modele: p.id, nom: `${p.nom} ${['', '', 'II', 'III', 'IV', 'V'][n]}`, nom_reel: '', numero: n, empreinte, apparence: a, palette: { ...p.palette, fond: f(p.palette.fond), principal: f(p.palette.principal) } }; }
export const base = id => { const p = D.parId[id]; return p?.base || p?.modele || id; }; // le personnage du mythe derrière un joueur ou une légende
export const deuxEcrans = () => !telephone && screen.isExtended === true;
export const surEcrans = f => { try { screen.addEventListener?.('change', f); } catch { } let a = deuxEcrans(); setInterval(() => { const b = deuxEcrans(); if (a !== b) { a = b; f(); } }, 2000); };
export async function init() {
  try {
    const n = ['theme', 'config', 'personnages', 'succes', 'rivalites', 'monstres', 'repliques'];
    (await Promise.all(n.map(lire))).forEach((v, i) => D[n[i]] = v);
    D.transformations = (await lire('transformations').catch(() => null))?.liste || []; D.partage = await lire('sauvegarde').catch(() => ({ joueurs: {} }));
  } catch (e) {
    document.documentElement.classList.add('pret');
    document.body.prepend(el('p', { class: 'alerte' }, location.protocol === 'file:' ? "Le site doit être ouvert depuis GitHub Pages ou un petit serveur local : le navigateur refuse de lire les fichiers JSON en double-cliquant sur la page." : `Un fichier de données est introuvable ou mal écrit : ${e.message}`));
    throw e;
  }
  // un personnage peut avoir plusieurs codes : chacun ouvre un joueur à part entière, avec sa fiche, sa progression et une variante de couleurs
  D.modeles = D.personnages; D.personnages = D.modeles.flatMap(p => [p, ...(p.empreintes_bis || []).map((e, i) => variante(p, e, i + 2))]);
  // joueurs.txt, modifiable à la main : « Zeus - Thomas »
  const simple = t => t.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase(), qui = await fetch(new URL(`joueurs.txt?v=${Date.now()}`, racine), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').catch(() => '');
  for (const l of qui.split(/\r?\n/)) { const m = /^\s*([^#\-–—:=]+?)\s*[-–—:=]\s*(.*?)\s*$/.exec(l), p = m && D.personnages.find(p => simple(p.nom) === simple(m[1])); if (p) p.nom_reel = m[2].slice(0, 24); }
  D.parId = Object.fromEntries([...D.personnages, ...D.monstres].map(p => [p.id, p])); for (const id in toutF()) habille(id); addEventListener('storage', e => { if (e.key === CLE_F() || e.key === null) for (const id in D.parId) habille(id); });
  if (!telephone) document.documentElement.classList.add('pc');
  theme(D.theme); await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
  document.documentElement.classList.add('pret');
}

export function theme(t, racineT = racine) {
  const r = document.documentElement.style, pose = (p, o) => { for (const k in o) r.setProperty(`--${p}-${k}`, o[k]); };
  let css = '';
  for (const k in t.polices) {
    const p = t.polices[k];
    if (p.fichier) css += `@font-face{font-family:"${p.nom}";src:url("${new URL(p.fichier, racineT)}");font-display:swap}`;
    r.setProperty(`--police-${k}`, `"${p.nom}", ${p.repli}`);
  }
  document.head.append(el('style', {}, css));
  pose('c', t.couleurs); pose('taille', t.tailles); pose('rayon', t.rayons); pose('bord', t.bordures); pose('ombre', t.ombres);
  for (const k in t.polices) document.fonts.load(`20px "${t.polices[k].nom}"`).catch(() => { });
}
// colore la page aux couleurs d'un personnage
export function teinte(noeud, p) { for (const k in p.palette) noeud.style.setProperty(`--p-${k}`, p.palette[k]); }

// ---------- sauvegarde ----------
// xp ne fait qu'augmenter : entre deux versions d'une fiche, la plus grande xp est la plus récente.
const CLE = () => `${D.config.jeu.id}.v2`, CHAMPS = ['xp', 'combats', 'victoires', 'serie', 'record', 'battus', 'succes', 'tournois'];
const VIDE = () => Object.fromEntries(CHAMPS.map(k => [k, 0]));
let memoire = {};
const tout = () => { try { return JSON.parse(localStorage.getItem(CLE())) || {}; } catch { return memoire; } };
const ecrireTout = o => { memoire = o; try { localStorage.setItem(CLE(), JSON.stringify(o)); return true; } catch { return false; } };
export const emballe = e => CHAMPS.map(k => e[k].toString(36)).join('.');
export function deballe(s) {
  if (typeof s !== 'string' || !/^[0-9a-z]{1,11}(\.[0-9a-z]{1,11}){7}$/.test(s)) return null;
  return Object.fromEntries(s.split('.').map((v, i) => [CHAMPS[i], parseInt(v, 36)]));
}
const meilleur = (a, b) => !a ? b : !b ? a : b.xp > a.xp ? b : a;
export const etat = code => plancher(code, { ...(meilleur(deballe(tout()[code]), deballe(D.partage.joueurs?.[code])) || VIDE()) });
// les légendes commencent au niveau maximal
function plancher(code, e) { if (D.parId?.[code]?.legende) e.xp = Math.max(e.xp, D.config.seuils_niveau.at(-1)); return e; }
export function enregistre(code, e) { const t = tout(); t[code] = emballe(e); navigator.storage?.persist?.().catch(() => { }); return ecrireTout(t); }
export function fusionne(code, texte) {
  const n = deballe(texte); if (!n || !D.parId[code]) return false;
  if (n.xp > etat(code).xp) { enregistre(code, n); return true; } return false;
}
export const exporte = () => ({ formes: toutF(), _aide: D.partage._aide, date: new Date().toISOString(), joueurs: Object.fromEntries(D.personnages.map(p => [p.id, etat(p.id)]).filter(([c, e]) => e.xp && (e.combats || e.tournois)).map(([c, e]) => [c, emballe(e)])) });
export const importe = o => { const f = toutF(); let n = 0; for (const [c, l] of Object.entries(o?.formes || {})) if (D.parId[c] && Array.isArray(l)) { const u = [...new Set([...(f[c] || []), ...l])].filter(i => D.transformations.some(t => t.id === i)); if (u.length > (f[c] || []).length) { f[c] = u; n++; } } ecrisF(f); return n + Object.entries(o?.joueurs || {}).filter(([c, s]) => fusionne(c, s)).length; };
export const efface = () => { memoire = {}; try { localStorage.removeItem(CLE()); localStorage.removeItem(CLE_T()); localStorage.removeItem(CLE_F()); } catch { } };
export const surChangement = f => addEventListener('storage', e => { if (e.key === CLE() || e.key === null) f(); });

// ---------- transformations ----------
// gagnées sur téléphone avec des QR codes spéciaux, elles arrivent ici quand le personnage se présente à la caméra. Le secret du QR code n'est publié nulle part : data/transformations.json n'en a que l'empreinte.
const CLE_F = () => `${D.config.jeu.id}.formes`, toutF = () => { try { return JSON.parse(localStorage.getItem(CLE_F())) || {}; } catch { return {}; } }, ecrisF = o => { try { localStorage.setItem(CLE_F(), JSON.stringify(o)); } catch { } for (const id in o) habille(id); };
export const formeDe = async secret => { const s = String(secret).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); if (s.length < 8 || !D.transformations.length) return null; const e = (await empreinte(s)).public; return D.transformations.find(f => f.empreinte === e) || null; };
export const permise = (f, id) => !f.pour || f.pour.includes(base(id));
function habille(id) { const p = D.parId[id], f = p && D.transformations.find(f => f.id === (toutF()[id] || []).at(-1)); if (!p || (p.forme || '') === (f?.id || '')) return; const o = p.origine || { nom: p.nom, titre: p.titre, apparence: p.apparence, palette: p.palette }; Object.assign(p, o, { origine: o, forme: f?.id, atouts: f?.stats }, f ? { titre: f.titre || o.titre, apparence: { ...o.apparence, ...f.apparence }, palette: { ...o.palette, ...f.palette } } : {}); }
// secrets séparés par des points ; renvoie les transformations qui n'étaient pas encore connues ici
export async function recoitFormes(id, secrets) { const o = toutF(), l = o[id] ||= [], neuf = []; for (const s of String(secrets).split('.').slice(0, 12)) { const f = await formeDe(s); if (f && permise(f, id) && !l.includes(f.id)) { l.push(f.id); neuf.push(f); } } if (neuf.length) ecrisF(o); return neuf; }

// ---------- progression ----------
export const niveau = xp => D.config.seuils_niveau.filter(s => xp >= s).length;
export const cadre = n => Object.entries(D.config.cadres).filter(([, m]) => n >= m).sort((a, b) => b[1] - a[1])[0][0];
export const STATS = { force: 'Force', defense: 'Défense', vitesse: 'Vitesse', vie: 'Vie', faveur: 'Faveur' };
export function stats(p, n) { const s = { ...p.stats }; for (let i = 0; i < n - 1; i++) s[p.croissance[i % p.croissance.length]]++; for (const k in p.atouts) s[k] += p.atouts[k]; return s; }
export const nbSpeciaux = n => D.config.niveaux_speciaux.filter(x => n >= x).length;
export const lieuDe = p => p.decor || 'pantheon';
export const aSucces = (e, id) => !!(e.succes & 1 << D.succes.findIndex(s => s.id === id));
const ORDRE = ['champion', 'pantheon', 'tueur_de_dieu', 'invaincu', 'intouchable', 'retour_des_enfers', 'rivalite', 'colere_divine', 'briseur', 'ambroisie', 'foudroye', 'premiere_victoire'];
export const titre = (p, e) => { if (p.legende) return 'Légende'; const id = ORDRE.find(i => aSucces(e, i)); return id ? D.succes.find(s => s.id === id).titre : 'Aspirant·e'; };
const bits = n => n.toString(2).replaceAll('0', '').length;
function donne(code, e, gain, ids) {
  const avant = etat(code), neufs = [];
  for (const id of ids) if (!aSucces(e, id)) { e.succes |= 1 << D.succes.findIndex(s => s.id === id); neufs.push(D.succes.find(s => s.id === id)); gain += D.config.xp.laurier; }
  e.xp += gain; const ok = enregistre(code, e);
  return { code, gain, neufs, avant: niveau(avant.xp), apres: niveau(e.xp), etat: e, ok };
}
// j = [{id, gagne, parfait, pv, colonnes, ambroisie, foudroye, final}], rival : booléen
export function finCombat(j, rival) {
  return j.map((m, i) => {
    const e = etat(m.id), adv = D.parId[j[1 - i].id], p = D.parId[m.id], ids = [];
    e.combats++;
    if (m.ambroisie) ids.push('ambroisie');
    if (m.foudroye) ids.push('foudroye');
    if (m.colonnes >= 3) ids.push('briseur');
    if (m.parfait) ids.push('intouchable');
    if (m.gagne) {
      e.victoires++; e.serie++; e.record = Math.max(e.record, e.serie); { const n = D.modeles.filter(m => !m.legende).findIndex(m => m.id === base(adv.id)); if (n >= 0 && Math.floor(e.battus / 2 ** n) % 2 === 0) e.battus += 2 ** n; } // nombre à virgule exact jusqu'à 53 personnages (les légendes comptent pour leur modèle), là où « 1 << n » s'arrête à 31
      ids.push('premiere_victoire');
      if (e.serie >= 5) ids.push('invaincu');
      if (p.type === 'demi-dieu' && adv.type === 'dieu') ids.push('tueur_de_dieu');
      if (m.pv < .1) ids.push('retour_des_enfers');
      if (m.final) ids.push('colere_divine');
      if (rival) ids.push('rivalite');
      if (bits(e.battus) >= 8) ids.push('pantheon');
    } else e.serie = 0;
    const x = D.config.xp;
    return donne(m.id, e, m.gagne ? x.victoire + (rival ? x.rivalite : 0) : x.defaite, ids);
  });
}
export function gagneTournoi(code) { const e = etat(code); e.tournois++; return donne(code, e, D.config.xp.tournoi, ['champion']); }

// ---------- liens et QR ----------
// ---------- codes et récompenses ----------
// personnages.json ne contient que l'empreinte des codes. Le code donne aussi une clé secrète, jamais publiée :
// l'ordinateur signe chaque récompense avec la clé du joueur, et seul le téléphone connecté avec ce code peut la vérifier.
const oct = new TextEncoder(), enHex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join(''), deHex = h => Uint8Array.from(h.match(/../g), v => parseInt(v, 16));
export async function empreinte(code) {
  const k = await crypto.subtle.importKey('raw', oct.encode(code), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: oct.encode(`arena:${D.config.jeu.id}`), iterations: 300000 }, k, 512); return { public: enHex(b.slice(0, 16)), cle: enHex(b.slice(32)) };
}
// renvoie { p, cle } ou null si aucun personnage n'a ce code
export async function identifie(code) { const e = await empreinte(nettoie(code)), p = D.personnages.find(q => q.empreinte === e.public); return p ? { p, cle: e.cle } : null; }
async function signature(id, texte, cle) { const k = await crypto.subtle.importKey('raw', deHex(cle), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return enHex(await crypto.subtle.sign('HMAC', k, oct.encode(`${D.config.jeu.id}|${id}|${texte}`))).slice(0, 20); }
export async function lienGain(id, cle) { const t = emballe(etat(id)), u = new URL('./', racine); u.searchParams.set('g', `${t}.${await signature(id, t, cle)}`); return u.href; }
export const lienCode = (code, jetons = []) => { const u = new URL('./', racine); u.searchParams.set('c', code); if (jetons.length) u.searchParams.set('t', jetons.slice(-12).join('.')); return u.href; };
// 'recu', 'deja' (plus ancien ou identique), 'autre' (destiné à quelqu'un d'autre ou modifié)
export async function recoit(id, cle, g) { const i = g.lastIndexOf('.'), t = g.slice(0, i), s = g.slice(i + 1); if (!deballe(t) || await signature(id, t, cle) !== s) return 'autre'; return fusionne(id, t) ? 'recu' : 'deja'; }
const CLE_J = () => `${D.config.jeu.id}.joueur`;
export const session = {
  lit() { try { const s = JSON.parse(localStorage.getItem(CLE_J())); return s && D.personnages.some(p => p.id === s.id) ? s : null; } catch { return null; } },
  ecrit(s) { try { s ? localStorage.setItem(CLE_J(), JSON.stringify(s)) : localStorage.removeItem(CLE_J()); navigator.storage?.persist?.().catch(() => { }); } catch { } }
};

export function qr(texte, nom = 'QR code de la fiche') {
  const q = qrcode(0, 'M'); q.addData(texte); q.make(); const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 3} ${y + 3}h1v1h-1z`;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', `0 0 ${n + 6} ${n + 6}`); s.setAttribute('class', 'qr'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', nom); s.setAttribute('shape-rendering', 'crispEdges');
  s.innerHTML = `<path fill="#fff" d="M0 0h${n + 6}v${n + 6}H0z"/><path fill="#10203c" d="${d}"/>`; return s;
}
// code saisi : majuscules, et chiffres de la rangée du haut d'un clavier AZERTY tapés sans Maj
const AZ = { '&': 1, 'é': 2, '"': 3, "'": 4, '(': 5, '§': 6, '-': 6, 'è': 7, '!': 8, '_': 8, 'ç': 9, 'à': 0 };
export const nettoie = s => [...s.toLowerCase()].map(c => c in AZ ? AZ[c] : c).join('').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

// ---------- cadre en méandre grec, dessiné aux couleurs bronze / argent / or ----------

// ---------- tournoi ----------
const CLE_T = () => `${D.config.jeu.id}.tournoi`;
export const tournoi = { lit() { try { return JSON.parse(localStorage.getItem(CLE_T())); } catch { return null; } }, ecrit(t) { try { t ? localStorage.setItem(CLE_T(), JSON.stringify(t)) : localStorage.removeItem(CLE_T()); } catch { } } };
// inscrits : [{id, cle}]
export function creeTournoi(inscrits) {
  const m = inscrits.map(i => i.id), cles = Object.fromEntries(inscrits.map(i => [i.id, i.cle])); for (let i = m.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [m[i], m[k]] = [m[k], m[i]]; }
  const tours = []; let n = m.length / 2; tours.push(Array.from({ length: n }, (_, i) => [m[i * 2], m[i * 2 + 1], null])); while (n > 1) { n /= 2; tours.push(Array.from({ length: n }, () => [null, null, null])); }
  const t = { tours, cles, champion: null }; tournoi.ecrit(t); return t;
}
// inscrit le vainqueur d'un match ; renvoie le gain du champion si c'était la finale
export function resultatMatch(r, m, code) {
  const t = tournoi.lit(), k = t?.tours[r]?.[m]; if (!k || k[2] || !k.slice(0, 2).includes(code)) return null;
  k[2] = code; let gain = null; if (r + 1 < t.tours.length) t.tours[r + 1][m >> 1][m % 2] = code; else { t.champion = code; gain = gagneTournoi(code); }
  tournoi.ecrit(t); return gain;
}

// ---------- éléments de page ----------
export const prenom = p => p.nom_reel ? el('small', { class: 'prenom' }, p.nom_reel) : null;
const hasard = l => l[Math.random() * l.length | 0];
// la voix d'un personnage : 0 en entrant, 1 en gagnant, 2 en perdant
export const voix = (id, k) => (D.repliques[id] || D.repliques[D.parId[id]?.modele] || D.repliques[base(id)])?.[k] || '';
// même personnage en face : une scène de miroir, pour rire, sans atout ni expérience en plus
export const miroir = (x, y) => { if (base(x) !== base(y) || D.parId[x]?.type === 'monstre') return; const a = D.parId[x], b = D.parId[y], or = !!a.legende !== !!b.legende, l = hasard(or ? D.repliques.dore : D.repliques.miroir); return { miroir: true, annonce: or ? "L'or et l'original" : 'Face au miroir', dits: or && b.legende ? [l[1], l[0]] : l, effet: or ? "Même histoire, deux éclats." : 'Aucun avantage : que la meilleure copie gagne.' }; };
export const rivalite = (x, y) => { const a = base(x), b = base(y); return a === b ? undefined : D.rivalites.find(r => r.entre.includes(a) && r.entre.includes(b)); };
// champ masqué : sur un écran partagé, personne ne doit lire le code du voisin. suite({p, cle}) ou suite(null)
export function champCode(input, suite) {
  let n = 0;
  input.addEventListener('input', async () => { input.value = nettoie(input.value); const moi = ++n; if (input.value.length < 6) return; const code = input.value; input.setAttribute('aria-busy', 'true'); const r = await identifie(code); if (moi === n) { input.removeAttribute('aria-busy'); suite(r && { ...r, code }); } });
}
// où se trouve chaque page : un seul chemin, du plus large au plus précis
const CHEMIN = { jouer: ['Jouer', './#jouer'], arene: ['1v1', 'arene.html', 'jouer'], tournoi: ['Tournoi', 'tournoi.html', 'jouer'], ressources: ['Ressources', 'ressources.html'], cartes: ['Cartes à imprimer', 'cartes.html', 'ressources'], documents: ['Documents à imprimer', 'documents.html', 'ressources'], scoreboard: ['Classement', 'scoreboard.html', 'ressources'] };
export const fil = page => { const l = []; for (let k = page; CHEMIN[k]; k = CHEMIN[k][2]) l.unshift(CHEMIN[k]); return [['Arena', '../'], [D.config.jeu.nom, './'], ...l].map(([t, h], i, a) => i === a.length - 1 ? el('span', { 'aria-current': 'page' }, t) : el('a', { href: h }, t)); };
export async function entete(page) {
  const V = await import('./verrou.js?v=65'), { reglages } = await import('./reglages.js?v=65'), jeu = page === 'arene' || page === 'tournoi';
  document.body.prepend(el('header', { class: 'entete' }, el('b', { class: 'marque' }, D.config.jeu.nom), el('nav', { class: 'fil', 'aria-label': 'Tu es ici' }, fil(page)), reglages(['son', 'musique', ...(jeu ? ['manette', 'effets', 'identite', 'portes'] : []), 'veille', 'cadenas'], page))); V.installe();
}
