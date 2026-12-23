// Les codes des personnages et les secrets des trésors sont publiés dans des enveloppes : pour les lire et les imprimer, il faut taper la clé de l'arène.
// Une clé donnée sert dix minutes, puis elle est redemandée, même sur l'ordinateur central : pendant la soirée, tout le monde passe devant.
import { D, el } from './commun.js?v=319';
import { serrure as S } from './cle.js?v=319';
import * as E from '../lib/enveloppe.js?v=319';
let cle = null; export const aCoffre = () => !!D.sceau?.coffre, enferme = t => D.sceau?.publique ? E.ferme(D.sceau.publique, t) : Promise.resolve('');
export const lit = env => E.ouvre(cle, env);
// la serrure commune (cle.js), qui donne la clé ouverte aux fonctions d'ici
export const serrure = (texte, pret, o) => S(texte, async (c, k) => { cle = c; await pret(k); }, o);
// tous les codes publiés, par empreinte : ceux de data/codes.json et ceux des personnages ajoutés en ligne
export async function codesPublies() {
  const o = {}, r = await fetch('data/codes.json', { cache: 'no-cache' }); if (r.ok) Object.assign(o, JSON.parse(await lit((await r.json()).enveloppe)));
  for (const p of D.personnages) if (p.coffre) try { o[p.empreinte] = await lit(p.coffre); } catch { } if (!Object.keys(o).length) throw 0; return o;
}
