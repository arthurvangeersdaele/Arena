// Les trésors : des QR codes cachés ou donnés pendant la soirée. On en scanne un avec son téléphone, on répond à sa question, et l'objet entre dans la garde-robe.
//
// - data/garderobe.json : les objets possibles. tresors.txt : un trésor par ligne (objet, question, réponses, empreinte du secret). Le secret n'est que dans le QR code.
// - Le téléphone garde { s: secret, i: numéro, r: réponse } (trouves). « Mon QR code » porte à l'arène ceux qu'elle ne connaît pas encore, les réponses, et ce que le personnage a choisi de mettre.
// - L'arène vérifie, retient, et ajoute les trésors au sceau de la progression : le téléphone n'a plus besoin de les redire.
import { habit } from '../combat/habit.js?v=399';
import { D, empreinte } from './commun.js?v=399';
export const TYPES = { tenue: ['Tenue', 'Tenues'], arme: ['Arme', 'Armes'], effet: ['Effet', 'Effets'], familier: ['Familier', 'Familiers'], potion: ['Potion', 'Potions'], dialogue: ['Dialogue', 'Dialogues'], artefact: ['Artéfact', 'Artéfacts'] };
const lis = k => { try { return JSON.parse(localStorage.getItem(`${D.config.jeu.id}.${k}`)) || {}; } catch { return {}; } }, ecris = (k, o) => { try { localStorage.setItem(`${D.config.jeu.id}.${k}`, JSON.stringify(o)); } catch { } };
export const propre = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
export const numero = e => parseInt(e.slice(0, 5), 16); // court nom d'un trésor, tiré de son empreinte
// une ligne de tresors.txt ; null si elle est illisible
export function ligne(l) { let o; try { o = JSON.parse(l.trim().replace(/,$/, '')); } catch { return null; } if (o.magasin) return /^[0-9a-f]{32}$/.test(o.empreinte || '') ? { ...o, magasin: String(o.magasin).slice(0, 40), i: numero(o.empreinte) } : null; if (o.corne) return /^[0-9a-f]{32}$/.test(o.empreinte || '') && Array.isArray(o.lots) && o.lots.some(c => objetDe(c)?.type === 'artefact') ? { ...o, corne: String(o.corne).slice(0, 40), lots: o.lots.filter(c => objetDe(c)?.type === 'artefact').slice(0, 5), i: numero(o.empreinte) } : null; const b = objetDe(o.objet); return b && /^[0-9a-f]{32}$/.test(o.empreinte || '') && Array.isArray(o.reponses) && o.reponses.length > 1 && o.question ? { ...o, reponses: o.reponses.slice(0, 4), bonnes: o.bonnes || [], i: numero(o.empreinte) } : null; }
export const objetDe = c => D.garderobe.find(o => o.code === c);
export const gage = l => { try { const o = JSON.parse(l.trim().replace(/,$/, '')); return typeof o.gage === 'string' && o.gage.trim() ? o.gage.trim().slice(0, 160) : null; } catch { return null; } };

