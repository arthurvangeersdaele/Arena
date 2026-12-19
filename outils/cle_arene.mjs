// Fabrique la clé de l'arène d'un univers : node outils/cle_arene.mjs Olympe [dossier où ranger la clé secrète]
// Écrit data/sceau.json (public, sans danger) et, HORS du dépôt, un fichier avec la clé secrète à garder pour soi.
// Attention : une nouvelle clé rend illisibles les QR codes de progression déjà donnés avec l'ancienne.
import { webcrypto as w, randomInt } from 'node:crypto'; import { writeFileSync, readFileSync } from 'node:fs'; import { resolve } from 'node:path';
const [, , dossier, sortie = '..'] = process.argv; if (!dossier) { console.error('Usage : node outils/cle_arene.mjs NomDuDossier [dossier de sortie]'); process.exit(1); }
const b64 = b => Buffer.from(b).toString('base64url'), jeu = JSON.parse(readFileSync(`${dossier}/data/config.json`)).jeu.id, EC = { name: 'ECDSA', namedCurve: 'P-256' }, tours = 600000;
const code = Array.from({ length: 16 }, () => 'ABCDEFGHJKMNPQRSTVWXYZ23456789'[randomInt(30)]).join(''), k = await w.subtle.generateKey(EC, true, ['sign', 'verify']), sel = w.getRandomValues(new Uint8Array(16)), iv = w.getRandomValues(new Uint8Array(12));
const aes = await w.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: tours }, await w.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const cle = await w.subtle.encrypt({ name: 'AES-GCM', iv }, aes, await w.subtle.exportKey('pkcs8', k.privateKey));
writeFileSync(`${dossier}/data/sceau.json`, JSON.stringify({ _aide: "Clé publique de l'arène, et coffre chiffré de sa clé de signature. Sans la clé secrète (gardée hors du dépôt), ce fichier ne sert qu'à vérifier. Refaire : node outils/cle_arene.mjs " + dossier, publique: b64(await w.subtle.exportKey('raw', k.publicKey)), coffre: { tours, sel: b64(sel), iv: b64(iv), cle: b64(cle) } }, null, 2) + '\n');
const f = resolve(sortie, `${new Date().toISOString().slice(2, 10).replaceAll('-', '')}_cle_arene_${jeu}.txt`); writeFileSync(f, `Clé de l'arène « ${jeu} ». À garder pour toi : ne pas mettre ce fichier sur GitHub.\n\n${code.match(/.{4}/g).join('-')}\n`); console.log('data/sceau.json écrit. Clé secrète dans', f);
