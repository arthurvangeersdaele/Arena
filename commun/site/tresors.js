// Les trésors : des QR codes cachés ou donnés pendant la soirée. On en scanne un avec son téléphone, on répond à sa question, et l'objet entre dans la garde-robe.
//
// - data/garderobe.json : les objets possibles. tresors.txt : un trésor par ligne (objet, question, réponses, empreinte du secret). Le secret n'est que dans le QR code.
// - Le téléphone garde { s: secret, i: numéro, r: réponse } (trouves). « Mon QR code » porte à l'arène ceux qu'elle ne connaît pas encore, les réponses, et ce que le personnage a choisi de mettre.
// - L'arène vérifie, retient, et ajoute les trésors au sceau de la progression : le téléphone n'a plus besoin de les redire.
import { habit } from '../combat/habit.js?v=169';
import { D, empreinte } from './commun.js?v=169';
export const TYPES = { tenue: ['Tenue', 'Tenues'], arme: ['Arme', 'Armes'], effet: ['Effet', 'Effets'], familier: ['Familier', 'Familiers'], potion: ['Potion', 'Potions'], dialogue: ['Dialogue', 'Dialogues'] };
const lis = k => { try { return JSON.parse(localStorage.getItem(`${D.config.jeu.id}.${k}`)) || {}; } catch { return {}; } }, ecris = (k, o) => { try { localStorage.setItem(`${D.config.jeu.id}.${k}`, JSON.stringify(o)); } catch { } };
export const propre = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
export const numero = e => parseInt(e.slice(0, 5), 16); // court nom d'un trésor, tiré de son empreinte
// une ligne de tresors.txt ; null si elle est illisible
export function ligne(l) { let o; try { o = JSON.parse(l.trim().replace(/,$/, '')); } catch { return null; } const b = objetDe(o.objet); return b && /^[0-9a-f]{32}$/.test(o.empreinte || '') && Array.isArray(o.reponses) && o.reponses.length > 1 && o.question ? { ...o, reponses: o.reponses.slice(0, 4), bonnes: o.bonnes || [], i: numero(o.empreinte) } : null; }
export const objetDe = c => D.garderobe.find(o => o.code === c);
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
    if (o.type === 'effet') q.effet = o.effet; if (o.type === 'familier') q.familier = o; if (o.type === 'potion') q.potion = o; if (o.type === 'dialogue') q.dits = o.voix;
  }
  q.forme = l.filter(o => ['tenue', 'arme'].includes(o.type)).map(o => o.code).join('') || undefined; return q;
}
const CHANGE = ['apparence', 'coup', 'effet', 'familier', 'potion', 'dits', 'forme'];
export function habille(id) { const p = D.parId[id]; if (!p?.empreinte) return; p.nu ||= p.apparence; const q = avec({ ...p, apparence: p.nu, coup: undefined, effet: undefined, familier: undefined, potion: undefined, dits: undefined }, porte(id)); for (const k of CHANGE) p[k] = q[k]; }
export const habilleTous = () => { for (const id of new Set([...Object.keys(lis('porte')), ...D.personnages.filter(p => p.nu).map(p => p.id)])) habille(id); };
export const clesTresors = () => ['tresors', 'porte', 'reponses'].map(k => `${D.config.jeu.id}.${k}`);

// ---------- réponses ----------
// { numéro: { personnage: '02' } } : chaque chiffre est une réponse choisie. La première réponse compte.
export const reponses = () => lis('reponses');
export function repond(id, i, r) { const o = lis('reponses'); if (!/^[0-3]{1,4}$/.test(r) || o[i]?.[id]) return; o[i] = { ...o[i], [id]: r }; ecris('reponses', o); }
export const juste = (t, r) => !t.bonnes.length || t.bonnes.slice().sort().join('') === [...r].sort().join('');

// ---------- du téléphone à l'arène ----------
// « SECRET-02.SECRET-1 » : renvoie les objets qui n'étaient pas encore connus ici
export async function recoitTresors(id, texte) { const l = []; for (const m of String(texte).split('.').slice(0, 20)) { const [s, r] = m.split('-'), t = s && await tresorDe(s); if (!t) continue; if (r) repond(id, t.i, r); l.push(t.i); } return ajoute(id, l).map(t => ({ ...objetDe(t.objet) })); }
// ce que le personnage porte, en codes collés : « FAEATB ». Renvoie vrai si cela change quelque chose.
export function recoitPorte(id, w) { const l = (String(w).match(/../g) || []).map(objetDe).filter(o => o && aObjet(id, o.code)), p = Object.fromEntries(l.map(o => [o.type, o.code])), o = lis('porte'); if (JSON.stringify(Object.entries(o[id] || {}).sort()) === JSON.stringify(Object.entries(p).sort())) return false; o[id] = p; ecris('porte', o); habille(id); return true; }
// sur le téléphone : les trésors trouvés par chaque personnage, avec leur secret et la réponse donnée
export const trouves = id => lis('trouves')[id] || [], note = (id, l) => ecris('trouves', { ...lis('trouves'), [id]: l });
// ce qu'il faut mettre dans le QR code de la fiche ; connus : numéros déjà sous sceau
export function pourArene(s, connus = []) { const t = trouves(s.id).filter(x => x.r && !connus.includes(x.i)).slice(-12).map(x => `${x.s}-${x.r}`).join('.'), w = porte(s.id).map(o => o.code).join(''); return { t, w: w || '0' }; }
export const sauve = () => ({ tresors: lis('tresors'), porte: lis('porte'), reponses: lis('reponses') });
export function reprend(o) { let n = 0; for (const [id, l] of Object.entries(o?.tresors || {})) if (D.parId[id] && Array.isArray(l)) n += ajoute(id, l).length ? 1 : 0; for (const [i, q] of Object.entries(o?.reponses || {})) for (const [id, r] of Object.entries(q || {})) repond(id, i, String(r)); const p = lis('porte'); ecris('porte', { ...(o?.porte || {}), ...p }); habilleTous(); return n; }
