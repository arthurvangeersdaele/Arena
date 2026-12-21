// Désigner l'arène officielle : le seul ordinateur où les combats font progresser les personnages.
import { D, $, el } from './commun.js?v=270';
import { prepare, officielle, centrale, active, desactive } from './sceau.js?v=270';
import { ciel } from './ciel.js?v=270';
import { demandeCle } from './cle.js?v=270';
import { verrouille } from './verrou.js?v=270';
export async function designe() {
  const k = await demandeCle({ titre: 'Arène officielle', texte: "Cet ordinateur devient l'ordinateur central : les combats y comptent, et le classement s'y tient.", action: "En faire l'arène" }); if (k) await active(k);
}
// Ce qui dépend de la progression de tout le monde (classement, réponses, portes) appartient à l'ordinateur central : ailleurs, la page s'arrête ici et propose la clé.
export async function reserve() {
  await prepare(); if (!D.sceau?.publique) return; if (centrale()) return addEventListener('officielle', () => officielle() || location.reload());
  const m = $('main'); m.className = 'reserve'; m.removeAttribute('style'); document.title = D.config.jeu.nom; ciel();
  m.replaceChildren(el('h1', {}, D.config.jeu.nom), el('section', { class: 'panneau' }, el('h2', {}, "Ça se passe à l'arène"), el('p', {}, "Cette page s'ouvre seulement sur l'ordinateur central. Ici, tu peux t'entraîner, préparer la soirée ou afficher le planning."), el('div', { class: 'rangee' }, el('a', { class: 'bouton', href: './' }, "Retour à l'accueil"), el('button', { type: 'button', class: 'bouton discret', onclick: designe }, "C'est l'ordinateur central"))));
  addEventListener('officielle', () => location.reload()); await new Promise(() => { });
}
// une ligne qui dit ce qu'est cet ordinateur, et permet de le changer
export function statut() {
  const n = el('div', { class: 'of-statut' }), maj = async () => { await prepare(); const o = officielle(); n.classList.toggle('oui', o); n.replaceChildren(el('span', {}, o ? "Arène officielle : les combats comptent." : "Entraînement : les combats ne changent pas les fiches."), verrouille() ? '' : el('button', { type: 'button', class: 'bouton discret', onclick(e) { e.currentTarget.blur(); if (!o) return designe(); if (confirm("Les combats ne compteront plus sur cet ordinateur, et il ne montrera plus le classement ni les réponses du sondage. Continuer ?")) desactive(); } }, o ? "Ce n'est plus l'arène" : "En faire l'arène officielle")); };
  maj(); addEventListener('officielle', maj); addEventListener('verrou', maj); return n;
}

export { prepare };
