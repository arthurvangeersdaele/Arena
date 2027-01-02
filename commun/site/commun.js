// Chargement des données, thème, sauvegarde et petits outils communs à toutes les pages.
import { TEXTES } from './textes.js?v=597';
import qrcode from '../lib/qrcode.mjs?v=597';
import * as G from './tresors.js?v=597';
export const racine = new URL('.', location.href); // dossier du jeu ouvert (Olympe/, ...)
const brut = {}; // texte de chaque fichier de données, tel qu'il a été lu
// au départ, les fichiers ont déjà été demandés par commun/chargeur.js (window.donnees) ; « frais » : relu sur le réseau
const lire = async (n, frais) => { const txt = n.endsWith('.txt'), d = !frais && window.donnees?.[n]; if (d) delete window.donnees[n]; const r = await (d || fetch(new URL(txt ? `${n}?v=${Date.now()}` : `data/${n}.json`, racine), { cache: txt ? 'no-store' : 'no-cache' })); if (!r.ok) throw new Error(n); return r.text(); };
export const D = {};
export const mot = k => D.textes?.[k] ?? TEXTES[k] ?? k; // un mot de l'univers
export const $ = (s, p = document) => p.querySelector(s);
// ponctuation française : un guillemet, un « ! » ou une unité ne se retrouve jamais seul au bout ou au début d'une ligne
export const typo = s => s.replace(/(«) /g, '$1\u00a0').replace(/ ([»?!:;%])/g, '\u00a0$1').replace(/(\d) (?=(?:h|min|s|px|%|points?|places?)\b|\d)/g, '$1\u00a0');
const BRUT = new Set(['textarea', 'option', 'style', 'script', 'title']); // ceux-là gardent le texte exact
export const el = (t, a = {}, ...e) => {
  const n = document.createElement(t);
  for (const k in a) k.startsWith('on') ? n.addEventListener(k.slice(2), a[k]) : k === 'class' ? n.className = a[k] : a[k] === false || a[k] == null ? 0 : n.setAttribute(k, a[k]);
  n.append(...e.flat().filter(x => x != null).map(x => typeof x === 'string' && !BRUT.has(t) ? typo(x) : x)); return n;
};

