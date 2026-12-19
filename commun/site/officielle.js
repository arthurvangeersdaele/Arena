// Désigner l'arène officielle : le seul ordinateur où les combats font progresser les personnages.
import { el } from './commun.js?v=83';
import { prepare, officielle, active, desactive } from './sceau.js?v=83';
import { verrouille } from './verrou.js?v=83';
export async function demandeCle() {
  const { guichet } = await import('./identite.js?v=83'), dit = el('p', { role: 'status' }, "Montre la clé de l'arène à la caméra, ou tape-la."), inp = el('input', { type: 'password', autocomplete: 'off', spellcheck: 'false', 'aria-label': "Clé de l'arène" }), g = guichet({ lu(r) { dit.textContent = r.erreur || "Ce QR code est celui d'un personnage."; } });
  const fini = () => { removeEventListener('officielle', fini); g.eteint(); d.close(); d.remove(); }, go = el('button', { class: 'bouton' }, 'Valider');
  const d = el('dialog', { class: 'panneau to-fiche of-cle', oncancel: fini }, el('h2', {}, "Arène officielle"), g.n, dit, el('form', { class: 'rangee', async onsubmit(e) { e.preventDefault(); go.disabled = true; dit.textContent = 'Vérification…'; if (!await active(inp.value)) { dit.textContent = "Ce n'est pas la bonne clé."; inp.select(); } go.disabled = false; } }, inp, go), el('button', { class: 'bouton discret', onclick: fini }, 'Fermer'));
  document.body.append(d); d.showModal(); addEventListener('officielle', fini); g.allume();
}
// une ligne qui dit ce qu'est cet ordinateur, et permet de le changer
export function statut() {
  const n = el('div', { class: 'of-statut' }), maj = async () => { await prepare(); const o = officielle(); n.classList.toggle('oui', o); n.replaceChildren(el('span', {}, o ? "Arène officielle : les combats comptent." : "Entraînement : les combats ne changent pas les fiches."), verrouille() ? '' : el('button', { type: 'button', class: 'bouton discret', onclick(e) { e.currentTarget.blur(); if (!o) return demandeCle(); if (confirm("Les combats ne compteront plus sur cet ordinateur. Continuer ?")) desactive(); } }, o ? "Ce n'est plus l'arène" : "En faire l'arène officielle")); };
  maj(); addEventListener('officielle', maj); addEventListener('verrou', maj); return n;
}