// ---------- la Corne d'abondance : une carte, un tirage par personnage ----------
// Le tirage dépend du QR code et du personnage : le même partout, impossible à relancer. L'arène le refait pour vérifier.
export const CHANCE = { bronze: 1 / 3, argent: 1 / 8, or: 1 / 20, platine: 1 / 45, legende: 1 / 100 }, GAGE = .22;
const ORDRE = ['legende', 'platine', 'or', 'argent', 'bronze'], rang = c => ORDRE.indexOf(objetDe(c)?.niveau);
export const lotNumero = (t, k) => 2000000 + t.i * 6 + k; // chaque lot d'une carte a son numéro de trésor
// la clé du magasin : elle ouvre la liste de tous les objets (sauf le bonnet d'âne) ; chacun s'obtient ou se donne par un QR code « secret-code ». Chaque objet a son numéro, tiré de son code ; la preuve est 'M' + code
export const MAGASIN = 7000000, numMagasin = c => MAGASIN + c.charCodeAt(0) * 128 + c.charCodeAt(1);
export const enVente = () => D.garderobe.filter(o => o.code !== ANE);
export const lotsMagasin = t => enVente().map(o => ({ objet: o.code, i: numMagasin(o.code), de: t, question: '', reponses: [], bonnes: [] }));
const venduDe = (id, r) => { const m = /M([A-Z0-9]{2})$/.exec(r || ''), o = m && objetDe(m[1]); return o && o.code !== ANE && !condamne(id)?.o.includes(o.code) ? o : null; };
export function obtientObjet(id, secret, code) { const o = venduDe(id, 'M' + code); if (!o) return []; const i = numMagasin(o.code); note(id, [...trouves(id).filter(a => a.i !== i), { s: secret, i, r: 'M' + o.code }]); return ajoute(id, [i]); }
export const lotsDe = t => t.lots.map((c, k) => ({ objet: c, i: lotNumero(t, k), de: t, question: '', reponses: [], bonnes: [] }));
export async function tirage(secret, id, t) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${D.config.jeu.id}|corne|${id}|${propre(secret)}`))), u = (h[0] * 16777216 + h[1] * 65536 + h[2] * 256 + h[3]) / 4294967296, v = (h[4] * 256 + h[5]) / 65536;
  const l = t.lots.map((c, k) => ({ c, k })).sort((a, b) => rang(a.c) - rang(b.c)); let s = 0;
  for (const x of l) { s += CHANCE[objetDe(x.c).niveau] || 0; if (u < s) return { issue: 'gagne', lot: x.k }; }
  if (u < s + GAGE) return { issue: 'gage', lot: l.at(-1).k, gage: D.gages.length ? D.gages[Math.floor(v * D.gages.length)] : 'Chante le refrain de ton choix, devant tout le monde.' }; return { issue: 'perdu' };
}
// le bonnet d'âne n'a pas de carte : l'arène le pose elle-même ; RETRAIT + code : « l'arène reprend cet objet »
export const BONNET = 8000000, ANE = 'XZ', RETRAIT = 9000000, retrait = c => RETRAIT + c.charCodeAt(0) * 128 + c.charCodeAt(1), codeRetire = n => String.fromCharCode((n - RETRAIT) >> 7, (n - RETRAIT) & 127);
const parNumero = i => i === BONNET ? { i, objet: ANE, question: '', reponses: [], bonnes: [] } : D.tresors.find(t => t.i === i);
// le calcul d'une empreinte est long : chaque appareil retient ceux qu'il a déjà reconnus
export async function tresorDe(secret) { const s = propre(secret); if (s.length < 8) return null; const c = lis('secrets'); if (c[s] && parNumero(c[s])) return parNumero(c[s]); const e = (await empreinte(s)).public, t = D.tresors.find(t => t.empreinte === e) || null; if (t) ecris('secrets', { ...lis('secrets'), [s]: t.i }); return t; }

// ---------- ce que chacun possède et porte ----------
export const possedes = id => (lis('tresors')[id] || []).map(parNumero).filter(Boolean), numeros = id => lis('tresors')[id] || [];
export const aObjet = (id, code) => possedes(id).some(t => t.objet === code);
export function ajoute(id, l) { const o = lis('tresors'), a = o[id] || [], neuf = l.filter(i => Number.isInteger(i) && !a.includes(i)); if (neuf.length) { o[id] = [...a, ...neuf].slice(-120); ecris('tresors', o); } return neuf.map(parNumero).filter(Boolean); }
export const porte = id => { const p = { ...lis('porte')[id] }; if (aObjet(id, ANE)) p.artefact = ANE; return Object.keys(TYPES).map(t => objetDe(p[t])).filter(o => o && aObjet(id, o.code)); };
export function equipe(id, type, code) { if (type === 'artefact' && aObjet(id, ANE)) code = ANE; const o = lis('porte'), p = { ...o[id] }; if (code) p[type] = code; else delete p[type]; o[id] = p; ecris('porte', o); habille(id); }
// le personnage p avec les objets l : c'est la seule fonction qui change son apparence
export function avec(p, l) {
  const q = { ...p, apparence: { ...p.apparence } }, A = q.apparence;
  for (const o of l) {
    if (o.type === 'tenue') { if (o.couleurs) habit(A, o.couleurs); if (o.bloque) { q.tshirt = o; A.tshirt = 1; } }
    // une arme remplace tout ce que la main tenait : l'arme d'origine, son projectile, la main d'os ; le bouclier reste au bras
    if (o.type === 'arme') { Object.assign(A, { arme: o.arme, frappe: o.frappe, jet: null, mainOs: null }); q.coup = o.coup; }
    if (o.type === 'effet') q.effet = o.effet; if (o.type === 'familier') q.familier = o; if (o.type === 'potion') q.potion = o; if (o.type === 'dialogue') q.dits = o.voix; if (o.type === 'artefact') q.artefact = o;
  }
  q.forme = l.filter(o => ['tenue', 'arme'].includes(o.type)).map(o => o.code).join('') || undefined; return q;
}
const CHANGE = ['apparence', 'coup', 'effet', 'familier', 'potion', 'dits', 'forme', 'artefact'];
export function habille(id) { const p = D.parId[id]; if (!p?.empreinte) return; p.nu ||= p.apparence; const q = avec({ ...p, apparence: p.nu, coup: undefined, effet: undefined, familier: undefined, potion: undefined, dits: undefined, artefact: undefined }, porte(id)); for (const k of CHANGE) p[k] = q[k]; }
export const habilleTous = () => { for (const id of new Set([...Object.keys(lis('porte')), ...D.personnages.filter(p => p.nu).map(p => p.id)])) habille(id); };
export const clesTresors = () => ['tresors', 'porte', 'reponses'].map(k => `${D.config.jeu.id}.${k}`);

// ---------- réponses ----------
// { numéro: { personnage: '02' } } : chaque chiffre est une réponse choisie. La première réponse compte.
export const reponses = () => lis('reponses');
export function repond(id, i, r) { const o = lis('reponses'); if (!/^[0-3]{1,4}$/.test(r) || o[i]?.[id]) return; o[i] = { ...o[i], [id]: r }; ecris('reponses', o); }
export const juste = (t, r) => !t.bonnes.length || t.bonnes.slice().sort().join('') === [...r].sort().join('');

// ---------- du téléphone à l'arène ----------
// « SECRET-02.SECRET-1 » : renvoie les objets qui n'étaient pas encore connus ici
// un lot de la Corne est-il vraiment gagné ? r : 'W' (gagné), 'G' + signature (gage validé), ou 'D' + qui l'a donné + '~' + sa preuve à lui (un don, éventuellement de main en main)
async function lotDe(s, id, r, t, n = 0) { if (r?.[0] === 'D' && n < 8) { const k = r.indexOf('~'), de = r.slice(1, k); return k > 1 && D.parId[de] ? lotDe(s, de, r.slice(k + 1), t, n + 1) : null; } const x = await tirage(s, id, t); return x.issue === 'gagne' && r === 'W' || x.issue === 'gage' && r?.[0] === 'G' && await (await import('./sceau.js?v=399')).gageValide(id, s, r.slice(1)) ? x.lot : null; }
export async function recoitTresors(id, texte) { const l = []; for (const m of String(texte).split('.').slice(0, 20)) { const k = m.indexOf('-'), s = k < 0 ? m : m.slice(0, k), r = k < 0 ? '' : m.slice(k + 1), t = s && await tresorDe(s); if (!t) continue; if (t.magasin) { const o = venduDe(id, r); if (o) l.push(numMagasin(o.code)); continue; } if (t.corne) { const lot = await lotDe(s, id, r, t); if (lot == null || condamne(id)?.o.includes(t.lots[lot])) continue; l.push(lotNumero(t, lot)); if (r[0] === 'D' && await centrale()) vuDon(id, `${s}-${r}`, t.lots[lot], r.slice(1, r.indexOf('~'))); continue; } if (r) repond(id, t.i, r); l.push(t.i); } return ajoute(id, l).map(t => ({ ...objetDe(t.objet) })); }
// ---------- le don d'un objet : un QR code « secret-preuve », comme dans la fiche ; qui donne le perd une fois le don confirmé ----------
const entreeDe = (id, o) => trouves(id).find(x => x.r && !['X', '?'].includes(x.r) && parNumero(x.i)?.objet === o.code && possedes(id).some(t => t.i === x.i));
export const donnable = (id, o) => !!entreeDe(id, o);
export function pourDon(id, o) { const e = entreeDe(id, o); if (!e) return null; return `${e.s}-${parNumero(e.i).de ? `D${id}~${e.r}` : e.r}`; }
export async function recoitDon(id, texte) { const m = String(texte), k = m.indexOf('-'), s = k < 0 ? m : m.slice(0, k), r = k < 0 ? '' : m.slice(k + 1), t = s && await tresorDe(s); if (!t) return null; let i;
  if (t.magasin) { const o = venduDe(id, r); if (!o) return null; i = numMagasin(o.code); } else if (t.corne) { const lot = await lotDe(s, id, r, t); if (lot == null) return null; i = lotNumero(t, lot); } else { i = t.i; if (r) repond(id, t.i, r); }
  const o = objetDe(parNumero(i)?.objet), deja = !!o && aObjet(id, o.code); if (!o) return null; note(id, [...trouves(id).filter(x => x.i !== i), { s, i, r }]); ajoute(id, [i]); return { o, deja }; }
// un don affiché est un don fait : l'objet part au plus tard 10 s après l'affichage du QR code, même si la page est fermée entre-temps
export const DELAI_DON = 10000;
export function donAffiche(id, o) { const d = lis('dons'); d[id] = { ...(d[id] || {}), [o.code]: d[id]?.[o.code] || Date.now() + DELAI_DON }; ecris('dons', d); return d[id][o.code]; }
export function appliqueDons() { const d = lis('dons'); let n = 0; for (const [id, l] of Object.entries(d)) for (const [code, t] of Object.entries(l)) if (Date.now() >= t) { const o = objetDe(code); if (o && D.parId[id]) retireObjet(id, o); delete l[code]; n++; } if (n) ecris('dons', Object.fromEntries(Object.entries(d).filter(([, l]) => Object.keys(l).length))); return n; }
// (la trace reste, marquée X : une Corne donnée ne se rejoue pas)
export function retireObjet(id, o) { const l = possedes(id).filter(t => t.objet === o.code).map(t => t.i), T = lis('tresors'); T[id] = (T[id] || []).filter(i => !l.includes(i)); ecris('tresors', T); note(id, trouves(id).map(x => l.includes(x.i) ? { ...x, r: 'X' } : x)); const p = lis('porte'); if (p[id]?.[o.type] === o.code) equipe(id, o.type, null); }
// ce que le personnage porte, en codes collés : « FAEATB ». Renvoie vrai si cela change quelque chose.
export function recoitPorte(id, w) { const l = (String(w).match(/../g) || []).map(objetDe).filter(o => o && aObjet(id, o.code)), p = Object.fromEntries(l.map(o => [o.type, o.code])), o = lis('porte'); if (JSON.stringify(Object.entries(o[id] || {}).sort()) === JSON.stringify(Object.entries(p).sort())) return false; o[id] = p; ecris('porte', o); habille(id); return true; }
// sur le téléphone : les trésors trouvés par chaque personnage, avec leur secret et la réponse donnée
// efface tout ce qu'une fiche a gagné ou tenté sur ce téléphone
export function efface(id) { for (const k of ['tresors', 'porte', 'trouves']) { const o = lis(k); delete o[id]; ecris(k, o); } const r = lis('reponses'); for (const i of Object.keys(r)) { delete r[i][id]; if (!Object.keys(r[i]).length) delete r[i]; } ecris('reponses', r); try { const k = `${D.config.jeu.id}.v2`, v = JSON.parse(localStorage.getItem(k)) || {}; delete v[id]; localStorage.setItem(k, JSON.stringify(v)); } catch { } const p = D.parId[id]; if (p?.nu) p.apparence = p.nu; } // progression comprise (xp, combats, succès)
export const trouves = id => lis('trouves')[id] || [], note = (id, l) => ecris('trouves', { ...lis('trouves'), [id]: l });
// ce qu'il faut mettre dans le QR code de la fiche ; connus : numéros déjà sous sceau
export function pourArene(s, connus = []) { const t = trouves(s.id).filter(x => x.r && !['X', '?'].includes(x.r) && !connus.includes(x.i)).slice(-12).map(x => `${x.s}-${x.r}`).join('.'), w = porte(s.id).map(o => o.code).join(''); return { t, w: w || '0' }; }
export const sauve = () => ({ tresors: lis('tresors'), porte: lis('porte'), reponses: lis('reponses') });
export function reprend(o) { let n = 0; for (const [id, l] of Object.entries(o?.tresors || {})) if (D.parId[id] && Array.isArray(l)) n += ajoute(id, l).length ? 1 : 0; for (const [i, q] of Object.entries(o?.reponses || {})) for (const [id, r] of Object.entries(q || {})) repond(id, i, String(r)); const p = lis('porte'); ecris('porte', { ...(o?.porte || {}), ...p }); habilleTous(); return n; }

// ---------- le double don : un QR de don scanné par deux personnes ----------
// L'arène centrale retient chaque don présenté (dons-vus) ; dès qu'un même don arrive par deux fiches, tous ceux qui l'ont présenté, et qui l'a donné, sont condamnés (tricheurs)
const centrale = async () => (await import('./sceau.js?v=399')).officielle();
export const condamnes = () => lis('tricheurs'), condamne = id => lis('tricheurs')[id];
function vuDon(id, jeton, code, donneur) {
  const V = lis('dons-vus'), e = V[jeton] ||= { o: code, d: donneur, a: [] }; if (e.a.includes(id)) return; e.a.push(id); ecris('dons-vus', V); if (e.a.length < 2) return;
  const T = lis('tricheurs'), mets = (k, ane) => { const x = T[k] ||= { o: [], ane: false }; if (!x.o.includes(code)) x.o.push(code); x.ane ||= ane; }; e.a.forEach(k => mets(k, false)); if (D.parId[donneur]) mets(donneur, true); ecris('tricheurs', T);
  e.a.forEach(k => sentence(k)); sentence(donneur);
  try { localStorage.setItem(`${D.config.jeu.id}.honte`, String(Date.now())); } catch { } dispatchEvent(new Event('olympe:honte')); // l'écran de l'arène l'affiche, même s'il est dans une autre fenêtre
}
// sur l'ordinateur central : l'objet quitte le personnage tout de suite, le bonnet d'âne se pose ; le prochain sceau de gain le fera sur la fiche
export function sentence(id) { const x = condamne(id); if (!x || !D.parId[id]) return; for (const c of x.o) { const o = objetDe(c); if (o && aObjet(id, c)) retireObjet(id, o); } if (x.ane && !aObjet(id, ANE)) ajoute(id, [BONNET]); habille(id); }
// sur le téléphone : ce que le sceau de l'arène lui dit de rendre
export function rends(id, l) { let n = 0; for (const i of l) { const o = objetDe(codeRetire(i)); if (o && aObjet(id, o.code)) { retireObjet(id, o); n++; } } if (n) habille(id); return n; }