// téléphone ou ordinateur ? (?appareil=telephone ou ?appareil=ordinateur pour forcer, pratique pour tester)
export const telephone = (() => {
  const f = new URLSearchParams(location.search).get('appareil'); if (f) return f === 'telephone';
  return navigator.userAgentData?.mobile || /Mobi|iPhone|iPod|Android.+Mobile/i.test(navigator.userAgent) || (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600);
})();
// deuxième écran branché (bureau étendu) ? Sans lui, la file d'attente n'existe pas : ni lien, ni caméra.
const tourneTeinte = (h, deg, sat, lum) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(...c), m = Math.min(...c), l = (M + m) / 2, d = M - m; let H = d ? (M === c[0] ? (c[1] - c[2]) / d + 6 : M === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4) * 60 : 30, S = d ? d / (1 - Math.abs(2 * l - 1)) : 0; H = (H + deg) % 360; S = Math.min(1, S * sat); const L = Math.max(.06, Math.min(.95, l * lum)), q = n => { const k = (n + H / 30) % 12; return Math.round(255 * (L - S * Math.min(L, 1 - L) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + q(0) + q(8) + q(4); };
// même personnage, autre costume : II en teintes nocturnes, III dans la couleur opposée ; ou les costumes choisis à la main dans « variantes » (personnages.json)
export function variante(p, empreinte, n) { const f = n === 2 ? h => tourneTeinte(h, 35, .85, .74) : h => tourneTeinte(h, 165, .8, 1.02), a = { ...p.apparence }; const v = p.variantes?.[n - 2]; if (v) Object.assign(a, v); else { for (const k of ['tissu', 'second', 'plumage', 'crete', 'voile', 'ecaille', 'grecque', 'degrade']) if (typeof a[k] === 'string') a[k] = f(a[k]); if (n === 3 && a.tenue === 'cuirasse') a.metal = '#b9c3d0'; } return { ...p, id: `${p.id}_${n}`, modele: p.id, nom: `${p.nom} ${['', '', 'II', 'III', 'IV', 'V'][n]}`, nom_reel: '', numero: n, empreinte, apparence: a, palette: v ? p.palette : { ...p.palette, fond: f(p.palette.fond), principal: f(p.palette.principal) } }; }
export const base = id => { const p = D.parId[id]; return p?.base || p?.modele || id; }; // le personnage du mythe derrière un joueur ou une légende
export const deuxEcrans = () => !telephone && screen.isExtended === true;
export const surEcrans = f => { try { screen.addEventListener?.('change', f); } catch { } let a = deuxEcrans(); setInterval(() => { const b = deuxEcrans(); if (a !== b) { a = b; f(); } }, 2000); };
const OBLIGES = ['theme', 'config', 'personnages', 'succes', 'rivalites', 'monstres', 'repliques'], LIBRES = ['textes', 'garderobe', 'sauvegarde', 'sceau', 'nouveaux.txt', 'tresors.txt', 'gages.txt'];
const simple = t => t.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase(), json = (n, vide) => { try { return JSON.parse(brut[n]); } catch (e) { if (OBLIGES.includes(n)) throw new Error(`${n}.json`); return vide; } };
// nouveaux.txt : un personnage par ligne, ajouté depuis GitHub. Il reprend tout du personnage nommé par « comme », sauf ce que la ligne change.
function ajoute(l, n) {
  let o; try { o = JSON.parse(l.trim().replace(/,$/, '')); } catch { console.warn(`nouveaux.txt, ligne ${n} : illisible`); return null; }
  const c = D.modeles.find(p => p.id === o.comme) || D.modeles.find(p => !p.legende), id = o.id || (o.nom || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  if (!id || !o.nom || !/^[0-9a-f]{32}$/.test(o.empreinte || '') || D.modeles.some(p => p.id === id || p.empreinte === o.empreinte)) { console.warn(`nouveaux.txt, ligne ${n} : nom ou empreinte déjà pris, ou manquant`); return null; }
  const { comme, voix, ...x } = o; if (Array.isArray(voix)) D.repliques[id] = voix; return { ...c, empreintes_bis: [], nom_reel: '', numero: undefined, style: c.style || c.id, ...x, id, apparence: { ...c.apparence, ...x.apparence }, palette: { ...c.palette, ...x.palette }, stats: { ...c.stats, ...x.stats } };
}
// Les prénoms : chacun tape le sien sur son téléphone, son QR code le porte, et l'ordinateur qui le lit le retient. Rien n'est publié.
let aPart = {}; const CLE_P = () => `${D.config.jeu.id}.prenoms`, nommeTous = () => { const l = prenoms.tous(); for (const p of D.personnages) p.nom_reel = l[p.id] || ''; };
export const prenoms = {
  propre: t => { const n = String(t || '').normalize('NFC').replace(/[^\p{L}\p{M}'’ -]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 24).trim(); return /\p{L}/u.test(n) ? n[0].toUpperCase() + n.slice(1) : ''; },
  tous() { try { return JSON.parse(localStorage.getItem(CLE_P())) || aPart; } catch { return aPart; } }, de: id => prenoms.tous()[id] || '',
  pose(id, t) { const n = prenoms.propre(t), l = prenoms.tous(); if (!n || !D.parId[id] || l[id] === n) return false; aPart = { ...l, [id]: n }; try { localStorage.setItem(CLE_P(), JSON.stringify(aPart)); } catch { } nommeTous(); return true; }
};
// construit D à partir des textes lus (gages.txt donne les gages, un par ligne ; tresors.txt les trésors, et pour chaque Corne d'abondance un trésor par lot). Appelé au départ, puis à chaque changement : les listes et les personnages gardent la même adresse en mémoire, une page ouverte voit donc tout de suite les nouveautés.
function monte() {
  const neuf = !D.parId; for (const n of OBLIGES) if (neuf || ['personnages', 'repliques', 'rivalites'].includes(n)) D[`_${n}`] = json(n);
  if (neuf) for (const n of ['theme', 'config', 'succes', 'monstres']) D[n] = D[`_${n}`]; D.repliques = D._repliques; D.rivalites = D._rivalites; D.textes = json('textes', {}); D.garderobe = json('garderobe', {}).objets || []; { const L = (brut['tresors.txt'] || '').split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith('#')); D.gages = [...new Set([...(brut['gages.txt'] || '').split(/\r?\n/).map(x => x.trim().slice(0, 160)).filter(x => x && !x.startsWith('#')), ...L.map(G.gage).filter(Boolean)])]; D.tresors = L.filter(l => !G.gage(l)).map((l, i) => G.ligne(l) || console.warn(`tresors.txt : une ligne est illisible (${l.slice(0, 40)}…)`)).filter(Boolean).filter((t, k, l) => !l.slice(k + 1).some(x => x.i === t.i)); D.tresors.push(...D.tresors.filter(t => t.corne).flatMap(G.lotsDe), ...D.tresors.filter(t => t.magasin).flatMap(G.lotsMagasin)); } D.partage = json('sauvegarde', { joueurs: {} }); D.sceau = json('sceau', null);
  const anciens = D.parId || {}, memeModeles = D.modeles || [], memeTous = D.personnages || []; D.modeles = [...D._personnages];
  (brut['nouveaux.txt'] || '').split(/\r?\n/).forEach((l, i) => { if (l.trim() && !l.trim().startsWith('#')) { const p = ajoute(l, i + 1); if (p) D.modeles.push(p); } });
  // un personnage peut avoir plusieurs codes : chacun ouvre un joueur à part entière, avec sa fiche, sa progression et une variante de couleurs
  const tous = [...D.modeles, ...D.monstres.filter(m => m.empreinte)].flatMap(p => [p, ...(p.empreintes_bis || []).map((e, i) => variante(p, e, i + 2))]).map(p => { const a = anciens[p.id]; return a ? Object.assign(a, { nu: undefined, forme: undefined, numero: undefined }, p) : p; }); D.parId = Object.fromEntries([...tous, ...D.monstres].map(p => [p.id, p]));
  memeModeles.splice(0, Infinity, ...D.modeles.map(p => D.parId[p.id])); memeTous.splice(0, Infinity, ...tous); D.modeles = memeModeles; D.personnages = memeTous;
  nommeTous();
  G.habilleTous();
}
// Les fichiers qu'on modifie sur GitHub pendant la soirée sont relus régulièrement, sur tous les écrans, sans recharger la page. L'événement « donnees » prévient la page.
const VIVANTS = ['personnages', 'repliques', 'rivalites', 'textes', 'garderobe', 'nouveaux.txt', 'tresors.txt', 'gages.txt'], TOUTES_LES = 30000; let releve = null, tours = 0;
// tout : sans quoi les gros fichiers JSON, rarement touchés, ne sont relus qu'une fois sur quatre (le wifi peut être lent)
export function relis(tout = true) {
  if (document.hidden && telephone) return Promise.resolve(); return releve ||= (async () => {
    const av = { ...brut }, l = VIVANTS.filter(n => tout !== false || n.endsWith('.txt') || tours % 4 === 0); tours++; let change = false; await Promise.all(l.map(async n => { const t = await lire(n, true).catch(() => null); if (t !== null && t !== brut[n]) { brut[n] = t; change = true; } }));
    if (change) { try { monte(); dispatchEvent(new Event('donnees')); } catch (e) { console.warn('Données illisibles, les anciennes restent :', e.message); Object.assign(brut, av); monte(); } }
  })().finally(() => releve = null);
}
// leger : la page n'affiche aucun personnage, inutile de charger les dessins de l'univers
export async function init({ leger } = {}) {
  try {
    await Promise.all([...OBLIGES.map(async n => brut[n] = await lire(n)), ...LIBRES.map(async n => brut[n] = await lire(n).catch(() => ''))]);
    monte(); if (!leger) await import(new URL('univers/index.js?v=597', racine));
  } catch (e) {
    document.documentElement.classList.add('pret');
    document.body.prepend(el('p', { class: 'alerte' }, location.protocol === 'file:' ? "Le site doit être ouvert depuis GitHub Pages ou un petit serveur local : le navigateur refuse de lire les fichiers JSON en double-cliquant sur la page." : `Un fichier de données est introuvable ou mal écrit : ${e.message}`));
    throw e;
  }
  addEventListener('storage', e => { if (e.key === CLE_P()) { nommeTous(); dispatchEvent(new Event('donnees')); } });
  addEventListener('storage', e => { if (e.key === null || G.clesTresors().includes(e.key)) { G.habilleTous(); dispatchEvent(new Event('tresors')); } });
  setInterval(relis, TOUTES_LES, false); setTimeout(relis, 1500); addEventListener('online', relis); addEventListener('pageshow', e => e.persisted && relis()); document.addEventListener('visibilitychange', () => document.hidden || relis());
  if (!telephone) { document.documentElement.classList.add('pc'); import('./plein.js?v=597').then(P => P.pleinAuto()); }
  theme(D.theme); await window.styleCharge; await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
  document.documentElement.classList.add('pret'); gardeHorsLigne();
}
// la page est prête : sw.js télécharge toutes les autres en arrière-plan, et une petite constellation se dessine dans le coin. Ensuite tout s'ouvre depuis l'appareil, même sans réseau.
// sw.js garde toujours la même adresse (écrite ainsi pour que outils/version.py n'y ajoute pas de numéro) : sous une adresse neuve à chaque version, le navigateur le remplaçait pour rien, et un rechargement pendant l'échange pouvait rester bloqué.
// Le contrôle se refait tout seul (toutes les deux minutes, au retour sur la page, au retour du réseau, et vite après un échec). Si la page affichée est dépassée, elle le dit.
export function gardeHorsLigne() {
  const S = navigator.serviceWorker; if (!S || !isSecureContext || window !== top) return; const ici = +(new URL(import.meta.url).searchParams.get('v') || 0); let neuve = false, part = false, rates = 0, rappel; const recharge = () => { if (part) return; part = true; clearTimeout(rappel); location.reload(); }; // une seule fois
 
  const calme = () => !document.body.matches('.combat,.ecran,.portes,.veille') && !$('.voile,dialog[open],.finale'), demande = () => { if (!document.hidden && !neuve && !part) S.ready.then(r => r.active?.postMessage({ t: 'tout', page: new URL(location.pathname, location.href).href, tel: telephone })).catch(() => { }); };
  const annonce = () => { if (telephone || $('.maj-prete')) return; document.body.append(el('button', { type: 'button', class: 'bouton maj-prete', title: 'Une nouvelle version du site est prête', onclick: recharge }, 'Mettre à jour')); };
  S.addEventListener('message', ({ data: m }) => {
    if (m?.t !== 'charge') return; window.rondCoin?.petit(m.fini ? null : calme() ? m.fait / m.total : null); if (!m.fini) return;
    clearTimeout(rappel); if (m.rate) { rappel = setTimeout(demande, Math.min(60000, 5000 * 2 ** rates++)); return; } rates = 0;
    if (neuve || !(m.v > ici) || location.pathname.endsWith('/verrou.html')) return; neuve = true; if (performance.now() < 20000 && navigator.userActivation?.hasBeenActive === false && calme()) recharge(); else annonce(); // personne n'a encore touché à rien : la page se recharge seule. Écran verrouillé : rien à toucher, la page du cadre suivante est déjà la nouvelle
  });
  S.register(new URL(`../../${'sw'}.js`, import.meta.url), { updateViaCache: 'none' }).then(() => setTimeout(demande, 1200)).catch(() => { });
  setInterval(demande, 120000); addEventListener('online', demande); addEventListener('pageshow', e => e.persisted && demande()); document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (neuve && telephone && calme()) recharge(); else demande(); });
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
  pose('c', t.couleurs); pose('taille', t.tailles); pose('rayon', t.rayons); pose('bord', t.bordures); pose('ombre', t.ombres); pose('esp', t.espaces || {});
  for (const k in t.polices) document.fonts.load(`20px "${t.polices[k].nom}"`).catch(() => { });
}
// colore la page aux couleurs d'un personnage
// les icônes en pixels (12 × 12) : leur taille est arrondie à un multiple entier de 12 pixels physiques, pour que chaque pixel du dessin ait la même largeur ;
// on ne s'écarte jamais de plus d'un quart de la taille prévue par la mise en page
let pxAttente = 0;
export function pixelsEntiers() { cancelAnimationFrame(pxAttente); pxAttente = requestAnimationFrame(() => { const r = devicePixelRatio || 1, L = [...document.querySelectorAll('svg[viewBox="0 0 12 12"]')];
  for (const s of L) if (s.dataset.px) { s.style.width = s.style.height = ''; }
  const T = L.map(s => s.getBoundingClientRect().width);
  L.forEach((s, i) => { const w = T[i]; if (!w) return; const k = Math.max(1, Math.round(w * r / 12)), n = k * 12 / r; if (Math.abs(n - w) > w / 4) return; s.dataset.px = k; s.style.width = s.style.height = `${n}px`; }); }); }
if (typeof window !== 'undefined') {
  // Contour du focus : seulement après une première touche Tab, plus au clic ni au chargement.
  addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.classList.add('clavier'); }, true);
  addEventListener('pointerdown', () => document.documentElement.classList.remove('clavier'), true);
  addEventListener('resize', pixelsEntiers); addEventListener('load', pixelsEntiers); new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches?.('svg') || n.querySelector?.('svg'))))) pixelsEntiers(); }).observe(document.documentElement, { childList: true, subtree: true }); }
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
export const exporte = () => ({ ...G.sauve(), _aide: D.partage._aide, date: new Date().toISOString(), joueurs: Object.fromEntries(D.personnages.map(p => [p.id, etat(p.id)]).filter(([c, e]) => e.xp && (e.combats || e.tournois)).map(([c, e]) => [c, emballe(e)])) });
export const importe = o => G.reprend(o) + Object.entries(o?.joueurs || {}).filter(([c, s]) => fusionne(c, s)).length;
export const efface = () => { memoire = {}; aPart = {}; try { localStorage.removeItem(CLE()); localStorage.removeItem(CLE_P()); localStorage.removeItem(CLE_T()); for (const k of [...G.clesTresors(), ...Object.keys(localStorage).filter(k => k.startsWith(`${D.config.jeu.id}.sceau.`))]) localStorage.removeItem(k); } catch { } };
export const surChangement = f => addEventListener('storage', e => { if (e.key === CLE() || e.key === null) f(); });

