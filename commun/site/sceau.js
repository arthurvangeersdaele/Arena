// Le sceau de l'arène : la progression voyage d'un appareil à l'autre dans un QR code chiffré, que personne ne peut modifier ni fabriquer.
//
// - Seule l'arène officielle (un ordinateur activé avec la clé de l'arène) sait poser le sceau : signature ECDSA P-256.
//   La clé publique, dans data/sceau.json, permet à tous les autres appareils de vérifier. La clé privée y est aussi, mais enfermée dans un coffre que seule la clé de l'arène ouvre.
// - Le contenu est chiffré (AES-256) avec la clé secrète du joueur, tirée de son code : un QR code ne s'ouvre que pour son personnage.
// - Un vieux QR code ne fait jamais reculer une fiche : la plus grande expérience gagne.
// Le téléphone garde le dernier sceau reçu et le rend tel quel avec « Mon QR code ».
import { ajoute, numeros, pourArene, condamne, retrait, rends, RETRAIT } from './tresors.js?v=411';
import { prenoms, D, racine, deHex, etat, fusionne, emballe, deballe } from './commun.js?v=411';
const oct = new TextEncoder(), EC = { name: 'ECDSA', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', hash: 'SHA-256' };
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''), deB64 = s => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
const propre = c => String(c).toUpperCase().replace(/[^A-Z0-9]/g, '');

// ---------- cet ordinateur est-il l'arène officielle ? ----------
let privee = null, publique = null, pretP = null;
const base = () => new Promise((ok, non) => { const r = indexedDB.open('arena', 1); r.onupgradeneeded = () => r.result.createObjectStore('cles'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const range = async (mode, f) => { const b = await base(); try { return await new Promise((ok, non) => { const t = b.transaction('cles', mode), q = f(t.objectStore('cles')); t.oncomplete = () => ok(q.result); t.onerror = () => non(t.error); }); } finally { b.close(); } };
// lit la clé publique, et la clé privée si cet ordinateur a été activé ; sans risque à rappeler
export const prepare = () => pretP ||= (async () => {
  if (!D.sceau?.publique) return; publique = await crypto.subtle.importKey('raw', deB64(D.sceau.publique), EC, false, ['verify']);
  const c = await range('readonly', s => s.get(D.config.jeu.id)).catch(() => null); if (c?.publique === D.sceau.publique) privee = c.cle;
})();
export const officielle = () => !!privee, centrale = () => !D.sceau?.publique || officielle(); // un univers sans clé n'a pas d'ordinateur central : tout y est ouvert
// code : la clé de l'arène. Elle n'est gardée nulle part ; le navigateur garde une clé de signature qu'on ne peut pas relire.
const signeuse = async code => { const C = D.sceau.coffre, k = await crypto.subtle.importKey('raw', oct.encode(propre(code)), 'PBKDF2', false, ['deriveKey']), aes = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: deB64(C.sel), iterations: C.tours }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); return crypto.subtle.importKey('pkcs8', await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(C.iv) }, aes, deB64(C.cle)), EC, false, ['sign']); };
// un gage validé : la clé de l'arène, tapée ou montrée sur le téléphone, signe « ce personnage a fait le gage de cette carte ». N'importe quel appareil peut le vérifier, personne ne peut l'imiter.
const motGage = (id, s) => oct.encode(`${D.config.jeu.id}|gage|${id}|${propre(s)}`);
export async function signeGage(code, id, s) { try { return b64(await crypto.subtle.sign(SIG, await signeuse(code), motGage(id, s))); } catch { return null; } }
export async function gageValide(id, s, sig) { try { await prepare(); return !!publique && await crypto.subtle.verify(SIG, publique, deB64(sig), motGage(id, s)); } catch { return false; } }
export async function active(code) {
  await prepare(); const C = D.sceau?.coffre; if (!C || propre(code).length < 10) return false;
  try {
    const cle = await signeuse(code);
    privee = cle; await range('readwrite', s => s.put({ cle, publique: D.sceau.publique }, D.config.jeu.id)).catch(() => { }); navigator.storage?.persist?.().catch(() => { }); dispatchEvent(new Event('officielle')); return true;
  } catch { return false; }
}
export async function desactive() { privee = null; await range('readwrite', s => s.delete(D.config.jeu.id)).catch(() => { }); dispatchEvent(new Event('officielle')); }

