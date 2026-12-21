// Les trésors : des QR codes cachés ou donnés pendant la soirée. On en scanne un avec son téléphone, on répond à sa question, et l'objet entre dans la garde-robe.
//
// - data/garderobe.json : les objets possibles. tresors.txt : un trésor par ligne (objet, question, réponses, empreinte du secret). Le secret n'est que dans le QR code.
// - Le téléphone garde { s: secret, i: numéro, r: réponse } (trouves). « Mon QR code » porte à l'arène ceux qu'elle ne connaît pas encore, les réponses, et ce que le personnage a choisi de mettre.
// - L'arène vérifie, retient, et ajoute les trésors au sceau de la progression : le téléphone n'a plus besoin de les redire.
import { habit } from '../combat/habit.js?v=253';
import { D, empreinte } from './commun.js?v=253';
export const TYPES = { tenue: ['Tenue', 'Tenues'], arme: ['Arme', 'Armes'], effet: ['Effet', 'Effets'], familier: ['Familier', 'Familiers'], potion: ['Potion', 'Potions'], dialogue: ['Dialogue', 'Dialogues'], artefact: ['Artéfact', 'Artéfacts'] };
const lis = k => { try { return JSON.parse(localStorage.getItem(`${D.config.jeu.id}.${k}`)) || {}; } catch { return {}; } }, ecris = (k, o) => { try { localStorage.setItem(`${D.config.jeu.id}.${k}`, JSON.stringify(o)); } catch { } };
export const propre = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
export const numero = e => parseInt(e.slice(0, 5), 16); // court nom d'un trésor, tiré de son empreinte
// une ligne de tresors.txt ; null si elle est illisible
export function ligne(l) { let o; try { o = JSON.parse(l.trim().replace(/,$/, '')); } catch { return null; } if (o.corne) return /^[0-9a-f]{32}$/.test(o.empreinte || '') && Array.isArray(o.lots) && o.lots.some(c => objetDe(c)?.type === 'artefact') ? { ...o, corne: String(o.corne).slice(0, 40), lots: o.lots.filter(c => objetDe(c)?.type === 'artefact').slice(0, 5), i: numero(o.empreinte) } : null; const b = objetDe(o.objet); return b && /^[0-9a-f]{32}$/.test(o.empreinte || '') && Array.isArray(o.reponses) && o.reponses.length > 1 && o.question ? { ...o, reponses: o.reponses.slice(0, 4), bonnes: o.bonnes || [], i: numero(o.empreinte) } : null; }
export const objetDe = c => D.garderobe.find(o => o.code === c);
export const gage = l => { try { const o = JSON.parse(l.trim().replace(/,$/, '')); return typeof o.gage === 'string' && o.gage.trim() ? o.gage.trim().slice(0, 160) : null; } catch { return null; } };

// ---------- la Corne d'abondance : une carte, un tirage par personnage ----------
// Le tirage dépend du QR code et du personnage : le même partout, impossible à relancer. L'arène le refait pour vérifier.
export const CHANCE = { bronze: 1 / 3, argent: 1 / 8, or: 1 / 20, platine: 1 / 45, legende: 1 / 100 }, GAGE = .22;
const ORDRE = ['legende', 'platine', 'or', 'argent', 'bronze'], rang = c => ORDRE.indexOf(objetDe(c)?.niveau);
export const lotNumero = (t, k) => 2000000 + t.i * 6 + k; // chaque lot d'une carte a son numéro de trésor
export const lotsDe = t => t.lots.map((c, k) => ({ objet: c, i: lotNumero(t, k), de: t, question: '', reponses: [], bonnes: [] }));
export async function tirage(secret, id, t) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${D.config.jeu.id}|corne|${id}|${propre(secret)}`))), u = (h[0] * 16777216 + h[1] * 65536 + h[2] * 256 + h[3]) / 4294967296, v = (h[4] * 256 + h[5]) / 65536;
  const l = t.lots.map((c, k) => ({ c, k })).sort((a, b) => rang(a.c) - rang(b.c)); let s = 0;
  for (const x of l) { s += CHANCE[objetDe(x.c).niveau] || 0; if (u < s) return { issue: 'gagne', lot: x.k }; }
  if (u < s + GAGE) return { issue: 'gage', lot: l.at(-1).k, gage: D.gages.length ? D.gages[Math.floor(v * D.gages.length)] : 'Chante le refrain de ton choix, devant tout le monde.' }; return { issue: 'perdu' };
}
const parNumero = i => D.tresors.find(t => t.i === i);
// le calcul d'une empreinte est long : chaque appareil retient ceux qu'il a déjà reconnus
export async function tresorDe(secret) { const s = propre(secret); if (s.length < 8) return null; const c = lis('secrets'); if (c[s] && parNumero(c[s])) return parNumero(c[s]); const e = (await empreinte(s)).public, t = D.tresors.find(t => t.empreinte === e) || null; if (t) ecris('secrets', { ...lis('secrets'), [s]: t.i }); return t; }

// ---------- ce que chacun possède et porte ----------
export const possedes = id => (lis('tresors')[id] || []).map(parNumero).filter(Boolean), numeros = id => lis('tresors')[id] || [];
export const aObjet = (id, code) => possedes(id).some(t => t.objet === code);
export function ajoute(id, l) { const o = lis('tresors'), a = o[id] || [], neuf = l.filter(i => Number.isInteger(i) && !a.includes(i)); if (neuf.length) { o[id] = [...a, ...neuf].slice(-60); ecris('tresors', o); } return neuf.map(parNumero).filter(Boolean); }
export const porte = id => { const p = lis('porte')[id] || {}; return Object.keys(TYPES).map(t => objetDe(p[t])).filter(o => o && aObjet(id, o.code)); };
export function equipe(id, type, code) { const o = lis('porte'), p = { ...o[id] }; if (code) p[type] = code; else delete p[type]; o[id] = p; ecris('porte', o); habille(id); }
// le personnage p avec les objets l : c'est la seule fonction qui change son apparence
export function avec(p, l) {
  const q = { ...p, apparence: { ...p.apparence } }, A = q.apparence;
  for (const o of l) {
    if (o.type === 'tenue') habit(A, o.couleurs);
    if (o.type === 'arme') { Object.assign(A, { arme: o.arme, frappe: o.frappe, jet: null }); q.coup = o.coup; }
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
export async function recoitTresors(id, texte) { const l = []; for (const m of String(texte).split('.').slice(0, 20)) { const k = m.indexOf('-'), s = k < 0 ? m : m.slice(0, k), r = k < 0 ? '' : m.slice(k + 1), t = s && await tresorDe(s); if (!t) continue; if (t.corne) { const x = await tirage(s, id, t); if (x.issue === 'gagne' && r === 'W' || x.issue === 'gage' && r?.[0] === 'G' && await (await import('./sceau.js?v=253')).gageValide(id, s, r.slice(1))) l.push(lotNumero(t, x.lot)); continue; } if (r) repond(id, t.i, r); l.push(t.i); } return ajoute(id, l).map(t => ({ ...objetDe(t.objet) })); }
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
