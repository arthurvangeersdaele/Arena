// Publie les codes des personnages sous enveloppe : node outils/coffre.mjs Olympe ../codes.txt
// Écrit data/codes.json, que seule la clé de l'arène ouvre. Le fichier des codes, lui, reste hors du dépôt. À refaire quand un code change.
import { pbkdf2Sync } from 'node:crypto'; import { readFileSync, writeFileSync } from 'node:fs'; import { ferme } from '../commun/lib/enveloppe.js';
const [, , dossier, ...fichiers] = process.argv; if (!dossier || !fichiers.length) { console.error('Usage : node outils/coffre.mjs NomDuDossier fichier_des_codes.txt'); process.exit(1); }
const lis = f => JSON.parse(readFileSync(`${dossier}/data/${f}.json`)), jeu = lis('config').jeu.id, P = [...lis('personnages'), ...lis('monstres')], connus = new Set(P.flatMap(p => [p.empreinte, ...(p.empreintes_bis || [])]).filter(Boolean)), o = {};
for (const c of new Set(fichiers.flatMap(f => readFileSync(f, 'utf8').match(/\b[A-Z0-9]{6}\b/g) || []))) { const e = pbkdf2Sync(c, `arena:${jeu}`, 300000, 64, 'sha256').subarray(0, 16).toString('hex'); if (connus.has(e)) o[e] = c; }
writeFileSync(`${dossier}/data/codes.json`, JSON.stringify({ _aide: "Codes des personnages, chiffrés : seule la clé de l'arène les ouvre (Ressources, Cartes des personnages). Refaire : node outils/coffre.mjs " + dossier + ' fichier_des_codes.txt', enveloppe: await ferme(lis('sceau').publique, JSON.stringify(o)) }, null, 2) + '\n');
console.log(`${Object.keys(o).length} codes sur ${connus.size} mis sous enveloppe.`);
