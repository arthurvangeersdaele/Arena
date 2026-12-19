// Prépare les lignes de tresors.txt à partir d'une liste de questions : node outils/tresors.mjs Olympe questions.json
// questions.json : [{ "objet": "FA", "question": "…", "reponses": ["…"], "bonnes": [0] }]. Les secrets des QR codes partent sous enveloppe, lisibles avec la clé de l'arène.
import { pbkdf2Sync, randomInt } from 'node:crypto'; import { readFileSync, appendFileSync } from 'node:fs'; import { ferme } from '../commun/lib/enveloppe.js';
const [, , dossier, f] = process.argv; if (!f) { console.error('Usage : node outils/tresors.mjs NomDuDossier questions.json'); process.exit(1); }
const lis = n => JSON.parse(readFileSync(`${dossier}/data/${n}.json`)), jeu = lis('config').jeu.id, objets = new Set(lis('garderobe').objets.map(o => o.code)), L = [], pris = new Set(readFileSync(`${dossier}/tresors.txt`, 'utf8').match(/(?<="empreinte":")[0-9a-f]{5}/g) || []);
for (const q of JSON.parse(readFileSync(f))) {
  if (!objets.has(q.objet) || q.question.length > 110 || q.reponses.some(r => r.length > 44) || q.reponses.length < 2 || q.reponses.length > 4) throw new Error(`À revoir : ${q.question}`);
  let s, e; do { s = Array.from({ length: 8 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[randomInt(31)]).join(''); e = pbkdf2Sync(s, `arena:${jeu}`, 300000, 64, 'sha256').subarray(0, 16).toString('hex'); } while (pris.has(e.slice(0, 5))); pris.add(e.slice(0, 5));
  L.push(JSON.stringify({ objet: q.objet, question: q.question, reponses: q.reponses, ...(q.bonnes?.length ? { bonnes: q.bonnes } : {}), ...(q.bonnes?.length > 1 ? { plusieurs: true } : {}), empreinte: e, coffre: await ferme(lis('sceau').publique, JSON.stringify([s, q.lieu || ''])) }));
}
appendFileSync(`${dossier}/tresors.txt`, L.join('\n') + '\n'); console.log(`${L.length} trésors ajoutés.`);
