// Ressources : tout ce qui entoure le jeu, rangé par usage.
import { init, D, $, el, entete, exporte, importe, efface, telephone, croixFermer } from '../site/commun.js?v=450';
import { surveille } from '../site/attente.js?v=450';
import { prepare, officielle, centrale } from '../site/sceau.js?v=450';
import { demandeCle, aCle } from '../site/cle.js?v=450';
import { ciel } from '../site/ciel.js?v=450';
import { icone } from '../site/icones.js?v=450';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('ressources'); ciel(); surveille();
const dossier = location.pathname.split('/').at(-2), git = f => `https://github.com/${D.config.jeu.depot}/edit/main/${dossier}/${f}`, msg = el('p', { class: 're-msg', role: 'status' });
const texte = (t, d) => el('span', {}, el('b', {}, t), el('small', {}, d)), lien = (i, h, t, d, dehors) => el('a', { class: 'res', href: h, ...(dehors ? { target: '_blank', rel: 'noopener' } : {}) }, icone(i), texte(t, d)), action = (i, t, d, f) => el('button', { type: 'button', class: 'res', onclick: f }, icone(i), texte(t, d));
const classement = lien('podium', 'scoreboard.html', 'Classement', 'Niveaux, victoires et lauriers'), sondage = lien('liste', 'tresors.html?vue=reponses', 'Réponses du sondage', 'Ce que les trésors ont appris'), ailleurs = el('p', {}, "Le classement et les réponses du sondage se lisent sur l'ordinateur central, une fois la clé de l'arène donnée.");
const statutM = el('p', {}), majS = async () => { await prepare(); for (const n of [classement, sondage]) n.classList.toggle('cache', !centrale()); ailleurs.classList.toggle('cache', centrale()); statutM.textContent = officielle() ? "Cet ordinateur est l'arène officielle : la progression de tout le monde est dans sa mémoire." : "Cet ordinateur n'est pas l'arène officielle. La progression est sur celui de l'arène, et sous sceau dans les fiches."; }; majS(); addEventListener('officielle', majS);
const groupe = (t, ...l) => el('section', { class: 'panneau re-groupe' }, t ? el('h2', {}, t) : '', ...l);
const jour = () => { const n = new Date(); return [n.getFullYear() % 100, n.getMonth() + 1, n.getDate()].map(v => String(v).padStart(2, '0')).join(''); };
const fichier = el('input', { type: 'file', accept: '.json', class: 'hors', tabindex: -1, async onchange(e) { try { const n = importe(JSON.parse(await e.target.files[0].text())); msg.textContent = n ? `${n} fiche${n > 1 ? 's' : ''} mise${n > 1 ? 's' : ''} à jour.` : 'Cet ordinateur était déjà à jour.'; } catch { msg.textContent = "Ce fichier n'est pas une sauvegarde du jeu."; } e.target.value = ''; } });
// tout effacer : en rouge, et seulement avec la clé de l'arène
const effacer = action('quitter', 'Tout effacer', "Définitif, avec la clé de l'arène", async () => {
  const d = "La progression, les trésors gagnés, les réponses et le tournoi gardés sur cet ordinateur disparaissent pour de bon. Exporte d'abord une copie si tu as un doute."; if (aCle() ? !await demandeCle({ titre: 'Tout effacer ?', texte: d, action: 'Tout effacer', danger: true, toujours: true }) : !confirm(d)) return; efface(); msg.textContent = 'Tout est effacé.';
}); effacer.classList.add('danger');
// tout ce qui s'imprime : un seul endroit, un aperçu par-dessus cette page (imprimer.js : surtout pas « impression », un nom que les bloqueurs de publicité interdisent). ?imprimer=tresors ouvre directement le bon.
const adresse = k => history.replaceState(null, '', k ? `?imprimer=${k}` : location.pathname), imprime = async k => { const I = await import('../site/imprimer.js?v=450').catch(() => import('../site/imprimer.js?v=450' + '&r=' + Date.now())).catch(e => { alert("L'aperçu d'impression ne se charge pas. Un bloqueur de publicité ou une extension l'empêche peut-être : essaie de le mettre en pause pour ce site."); throw e; }); if (!I.DOCS[k]) return adresse(); adresse(k); I.ouvre(k, () => adresse()); };
const feuille = (i, k, t, d) => action(i, t, d, e => { e.currentTarget.blur(); imprime(k); });
// les QR codes de paiement sont des affiches : ils rejoignent la fenêtre Affiches dès qu'il en existe un
const nbPaiements = () => { try { return (JSON.parse(localStorage.getItem(`${D.config.jeu.id}.paiements`)) || []).length; } catch { return 0; } };
// les cartes de don, dorées, n'apparaissent qu'une fois qu'un QR code de paiement existe
const dons = feuille('paiement', 'dons', 'Cartes de don', 'Dorées, une par QR code de paiement'), majDons = () => dons.classList.toggle('cache', !nbPaiements()); majDons(); addEventListener('paiements', majDons);
// les affiches, toutes ensemble derrière un seul bouton : une fenêtre, rangées de l'entrée de la salle jusqu'à l'arène
function affiches() {
  const ferme = () => { d.close(); d.remove(); }, a = (i, k, t, s) => action(i, t, s, () => { ferme(); imprime(k); });
  const d = el('dialog', { class: 'panneau re-affiches', oncancel: e => { e.preventDefault(); ferme(); } }, el('h2', {}, 'Affiches'), el('p', { class: 're-note' }, 'Une page A4 chacune, à imprimer ou à télécharger en PDF.'),
    el('div', { class: 're-liste' }, a('cadenas', 'prive', 'Événement privé', "À l'entrée : sur invitation uniquement"), a('livre', 'emploi', "Mode d'emploi", 'Carte, trésors et arène, en quatre étapes'), a('liste', 'file', "File d'attente", "À côté de l'écran des portes"), a('podium', 'inscriptions', 'Inscriptions au tournoi', "Avec l'heure du planning"), a('manette', 'commandes', 'Commandes', "Près de l'arène"), a('soin', 'soin', 'Soin du matériel', 'À côté des manettes et des claviers'), a('clavier', 'platines', 'Touches des platines', 'Le clavier du DJ, à côté des platines'), nbPaiements() ? a('paiement', 'paiements', 'QR codes de paiement', `${nbPaiements()} page${nbPaiements() > 1 ? 's' : ''}, une par QR code`) : ''),
    el('div', { class: 'rangee' }, el('button', { type: 'button', class: 'bouton', onclick: () => { ferme(); imprime('affiches'); } }, 'Imprimer toutes les affiches'), croixFermer(ferme)));
  document.body.append(d); d.showModal(); d.querySelector('.res').focus();
}
$('#p').append(el('div', { class: 're-grille re-trois' },
  groupe('Outil de préparation', lien('perso', 'nouveau.html', 'Nouveau personnage', 'En ajouter un, ou changer un code'), lien('effets', 'tresors.html', 'Trésors et sondage', 'Objets à gagner, questions et réponses'), lien('crayon', git('planning.txt'), 'Horaires de la soirée', 'planning.txt, sur GitHub. Visibles partout en une à deux minutes', 1), action('clavier', 'Touches des platines', 'Le clavier du DJ, effet par effet', async e => { e.currentTarget.blur(); (await import('../site/clavier.js?v=450')).ouvreClavier(imprime); }), action('paiement', 'QR codes de paiement', 'Virements pré-remplis', async e => { e.currentTarget.blur(); (await import('../site/paiements.js?v=450')).ouvrePaiements(imprime); })),
  groupe('À imprimer avant la soirée', feuille('cartes', 'personnages', 'Cartes des personnages', 'Recto verso, avec leur QR code'), feuille('coffre', 'tresors', 'Cartes des trésors', 'Recto verso, à cacher ou à donner'), feuille('cle', 'cle', "Clés de l'arène et du magasin", 'Recto verso : la caméra et le magasin'), feuille('programme', 'programme', 'Programme', 'Les horaires de la soirée'), action('livre', 'Affiches', 'Toutes les affiches à poser dans la salle', e => { e.currentTarget.blur(); affiches(); }), dons),
  el('div', { class: 're-pile' }, groupe("Pendant l'évènement", ailleurs, classement, sondage),
  groupe('Sauvegarde', statutM, action('disque', 'Exporter', 'En garder une copie', () => { el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(exporte(), null, 2)], { type: 'application/json' })), download: `${jour()}_sauvegarde_${D.config.jeu.id}.json` }).click(); msg.textContent = 'Copie enregistrée dans tes téléchargements.'; }), action('importe', 'Importer', 'Reprendre une copie', () => fichier.click()), effacer, fichier, msg))));
const voulu = new URLSearchParams(location.search).get('imprimer'); if (voulu) imprime(voulu);
