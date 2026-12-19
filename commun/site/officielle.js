// Désigner l'arène officielle : le seul ordinateur où les combats font progresser les personnages.
import { D, $, el } from './commun.js?v=104';
import { prepare, officielle, centrale, active, desactive } from './sceau.js?v=104';
import { ciel } from './ciel.js?v=104';
import { verrouille } from './verrou.js?v=104';
export async function demandeCle() {
  const { guichet } = await import('./identite.js?v=104'), dit = el('p', { role: 'status' }, "Montre la clé de l'arène à la caméra, ou tape-la."), inp = el('input', { type: 'password', autocomplete: 'off', spellcheck: 'false', 'aria-label': "Clé de l'arène" }), g = guichet({ lu(r) { dit.textContent = r.erreur || "Ce QR code est celui d'un personnage."; } });
  const fini = () => { removeEventListener('officielle', fini); g.eteint(); d.close(); d.remove(); }, go = el('button', { class: 'bouton' }, 'Valider');
  const d = el('dialog', { class: 'panneau to-fiche of-cle', oncancel: fini }, el('h2', {}, "Arène officielle"), g.n, dit, el('form', { class: 'rangee', async onsubmit(e) { e.preventDefault(); go.disabled = true; dit.textContent = 'Vérification…'; if (!await active(inp.value)) { dit.textContent = "Ce n'est pas la bonne clé."; inp.select(); } go.disabled = false; } }, inp, go), el('button', { class: 'bouton discret', onclick: fini }, 'Fermer'));
  document.body.append(d); d.showModal(); addEventListener('officielle', fini); g.allume();
}
// Ce qui dépend de la progression de tout le monde (classement, réponses, portes) appartient à l'ordinateur central : ailleurs, la page s'arrête ici et propose la clé.
export async function reserve() {
  await prepare(); if (!D.sceau?.publique) return; if (centrale()) return addEventListener('officielle', () => officielle() || location.reload());
  const m = $('main'); m.className = 'reserve'; m.removeAttribute('style'); document.title = D.config.jeu.nom; ciel();
  m.replaceChildren(el('h1', {}, D.config.jeu.nom), el('section', { class: 'panneau' }, el('h2', {}, "Ça se passe à l'arène"), el('p', {}, "Cette page s'ouvre seulement sur l'ordinateur central. Ici, tu peux t'entraîner, préparer la soirée ou afficher le planning."), el('div', { class: 'rangee' }, el('a', { class: 'bouton', href: './' }, "Retour à l'accueil"), el('button', { type: 'button', class: 'bouton discret', onclick: demandeCle }, "C'est l'ordinateur central"))));
  addEventListener('officielle', () => location.reload()); await new Promise(() => { });
}
// une ligne qui dit ce qu'est cet ordinateur, et permet de le changer
export function statut() {
  const n = el('div', { class: 'of-statut' }), maj = async () => { await prepare(); const o = officielle(); n.classList.toggle('oui', o); n.replaceChildren(el('span', {}, o ? "Arène officielle : les combats comptent." : "Entraînement : les combats ne changent pas les fiches."), verrouille() ? '' : el('button', { type: 'button', class: 'bouton discret', onclick(e) { e.currentTarget.blur(); if (!o) return demandeCle(); if (confirm("Les combats ne compteront plus sur cet ordinateur, et il ne montrera plus le classement ni les réponses du sondage. Continuer ?")) desactive(); } }, o ? "Ce n'est plus l'arène" : "En faire l'arène officielle")); };
  maj(); addEventListener('officielle', maj); addEventListener('verrou', maj); return n;
}

export { prepare };
