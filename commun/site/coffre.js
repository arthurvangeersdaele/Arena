// Les codes des personnages et les secrets des trésors sont publiés dans des enveloppes : pour les lire et les imprimer, il faut taper la clé de l'arène.
// La clé est redemandée à chaque page, même sur l'ordinateur central : pendant la soirée, tout le monde passe devant.
import { D, el } from './commun.js?v=110';
import * as E from '../lib/enveloppe.js?v=110';
let cle = null; export const aCoffre = () => !!D.sceau?.coffre, enferme = t => D.sceau?.publique ? E.ferme(D.sceau.publique, t) : Promise.resolve('');
export const lit = env => E.ouvre(cle, env);
// un champ pour la clé ; pret() est appelé une fois le coffre ouvert
export function serrure(texte, pret) {
  const dit = el('p', { class: 'se-dit', role: 'status' }), inp = el('input', { type: 'password', autocomplete: 'off', spellcheck: 'false', 'aria-label': "Clé de l'arène", placeholder: "Clé de l'arène" }), go = el('button', { class: 'bouton' }, 'Ouvrir');
  const n = el('div', { class: 'serrure' }, el('p', {}, texte), el('form', { async onsubmit(e) { e.preventDefault(); go.disabled = true; dit.textContent = 'Vérification…'; cle = await E.cle(D.sceau?.coffre, inp.value); if (cle) { inp.value = ''; dit.textContent = ''; try { await pret(); n.remove(); } catch { dit.textContent = 'Les codes publiés sont illisibles ou absents.'; } } else { dit.textContent = "Ce n'est pas la bonne clé."; inp.select(); } go.disabled = false; } }, inp, go), dit); return n;
}
// la clé tapée est-elle la bonne ?
export const bonneCle = async t => !!await E.cle(D.sceau?.coffre, t);
// tous les codes publiés, par empreinte : ceux de data/codes.json et ceux des personnages ajoutés en ligne
export async function codesPublies() {
  const o = {}, r = await fetch('data/codes.json', { cache: 'no-cache' }); if (r.ok) Object.assign(o, JSON.parse(await lit((await r.json()).enveloppe)));
  for (const p of D.personnages) if (p.coffre) try { o[p.empreinte] = await lit(p.coffre); } catch { } if (!Object.keys(o).length) throw 0; return o;
}