// ---------- le sceau ----------
// les huit nombres d'une fiche, en octets : 7 bits par octet, le plus petit d'abord
const tasse = t => { const o = []; for (let v of t.split('.').map(x => parseInt(x, 36))) { while (v > 127) { o.push(v % 128 | 128); v = Math.floor(v / 128); } o.push(v); } return Uint8Array.from(o); };
const detasse = o => { const l = []; let v = 0, p = 1; for (const b of o) { v += (b & 127) * p; if (b & 128) p *= 128; else { l.push(v.toString(36)); v = 0; p = 1; } } return l.join('.'); };
const contenu = (id, o) => { const a = oct.encode(`${D.config.jeu.id}|${id}|`), m = new Uint8Array(a.length + o.length); m.set(a); m.set(o, a.length); return m; };
const chiffre = async (cle, sig, o) => new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CTR', counter: sig.slice(0, 16), length: 32 }, await crypto.subtle.importKey('raw', deHex(cle), 'AES-CTR', false, ['encrypt']), o)); // le même calcul chiffre et déchiffre
export async function scelle(id, cle) {
  if (!privee) return null; const o = tasse([emballe(etat(id)), ...numeros(id).slice(-24).map(i => i.toString(36)), ...(condamne(id)?.o || []).map(c => retrait(c).toString(36))].join('.')), sig = new Uint8Array(await crypto.subtle.sign(SIG, privee, contenu(id, o))), c = await chiffre(cle, sig, o), m = new Uint8Array(64 + c.length); m.set(sig); m.set(c, 64); return b64(m);
}
// renvoie { fiche : le texte de emballe, tresors : leurs numéros }, ou null si le sceau est faux, abîmé ou destiné à un autre personnage
export async function ouvre(id, cle, s) {
  await prepare(); if (!publique || typeof s !== 'string' || s.length > 300) return null;
  try { const m = deB64(s), sig = m.slice(0, 64), o = await chiffre(cle, sig, m.slice(64)), l = detasse(o).split('.'), fiche = l.slice(0, 8).join('.'); return await crypto.subtle.verify(SIG, publique, sig, contenu(id, o)) && deballe(fiche) ? { fiche, tresors: l.slice(8).map(x => parseInt(x, 36)) } : null; } catch { return null; }
}
// 'recu', 'deja' (la fiche d'ici est aussi récente) ou 'autre' (faux, ou pour quelqu'un d'autre)
export async function recoit(id, cle, s) { const t = await ouvre(id, cle, s); if (!t) return 'autre'; const n = ajoute(id, t.tresors.filter(i => i < RETRAIT)).length + rends(id, t.tresors.filter(i => i >= RETRAIT)); return fusionne(id, t.fiche) || n ? 'recu' : 'deja'; }
export const plusRecent = async (id, cle, a, b) => { const x = a && await ouvre(id, cle, a), y = b && await ouvre(id, cle, b); return !x ? b : !y ? a : deballe(y.fiche).xp >= deballe(x.fiche).xp ? b : a; };

// ---------- liens ----------
export async function lienGain(id, cle) { const s = await scelle(id, cle); if (!s) return null; const u = new URL('./', racine); u.searchParams.set('g', s); return u.href; }
// le QR code de la fiche : qui je suis, toute ma progression sous sceau, mes trésors et réponses que l'arène ne connaît pas encore, et ce que je porte
export async function lienFiche(s) { const u = new URL('./', racine), o = s.sceau && await ouvre(s.id, s.cle, s.sceau), { t, w } = pourArene(s, o?.tresors); u.searchParams.set('c', s.code); if (t) u.searchParams.set('t', t); u.searchParams.set('w', w); const n = prenoms.de(s.id); if (n) u.searchParams.set('n', n); if (s.sceau) u.searchParams.set('e', s.sceau); return u.href; }