// ---------- progression ----------
export const niveau = xp => D.config.seuils_niveau.filter(s => xp >= s).length;
export const cadre = n => Object.entries(D.config.cadres).filter(([, m]) => n >= m).sort((a, b) => b[1] - a[1])[0][0];
export const STATS = { force: 'Force', defense: 'Défense', vitesse: 'Vitesse', vie: 'Vie', faveur: 'Faveur' };
export function stats(p, n) { const s = { ...p.stats }; for (let i = 0; i < n - 1; i++) s[p.croissance[i % p.croissance.length]]++; return s; }
export const nbSpeciaux = n => D.config.niveaux_speciaux.filter(x => n >= x).length;
// les personnages qui illustrent une page ; sans choix dans config.json, les premiers de la liste
export const vitrine = (k, n) => { const l = (D.config.vitrine?.[k] || []).map(i => D.parId[i]).filter(Boolean); for (const p of D.modeles) { if (l.length >= n) break; if (!l.includes(p)) l.push(p); } return l.slice(0, n); };
export const lieuDe = p => p.decor || D.config.vitrine?.decor || '';
export const aSucces = (e, id) => { const i = D.succes.findIndex(s => s.id === id); return i >= 0 && !!(e.succes & 1 << i); };
export const TITRES = ['champion', 'pantheon', 'tueur_de_dieu', 'invaincu', 'intouchable', 'retour_des_enfers', 'rivalite', 'colere_divine', 'briseur', 'ambroisie', 'foudroye', 'premiere_victoire'];
export const titre = (p, e) => { if (p.legende) return mot('rare'); const id = TITRES.find(i => aSucces(e, i)); return id ? D.succes.find(s => s.id === id).titre : mot('debut'); };
const bits = n => n.toString(2).replaceAll('0', '').length;
function donne(code, e, gain, ids) {
  const avant = etat(code), neufs = [];
  for (const id of ids) if (D.succes.some(s => s.id === id) && !aSucces(e, id)) { // un univers peut se passer de certaines récompenses
    e.succes |= 1 << D.succes.findIndex(s => s.id === id); neufs.push(D.succes.find(s => s.id === id)); gain += D.config.xp.laurier; }
  e.xp += gain; const ok = enregistre(code, e);
  return { code, gain, neufs, avant: niveau(avant.xp), apres: niveau(e.xp), etat: e, ok };
}
// j = [{id, gagne, parfait, pv, colonnes, ambroisie, foudroye, final}], rival : booléen
export function finCombat(j, rival) {
  return j.map((m, i) => { // absent : un bot joue à sa place, sa fiche ne bouge pas
    if (m.absent) { const n = niveau(etat(m.id).xp); return { code: m.id, gain: 0, neufs: [], avant: n, apres: n, ok: true }; }
    const e = etat(m.id), adv = D.parId[j[1 - i].id], p = D.parId[m.id], ids = [];
    e.combats++;
    if (m.ambroisie) ids.push('ambroisie');
    if (m.foudroye) ids.push('foudroye');
    if (m.colonnes >= 3) ids.push('briseur');
    if (m.parfait) ids.push('intouchable');
    if (m.gagne) {
      e.victoires++; e.serie++; e.record = Math.max(e.record, e.serie); { const n = D.modeles.filter(m => !m.legende).findIndex(m => m.id === base(adv.id)); if (n >= 0 && n < 53 && Math.floor(e.battus / 2 ** n) % 2 === 0) e.battus += 2 ** n; } // nombre à virgule exact jusqu'à 53 personnages (les légendes comptent pour leur modèle), là où « 1 << n » s'arrête à 31
      ids.push('premiere_victoire');
      if (e.serie >= 5) ids.push('invaincu');
      { const x = D.config.exploit; if (x && p.type === x.type && adv.type === x.contre) ids.push(x.succes); }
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
// elle chiffre la progression qui passe par les QR codes (voir sceau.js).
export const deHex = h => Uint8Array.from(h.match(/../g), v => parseInt(v, 16));
const oct = new TextEncoder(), enHex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('');
export async function empreinte(code) {
  const k = await crypto.subtle.importKey('raw', oct.encode(code), 'PBKDF2', false, ['deriveBits']);
  const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: oct.encode(`arena:${D.config.jeu.id}`), iterations: 300000 }, k, 512); return { public: enHex(b.slice(0, 16)), cle: enHex(b.slice(32)) };
}
// renvoie { p, cle } ou null si aucun personnage n'a ce code
export async function identifie(code) { const e = await empreinte(nettoie(code)), la = () => D.personnages.find(q => q.empreinte === e.public); let p = la(); if (!p && navigator.onLine !== false && nettoie(code).length === 6) { await Promise.race([relis(), new Promise(r => setTimeout(r, 6000))]); p = la(); } // ajouté à l'instant sur GitHub
  return p ? { p, cle: e.cle } : null; }
// le QR code d'une carte imprimée : seulement le code. Celui de la fiche en dit plus, voir lienFiche dans sceau.js
export const lienCode = code => { const u = new URL('./', racine); u.searchParams.set('c', code); return u.href; };
const CLE_J = () => `${D.config.jeu.id}.joueur`;
export const session = {
  lit() { try { const s = JSON.parse(localStorage.getItem(CLE_J())); return s && D.personnages.some(p => p.id === s.id) ? s : null; } catch { return null; } },
  // le sceau reçu de l'arène reste sur le téléphone après une déconnexion : rescanner sa carte papier rend tout, preuve comprise
  garde(s) { try { if (s?.sceau) localStorage.setItem(`${D.config.jeu.id}.sceau.${s.id}`, s.sceau); } catch { } }, retrouve(id) { try { return localStorage.getItem(`${D.config.jeu.id}.sceau.${id}`); } catch { return null; } },
  ecrit(s) { try { s ? localStorage.setItem(CLE_J(), JSON.stringify(s)) : localStorage.removeItem(CLE_J()); navigator.storage?.persist?.().catch(() => { }); } catch { } }
};

export function qr(texte, nom = 'QR code de la fiche', solidite = 'M') { // 'L' : moins de redondance, donc des carrés plus gros, pour un QR code long affiché à l'écran
  const q = qrcode(0, solidite); q.addData(texte); q.make(); const n = q.getModuleCount(); let d = '';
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
// Les bots : des monstres et des fêtards (les personnages de caractère) d'abord, puis des personnages que personne ne joue. Ils n'ont pas de fiche : t.bots donne leur force.
// Un duel contre un bot ne change aucune fiche, sauf si le bot remplace quelqu'un qui a abandonné : l'adversaire gagne comme prévu. Le laurier du tournoi compte s'il y a au moins autant de personnes que de bots.
export const estBot = (t, id) => !!t?.bots?.[id];
export const botLibre = pris => { const l = [[...D.monstres, ...D.modeles.filter(p => p.famille === 'Fêtards' && !p.legende)], D.modeles.filter(p => !p.legende && !prenoms.de(p.id)), D.modeles.filter(p => !p.legende)]; for (const k of l) { const n = k.filter(p => !pris.includes(p.id)); if (n.length) return n[Math.random() * n.length | 0].id; } };
export const aQuitte = (t, id) => !!t?.partis?.includes(id);
export const tournoiCompte = t => { const n = t.tours[0].length * 2, b = Object.keys(t.bots || {}).filter(id => !aQuitte(t, id)).length; return n - b >= b; };
// quelqu'un abandonne : un bot joue le même personnage à sa place, avec ses statistiques et une force de son niveau. Les autres n'y perdent rien.
export function remplace(id) { const t = tournoi.lit(); if (!t || t.champion || estBot(t, id)) return null; (t.bots ||= {})[id] = { bronze: 'mortel', argent: 'heros', or: 'dieu' }[cadre(niveau(etat(id).xp))] || 'heros'; (t.partis ||= []).push(id); tournoi.ecrit(t); return t.bots[id]; }
// les personnes encore en course
export const enCourse = t => t.tours[0].flatMap(m => m.slice(0, 2)).filter(id => !estBot(t, id) && !t.tours.flat().some(m => m[2] && m[2] !== id && m.slice(0, 2).includes(id)));
// les combats entre bots, réglés sans les jouer ; tous : jusqu'au prochain combat où il faut quelqu'un
export function regleBots(tous) { for (let t = tournoi.lit(), fait = true; fait && !t.champion; t = tournoi.lit()) { fait = false; for (const [r, l] of t.tours.entries()) { const i = l.findIndex(m => m[0] && m[1] && !m[2] && estBot(t, m[0]) && estBot(t, m[1])); if (i >= 0) { resultatMatch(r, i, l[i][Math.random() * 2 | 0], false); fait = !!tous; break; } } } return tournoi.lit(); }
// inscrits : [{id, cle}] ou [{id, bot: 'mortel' | 'heros' | 'dieu'}]
export function creeTournoi(inscrits) {
  const m = inscrits.map(i => i.id), cles = Object.fromEntries(inscrits.map(i => [i.id, i.cle])); for (let i = m.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [m[i], m[k]] = [m[k], m[i]]; }
  const tours = []; let n = m.length / 2; tours.push(Array.from({ length: n }, (_, i) => [m[i * 2], m[i * 2 + 1], null])); while (n > 1) { n /= 2; tours.push(Array.from({ length: n }, () => [null, null, null])); }
  const t = { tours, cles, champion: null }, bots = inscrits.filter(i => i.bot); if (bots.length) t.bots = Object.fromEntries(bots.map(i => [i.id, i.bot])); tournoi.ecrit(t); return t;
}
// inscrit le vainqueur d'un match ; renvoie le gain du champion si c'était la finale
export function resultatMatch(r, m, code, compte = true) { // compte = false : arène non officielle, le tournoi avance sans rien changer aux fiches
  const t = tournoi.lit(), k = t?.tours[r]?.[m]; if (!k || k[2] || !k.slice(0, 2).includes(code)) return null;
  k[2] = code; let gain = null; if (r + 1 < t.tours.length) t.tours[r + 1][m >> 1][m % 2] = code; else { t.champion = code; gain = compte && !estBot(t, code) ? gagneTournoi(code) : { gain: 0, neufs: [] }; t.laurier = compte && !estBot(t, code); }
  tournoi.ecrit(t); return gain;
}

// ---------- éléments de page ----------
export const prenom = p => { const n = prenoms.de(p.id); return n ? el('small', { class: 'prenom' }, n) : null; };
const hasard = l => l[Math.random() * l.length | 0];
// la voix d'un personnage : 0 en entrant, 1 en gagnant, 2 en perdant
export const voix = (id, k) => D.parId[id]?.dits?.[k] ? hasard(D.parId[id].dits[k]) : (D.repliques[id] || D.repliques[D.parId[id]?.modele] || D.repliques[base(id)])?.[k] || '';
// même personnage en face : une scène de miroir, pour rire, sans atout ni expérience en plus
export const miroir = (x, y) => { if (base(x) !== base(y) || D.parId[x]?.type === 'monstre') return; const a = D.parId[x], b = D.parId[y], or = !!a.legende !== !!b.legende, l = hasard(or ? D.repliques.dore : D.repliques.miroir); return { miroir: true, annonce: mot(or ? 'miroir_rare' : 'miroir'), dits: or && b.legende ? [l[1], l[0]] : l, effet: or ? "Même histoire, deux éclats." : 'Aucun avantage : que la meilleure copie gagne.' }; };
export const rivalite = (x, y) => { const a = base(x), b = base(y); return a === b ? undefined : D.rivalites.find(r => r.entre.includes(a) && r.entre.includes(b)); };
// champ masqué : sur un écran partagé, personne ne doit lire le code du voisin. suite({p, cle}) ou suite(null)
export function champCode(input, suite) {
  let n = 0;
  input.addEventListener('input', async () => { input.value = nettoie(input.value); const moi = ++n; if (input.value.length < 6) return; const code = input.value; input.setAttribute('aria-busy', 'true'); const r = await identifie(code); if (moi === n) { input.removeAttribute('aria-busy'); suite(r && { ...r, code }); if (r) import('./identite.js?v=597').then(I => I.alertePapier('Code tapé')); } });
}
// où se trouve chaque page : un seul chemin, du plus large au plus précis
const CHEMIN = { gages: ['Gages', 'gages.html', 'ressources'], jouer: ['Jouer', './#jouer'], arene: ['1v1', 'arene.html', 'jouer'], tournoi: ['Tournoi', 'tournoi.html', 'jouer'], ressources: ['Ressources', 'ressources.html'], musique: ['Platines', 'musique.html'], scoreboard: ['Classement', 'scoreboard.html', 'ressources'], nouveau: ['Nouveau personnage', 'nouveau.html', 'ressources'], tresors: ['Trésors et sondage', 'tresors.html', 'ressources'] };
export const fil = page => { const l = []; for (let k = page; CHEMIN[k]; k = CHEMIN[k][2]) l.unshift(CHEMIN[k]); return [['Arena', '../'], [D.config.jeu.nom, './'], ...l].map(([t, h], i, a) => i === a.length - 1 ? el('span', { 'aria-current': 'page' }, t) : el('a', { href: h }, t)); };
export async function entete(page) {
  // les manettes sont reconnues et pilotées (couleurs, lecture des DualSense) dès qu'on arrive, sur toutes les pages de l'ordinateur
  if (!telephone) import('./manettes.js?v=597').then(M => M.surveille()).catch(() => { });
  const V = await import('./verrou.js?v=597'); V.installe(); // d'abord le verrou : une page réservée est verrouillée comme les autres
  const O = await import('./officielle.js?v=597'); await (page === 'scoreboard' ? O.reserve() : O.prepare());
  const { reglages } = await import('./reglages.js?v=597'), jeu = page === 'arene' || page === 'tournoi';
  document.body.prepend(el('header', { class: 'entete' }, el('b', { class: 'marque' }, D.config.jeu.nom), el('nav', { class: 'fil', 'aria-label': 'Tu es ici' }, fil(page)), reglages(['son', 'musique', ...(jeu ? ['manette', 'effets', 'identite', 'portes'] : []), 'veille', 'cadenas'], page)));
}

// le bouton de fermeture de tout le jeu : la croix blanche sur rouge
export const croixFermer = f => { const b = el('button', { type: 'button', class: 'bouton cr-ferme', 'aria-label': 'Fermer', title: 'Fermer', onclick: f }), v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('viewBox', '0 0 8 8'); v.setAttribute('shape-rendering', 'crispEdges'); v.setAttribute('aria-hidden', 'true'); v.innerHTML = `<path fill="#fff" d="${['.#....#.', '..#..#..', '...##...', '...##...', '..#..#..', '.#....#.'].flatMap((l, y) => [...l].map((c, x) => c === '#' ? `M${x} ${y + 1}h1v1h-1z` : '')).join('')}"/>`; b.append(v); return b; };
