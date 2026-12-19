// Une enveloppe que tout le monde peut fermer (avec la clé publique de l'arène) et que seule la clé de l'arène ouvre.
// ECDH P-256 avec une clé jetable, puis AES-256-GCM. Marche dans le navigateur et dans Node.
const EC = { name: 'ECDH', namedCurve: 'P-256' }, W = globalThis.crypto, oct = new TextEncoder(), propre = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
export const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''), deB64 = s => Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
const secret = async (prive, pub, jetable) => { const z = new Uint8Array(await W.subtle.deriveBits({ name: 'ECDH', public: pub }, prive, 256)), m = new Uint8Array(32 + jetable.length); m.set(z); m.set(jetable, 32); return W.subtle.importKey('raw', await W.subtle.digest('SHA-256', m), 'AES-GCM', false, ['encrypt', 'decrypt']); };
export async function ferme(publique, texte) {
  const k = await W.subtle.generateKey(EC, true, ['deriveBits']), j = new Uint8Array(await W.subtle.exportKey('raw', k.publicKey)), iv = W.getRandomValues(new Uint8Array(12)), a = await secret(k.privateKey, await W.subtle.importKey('raw', deB64(publique), EC, false, []), j);
  const c = new Uint8Array(await W.subtle.encrypt({ name: 'AES-GCM', iv }, a, oct.encode(texte))), r = new Uint8Array(77 + c.length); r.set(j); r.set(iv, 65); r.set(c, 77); let s = ''; for (const b of r) s += String.fromCharCode(b); return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}
export async function ouvre(cle, env) { const r = deB64(env), j = r.slice(0, 65); return new TextDecoder().decode(await W.subtle.decrypt({ name: 'AES-GCM', iv: r.slice(65, 77) }, await secret(cle, await W.subtle.importKey('raw', j, EC, false, []), j), r.slice(77))); }
// la clé tapée ouvre le coffre de data/sceau.json ; null si ce n'est pas la bonne
export async function cle(coffre, code) {
  if (!coffre || propre(code).length < 10) return null; try {
    const k = await W.subtle.importKey('raw', oct.encode(propre(code)), 'PBKDF2', false, ['deriveKey']), a = await W.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: deB64(coffre.sel), iterations: coffre.tours }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return await W.subtle.importKey('pkcs8', await W.subtle.decrypt({ name: 'AES-GCM', iv: deB64(coffre.iv) }, a, deB64(coffre.cle)), EC, false, ['deriveBits']);
  } catch { return null; }
}
